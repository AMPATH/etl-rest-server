const Promise = require('bluebird');
import pLimit from 'p-limit';
import { BaseMysqlReport } from '../../../app/reporting-framework/base-mysql.report.js';
import { MultiDatasetPatientlistReport } from '../../../app/reporting-framework/multi-dataset-patientlist.report.js';
import ReportProcessorHelpersService from '../../../app/reporting-framework/report-processor-helpers.service.js';
import { widenToFacility } from '../../facility-locations/facility-locations.service';
import { MOH731Service } from '../../moh-731.service';
import QueryService from '../../../app/database-access/query.service';
const Moment = require('moment');

/** Whether the period ends within the months MOH 731 has been released for. */
function isReleasedPeriod(endDate) {
  return new QueryService()
    .executeQuery(
      'SELECT MAX(last_released_month) AS last_released_month FROM etl.moh_731_last_release_month'
    )
    .then((rows) => {
      const released = rows && rows[0] && rows[0].last_released_month;
      return (
        !!released &&
        !!endDate &&
        Moment(released).isSameOrAfter(Moment(endDate), 'day')
      );
    })
    .catch(() => false);
}

/* Some MOH 731 (ver-2023) figures compare against the period's bounds inside a
   column expression -- e.g. ART started by the end of the period -- where the
   query generator substitutes {startDate}/{endDate} as text rather than binding
   them. Dates are therefore only accepted as plain YYYY-MM-DD, so nothing but a
   date can reach the SQL that way. */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function assertValidPeriod(...paramSets) {
  paramSets.forEach((params) => {
    ['startDate', 'endDate'].forEach((key) => {
      if (params && params[key] !== undefined && !ISO_DATE.test(params[key])) {
        throw new Error(`Invalid ${key}: expected YYYY-MM-DD`);
      }
    });
  });
}

/* How many of the summary's aggregates run at once. Each is a single query
   that takes and returns its own connection, so nothing waits while holding
   one. The pool's 20 connections are shared out so no use can starve another:
   the summary at most 8, the section 3 linelist lookups at most 8
   (LOOKUP_CONNECTIONS), leaving the rest for linelist pages. At MTRH 8 is as
   fast as 12 (6.6 s either way: the slowest aggregate sets the time), and the
   framework default of 5 left most of the ~24 aggregates queued. */
const SUMMARY_CONCURRENCY = 8;

/**
 * Drops the columns of each dataset that no other schema in the bundle reads.
 * A base carries its linelist columns too (names, identifiers, locations, each
 * often a correlated subquery), but an aggregate only sums its flags, so the
 * summary was computing them per client for nothing. Matching is by alias name
 * anywhere in the consumers' columns, filters, grouping and join conditions,
 * so a doubtful case keeps the column. The aggregate itself (`main`) is left
 * whole. None of these bases is SELECT DISTINCT, so the row count is unchanged.
 */
function pruneUnusedColumns(reportSchemas) {
  const names = Object.keys(reportSchemas);
  names.forEach((name) => {
    const schema = reportSchemas[name];
    if (
      name === 'main' ||
      !schema ||
      !Array.isArray(schema.columns) ||
      !Array.isArray(schema.sources)
    ) {
      return;
    }
    const consumers = JSON.stringify([
      names
        .filter((other) => reportSchemas[other] !== schema)
        .map((other) => {
          const s = reportSchemas[other] || {};
          return [
            s.columns,
            s.filters,
            s.groupBy,
            s.orderBy,
            (s.sources || []).map((source) => source.join)
          ];
        }),
      [schema.filters, schema.groupBy, schema.orderBy]
    ]);
    const used = schema.columns.filter(
      (column) =>
        !column.alias ||
        new RegExp('\\b' + column.alias + '\\b').test(consumers)
    );
    if (used.length) {
      schema.columns = used;
    }
  });
}

/**
 * MOH 731 (Ver. July 2023) for the O3 report endpoints (app/routes/3x-reports.route.js).
 *
 * Kept apart from MOH731Service, which the production POC routes (etl-routes.js)
 * also use, so nothing here changes how those behave. On top of it, this:
 * - reports the whole facility of the requested location
 *   (service/facility-locations);
 * - accepts only YYYY-MM-DD dates (see above);
 * - pages patient lists on limit / startIndex -- the schemas page on
 *   limitParam / offSetParam, which were never set, so every request returned
 *   the whole list and a client paging through it never reached a short page;
 * - passes a failed report back to the caller instead of leaving the request
 *   hanging.
 */
/* Section 3's linelists (3.1 to 3.6): each client's latest BP, RBS, weight,
   height, WHO stage and TPT are
   added to the page after it is built, by addSection3Lookups */
const SECTION_3_LISTS = new Set([
  'moh731V2023StartingArtAggregate',
  'moh731V2023CurrentlyOnArtAggregate',
  'moh731V2023TbScreen15PlusAggregate',
  'moh731V2023TbScreenUnder15Aggregate',
  'moh731V2023StartingTptAggregate',
  'moh731V2023DsdEstablishedAggregate',
  'moh731V2023DsdCommunityFacilityAggregate',
  'moh731V2023NutritionAggregate'
]);

const BEFORE_PERIOD_END = 'DATE_ADD(?, INTERVAL 1 DAY)';

/* The lookups of every request share at most 8 of the database pool's
   connections, so however many linelist pages load at once they cannot take
   the connections the reports' own queries need. Each query takes and returns
   its connection (pool.query), so none is held while waiting for another. */
const LOOKUP_CONNECTIONS = 8;
const lookupLimit = pLimit(LOOKUP_CONNECTIONS);
/* a lookup taking longer than this fails, and the page is sent without its values */
const LOOKUP_TIMEOUT_MS = 60000;

/* One query per value, each returning one row per client of the page, run in
   parallel. Every value is the latest up to the end of the period. */
const SECTION_3_LOOKUPS = {
  /* systolic (5085) and diastolic (5086) from the latest visit that has both above 0,
     from the raw obs so triage readings count */
  bp: `SELECT p.person_id, (SELECT CONCAT_WS('|', bp_o.value_numeric,
        (SELECT bp_d.value_numeric FROM amrs.obs bp_d WHERE bp_d.encounter_id = bp_o.encounter_id
          AND bp_d.person_id = bp_o.person_id AND bp_d.concept_id = 5086 AND bp_d.voided = 0
          AND bp_d.value_numeric > 0 ORDER BY bp_d.obs_id DESC LIMIT 1),
        DATE(bp_o.obs_datetime))
      FROM amrs.obs bp_o WHERE bp_o.voided = 0 AND bp_o.person_id = p.person_id
        AND bp_o.concept_id = 5085 AND bp_o.value_numeric > 0 AND bp_o.obs_datetime < ${BEFORE_PERIOD_END}
        AND EXISTS (SELECT 1 FROM amrs.obs bp_x WHERE bp_x.encounter_id = bp_o.encounter_id
          AND bp_x.person_id = bp_o.person_id AND bp_x.concept_id = 5086 AND bp_x.voided = 0
          AND bp_x.value_numeric > 0)
      ORDER BY bp_o.obs_datetime DESC, bp_o.obs_id DESC LIMIT 1) AS v
    FROM amrs.person p WHERE p.person_id IN (?)`,
  rbs: `SELECT p.person_id, (SELECT CONCAT_WS('|', rbs_f.rbs, DATE(rbs_f.test_datetime))
      FROM etl.flat_labs_and_imaging rbs_f WHERE rbs_f.person_id = p.person_id
        AND rbs_f.rbs IS NOT NULL AND rbs_f.test_datetime < ${BEFORE_PERIOD_END}
      ORDER BY rbs_f.test_datetime DESC, rbs_f.encounter_id DESC LIMIT 1) AS v
    FROM amrs.person p WHERE p.person_id IN (?)`,
  /* the TPT drug on the HIV summary (an amrs.drug id, carried forward visit to visit) */
  tptRegimen: `SELECT p.person_id, (SELECT CASE tpt_s.tb_prophylaxis_medication
          WHEN 59 THEN '6H (Isoniazid)' WHEN 60 THEN '6H (Isoniazid)'
          WHEN 607 THEN '3HP (Isoniazid + Rifapentine)'
          WHEN 282 THEN '3RH (Rifampicin + Isoniazid)' WHEN 608 THEN '3RH (Rifampicin + Isoniazid)'
          ELSE (SELECT tpt_dr.name FROM amrs.drug tpt_dr WHERE tpt_dr.drug_id = tpt_s.tb_prophylaxis_medication)
        END
      FROM etl.flat_hiv_summary_v15b tpt_s WHERE tpt_s.person_id = p.person_id
        AND tpt_s.tb_prophylaxis_medication IS NOT NULL AND tpt_s.encounter_datetime < ${BEFORE_PERIOD_END}
      ORDER BY tpt_s.encounter_datetime DESC, tpt_s.encounter_id DESC LIMIT 1) AS v
    FROM amrs.person p WHERE p.person_id IN (?)`,
  /* the latest weight (5089, kg) and height (5090, cm) above 0, each from the raw obs
     so triage readings count; empty when there is none */
  anthropometry: `SELECT p.person_id, CONCAT_WS('|',
        IFNULL((SELECT wt_o.value_numeric FROM amrs.obs wt_o WHERE wt_o.voided = 0
          AND wt_o.person_id = p.person_id AND wt_o.concept_id = 5089 AND wt_o.value_numeric > 0
          AND wt_o.obs_datetime < ${BEFORE_PERIOD_END}
          ORDER BY wt_o.obs_datetime DESC, wt_o.obs_id DESC LIMIT 1), ''),
        IFNULL((SELECT ht_o.value_numeric FROM amrs.obs ht_o WHERE ht_o.voided = 0
          AND ht_o.person_id = p.person_id AND ht_o.concept_id = 5090 AND ht_o.value_numeric > 0
          AND ht_o.obs_datetime < ${BEFORE_PERIOD_END}
          ORDER BY ht_o.obs_datetime DESC, ht_o.obs_id DESC LIMIT 1), '')) AS v
    FROM amrs.person p WHERE p.person_id IN (?)`,
  /* the latest WHO stage recorded on the HIV summary */
  whoStage: `SELECT p.person_id, (SELECT who_s.cur_who_stage FROM etl.flat_hiv_summary_v15b who_s
        WHERE who_s.person_id = p.person_id AND who_s.cur_who_stage IS NOT NULL
          AND who_s.encounter_datetime < ${BEFORE_PERIOD_END}
        ORDER BY who_s.encounter_datetime DESC, who_s.encounter_id DESC LIMIT 1) AS v
    FROM amrs.person p WHERE p.person_id IN (?)`,
  /* TPT start and completion dates, from the month's row of the HIV monthly dataset */
  tptDates: `SELECT p.person_id, (SELECT CONCAT_WS('|', IFNULL(DATE(tpt_m.ipt_start_date), ''),
        IFNULL(DATE(tpt_m.ipt_completion_date), ''))
      FROM etl.hiv_monthly_report_dataset_frozen tpt_m WHERE tpt_m.person_id = p.person_id
        AND tpt_m.endDate = ? LIMIT 1) AS v
    FROM amrs.person p WHERE p.person_id IN (?)`
};

const part = (value, index) => {
  if (value === null || value === undefined) {
    return null;
  }
  const piece = String(value).split('|')[index];
  return piece === undefined || piece === '' ? null : piece;
};
const asNumber = (value) => (value === null ? null : Number(value));
/* a YYYY-MM-DD day as local midnight, as the database driver returns the other date columns */
const asDate = (value) =>
  value === null ? null : new Date(`${value}T00:00:00`);

/**
 * Adds each client's latest BP, RBS, weight, height, WHO stage and TPT start /
 * regimen / completion to a
 * section 3 linelist page, looked up for that page's clients only. In the
 * section 3 datasets these lookups ran per joined row before the clients were
 * grouped, and made an MTRH page up to four times slower. A failed lookup
 * leaves the page as it is, without those values.
 */
function addSection3Lookups(result, endDate) {
  const reportName =
    result &&
    result.queriesAndSchemas &&
    result.queriesAndSchemas.report &&
    result.queriesAndSchemas.report.reportName;
  const container = result && result.results;
  const rows =
    container && Array.isArray(container.results) ? container.results : null;
  if (!SECTION_3_LISTS.has(reportName) || !rows || rows.length === 0) {
    return Promise.resolve(result);
  }
  const idOf = (row) => Number(row.person_id || row.patient_id);
  const ids = [...new Set(rows.map(idOf).filter(Number.isInteger))];
  if (ids.length === 0) {
    return Promise.resolve(result);
  }
  const query = (sql, params) =>
    lookupLimit(() =>
      new QueryService().executeQuery(
        { sql, timeout: LOOKUP_TIMEOUT_MS },
        params
      )
    ).then(
      (found) => new Map(found.map((row) => [Number(row.person_id), row.v]))
    );
  return Promise.all([
    query(SECTION_3_LOOKUPS.bp, [endDate, ids]),
    query(SECTION_3_LOOKUPS.rbs, [endDate, ids]),
    query(SECTION_3_LOOKUPS.tptRegimen, [endDate, ids]),
    query(SECTION_3_LOOKUPS.tptDates, [endDate, ids]),
    query(SECTION_3_LOOKUPS.anthropometry, [endDate, endDate, ids]),
    query(SECTION_3_LOOKUPS.whoStage, [endDate, ids])
  ])
    .then(([bp, rbs, regimen, tptDates, anthropometry, whoStage]) => {
      rows.forEach((row) => {
        const id = idOf(row);
        const b = bp.get(id);
        const r = rbs.get(id);
        const t = tptDates.get(id);
        const a = anthropometry.get(id);
        const w = whoStage.get(id);
        Object.assign(row, {
          weight: asNumber(part(a, 0)),
          height: asNumber(part(a, 1)),
          who_stage: w === null || w === undefined ? null : Number(w),
          bp_systolic: asNumber(part(b, 0)),
          bp_diastolic: asNumber(part(b, 1)),
          bp_date: asDate(part(b, 2)),
          rbs: asNumber(part(r, 0)),
          rbs_date: asDate(part(r, 1)),
          tpt_start_date: asDate(part(t, 0)),
          tpt_regimen: regimen.get(id) || null,
          tpt_completion_date: asDate(part(t, 1))
        });
      });
      return result;
    })
    .catch((error) => {
      console.error('MOH 731 section 3 lookups failed', error);
      return result;
    });
}

export class MOH731Ver2023Service extends MOH731Service {
  generateReport(additionalParams) {
    const that = this;
    return new Promise((resolve, reject) => {
      assertValidPeriod(this.params, additionalParams);
      /* linelists come through here too, so they read the same locations.
         exactLocations (POC report-moh-731) reports only the locations chosen
         in its filter instead of widening them to their whole facility. */
      (this.params && this.params.exactLocations
        ? Promise.resolve()
        : widenToFacility(this.params, additionalParams)
      )
        .then(() =>
          MultiDatasetPatientlistReport.prototype.generateReport.call(
            this,
            additionalParams
          )
        )
        .then((results) => {
          if (additionalParams && additionalParams.type === 'patient-list') {
            resolve(results);
            return;
          }
          let finalResult = [];
          const reportProcessorHelpersService = new ReportProcessorHelpersService();
          for (let result of results) {
            if (
              result.report &&
              result.report.reportSchemas &&
              result.report.reportSchemas.main &&
              result.report.reportSchemas.main.transFormDirectives.joinColumn
            ) {
              finalResult = reportProcessorHelpersService.joinDataSets(
                that.params[
                  result.report.reportSchemas.main.transFormDirectives
                    .joinColumnParam
                ] ||
                  result.report.reportSchemas.main.transFormDirectives
                    .joinColumn,
                finalResult,
                result.results.results.results
              );
            }
          }
          /* isReleased lets the POC sheet say whether the month is final;
             the O3 report ignores it */
          return isReleasedPeriod(this.params.endDate).then((isReleased) =>
            resolve({
              result: finalResult,
              isReleased: isReleased
            })
          );
        }, reject);
    });
  }

  /* The summary's aggregates run SUMMARY_CONCURRENCY at a time; patient lists
     keep the framework's one-dataset-at-a-time search. */
  async runMultipleReports(reportHandlers, additionalParams) {
    if (additionalParams && additionalParams.type === 'patient-list') {
      return super.runMultipleReports(reportHandlers, additionalParams);
    }
    const limit = pLimit(SUMMARY_CONCURRENCY);
    const results = await global.Promise.allSettled(
      reportHandlers.map((handler) =>
        limit(() => this.runSingleReport(handler, additionalParams))
      )
    );
    results.forEach((res, index) => {
      if (res.status === 'rejected') {
        console.error(
          'Report failed:',
          reportHandlers[index] && reportHandlers[index].reportName,
          res.reason
        );
      }
    });
    return results
      .map((res, index) => ({
        report: reportHandlers[index],
        status: res.status,
        results: res.value
      }))
      .filter((entry) => entry.status === 'fulfilled');
  }

  /* An aggregate reads only its flags, so its datasets are cut down to the
     columns it reads and the LEFT joins those need (see pruneUnusedColumns).
     Patient lists are not pruned: they show the linelist columns. */
  runSingleReport(reportObject, additionalParams) {
    if (!additionalParams || additionalParams.type !== 'patient-list') {
      reportObject.params = Object.assign({}, reportObject.params, {
        pruneUnusedJoins: true
      });
      reportObject.pruneUnusedJoins = (reportSchemas) => {
        pruneUnusedColumns(reportSchemas);
        BaseMysqlReport.prototype.pruneUnusedJoins.call(
          reportObject,
          reportSchemas
        );
      };
    }
    return super.runSingleReport(reportObject, additionalParams);
  }

  generatePatientListReport(reportParams) {
    try {
      assertValidPeriod(this.params, reportParams);
    } catch (error) {
      return Promise.reject(error);
    }
    reportParams.limitParam = Number(reportParams.limit);
    reportParams.offSetParam = Number(reportParams.startIndex) || 0;
    return super
      .generatePatientListReport(reportParams)
      .then((result) => addSection3Lookups(result, reportParams.endDate));
  }
}

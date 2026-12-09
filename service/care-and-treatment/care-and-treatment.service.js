import { BaseMysqlReport } from '../../app/reporting-framework/base-mysql.report';
import { widenToFacility } from '../facility-locations/facility-locations.service';
const helpers = require('../../etl-helpers');

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/* The figures of careTreatmentBase (sections 1.1-1.7 and PMTCT VL tracking), each a 1/0 flag per client */
const INDICATORS = new Set([
  'tx_new',
  'tx_new_cd4_lt_200',
  'tx_new_cd4_ge_200',
  'tx_new_cd4_percent',
  'tx_new_cd4_unknown',
  'tx_new_pregnant',
  'tx_new_breastfeeding',
  'tx_new_tb',
  'tx_new_tpt',
  'tx_curr',
  'tx_curr_lt6m_well',
  'tx_curr_lt6m_advanced',
  'tx_curr_lt6m_stage_unknown',
  'tx_curr_6m_not_established',
  'tx_curr_6m_established',
  'tx_curr_6m_stability_unknown',
  'mmd_1',
  'mmd_2',
  'mmd_3',
  'mmd_4',
  'mmd_5',
  'mmd_6_plus',
  'mmd_unknown',
  'vl_eligible',
  'vl_not_eligible',
  'vl_lt_50',
  'vl_50_199',
  'vl_200_999',
  'vl_ge_1000',
  'vl_none',
  'ti',
  'rtt',
  'rtt_lt3',
  'rtt_3_5',
  'rtt_3_5_cd4_lt_200',
  'rtt_3_5_cd4_ge_200',
  'rtt_3_5_cd4_percent',
  'rtt_3_5_cd4_unknown',
  'rtt_6_plus',
  'rtt_6_plus_cd4_lt_200',
  'rtt_6_plus_cd4_ge_200',
  'rtt_6_plus_cd4_percent',
  'rtt_6_plus_cd4_unknown',
  'ml_total',
  'ml_iit_lt3',
  'ml_iit_3_5',
  'ml_iit_6_plus',
  'ml_to',
  'ml_stopped',
  'ml_died',
  'ml_unknown',
  'cod_tb',
  'cod_cancer',
  'cod_hiv',
  'cod_other_hiv',
  'cod_other_natural',
  'cod_non_natural',
  'cod_unknown',
  'pmtct_pregnant_vl',
  'pmtct_pregnant_known_lt_50',
  'pmtct_pregnant_known_50_199',
  'pmtct_pregnant_known_200_999',
  'pmtct_pregnant_known_ge_1000',
  'pmtct_pregnant_new_lt_50',
  'pmtct_pregnant_new_50_199',
  'pmtct_pregnant_new_200_999',
  'pmtct_pregnant_new_ge_1000',
  'pmtct_bf_vl',
  'pmtct_bf_known_lt_50',
  'pmtct_bf_known_50_199',
  'pmtct_bf_known_200_999',
  'pmtct_bf_known_ge_1000',
  'pmtct_bf_new_lt_50',
  'pmtct_bf_new_50_199',
  'pmtct_bf_new_200_999',
  'pmtct_bf_new_ge_1000',
  'pmtct_other_vl',
  'pmtct_other_known_lt_50',
  'pmtct_other_known_50_199',
  'pmtct_other_known_200_999',
  'pmtct_other_known_ge_1000',
  'pmtct_other_new_lt_50',
  'pmtct_other_new_50_199',
  'pmtct_other_new_200_999',
  'pmtct_other_new_ge_1000'
]);

const AGE_BANDS = new Set([
  'all',
  'under_1',
  '1_4',
  '5_9',
  '10_14',
  '15_19',
  '20_24',
  '25_29',
  '30_34',
  '35_39',
  '40_44',
  '45_49',
  '50_54',
  '55_59',
  '60_64',
  '65_plus'
]);

const GENDERS = new Set(['all', 'F', 'M']);
const MCH = new Set(['all', '1']);

/* Every linelist: who the client is, and their latest CD4, viral load, BP, RBS, weight,
   height and WHO stage, and TPT */
const COMMON_COLUMNS = [
  'person_id',
  'patient_uuid',
  'full_name',
  'ccc_number',
  'amrs_number',
  'nupi',
  'gender',
  'age',
  'location',
  'cd4',
  'cd4_date',
  'vl_1',
  'vl_1_date',
  'bp_systolic',
  'bp_diastolic',
  'bp_date',
  'rbs',
  'rbs_date',
  'weight',
  'height',
  'who_stage',
  'tpt_start_date',
  'tpt_regimen',
  'tpt_completion_date'
];

/* The columns each section's linelist shows, by the prefix of its figures.
   A patient list returns only these, so its base computes only them and the
   joins they need. Kept in step with SECTIONS in the frontend's
   care-and-treatment-linelist.component.tsx. */
const SECTION_COLUMNS = [
  [
    'tx_new',
    [
      'art_start_date',
      'cur_arv_meds',
      'cd4_percent',
      'pregnant',
      'breastfeeding',
      'on_tb_treatment'
    ]
  ],
  [
    'mmd',
    [
      'cur_arv_meds',
      'last_visit_date',
      'refill_date',
      'rtc_date',
      'months_dispensed'
    ]
  ],
  ['vl', ['art_start_date', 'cur_arv_meds', 'cur_arv_line']],
  [
    'tx_curr',
    [
      'art_start_date',
      'cur_arv_meds',
      'last_visit_date',
      'rtc_date',
      'stability'
    ]
  ],
  [
    'ti',
    [
      'art_start_date',
      'cur_arv_meds',
      'transfer_in_date',
      'previous_status',
      'previous_location',
      'last_visit_date',
      'rtc_date'
    ]
  ],
  [
    'rtt',
    [
      'art_start_date',
      'cur_arv_meds',
      'previous_status',
      'missed_appointment',
      'last_visit_date',
      'interruption_days'
    ]
  ],
  [
    'ml_',
    [
      'art_start_date',
      'months_on_art',
      'last_visit_date',
      'rtc_date',
      'status',
      'transfer_out_date',
      'death_date'
    ]
  ],
  [
    'cod_',
    ['art_start_date', 'last_visit_date', 'death_date', 'cause_of_death']
  ],
  [
    'pmtct',
    [
      'hiv_diagnosis_date',
      'art_start_date',
      'cur_arv_meds',
      'pregnant',
      'edd',
      'breastfeeding',
      'child_birthdate',
      'pmtct_status'
    ]
  ]
];

/** The columns of the linelist of an indicator's section */
function sectionColumns(indicator) {
  const section = SECTION_COLUMNS.find(([prefix]) =>
    indicator.startsWith(prefix)
  );
  return new Set(COMMON_COLUMNS.concat(section ? section[1] : []));
}

/** The columns of `schema` whose alias some text of `readers` names */
function keepRead(schema, readers) {
  const text = JSON.stringify(readers);
  schema.columns = schema.columns.filter(
    (column) =>
      !column.alias || new RegExp('\\b' + column.alias + '\\b').test(text)
  );
}

/**
 * Cuts the patient list down to its section's columns, then each dataset under
 * it to what the one above reads: the page (one figure's clients, sorted and
 * paged) to the list's columns, and the base to the page's, with only the LEFT
 * joins those need. Matching is by alias name, so a doubtful case keeps the
 * column. The base is not SELECT DISTINCT or grouped, and INNER joins are
 * kept, so which clients are listed is unchanged.
 */
function pruneToSection(report, indicator) {
  const keep = sectionColumns(indicator);
  report.params.pruneUnusedJoins = true;
  report.pruneUnusedJoins = (reportSchemas) => {
    const main = reportSchemas.main;
    const page = reportSchemas.careTreatmentPage;
    const base = reportSchemas.careTreatmentBase;
    main.columns = main.columns.filter((column) => keep.has(column.alias));
    keepRead(page, [main.columns, main.orderBy, page.filters, page.orderBy]);
    /* the page's filter reads the flag as b.{indicator}, a parameter */
    const pageReads = [
      page.columns,
      page.filters,
      page.orderBy,
      page.sources.map((source) => source.join),
      indicator
    ];
    keepRead(base, [pageReads, base.filters]);
    /* only the base's LEFT joins are pruned, against what the page reads; the
       page's own join (names) is kept */
    BaseMysqlReport.prototype.pruneUnusedJoins.call(report, {
      careTreatmentBase: base,
      page: { columns: page.columns, filters: pageReads, groupBy: [] }
    });
  };
  return report;
}

/**
 * The aggregate sums the base's flags only, so the base is cut down to the
 * columns the aggregate reads and the LEFT joins those need. Its linelist
 * columns (BP, RBS and TPT lookups per client, names of places...) would
 * otherwise be computed for every client of the facility. Matching is by alias
 * name, so a doubtful case keeps the column.
 */
function pruneToAggregate(report) {
  report.params.pruneUnusedJoins = true;
  report.pruneUnusedJoins = (reportSchemas) => {
    const main = reportSchemas.main;
    const base = reportSchemas.careTreatmentBase;
    keepRead(base, [
      main.columns,
      main.filters,
      main.groupBy,
      main.orderBy,
      base.filters
    ]);
    BaseMysqlReport.prototype.pruneUnusedJoins.call(report, reportSchemas);
  };
  return report;
}

/* The regimen as the MOH 731 linelists show it: the drugs of the stored
   '3TC ## TDF ## DTG' sorted and listed as '3TC, DTG, TDF', by the same helper
   (etl-helpers getARVNames, used by the patient-list framework) */
const withRegimenNames = (rows) =>
  rows.map((row) =>
    row.cur_arv_meds === undefined
      ? row
      : Object.assign(row, {
          cur_arv_meds: helpers.getARVNames(row.cur_arv_meds) || null
        })
  );

const rowsOf = (report) => {
  const rows = report && report.results && report.results.results;
  return Array.isArray(rows) ? rows : [];
};

/** The month ending on endDate, at the requested locations (ids, as an array or a list) */
function periodOf({ endDate, locations }) {
  if (!ISO_DATE.test(endDate || '')) {
    throw new Error('endDate must be YYYY-MM-DD');
  }
  /* the route's pre-request step gives location ids as an array or a list */
  const ids = (Array.isArray(locations)
    ? locations
    : String(locations || '').split(',')
  )
    .map(Number)
    .filter(Number.isInteger);
  if (ids.length === 0) {
    throw new Error('No location given');
  }
  return { endDate, locations: ids };
}

/**
 * Care & Treatment and ARV Management, sections 1.1-1.7 (Starting on ART,
 * Current on ART, months of ARVs dispensed, TX_PVLS, transfers in and TX_RTT,
 * TX_ML, the causes of death and PMTCT VL tracking), for the month ending
 * on endDate, for the whole facility of the requested locations.
 *
 * Returns each figure added up by age band, sex and MCH/PMTCT (careTreatmentAggregate):
 * a few dozen rows however large the facility, which the report adds up into
 * its tables. The clients behind a figure come from getCareAndTreatmentPatientList.
 */
export function getCareAndTreatment(query) {
  let params;
  try {
    params = periodOf(query);
  } catch (error) {
    return Promise.reject(error);
  }
  return widenToFacility(params)
    .then(() =>
      pruneToAggregate(
        new BaseMysqlReport('careTreatmentAggregate', params)
      ).generateReport()
    )
    .then(rowsOf);
}

/**
 * The clients behind one figure of the report: `indicator` (one of its flags),
 * narrowed to an age band, sex and MCH/PMTCT unless they are 'all', a page of
 * `limit` from `startIndex` (paged in careTreatmentPage, so the per-client
 * lookups run for that page only), with only the columns its section's linelist
 * shows (see SECTION_COLUMNS). These go into the query as text, so each is
 * checked against the known values first.
 */
export function getCareAndTreatmentPatientList(query) {
  let params;
  try {
    params = periodOf(query);
    const { indicator, ageBand = 'all', gender = 'all', mch = 'all' } = query;
    if (!INDICATORS.has(indicator)) {
      throw new Error('Unknown indicator');
    }
    if (!AGE_BANDS.has(ageBand) || !GENDERS.has(gender) || !MCH.has(mch)) {
      throw new Error('Unknown age band, gender or mch');
    }
    Object.assign(params, {
      indicator,
      ageBand,
      gender,
      mch,
      limit: Math.min(Math.max(Number(query.limit) || 500, 1), 5000),
      startIndex: Math.max(Number(query.startIndex) || 0, 0)
    });
  } catch (error) {
    return Promise.reject(error);
  }
  return widenToFacility(params)
    .then(() =>
      pruneToSection(
        new BaseMysqlReport('careTreatmentPatientList', params),
        params.indicator
      ).generateReport()
    )
    .then(rowsOf)
    .then(withRegimenNames);
}

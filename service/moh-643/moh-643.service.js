const Promise = require('bluebird');
import { MultiDatasetPatientlistReport } from '../../app/reporting-framework/multi-dataset-patientlist.report.js';
import { PatientlistMysqlReport } from '../../app/reporting-framework/patientlist-mysql.report.js';
import ReportProcessorHelpersService from '../../app/reporting-framework/report-processor-helpers.service';

class Moh643PatientListReport extends PatientlistMysqlReport {
  generatePatientListJsonQuery(
    aggregateSchema,
    baseSchema,
    templateSchema,
    params
  ) {
    const generated = super.generatePatientListJsonQuery(
      aggregateSchema,
      baseSchema,
      templateSchema,
      params
    );
    const schema = generated.generated;
    delete schema.groupBy;
    schema.orderBy = {
      columns: [
        { column: 'f.test_datetime', order: 'asc' },
        { column: 'f.report_id', order: 'asc' }
      ]
    };
    return generated;
  }
}

export class Moh643Service extends MultiDatasetPatientlistReport {
  constructor(reportName, params) {
    super(reportName, params);
  }

  generateReport(additionalParams) {
    const that = this;
    return new Promise((resolve, reject) => {
      super
        .generateReport(additionalParams)
        .then((results) => {
          if (additionalParams && additionalParams.type === 'patient-list') {
            resolve(results);
          } else {
            let finalResult = [];
            const reportProcessorHelpersService = new ReportProcessorHelpersService();
            for (let result of results) {
              if (
                result.report &&
                result.report.reportSchemas &&
                result.report.reportSchemas.main &&
                result.report.reportSchemas.main.transFormDirectives &&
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

            resolve({
              queriesAndSchemas: results,
              result: finalResult
            });
          }
        })
        .catch((error) => {
          console.error('MOH 643 generation error: ', error);
          reject(error);
        });
    });
  }

  getPatientListReport(requestParams) {
    const indicators = (requestParams.indicators || '')
      .split(',')
      .map((indicator) => indicator.trim())
      .filter(Boolean);
    const params = Object.assign({}, this.params, {
      startIndex: Number(requestParams.startIndex || 0),
      limit: Number(requestParams.limit || 300)
    });
    const report = new Moh643PatientListReport(
      'moh643MonthlyAggregate',
      params
    );
    return report.generatePatientListReport(
      indicators.length ? indicators : ['tests_hiv_rapid']
    );
  }
}

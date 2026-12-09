import { Json2Sql } from 'ampath-json2sql';
import { Promise } from 'bluebird';
import QueryService from '../database-access/query.service';
import ReportProcessorHelpersService from './report-processor-helpers.service';

// TODO: Move to data store
import * as moh_731_greencard from './json-reports/moh-731-greencard.json';
import * as moh_731_bluecard from './json-reports/moh-731-bluecard.json';
import * as moh_731_2023 from './json-reports/moh-731-2023.json';
import * as moh_731_2023_base from './json-reports/moh-731-2023-base.json';
import * as moh_731_2023_section3 from './json-reports/moh-731-2023-section3-aggregation.json';
import * as moh_731_2023_nutrition_base from './json-reports/moh-731-2023-nutrition-base.json';
import * as moh_731_2023_nutrition from './json-reports/moh-731-2023-nutrition-aggregation.json';
import * as moh_731_2023_section3_pl from './json-reports/moh-731-2023-section3-patientlist.json';
import * as moh_731_2023_pl_base from './json-reports/moh-731-2023-patientlist-base.json';
import * as moh_731_2023_pl_template from './json-reports/moh-731-2023-patient-list-template.json';
import * as main_dataset_aggregate from './json-reports/main-dataset-aggregate.json';
import * as main_dataset_aggregate_blue_card from './json-reports/main-dataset-aggregate-bluecard.json';
import * as main_dataset_aggregate_age_disaggregation from './json-reports/main-dataset-aggregate-age-disaggregation';
import * as main_dataset_aggregate_no_disaggregation from './json-reports/main-dataset-aggregate-no-disaggregation';
import * as main_dataset_aggregate_age15_disaggregation from './json-reports/main-dataset-aggregate-age15-disaggregation';
import * as main_dataset_aggregate_age18_disaggregation from './json-reports/main-dataset-aggregate-age18-disaggregation';
import * as main_dataset_base from './json-reports/main-dataset-base.json';
import * as main_dataset_base_blue_card from './json-reports/main-dataset-base-blue-card.json';
import * as main_dataset_base_age15 from './json-reports/main-dataset-base-age15.json';
import * as main_dataset_base_age18 from './json-reports/main-dataset-base-age18.json';
import * as regimen_dataset_aggregate from './json-reports/regimen-dataset-aggregate.json';
import * as regimen_dataset_base from './json-reports/regimen-dataset-base.json';
import * as retention_dataset_aggregate from './json-reports/retention-dataset-aggregate.json';
import * as retention_dataset_base from './json-reports/retention-dataset-base.json';
import * as pep_dataset_aggregate from './json-reports/pep-dataset-aggregate.json';
import * as pep_dataset_base from './json-reports/pep-dataset-base.json';
import * as patient_list_template from './json-reports/patient-list-template.json';
import * as patient_list_schedules_template from './json-reports/patient-list-schedules-template.json';
import * as patient_list_frozen_template from './json-reports/patient-list-frozen-template.json';
import * as ever_on_art_aggregate from './json-reports/ever-on-art-aggregate.json';
import * as ever_on_art_disaggregation from './json-reports/ever-on-art-disaggregation.json';
import * as ever_on_art_base from './json-reports/ever-on-art-base.json';
import * as referral_patient_list_template from './json-reports/referral-patient-list-template.json';
import * as referral_dataset_base from './json-reports/referral-dataset-base.json';
import * as referral_aggregate from './json-reports/referral-aggregate.json';
import * as referral_peer_aggregate from './json-reports/referral-peer-aggregate.json';
import * as referral_patient_list_peer_base from './json-reports/referral-peer-base.json';
import * as cdm_dataset_base from './json-reports/cdm/cdm-dataset-base.json';
import * as starting_art_aggregation_age15 from './json-reports/starting-art-aggregation-age15.json';
import * as starting_art_base_age15 from './json-reports/starting-art-base-age15.json';
import * as starting_art_disaggregation_age15 from './json-reports/starting-art-disaggregation-age15.json';

//PMTC RRI
// import * as pmtc_rri_dataset_base from './json-reports/rri/pmtct-rri-dataset-base.json';
import * as pmtct_rri from './json-reports/rri/pmtct-rri.json';
import * as pmtct_rri_cal_hiv_aggregate from './json-reports/rri/pmtct-rri-cal-hiv-aggregate.json';
import * as pmtct_rri_pbfw_aggregate from './json-reports/rri/pmtct-rri-pbfw-aggregate.json';
import * as pmtct_rri_wra_aggregate from './json-reports/rri/pmtct-rri-wra-aggregate.json';
import * as pmtct_rri_hei_aggregate from './json-reports/rri/hei-infant-rri-testing-aggregate.json';
import * as pmtc_rri_hei_dataset_base from './json-reports/rri/hei-infant-rri-testing-base.json';
import * as pmtc_rri_calhiv_dataset_base from './json-reports/rri/pmtct-rri-calhiv-dataset-base.json';
import * as pmtc_rri__pbfw_dataset_base from './json-reports/rri/pmtct-rri-pbfw-dataset-base.json';
import * as pmtct_rri_patient_list_template from './json-reports/rri/pmtct_rri_patient_list_template.json';
import * as pmtc_rri_wra_dataset_base from './json-reports/rri/pmtct-rri-wra-dataset-base.json';

import * as starting_art_aggregation_age_green from './json-reports/starting-art-aggregation-age-green.json';
import * as starting_art_base_age_green from './json-reports/starting-art-base-age-green.json';
import * as starting_art_disaggregation_age_green from './json-reports/starting-art-disaggregation-age-green.json';
import * as starting_art_disaggregation_age_only_green from './json-reports/starting-art-disaggregation-age-only-green.json';
import * as medical_history_dataset_base from './json-reports/medical-history-dataset-base.json';
import * as patint_change_status_tracker_base from './json-reports/patint-change-status-tracker-base.json';
import * as hiv_monthly_summary_dataset_base from './json-reports/hiv-monthly-summary-dataset-base.json';
import * as hiv_monthly_summary_dataset_aggregation from './json-reports/hiv-monthly-summary-aggregate.json';

import * as clinic_comparator_aggregate from './json-reports/clinic-comparator-aggregate.json';
import * as clinic_comparator_base from './json-reports/clinic-comparator-base.json';

import * as dataentry_statistics_aggregate from './json-reports/dataentry-statistics-aggregate.json';
import * as dataentry_statistics_base from './json-reports/dataentry-statistics-base.json';

import * as hiv_summary_aggregate from './json-reports/hiv-summary-aggregate.json';
import * as hiv_summary_base from './json-reports/hiv-summary-base.json';
import * as patient_flow from './json-reports/patient-flow.json';
import * as clinical_art_overview_aggregate from './json-reports/clinical-art-overview-aggregate.json';
import * as clinical_art_overview_base from './json-reports/clinical-art-overview-base.json';
import * as clinical_hiv_comparative_overview_aggregate from './json-reports/clinical-hiv-comparative-overview-aggregate.json';
import * as clinical_hiv_comparative_overview_base from './json-reports/clinical-hiv-comparative-overview-base.json';
import * as daily_has_not_returned_aggregate from './json-reports/daily-has-not-returned-aggregate.json';
import * as daily_has_not_returned_base from './json-reports/daily-has-not-returned-base.json';
import * as daily_has_not_returned_cohort from './json-reports/daily-has-not-returned-cohort.json';
import * as next_drug_pickup_encounter_base from './json-reports/next-drug-pickup-encounter.base.json';
import * as daily_appointments_aggregate from './json-reports/daily-appointments-aggregate.json';
import * as daily_appointments_base from './json-reports/daily-appointments-base.json';
import * as daily_appointment_latest_rtc_cohort_base from './json-reports/daily-appointment-latest-rtc-cohort-base.json';
import * as daily_attendance_aggregate from './json-reports/daily-attendance-aggregate.json';
import * as daily_attendance_base from './json-reports/daily-attendance-base.json';
import * as patint_change_status_tracker_aggregate from './json-reports/patint-change-status-tracker-aggregate.json';
import * as labs_report_aggregate from './json-reports/labs-report-aggregate.json';
import * as labs_report_base from './json-reports/labs-report-base.json';
import * as labs_and_imaging_dataset_base from './json-reports/labs-and-imaging-dataset-base.json';
import * as patients_requiring_viral_load_template from './json-reports/patients-requiring-viral-load-template.json';
import * as clinic_lab_orders_report from './json-reports/clinic-lab-orders-report-base.json';
import * as clinical_reminders_report from './json-reports/clinical-reminder-report.json';

import * as breast_cancer_daily_screening_summary_aggregate from './json-reports/breast-cancer-daily-screening-summary-aggregate.json';
import * as breast_cancer_monthly_screening_summary_aggregate from './json-reports/breast-cancer-monthly-screening-summary-aggregate.json';
import * as breast_cancer_monthly_screening_summary_base from './json-reports/breast-cancer-monthly-screening-summary-base.json';
import * as breast_cancer_patient_list_template from './json-reports/breast-cancer-patient-list-template.json';

import * as lung_cancer_treatment_monthly_summary_aggregate from './json-reports/lung-cancer-treatment-monthly-summary-aggregate.json';
import * as lung_cancer_treatment_daily_summary_aggregate from './json-reports/lung-cancer-treatment-daily-summary-aggregate.json';
import * as lung_cancer_treatment_summary_base from './json-reports/lung-cancer-treatment-summary-base.json';
import * as lung_cancer_treatment_patient_list_template from './json-reports/lung-cancer-treatment-patient-list-template.json';
import * as lung_cancer_treatment_monthly_summary_base from './json-reports/lung-cancer-treatment-monthly-summary-base.json';

import * as cervical_cancer_daily_screening_summary_aggregate from './json-reports/cervical-cancer-daily-screening-summary-aggregate.json';
import * as cervical_cancer_monthly_screening_summary_aggregate from './json-reports/cervical-cancer-monthly-screening-summary-aggregate.json';
import * as cervical_cancer_monthly_screening_summary_base from './json-reports/cervical-cancer-monthly-screening-summary-base.json';

import * as patient_list_with_contacts_template from './json-reports/patient-list-with-contacts-template.json';
import * as enhanced_adherence_hiv_program_aggregate from './json-reports/enhanced-adherence-hiv-program-aggregate.json';
import * as enhanced_adherence_hiv_program_base from './json-reports/enhanced-adherence-hiv-program-base';
import * as patient_program_cohort from './json-reports/patient-program-cohort';
import * as enhanced_adherence_hiv_program_cohort from './json-reports/enhanced-adherence-hiv-program-cohort';

import * as currently_enrolled_patients_base from './json-reports/currently-enrolled-patients.base';
import * as currently_enrolled_patients_aggregate from './json-reports/currently-enrolled-patients-aggregate';
import * as combined_breast_cervical_cancer_daily_screening_summary_aggregate from './json-reports/combined-breast-cervical-cancer-daily-screening-summary-aggregate.json';
import * as combined_breast_cervical_cancer_monthly_screening_summary_aggregate from './json-reports/combined-breast-cervical-cancer-monthly-screening-summary-aggregate.json';
import * as combined_breast_cervical_cancer_monthly_screening_summary_base from './json-reports/combined-breast-cervical-cancer-monthly-screening-summary-base.json';
import * as combined_breast_cervical_cancer_daily_screening_summary_base from './json-reports/combined-breast-cervical-cancer-daily-screening-summary-base.json';
import * as combined_breast_cervical_cancer_patient_list_template from './json-reports/combined-breast-cervical-cancer-patient-list-template.json';

import * as lung_cancer_daily_screening_summary_aggregate from './json-reports/lung-cancer-daily-screening-summary-aggregate.json';
import * as lung_cancer_monthly_screening_summary_aggregate from './json-reports/lung-cancer-monthly-screening-summary-aggregate.json';
import * as lung_cancer_monthly_screening_summary_base from './json-reports/lung-cancer-monthly-screening-summary-base.json';
import * as lung_cancer_patient_list_template from './json-reports/lung-cancer-patient-list-template.json';

import * as differentiated_care_program_aggregate from './json-reports/differentiated-care-program-aggregate.json';
import * as differentiated_care_program_base from './json-reports/differentiated-care-program-base.json';
import * as differentiated_care_weight_dataset from './json-reports/differentiated-care-weight-dataset.json';

// appointment adherence
import * as appointment_adherence from './json-reports/retention-report/appointment-adherence.json';
import * as retention_appointment_adherence_aggregate from './json-reports/retention-appointment-adherence-aggregate';
import * as retention_appointment_adherence_base from './json-reports/retention-appointment-adherence-base.json';
import * as retention_report_patient_list_template from './json-reports/retention-report-patient-list-template.json';
// defaulter tracing
import * as retention_defaulter_tracing_base from './json-reports/retention-defaulter-tracing-base.json';
import * as retention_defaulter_tracing_aggregate from './json-reports/retention-defaulter-tracing-aggregate.json';
// retention visits
import * as retention_visits_base from './json-reports/retention-report-visits-base.json';
import * as retention_visits_aggregate from './json-reports/retention-report-visits-aggregate.json';
import * as retention_intervention_cohort from './json-reports/retention-intervention-cohort.json';
import * as retention_ltfu_base from './json-reports/retention-ltfu-base.json';
import * as retention_ltfu_aggregate from './json-reports/retention-ltfu-aggregate.json';

import * as surge_report_base from './json-reports/surge-report-base.json';
import * as surge_report_aggregate from './json-reports/surge-report-aggregate.json';

import * as surge_daily_report_base from './json-reports/surge-daily-report-base';
import * as surge_daily_report_aggregate from './json-reports/surge-daily-report-aggregate';
import * as surge from './json-reports/surge-report.json';
import * as prep_base_report from './json-reports/prep-base-report.json';
import * as prep_aggregate_report from './json-reports/prep-aggregate-report.json';
import * as prep_dataset_report from './json-reports/prep-dataset-report.json';
import * as ltfu_surge_baseline_report from './json-reports/ltfus-surge-baseline-base.json';
import * as ltfu_surge_baseline_aggregate_report from './json-reports/ltfus-surge-baseline-aggregate.json';
import * as prep_report_patient_list_template from './json-reports/prep-report-patient-list-template.json';
import * as pmtct_rri_report_patient_list_template from './json-reports/rri/pmtct_rri_patient_list_template.json';

import * as hiv_latest_clinical_encounter_date_base from './json-reports/hiv-latest-clinical-encounter-date-base.json';
import * as prep_monthly_summary from './json-reports/prep-monthly-summary.json';
import * as prep_monthly_summary_aggregate_report from './json-reports/prep-monthly-summary-aggregate.json';
import * as prep_monthly_summary_base_report from './json-reports/prep-monthly-summary-base.json';
import * as prep_monthly_populationtype_disaggregation from './json-reports/prep-monthly-population-type-disaggregation.json';
import * as prep_monthly_breastfeeding_disaggregation from './json-reports/prep-monthly-breastfeeding-disaggregation.json';
import * as prep_monthly_pregnancy_disaggregation from './json-reports/prep-monthly-pregnancy-disaggregation.json';
import * as prep_monthly_newly_enrolled_breastfeeding_disaggregation from './json-reports/prep-monthly-newly-enrolled-breastfeeding-disaggregation.json';
import * as prep_monthly_newly_enrolled_pregnancy_disaggregation from './json-reports/prep-monthly-newly-enrolled-pregnancy-disaggregation.json';
import * as prep_latest_clinical_encounter_date_base from './json-reports/prep_latest_clinical_encounter_date_base.json';
import * as prep_initial_encounter_date from './json-reports/prep-initial-encounter-date.json';
import * as prep_clinical_remainder from './json-reports/prep-clinical-reminder-report.json';
import * as moh_408 from './json-reports/moh-408.json';
import * as hei_infant_feeding_aggregate from './json-reports/hei-infant-feeding-aggregate.json';
import * as hei_infant_feeding_base from './json-reports/hei-infant-feeding-base.json';
import * as hei_infant_feeding_no_disaggregation_aggregate from './json-reports/hei-infant-feeding-no-disaggregation-aggregate.json';
import * as hei_infant_feeding_no_disaggregation_base from './json-reports/hei-infant-feeding-no-disaggregation-base.json';
import * as hei_infant_testing_base from './json-reports/hei-infant-testing-base.json';
import * as hei_infant_testing_aggregate from './json-reports/hei-infant-testing-aggregate.json';
import * as hei_retention_pairs_base from './json-reports/hei-retention-pairs-base.json';
import * as hei_retention_pairs_aggregate from './json-reports/hei-retention-pairs-aggregate.json';
import * as hei_mother_base from './json-reports/hei-mother-base.json';
import * as hei_mother_aggregate from './json-reports/hei-mother-aggregate.json';
import * as hei_program_outcome_base from './json-reports/hei-program-outcome-base.json';
import * as hei_program_outcome_aggregate from './json-reports/hei-program-outcome-aggregate.json';
import * as hei_original_cohort_base from './json-reports/hei-original-cohort-base.json';
import * as hei_original_cohort_aggregate from './json-reports/hei-original-cohort-aggregate.json';
import * as hei_unknown_program_outcome_aggregate from './json-reports/hei-unknown-program-outcome-aggregate.json';
import * as hei_unknown_program_outcome_base from './json-reports/hei-unknown-program-outcome-base.json';
import * as hei_report_patient_list_template from './json-reports/hei-report-patient-list-template.json';

import * as patient_gain_loses_base from './json-reports/patient-gain-loses-base.json';
import * as patient_gain_loses_aggregate from './json-reports/patient-gain-loses-aggregate.json';
import * as patient_gain_lose_dataset_1 from './json-reports/patient-gain-lose-dataset-1.json';
import * as patient_gain_lose_dataset_2 from './json-reports/patient-gain-lose-dataset-2.json';

import * as ovc_report from './json-reports/ovc-report.json';
import * as ovc_in_hiv_dataset_base from './json-reports/ovc-in-hiv-dataset-base.json';
import * as ovc_in_hiv_dataset_aggregate from './json-reports/ovc-in-hiv-dataset-aggregate.json';
import * as ovc_in_hei_dataset_base from './json-reports/ovc-in-hei-dataset-base.json';
import * as ovc_in_hei_dataset_aggregate from './json-reports/ovc-in-hei-dataset-aggregate.json';
import * as ovc_patient_list_template from './json-reports/ovc-patient-list-template.json';
import * as ovc_in_hei_patient_list_template from './json-reports/ovc-in-hei-patient-list-template.json';

import * as tb_preventive_ipt_monthly_summary_aggregate from './json-reports/tb-preventive-ipt-monthly-summary-aggregate.json';
import * as tb_preventive_monthly_summary_aggregate from './json-reports/tb-preventive-monthly-summary-aggregate.json';
import * as tb_preventive_dataSet_base from './json-reports/tb-preventive-dataset-base.json';
import * as tb_preventive_report from './json-reports/tb-preventive-report.json';

import * as monthly_gains_losses from './json-reports/gains-and-losses/monthly-gains-and-losses.json';
import * as hiv_monthly_loss_aggregate from './json-reports/hiv-monthly-losses-aggregate.json';
import * as hiv_monthly_loss_base from './json-reports/hiv-monthly-losses-base.json';
import * as hiv_monthly_gains_aggregate from './json-reports/hiv-monthly-gains-aggregate.json';
import * as hiv_monthly_gains_base from './json-reports/hiv-monthly-gains-base.json';
import * as patient_gains_and_losses_patient_list_template from './json-reports/patient-gains-and-losses-patient-list-template.json';

//MOH-412 HIV Cervical Cancer Screening
import * as hiv_cervical_cancer_screening_monthly_report from './json-reports/moh-412/cervical-cancer-screening-monthly-report.json';
import * as hiv_cervical_cancer_screening_monthly_pcf_report from './json-reports/moh-412/cervical-cancer-screening-monthly-pcf-report.json';
import * as hiv_cervical_cancer_screening_monthly_aggregate from './json-reports/hiv-cervical-cancer-screening-monthly-aggregate.json';
import * as hiv_cervical_cancer_screening_monthly_pcf_aggregate from './json-reports/hiv-cervical-cancer-screening-monthly-pcf-aggregate.json';
import * as hiv_cervical_cancer_screening_monthly_base from './json-reports/hiv-cervical-cancer-screening-monthly-base.json';
import * as hiv_cervical_cancer_positive_screening_monthly_aggregate from './json-reports/hiv-cervical-cancer-positive-screening-monthly-aggregate.json';
import * as hiv_cervical_cancer_positive_screening_monthly_pcf_aggregate from './json-reports/hiv-cervical-cancer-positive-screening-monthly-pcf-aggregate.json';
import * as hiv_cervical_cancer_positive_screening_monthly_base from './json-reports/hiv-cervical-cancer-positive-screening-monthly-base.json';
import * as hiv_cervical_cancer_treatment_monthly_aggregate from './json-reports/hiv-cervical-cancer-treatment-monthly-aggregate.json';
import * as hiv_cervical_cancer_treatment_monthly_pcf_aggregate from './json-reports/hiv-cervical-cancer-treatment-monthly-pcf-aggregate.json';
import * as hiv_cervical_cancer_treatment_monthly_base from './json-reports/hiv-cervical-cancer-treatment-monthly-base.json';
import * as hiv_positive_cervical_cancer_screening_monthly_aggregate from './json-reports/hiv-positive-cervical-cancer-screening-monthly-aggregate.json';
import * as hiv_positive_cervical_cancer_screening_monthly_pcf_aggregate from './json-reports/hiv-positive-cervical-cancer-screening-monthly-pcf-aggregate.json';
import * as hiv_positive_cervical_cancer_screening_monthly_base from './json-reports/hiv-positive-cervical-cancer-screening-monthly-base.json';
import * as hiv_cervical_cancer_screening_monthly_main_dataset_aggregate from './json-reports/hiv-cervical-cancer-screening-monthly-main-dataset-aggregate.json';
import * as hiv_cervical_cancer_screening_monthly_main_dataset_pcf_aggregate from './json-reports/hiv-cervical-cancer-screening-monthly-main-dataset-pcf-aggregate.json';
import * as hiv_cervical_cancer_screening_monthly_main_dataset_base from './json-reports/hiv-cervical-cancer-screening-monthly-main-dataset-base.json';
import * as hiv_cervical_cancer_monthly_summary_lesions_base from './json-reports/hiv-cervical-cancer-monthly-summary-lesions-base.json';
import * as hiv_cervical_cancer_monthly_summary_lesions_aggregate from './json-reports/hiv-cervical-cancer-monthly-summary-lesions-aggregate.json';
import * as hiv_cervical_cancer_monthly_summary_lesions_pcf_aggregate from './json-reports/hiv-cervical-cancer-monthly-summary-lesions-pcf-aggregate.json';

import * as defaulter_list_aggregate from './json-reports/defaulter-list-aggregate.json';
import * as defaulter_list_base from './json-reports/defaulter-list-base.json';

// ML Weekly Predictions
import * as ml_weekly_predictions_aggregate from './json-reports/ml-predictions/ml-weekly-predictions-aggregate.json';
import * as ml_weekly_predictions_base from './json-reports/ml-predictions/ml-weekly-predictions-base.json';

//clinic clow report
import * as clinic_flow_provider_statistics_aggregate from './json-reports/clinic-flow-provider-statistics-aggregate.json';
import * as clinic_flow_provider_statistics_base from './json-reports/clinic-flow-provider-statistics-base.json';

// (New) Prep monthly report
import * as eligible_for_prep_aggregate from './json-reports/prep-monthly/disaggregations/eligibility/eligible-for-prep-aggregate.json';
import * as eligible_for_prep_base from './json-reports/prep-monthly/disaggregations/eligibility/eligible-for-prep-base.json';
import * as reasons_for_initiation_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/prep-reasons-for-initiation-aggregate.json';
import * as reasons_for_initiation_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/prep-reasons-for-initiation-base.json';

import * as new_for_prep_aggregate from './json-reports/prep-monthly/disaggregations/new/new-for-prep-aggregate.json';
import * as new_for_prep_base from './json-reports/prep-monthly/disaggregations/new/new-for-prep-base.json';

import * as prep_event_driven_aggregate from './json-reports/prep-monthly/disaggregations/event-driven/prep-event-driven-aggregate.json';
import * as prep_event_driven_base from './json-reports/prep-monthly/disaggregations/event-driven/prep-event-driven-base.json';

import * as restarting_prep_aggregate from './json-reports/prep-monthly/disaggregations/restarting/restarting-prep-aggregate.json';
import * as restarting_prep_base from './json-reports/prep-monthly/disaggregations/restarting/restarting-prep-base.json';

import * as while_on_prep_aggregate from './json-reports/prep-monthly/disaggregations/while-on-prep/while-on-prep-aggregate.json';
import * as while_on_prep_base from './json-reports/prep-monthly/disaggregations/while-on-prep/while-on-prep-base.json';

import * as discounted_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/discontinued-prep-aggregate.json';
import * as discounted_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/discontinued-prep-base.json';

import * as gbv_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/gbv-aggregate.json';
import * as gbv_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/gbv-base.json';

import * as transactional_sex_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/transactional-sex-aggregate.json';
import * as transactional_sex_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/transactional-sex-base.json';

import * as recent_sti_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/recent-sti-aggregate.json';
import * as recent_sti_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/recent-sti-base.json';

import * as recurrent_use_of_pep_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/recurrent-use-of-pep-aggregate.json';
import * as recurrent_use_of_pep_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/recurrent-use-of-pep-base.json';

import * as inconsistent_or_no_condom_use_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/inconsistent-or-no-condom-use-aggregate.json';
import * as inconsistent_or_no_condom_use_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/inconsistent-or-no-condom-use-base.json';

import * as other_reasons_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/other-reasons-aggregate.json';
import * as other_reasons_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/other-reasons-base.json';

import * as shared_needles_prep_aggregate from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/shared-needles-aggregate.json';
import * as shared_needles_prep_base from './json-reports/prep-monthly/disaggregations/reasons_for_initiation/shared-needles-base.json';

import * as tested_hiv_positive_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/tested-positive-aggregate.json';
import * as tested_hiv_positive_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/tested-positive-base.json';

import * as low_risk_for_hiv_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/low-risk-for-hiv-aggregate.json';
import * as low_risk_for_hiv_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/low-risk-for-hiv-base.json';

import * as prep_side_effects_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/prep-side-effects-aggregate.json';
import * as prep_side_effects_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/prep-side-effects-base.json';

import * as non_adherence_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/non-adherence-aggregate.json';
import * as non_adherence_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/non-adherence-base.json';

import * as viral_suppression_of_hiv_positive_partner_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/viral-suppression-of-hiv-positive-partner-aggregate.json';
import * as viral_suppression_of_hiv_positive_partner_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/viral-suppression-of-hiv-positive-partner-base.json';

import * as too_many_hiv_tests_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/too-many-hiv-tests-aggregate.json';
import * as too_many_hiv_tests_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/too-many-hiv-tests-base.json';

import * as partner_refusal_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/partner-refusal-aggregate.json';
import * as partner_refusal_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/partner-refusal-base.json';

import * as partner_violence_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/partner-violence-aggregate.json';
import * as partner_violence_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/partner-violence-base.json';

import * as died_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/died-aggregate.json';
import * as died_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/died-base.json';

import * as transfer_outs_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/transfer-outs-aggregate.json';
import * as transfer_outs_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/transfer-outs-base.json';

import * as missed_drug_pickups_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/missed-drug-pickups-aggregate.json';
import * as missed_drug_pickups_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/missed-drug-pickups-base.json';

import * as any_other_reason_prep_aggregate from './json-reports/prep-monthly/disaggregations/discontinued/any-other-reason-aggregate.json';
import * as any_other_reason_prep_base from './json-reports/prep-monthly/disaggregations/discontinued/any-other-reason-base.json';

import * as prep_monthly_report from './json-reports/prep-monthly/prep-report.json';

//covid 19 report
import * as patient_list_covid_template from './json-reports/patient-list-covid-template.json';
import * as covid_19_summary_aggregate from './json-reports/covid-19-summary-report-aggregate.json';
import * as covid_19_summary_base from './json-reports/covid-19-summary-report-base.json';
import * as covid_19_cumulative_summary_aggregate from './json-reports/covid19-cumulative-summary-report-aggregate.json';
import * as covid_19_cumulative_summary_base from './json-reports/covid19-cumulative-summary-report-base.json';
import * as on_art_15_and_above_aggregate from './json-reports/hiv-monthly-on-art-15-and-above-report-aggregate.json';
import * as on_art_15_and_above_base from './json-reports/hiv-monthly-on-art-15-and-above-report-base.json';
import * as covid_19_monthly_report from './json-reports/covid-19/covid-19-monthly-report.json';
import * as hiv_monthly_not_screened_for_covid_aggregate from './json-reports/hiv-monthly-not-screened-for-covid-aggregate.json';
import * as hiv_monthly_not_screened_for_covid_base from './json-reports/hiv-monthly-not-screened-for-covid-base.json';

//tx-ml report
import * as txml_aggregate_report from './json-reports/tx-reports/tx-ml/tx-ml-report-aggregate.json';
import * as txml_rst_report_aggregate from './json-reports/tx-reports/tx-ml/tx-ml-rst-report-aggregate.json';
import * as txml_to_report_aggregate from './json-reports/tx-reports/tx-ml/tx-ml-to-report-aggregate.json';
import * as txml_iitabove6_report_aggregate from './json-reports/tx-reports/tx-ml/tx-ml-iitabove6-report-aggregate.json';
import * as txml_iit35_report_aggregate from './json-reports/tx-reports/tx-ml/tx-ml-iit35-report-aggregate.json';
import * as txml_iitless3_report_aggregate from './json-reports/tx-reports/tx-ml/tx-ml-iitless3-report-aggregate.json';
import * as txml_base_report from './json-reports/tx-reports/tx-ml/tx-ml-report-base.json';
import * as txml_rst_report_base from './json-reports/tx-reports/tx-ml/tx-ml-rst-report-base.json';
import * as txml_to_report_base from './json-reports/tx-reports/tx-ml/tx-ml-to-report-base.json';
import * as txml_iitabove6_report_base from './json-reports/tx-reports/tx-ml/tx-ml-iitabove6-report-base.json';
import * as txml_iit35_report_base from './json-reports/tx-reports/tx-ml/tx-ml-iit35-report-base.json';
import * as txml_iitless3_report_base from './json-reports/tx-reports/tx-ml/tx-ml-iitless3-report-base.json';
import * as patient_list_txml_template from './json-reports/tx-reports/tx-ml/patient-list-txml-template.json';
import * as txml_summary from './json-reports/txml-summary.json';

//tx-new report
import * as txnew_aggregate_report from './json-reports/tx-reports/tx-new/tx-new-report-aggregate.json';
import * as txnew_base_report from './json-reports/tx-reports/tx-new/tx-new-report-base.json';
import * as txnew_summary from './json-reports/txnew-summary.json';

//tx-curr report
import * as txcurr_aggregate_report from './json-reports/tx-reports/tx-curr/tx-curr-report-aggregate.json';
import * as txcurr_base_report from './json-reports/tx-reports/tx-curr/tx-curr-report-base.json';
import * as txcurr_summary from './json-reports/txcurr-summary.json';

//tx-mmd report
import * as tx1mms_aggregate_report from './json-reports/tx-reports/tx-mmd/tx-1mms-report-aggregate.json';
import * as tx1mms_base_report from './json-reports/tx-reports/tx-mmd/tx-1mms-report-base.json';
import * as tx2mms_aggregate_report from './json-reports/tx-reports/tx-mmd/tx-2mms-report-aggregate.json';
import * as tx2mms_base_report from './json-reports/tx-reports/tx-mmd/tx-2mms-report-base.json';
import * as tx3mmd_aggregate_report from './json-reports/tx-reports/tx-mmd/tx-3mmd-report-aggregate.json';
import * as tx3mmd_base_report from './json-reports/tx-reports/tx-mmd/tx-3mmd-report-base.json';
import * as tx4mmd_aggregate_report from './json-reports/tx-reports/tx-mmd/tx-4mmd-report-aggregate.json';
import * as tx4mmd_base_report from './json-reports/tx-reports/tx-mmd/tx-4mmd-report-base.json';
import * as tx5mmd_aggregate_report from './json-reports/tx-reports/tx-mmd/tx-5mmd-report-aggregate.json';
import * as tx5mmd_base_report from './json-reports/tx-reports/tx-mmd/tx-5mmd-report-base.json';
import * as tx6mmd_aggregate_report from './json-reports/tx-reports/tx-mmd/tx-6mmd-report-aggregate.json';
import * as tx6mmd_base_report from './json-reports/tx-reports/tx-mmd/tx-6mmd-report-base.json';
import * as txmmd_summary from './json-reports/txmmd-summary.json';

//tx-rtt report
import * as txrtt_aggregate_report from './json-reports/tx-reports/tx-rtt/tx-rtt-report-aggregate.json';
import * as txrtt_base_report from './json-reports/tx-reports/tx-rtt/tx-rtt-report-base.json';
import * as txrtt_summary from './json-reports/txrtt-summary.json';

//case surveillance - new case
import * as newcase_aggregate_report from './json-reports/case-surveillance/new-case/new-case-aggregate.json';
import * as newcase_base_report from './json-reports/case-surveillance/new-case/new-case-base.json';

//case surveillance - linked case
import * as linkedCase_aggregate_report from './json-reports/case-surveillance/linked-case/linked-case-aggregate.json';
import * as linkedCase_base_report from './json-reports/case-surveillance/linked-case/linked-case-base.json';

//case surveillance - at-risk-pbfw case
import * as atRiskPbfw_aggregate_report from './json-reports/case-surveillance/at-risk-pbfw/at-risk-pbfw-aggregate.json';
import * as atRiskPbfw_base_report from './json-reports/case-surveillance/at-risk-pbfw/at-risk-pbfw-base.json';

//case surveillance - prep linked
import * as prepLinked_aggregate_report from './json-reports/case-surveillance/prep-linked/prep-linked-aggregate.json';
import * as prepLinked_base_report from './json-reports/case-surveillance/prep-linked/prep-linked-base.json';

//case surveillance - eligible for vl
import * as eligibleForVl_aggregate_report from './json-reports/case-surveillance/eligible-for-vl/eligible-for-vl-aggregate.json';
import * as eligibleForVl_base_report from './json-reports/case-surveillance/eligible-for-vl/eligible-for-vl-base.json';

//case surveillance - eligible for vl no order
import * as eligibleForVlNoOrder_aggregate_report from './json-reports/case-surveillance/eligible-for-vl-no-order/eligible-for-vl-no-order-aggregate.json';
import * as eligibleForVlNoOrder_base_report from './json-reports/case-surveillance/eligible-for-vl-no-order/eligible-for-vl-no-order-base.json';

//case surveillance - hei without pcr
import * as heiWithoutPcr_aggregate_report from './json-reports/case-surveillance/hei-without-pcr/hei-without-pcr-aggregate.json';
import * as heiWithoutPcr_base_report from './json-reports/case-surveillance/hei-without-pcr/hei-without-pcr-base.json';

//case surveillance - hei without final outcome
import * as heiWithoutFinalOutcome_aggregate_report from './json-reports/case-surveillance/hei-without-final-outcome/hei-without-final-outcome-aggregate.json';
import * as heiWithoutFinalOutcome_base_report from './json-reports/case-surveillance/hei-without-final-outcome/hei-without-final-outcome-base.json';

// case surveillance - hei 24 months
import * as hei24months_aggregate_report from './json-reports/case-surveillance/hei-24-months/hei-24-months-aggregate.json';
import * as hei24months_base_report from './json-reports/case-surveillance/hei-24-months/hei-24-months-base.json';

//case surveillance - hei 6 to 8 weeks
import * as hei6to8weeks_aggregate_report from './json-reports/case-surveillance/hei-6-8-weeks/hei-6-8-weeks-aggregate.json';
import * as hei6to8weeks_base_report from './json-reports/case-surveillance/hei-6-8-weeks/hei-6-8-weeks-base.json';

//case surveillance - summary
import * as caseSuveillance_summary from './json-reports/case-surveillance/summaries/case-surveillance.json';
import * as cs_patient_list_template from './json-reports/case-surveillance/summaries/case-surveillance-patient-list.json';

//DQA - DPR (Kenya DPR 2026 RoC) report
import * as dpr_cohort_base from './json-reports/dqa/dpr/dpr-cohort-base.json';
import * as dpr_encounter_base from './json-reports/dqa/dpr/dpr-encounter-base.json';
import * as dpr_encounter_summary_base from './json-reports/dqa/dpr/dpr-encounter-summary-base.json';
import * as dpr_lookups_base from './json-reports/dqa/dpr/dpr-lookups-base.json';
import * as dpr_status_base from './json-reports/dqa/dpr/dpr-status-base.json';
import * as dpr_flags_base from './json-reports/dqa/dpr/dpr-flags-base.json';
import * as dpr_aggregate from './json-reports/dqa/dpr/dpr-aggregate.json';
import * as dpr_report from './json-reports/dqa/dpr/summaries/dpr-report.json';

//plhiv-ncd report
import * as plhiv_ncd_v2_monthly_report from './json-reports/plhiv-ncd-v2-reports/plhiv-ncd-v2-report.json';

import * as htn_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/hypertensive/htn-base.json';
import * as htn_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/hypertensive/htn-aggregate.json';

import * as dm_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/diabetic/dm-base.json';
import * as dm_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/diabetic/dm-aggregate.json';

import * as mh_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/mh-base.json';
import * as mh_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/mh-aggregate.json';

import * as dep_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/depressive-base.json';
import * as dep_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/depressive-aggregate.json';

import * as anx_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/anxiety-base.json';
import * as anx_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/anxiety-aggregate.json';

import * as bip_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/bipolar-and-related-mh-base.json';
import * as bip_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/bipolar-and-related-mh-aggregate.json';

import * as per_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/personality-mh-base.json';
import * as per_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/personality-mh-aggregate.json';

import * as fed_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/feeding-and-eating-mh-base.json';
import * as fed_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/feeding-and-eating-mh-aggregate.json';

import * as ocd_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/ocd-base.json';
import * as ocd_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/ocd-aggregate.json';

import * as genMD_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/general-mental-disorder-base.json';
import * as genMD_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/general-mental-disorder-aggregate.json';

import * as stMD_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/status-sub-total-base.json';
import * as stMD_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/status-sub-total-aggregate.json';

import * as totMD_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/total-mh-base.json';
import * as totMD_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/mental-health-disorder/total-mh-aggregate.json';

import * as cvd_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/cardiovascular-disease/cvd-base.json';
import * as cvd_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/cardiovascular-disease/cvd-aggregate.json';

import * as neu_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/neurological-disease/neuro-base.json';
import * as neu_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/neurological-disease/neuro-aggregate.json';

import * as rhe_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/rheumatologic-disease/rheu-base.json';
import * as rhe_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/rheumatologic-disease/rheu-aggregate.json';

import * as kd_plhiv_base from './json-reports/plhiv-ncd-v2-reports/disaggregations/kidney-disease/kd-base.json';
import * as kd_plhiv_aggregate from './json-reports/plhiv-ncd-v2-reports/disaggregations/kidney-disease/kd-aggregate.json';
//ahd report
import * as ahd_monthly_summary from './json-reports/ahd_reports/ahd-monthly.json';
import * as ahd_monthly_aggregate from './json-reports/ahd_reports/ahd-monthly-aggregate.json';
import * as ahd_cohort_monthly_aggregate from './json-reports/ahd_reports/ahd-cohort-monthly-aggregate.json';
import * as ahd_monthly_dataset_base from './json-reports/ahd_reports/ahd-monthly-dataset-base.json';
import * as ahd_cohort_monthly_dataset_base from './json-reports/ahd_reports/ahd-cohort-monthly-dataset-base.json';
import * as ahd_monthly_patient_list_template from './json-reports/ahd_reports/ahd_monthly_patient_list_template_post.json';
import * as ml_summary_aggregate from './json-reports/ml-predictions/ml-summary.json';
import * as high_risk_client_aggregate from './json-reports/ml-predictions/aggregations/high-risk/high-risk-aggregate.json';
import * as high_risk_client_base from './json-reports/ml-predictions/aggregations/high-risk/high-risk-dataset-base.json';
import * as high_risk_client_contacted_aggregate from './json-reports/ml-predictions/aggregations/high-risk-contacted/high-risk-contacted-aggregate.json';
import * as high_risk_client_contacted_base from './json-reports/ml-predictions/aggregations/high-risk-contacted/high-risk-contacted-base.json';
import * as home_follow_up_aggregate from './json-reports/ml-predictions/aggregations/home-follow-up/home-follow-up-aggregate.json';
import * as home_follow_up_base from './json-reports/ml-predictions/aggregations/home-follow-up/home-follow-up-base.json';
import * as phone_follow_up_aggregate from './json-reports/ml-predictions/aggregations/phone-follow-up/phone-follow-up-aggragate.json';
import * as phone_follow_up_base from './json-reports/ml-predictions/aggregations/phone-follow-up/phone-follow-up-base.json';
import * as successful_contact_attempt_aggregate from './json-reports/ml-predictions/aggregations/successful-contact/successful-contact-aggregate.json';
import * as successful_contact_attempt_base from './json-reports/ml-predictions/aggregations/successful-contact/successfull-contact-base.json';
import * as successful_contact_kept_appointment_aggregate from './json-reports/ml-predictions/aggregations/successful_contact_kept_appintment/successful_contact_kept_appintment-aggregate.json';
import * as successful_contact_kept_appointment_base from './json-reports/ml-predictions/aggregations/successful_contact_kept_appintment/successful_contact_kept_appintment-base.json';
import * as successful_contact_missed_appointment_aggregate from './json-reports/ml-predictions/aggregations/successful-contact-attempt-missed-appointment/successful-contact-attempt-missed-appointment-aggregate.json';
import * as successful_contact_missed_appointment_base from './json-reports/ml-predictions/aggregations/successful-contact-attempt-missed-appointment/successful-contact-attempt-missed-appointment-base.json';
import * as unsuccessful_contact_attempts_aggregate from './json-reports/ml-predictions/aggregations/unsuccessful_contact_attempts/unsuccessful_contact_attempts_aggregate.json';
import * as unsuccessful_contact_attempts_base from './json-reports/ml-predictions/aggregations/unsuccessful_contact_attempts/unsuccessful_contact_attempts_base.json';
import * as no_contact_attempt_aggregate from './json-reports/ml-predictions/aggregations/no_contact_attempts/no_contact_attempts_aggregate.json';
import * as no_contact_attempt_base from './json-reports/ml-predictions/aggregations/no_contact_attempts/no_contact_attempts_base.json';
import * as no_contact_attempt_kept_appointment_aggregate from './json-reports/ml-predictions/aggregations/no_contact_kept_appointment/no_contact_kept_appointment_aggregate.json';
import * as no_contact_attempt_kept_appointment_base from './json-reports/ml-predictions/aggregations/no_contact_kept_appointment/no_contact_kept_appointment_base.json';
import * as rescheduled_aggregate from './json-reports/ml-predictions/aggregations/rescheduled_appointment/rescheduled_appointment_aggregate.json';
import * as rescheduled_base from './json-reports/ml-predictions/aggregations/rescheduled_appointment/rescheduled_appointment_base.json';
import * as unsuccessful_contact_attempts_kept_appointment_aggregate from './json-reports/ml-predictions/aggregations/unsuccessful_kept_appointment/unsuccessful_kept_appointment_aggregate.json';
import * as unsuccessful_contact_attempts_kept_appointment_base from './json-reports/ml-predictions/aggregations/unsuccessful_kept_appointment/unsuccessful_kept_appointment_base.json';
import * as moh_report from './json-reports/moh-731-report/731-summary.json';
import * as anc_731_aggregate_aggregate from './json-reports/moh-731-report/aggregations/731-anc-aggregate.json';
import * as anc_731_aggregate_base from './json-reports/moh-731-report/aggregations/731-anc-base.json';
import * as established_aggregate from './json-reports/moh-731-report/aggregations/established-aggregate.json';
import * as established_base from './json-reports/moh-731-report/aggregations/established-base.json';
import * as nutrition_731_aggregate from './json-reports/moh-731-report/aggregations/731-nutrition-aggregate.json';
import * as nutrition_731_base from './json-reports/moh-731-report/aggregations/731-nutrition-base.json';
import * as on_art_731_aggregate from './json-reports/moh-731-report/aggregations/731-on-art-aggregate.json';
import * as on_art_731_base from './json-reports/moh-731-report/aggregations/731-on-art-base.json';
import * as positives_731_aggregate from './json-reports/moh-731-report/aggregations/731-positives-aggregate.json';
import * as positives_731_base from './json-reports/moh-731-report/aggregations/731-positives-base.json';
import * as post_exposure_731_aggregate from './json-reports/moh-731-report/aggregations/731-post-exposure-aggregate.json';
import * as post_exposure_731_base from './json-reports/moh-731-report/aggregations/731-post-exposure-base.json';
import * as prep_731_aggregate from './json-reports/moh-731-report/aggregations/731-prep-aggregate.json';
import * as prep_731_base from './json-reports/moh-731-report/aggregations/731-prep-base.json';
import * as start_art_731_aggregate from './json-reports/moh-731-report/aggregations/731-start-art-aggregate.json';
import * as start_art_731_base from './json-reports/moh-731-report/aggregations/731-start-art-base.json';
import * as tb_731_aggregate from './json-reports/moh-731-report/aggregations/731-tb-screen-aggregate.json';
import * as tb_731_base from './json-reports/moh-731-report/aggregations/731-tb-screen-base.json';
import * as hiv_setting_731_aggregate from './json-reports/moh-731-report/aggregations/731-hiv-test-setting-aggregate.json';
import * as hiv_setting_731_base from './json-reports/moh-731-report/aggregations/731-hiv-test-setting-base.json';
import * as tpt_aggregate from './json-reports/moh-731-report/aggregations/731-tpt-aggregate.json';
import * as tpt_base from './json-reports/moh-731-report/aggregations/731-tpt-base.json';
import * as breast_feeding_731_aggregate from './json-reports/moh-731-report/aggregations/731-breast-feeding-aggregate.json';
import * as breast_feeding_731_base from './json-reports/moh-731-report/aggregations/731-breast-feeding-base.json';
import * as maternal_haart_731_aggregate from './json-reports/moh-731-report/aggregations/731-maternal-haart-aggregate.json';
import * as maternal_haart_731_base from './json-reports/moh-731-report/aggregations/731-maternal-haart-base.json';
import * as ayp_731_aggregate from './json-reports/moh-731-report/aggregations/731-ayp-aggregate.json';
import * as ayp_731_base from './json-reports/moh-731-report/aggregations/731-ayp-base.json';
import * as infant_prophylaxis_731_aggregate from './json-reports/moh-731-report/aggregations/731-infant-arv-aggregate.json';
import * as infant_prophylaxis_731_base from './json-reports/moh-731-report/aggregations/731-infant-arv-base.json';
import * as hbv_anc_731_aggregate from './json-reports/moh-731-report/aggregations/731-hbv-anc-aggregate.json';
import * as hbv_anc_731_base from './json-reports/moh-731-report/aggregations/731-hbv-anc-base.json';
import * as community_facility_aggregate from './json-reports/moh-731-report/aggregations/community-facility-aggregate.json';
import * as community_facility_base from './json-reports/moh-731-report/aggregations/community-facility-base.json';
import * as tb_aggregate from './json-reports/moh-731-report/aggregations/731-tb-aggregate.json';
import * as tb_base from './json-reports/moh-731-report/aggregations/731-tb-base.json';
import * as tb_screen__less_15_aggregate from './json-reports/moh-731-report/aggregations/tb-screen-less-15-aggregate.json';
import * as tb_screen__less_15_base from './json-reports/moh-731-report/aggregations/tb-screen-less-15-base.json';
import * as nutrition_mam_aggregate from './json-reports/moh-731-report/aggregations/nutrition-mam-aggregate.json';
import * as nutrition_mam_base from './json-reports/moh-731-report/aggregations/nutrition-mam-base.json';
import * as patient_list_template_731 from './json-reports/731-patient-list-template.json';

//service queue report

import * as service_queue_daily_aggregate from './json-reports/service-queue-daily-aggregate.json';
import * as service_queue_daily_base from './json-reports/service-queue-daily-base.json';
import * as service_queue_patient_list_template from './json-reports/service-queue-patient-list-template.json';

//lab 706 blood chemistry report
import * as lab_706_base from './json-reports/lab-706-base.json';
import * as lab_706_aggregate from './json-reports/lab-706-aggregate.json';
import * as lab_706_patient_list_template from './json-reports/lab-706-patient-list-template.json';
import * as moh_706_report from './json-reports/moh-706/moh-706-report.json';

//moh 505 report
import * as moh_505_base from './json-reports/moh-505/moh-505-report-base.json';
import * as moh_505_disaggregation from './json-reports/moh-505/aggregations/moh-505-report-disaggregation.json';
import * as moh_505_report from './json-reports/moh-505/moh-505-report.json';

import * as moh_710_report from './json-reports/moh-710/710-summary.json';
import * as immunization_aggregate from './json-reports/moh-710/aggregations/immunization-aggregate.json';
import * as immunization_base from './json-reports/moh-710/aggregations/immunization-base.json';
import * as moh_711_report from './json-reports/moh-711/711-summary.json';
import * as anc_711_aggregate from './json-reports/moh-711/aggregations/anc-aggregate.json';
import * as anc_711_base from './json-reports/moh-711/aggregations/anc-base.json';
import * as family_planning_711_aggregate from './json-reports/moh-711/aggregations/family-planning-aggregate.json';
import * as family_planning_711_base from './json-reports/moh-711/aggregations/family-planning-base.json';
import * as gbv_711_aggregate from './json-reports/moh-711/aggregations/gbvAggregate.json';
import * as gbv_711_base from './json-reports/moh-711/aggregations/gbvBase.json';
import * as maternity_711_aggregate from './json-reports/moh-711/aggregations/maternity-aggregate.json';
import * as maternity_711_base from './json-reports/moh-711/aggregations/maternity-base.json';
import * as cervical_cancer_711_aggregate from './json-reports/moh-711/aggregations/cervical-cancer-aggregate.json';
import * as cervical_cancer_711_base from './json-reports/moh-711/aggregations/cervical-cancer-base.json';
import * as pnc_711_aggregate from './json-reports/moh-711/aggregations/pnc-aggregate.json';
import * as pnc_711_base from './json-reports/moh-711/aggregations/pnc-base.json';
import * as social_work_711_aggregate from './json-reports/moh-711/aggregations/social-work-aggregate.json';
import * as social_work_711_base from './json-reports/moh-711/aggregations/social-work-base.json';
import * as tb_screening_711_aggregate from './json-reports/moh-711/aggregations/tb-screening-aggreagate.json';
import * as tb_screening_711_base from './json-reports/moh-711/aggregations/tb-screening-base.json';
import * as chanis_711_aggregate from './json-reports/moh-711/aggregations/chanis-aggregate.json';
import * as chanis_711_base from './json-reports/moh-711/aggregations/chanis-base.json';
import * as moh_717_report from './json-reports/moh-717/moh-717-summary.json';
import * as general_outpatient_717_aggregate from './json-reports/moh-717/aggregations/general-outpatient-aggregate.json';
import * as general_outpatient_under_5_717_aggregate from './json-reports/moh-717/aggregations/general-outpatient-under-5-aggregate.json';
import * as general_outpatient_717_base from './json-reports/moh-717/aggregations/general-outpatient-base.json';
import * as special_clinics_717_aggregate from './json-reports/moh-717/aggregations/special-clinics-aggregate.json';
import * as special_clinics_717_base from './json-reports/moh-717/aggregations/special-clinics-base.json';
import * as mch_fp_717_aggregate from './json-reports/moh-717/aggregations/mch-fp-aggregate.json';
import * as mch_fp_717_base from './json-reports/moh-717/aggregations/mch-fp-base.json';
import * as dental_717_aggregate from './json-reports/moh-717/aggregations/dental-aggregate.json';
import * as dental_717_base from './json-reports/moh-717/aggregations/dental-base.json';
import * as dental_extractions_717_aggregate from './json-reports/moh-717/aggregations/dental-extractions-aggregate.json';
import * as dental_extractions_717_base from './json-reports/moh-717/aggregations/dental-extractions-base.json';
import * as other_services_717_aggregate from './json-reports/moh-717/aggregations/other-services-aggregate.json';
import * as other_services_717_base from './json-reports/moh-717/aggregations/other-services-base.json';
import * as other_services_procedure_717_aggregate from './json-reports/moh-717/aggregations/other-services-procedure-aggregate.json';
import * as other_services_procedure_717_base from './json-reports/moh-717/aggregations/other-services-procedure-base.json';
import * as inpatient_services_717_aggregate from './json-reports/moh-717/aggregations/inpatient-aggregate.json';
import * as inpatient_services_717_base from './json-reports/moh-717/aggregations/inpatient-base.json';
import * as maternity_717_aggregate from './json-reports/moh-717/aggregations/maternity-aggregate.json';
import * as maternity_717_base from './json-reports/moh-717/aggregations/maternity-base.json';
import * as operations_717_aggregate from './json-reports/moh-717/aggregations/operations-aggregate.json';
import * as operations_717_base from './json-reports/moh-717/aggregations/operations-base.json';
import * as orthopaedic_trauma_717_aggregate from './json-reports/moh-717/aggregations/orthopaedic-trauma-aggregate.json';
import * as orthopaedic_trauma_717_base from './json-reports/moh-717/aggregations/orthopaedic-trauma-base.json';
import * as orthopaedic_removal_717_aggregate from './json-reports/moh-717/aggregations/orthopaedic-removal-aggregate.json';
import * as orthopaedic_removal_717_base from './json-reports/moh-717/aggregations/orthopaedic-removal-base.json';
import * as special_services_717_aggregate from './json-reports/moh-717/aggregations/special-services-aggregate.json';
import * as special_services_717_base from './json-reports/moh-717/aggregations/special-services-base.json';
import * as pharmacy_717_aggregate from './json-reports/moh-717/aggregations/pharmacy-aggreagate.json';
import * as pharmacy_717_base from './json-reports/moh-717/aggregations/pharmacy-base.json';
import * as mortuary_717_aggregate from './json-reports/moh-717/aggregations/mortuary-aggregate.json';
import * as mortuary_717_base from './json-reports/moh-717/aggregations/mortuary-base.json';
import * as medical_records_717_aggregate from './json-reports/moh-717/aggregations/medical-records-aggregate.json';
import * as medical_records_717_base from './json-reports/moh-717/aggregations/medical-records-base.json';
import * as tetanus_710_aggregate from './json-reports/moh-710/aggregations/tetanus-aggregate.json';
import * as tetanus_710_base from './json-reports/moh-710/aggregations/tetanus-base.json';
// MOH-745 Report
import * as moh_745_report from './json-reports/moh-745/moh-745-report.json';
import * as moh_745_cervical_cancer_screening_age_visit_type_disaggregate from './json-reports/moh-745/moh-745-cervical-cancer-screening-age-visit-type-disaggregate.json';
import * as moh_745_cervicalCancer_screening_main_datasetBase from './json-reports/moh-745/moh-745-cervical-cancer-screening-main-dataset-base.json';
import * as moh_745_cervical_cancer_screening_aggregate from './json-reports/moh-745/moh-745-cervical-cancer-screening-aggregate.json';
import * as moh_745_cervical_cancer_treatment_monthly_dis_aggregate from './json-reports/moh-745/moh-745-cervical-cancer-treatment-monthly-diasaggregate.json';
import * as moh_745_cervical_cancer_treatment_monthly_base from './json-reports/moh-745/moh-745-cervical-cancer-treatment-monthly-base.json';
import * as moh_745_cervical_cancer_treatment_monthly_aggregate from './json-reports/moh-745/moh-745-cervical-cancer-treatment-monthly-aggregate.json';

import * as moh_705a_report from './json-reports/moh-705/moh-705a-summary.json';
import * as moh_705a_aggregate from './json-reports/moh-705/moh-705a-aggregate.json';
import * as moh_705a_base from './json-reports/moh-705/moh-705a-base.json';
import * as moh_705b_report from './json-reports/moh-705/moh-705b-summary.json';
import * as moh_705b_aggregate from './json-reports/moh-705/moh-705b-aggregate.json';
import * as moh_705b_base from './json-reports/moh-705/moh-705b-base.json';

// moh740 report
import * as moh_740_report from './json-reports/moh-740/moh-740-report.json';
import * as diabetes_and_hypertention_comprehensive_care_report_disaggregation from './json-reports/moh-740/json-reports/diabetes-and-hypertention-comprehensive-care-disaggregate.json';
import * as diabetes_and_hypertention_comprehensive_care_report_base from './json-reports/moh-740/json-reports/diabetes-and-hypertention-comprehensive-care-base.json';
import * as diabetes_type_1_age_gender_disaggregation from './json-reports/moh-740/json-reports/diabetes-type-1-age-gender-disaggregate.json';
import * as diabetes_type_1_age_base from './json-reports/moh-740/json-reports/diabetes-type-1-age-base.json';
import * as diabetes_type_2_age_gender_disaggregation from './json-reports/moh-740/json-reports/diabetes-type-2-age-gender-disaggregate.json';
import * as diabetes_type_2_age_base from './json-reports/moh-740/json-reports/diabetes-type-2-age-base.json';
import * as hypertention_age_base from './json-reports/moh-740/json-reports/hypertention-age-base.json';
import * as hypertention_type_age_gender_disaggregation from './json-reports/moh-740/json-reports/hypertention-age-gender-disagreggation.json';
import * as hypertention_type_age_disaggregation from './json-reports/moh-740/json-reports/hypertention-age-disagreggation.json';
import * as moh_740_patient_list_template from './json-reports/moh-740/moh-740-patient-list-template.json';
import * as moh_740_report_aggregation from './json-reports/moh-740/json-reports/moh-740-report-aggregate.json';
import * as moh_740_report_base from './json-reports/moh-740/json-reports/moh-740-report-base.json';
import * as diabetes_type_1_age_disaggregation from './json-reports/moh-740/json-reports/diabetes-type-1-age-disaggregate.json';
import * as diabetes_type_2_age_disaggregation from './json-reports/moh-740/json-reports/diabetes-type-2-age-disaggregate.json';
import * as diabetes_gestational_gender_disaggregation from './json-reports/moh-740/json-reports/diabetes-gestational-gender-disaggregate.json';
import * as diabetes_gestational_base from './json-reports/moh-740/json-reports/diabetes-gestational-base.json';

import * as moh_645_report from './json-reports/moh-645/moh-645-report.json';
import * as moh_645_monthly_aggregate from './json-reports/moh-645/moh-645-monthly-aggregate.json';
import * as moh_645_activity_base from './json-reports/moh-645/moh-645-activity-base.json';
import * as moh_645_diagnostics_aggregate from './json-reports/moh-645/moh-645-diagnostics-aggregate.json';
import * as moh_645_diagnostics_base from './json-reports/moh-645/moh-645-diagnostics-base.json';
import * as moh_645_patient_list_template from './json-reports/moh-645/moh-645-patient-list-template.json';

import * as moh_643_report from './json-reports/moh-643/moh-643-report.json';
import * as moh_643_monthly_aggregate from './json-reports/moh-643/moh-643-monthly-aggregate.json';
import * as moh_643_tests_base from './json-reports/moh-643/moh-643-tests-base.json';
import * as moh_643_patient_list_template from './json-reports/moh-643/moh-643-patient-list-template.json';

import * as moh_705a_patient_list_template from './json-reports/moh-705/moh-705A-patient-list-template.json';
import * as moh_705b_patient_list_template from './json-reports/moh-705/moh-705B-patient-list-template.json';
import * as moh_209_patient_list_template from './json-reports/moh-209/moh-209-patient-list-template.json';
import * as moh_333_patient_list_template from './json-reports/moh-711/moh-333-patient-list-template.json';
import * as moh_405_patient_list_template from './json-reports/moh-711/moh-405-patient-list-template.json';
import * as moh_406_patient_list_template from './json-reports/moh-711/moh-406-patient-list-template.json';
import * as moh_511_patient_list_template from './json-reports/moh-711/moh-511-patient-list-template.json';
import * as moh_412_patient_list_template from './json-reports/moh-745/old/moh-412-patient-list-template.json';

//new moh 731 report
import * as moh_731_report_summary from './json-reports/moh-731/731-summary.json';
// MOH 731 (Ver. July 2023): service/moh-731/ver-2023
import * as moh_731_v2023_hiv_test_encounters from '../../service/moh-731/ver-2023/hiv-tests/hiv-test-encounters.json';
import * as moh_731_v2023_hiv_test_days from '../../service/moh-731/ver-2023/hiv-tests/hiv-test-days.json';
import * as moh_731_v2023_hiv_tests_base from '../../service/moh-731/ver-2023/hiv-tests/hiv-tests-base.json';
import * as moh_731_v2023_hiv_tests_aggregate from '../../service/moh-731/ver-2023/hiv-tests/hiv-tests-aggregate.json';
import * as moh_731_v2023_hiv_tests_patient_list_template from '../../service/moh-731/ver-2023/hiv-tests/hiv-tests-patient-list-template.json';
import * as moh_731_v2023_hbv_screening from '../../service/moh-731/ver-2023/hiv-tests/hbv-screening.json';
import * as moh_731_v2023_hbv_screening_aggregate from '../../service/moh-731/ver-2023/hbv-screening/hbv-screening-aggregate.json';
import * as moh_731_v2023_anc_hbv_encounters from '../../service/moh-731/ver-2023/hbv-screening/anc-hbv-encounters.json';
import * as moh_731_v2023_anc_hbv_days from '../../service/moh-731/ver-2023/hbv-screening/anc-hbv-days.json';
import * as moh_731_v2023_anc_hbv_base from '../../service/moh-731/ver-2023/hbv-screening/anc-hbv-base.json';
import * as moh_731_v2023_anc_hbv_patient_list_template from '../../service/moh-731/ver-2023/hbv-screening/anc-hbv-patient-list-template.json';
import * as moh_731_v2023_pep_encounters from '../../service/moh-731/ver-2023/pep/pep-encounters.json';
import * as moh_731_v2023_pep_days from '../../service/moh-731/ver-2023/pep/pep-days.json';
import * as moh_731_v2023_pep_base from '../../service/moh-731/ver-2023/pep/pep-base.json';
import * as moh_731_v2023_pep_aggregate from '../../service/moh-731/ver-2023/pep/pep-aggregate.json';
import * as moh_731_v2023_pep_patient_list_template from '../../service/moh-731/ver-2023/pep/pep-patient-list-template.json';
import * as moh_731_v2023_nutrition_encounters from '../../service/moh-731/ver-2023/nutrition/nutrition-encounters.json';
import * as moh_731_v2023_nutrition_latest from '../../service/moh-731/ver-2023/nutrition/nutrition-latest.json';
import * as moh_731_v2023_nutrition_base from '../../service/moh-731/ver-2023/nutrition/nutrition-base.json';
import * as moh_731_v2023_nutrition_aggregate from '../../service/moh-731/ver-2023/nutrition/nutrition-aggregate.json';
import * as moh_731_v2023_nutrition_patient_list_template from '../../service/moh-731/ver-2023/nutrition/nutrition-patient-list-template.json';
import * as moh_731_v2023_moh_362_test_groups from '../../service/moh-731/ver-2023/moh-362-register/test-groups.json';
import * as moh_731_v2023_moh_362_tests from '../../service/moh-731/ver-2023/moh-362-register/tests.json';
import * as moh_731_v2023_moh_362_encounter_obs from '../../service/moh-731/ver-2023/moh-362-register/encounter-obs.json';
import * as moh_731_v2023_moh_362_base from '../../service/moh-731/ver-2023/moh-362-register/moh-362-base.json';
import * as moh_731_v2023_moh_267_base from '../../service/moh-731/ver-2023/moh-267-register/moh-267-base.json';
import * as tb_presumptive_base from '../../service/tb-presumptive-register/tb-presumptive-base.json';
import * as tb_presumptive_encounter_obs from '../../service/tb-presumptive-register/tb-presumptive-encounter-obs.json';
import * as moh_731_v2023_moh_729b_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-base.json';
import * as moh_731_v2023_moh_729b_art_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-art-base.json';
import * as moh_731_v2023_moh_729b_prep_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-prep-base.json';
import * as moh_731_v2023_moh_729b_pep_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-pep-base.json';
import * as moh_731_v2023_moh_729b_pep_signature from '../../service/moh-731/ver-2023/moh-729b/moh-729b-pep-signature.json';
import * as moh_731_v2023_moh_729b_pep_meds from '../../service/moh-731/ver-2023/moh-729b/moh-729b-pep-meds.json';
import * as moh_731_v2023_moh_729b_hbv_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-hbv-base.json';
import * as moh_731_v2023_moh_729b_tpt_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-tpt-base.json';
import * as moh_731_v2023_moh_729b_cm_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-cm-base.json';
import * as moh_731_v2023_moh_729b_cm_encounters from '../../service/moh-731/ver-2023/moh-729b/moh-729b-cm-encounters.json';
import * as moh_731_v2023_moh_729b_prophylaxis_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-prophylaxis-base.json';
import * as moh_731_v2023_moh_729b_prophylaxis_encounters from '../../service/moh-731/ver-2023/moh-729b/moh-729b-prophylaxis-encounters.json';
import * as moh_731_v2023_moh_729b_infant_base from '../../service/moh-731/ver-2023/moh-729b/moh-729b-infant-base.json';
import * as moh_731_v2023_moh_729b_infant_encounters from '../../service/moh-731/ver-2023/moh-729b/moh-729b-infant-encounters.json';
import * as care_and_treatment_base from '../../service/care-and-treatment/care-and-treatment-base.json';
import * as care_and_treatment_aggregate from '../../service/care-and-treatment/care-and-treatment-aggregate.json';
import * as care_and_treatment_patient_list from '../../service/care-and-treatment/care-and-treatment-patient-list.json';
import * as care_and_treatment_page from '../../service/care-and-treatment/care-and-treatment-page.json';
import * as presumptive_tb_encounters from '../../service/tb-registers/presumptive-tb/presumptive-tb-encounters.json';
import * as presumptive_tb_base from '../../service/tb-registers/presumptive-tb/presumptive-tb-base.json';
import * as moh_731_v2023_art_monthly_base from '../../service/moh-731/ver-2023/art/art-monthly-base.json';
import * as moh_731_v2023_starting_art_aggregate from '../../service/moh-731/ver-2023/art/starting-art-aggregate.json';
import * as moh_731_v2023_currently_on_art_aggregate from '../../service/moh-731/ver-2023/art/currently-on-art-aggregate.json';
import * as moh_731_v2023_art_patient_list_template from '../../service/moh-731/ver-2023/art/art-patient-list-template.json';
import * as moh_731_v2023_tb_screen_under_15_aggregate from '../../service/moh-731/ver-2023/tb-tpt-dsd/tb-screen-under-15-aggregate.json';
import * as moh_731_v2023_tb_screen_under_15_base from '../../service/moh-731/ver-2023/tb-tpt-dsd/tb-screen-under-15-base.json';
import * as moh_731_v2023_tb_screen_15_plus_aggregate from '../../service/moh-731/ver-2023/tb-tpt-dsd/tb-screen-15-plus-aggregate.json';
import * as moh_731_v2023_tb_screen_15_plus_base from '../../service/moh-731/ver-2023/tb-tpt-dsd/tb-screen-15-plus-base.json';
import * as moh_731_v2023_starting_tpt_aggregate from '../../service/moh-731/ver-2023/tb-tpt-dsd/starting-tpt-aggregate.json';
import * as moh_731_v2023_starting_tpt_base from '../../service/moh-731/ver-2023/tb-tpt-dsd/starting-tpt-base.json';
import * as moh_731_v2023_dsd_established_aggregate from '../../service/moh-731/ver-2023/tb-tpt-dsd/dsd-established-aggregate.json';
import * as moh_731_v2023_dsd_established_base from '../../service/moh-731/ver-2023/tb-tpt-dsd/dsd-established-base.json';
import * as moh_731_v2023_dsd_community_facility_aggregate from '../../service/moh-731/ver-2023/tb-tpt-dsd/dsd-community-facility-aggregate.json';
import * as moh_731_v2023_dsd_community_facility_base from '../../service/moh-731/ver-2023/tb-tpt-dsd/dsd-community-facility-base.json';
import * as moh_731_v2023_dsd_latest_obs from '../../service/moh-731/ver-2023/tb-tpt-dsd/dsd-latest-obs.json';
import * as moh_731_v2023_tb_dsd_patient_list_template from '../../service/moh-731/ver-2023/tb-tpt-dsd/tb-dsd-patient-list-template.json';
import * as moh_731_v2023_hiv_positive_results_aggregate from '../../service/moh-731/ver-2023/hiv-positive-results/hiv-positive-results-aggregate.json';
import * as moh_731_v2023_maternal_hiv_testing_aggregate from '../../service/moh-731/ver-2023/maternal-hiv-testing/maternal-hiv-testing-aggregate.json';
import * as moh_731_v2023_maternal_hiv_positive_results_aggregate from '../../service/moh-731/ver-2023/maternal-hiv-positive-results/maternal-hiv-positive-results-aggregate.json';
import * as moh_731_v2023_prep_encounters from '../../service/moh-731/ver-2023/prep/prep-encounters.json';
import * as moh_731_v2023_prep_latest_per_day from '../../service/moh-731/ver-2023/prep/prep-latest-per-day.json';
import * as moh_731_v2023_prep_latest_initial from '../../service/moh-731/ver-2023/prep/prep-latest-initial.json';
import * as moh_731_v2023_prep_visits_base from '../../service/moh-731/ver-2023/prep/prep-visits-base.json';
import * as moh_731_v2023_prep_initiated_aggregate from '../../service/moh-731/ver-2023/prep/prep-initiated-aggregate.json';
import * as moh_731_v2023_prep_sti_aggregate from '../../service/moh-731/ver-2023/prep/prep-sti-aggregate.json';
import * as moh_731_v2023_prep_seroconverted_aggregate from '../../service/moh-731/ver-2023/prep/prep-seroconverted-aggregate.json';
import * as moh_731_v2023_anc_known_positive_encounters from '../../service/moh-731/ver-2023/known-positive-anc/anc-known-positive-encounters.json';
import * as moh_731_v2023_anc_known_positive_base from '../../service/moh-731/ver-2023/known-positive-anc/anc-known-positive-base.json';
import * as moh_731_v2023_anc_known_positive_aggregate from '../../service/moh-731/ver-2023/known-positive-anc/anc-known-positive-aggregate.json';
import * as moh_731_v2023_anc_known_positive_patient_list_template from '../../service/moh-731/ver-2023/known-positive-anc/anc-known-positive-patient-list-template.json';
import * as moh_731_v2023_maternal_haart_aggregate from '../../service/moh-731/ver-2023/maternal-haart/maternal-haart-aggregate.json';
import * as moh_731_v2023_maternal_haart_start_aggregate from '../../service/moh-731/ver-2023/maternal-haart/maternal-haart-start-aggregate.json';
import * as moh_731_v2023_agyw_known_positive_aggregate from '../../service/moh-731/ver-2023/agyw/agyw-known-positive-aggregate.json';
import * as moh_731_v2023_agyw_tests_aggregate from '../../service/moh-731/ver-2023/agyw/agyw-tests-aggregate.json';
import * as moh_731_v2023_hiv_positive_mother_encounters from '../../service/moh-731/ver-2023/infant-prophylaxis/hiv-positive-mother-encounters.json';
import * as moh_731_v2023_hiv_positive_mother_days from '../../service/moh-731/ver-2023/infant-prophylaxis/hiv-positive-mother-days.json';
import * as moh_731_v2023_hiv_positive_mothers_base from '../../service/moh-731/ver-2023/infant-prophylaxis/hiv-positive-mothers-base.json';
import * as moh_731_v2023_infant_prophylaxis_aggregate from '../../service/moh-731/ver-2023/infant-prophylaxis/infant-prophylaxis-aggregate.json';
import * as moh_731_v2023_hiv_positive_mothers_patient_list_template from '../../service/moh-731/ver-2023/infant-prophylaxis/hiv-positive-mothers-patient-list-template.json';
import * as moh_731_v2023_hei_feeding_encounters from '../../service/moh-731/ver-2023/infant-feeding/hei-feeding-encounters.json';
import * as moh_731_v2023_hei_feeding_base from '../../service/moh-731/ver-2023/infant-feeding/hei-feeding-base.json';
import * as moh_731_v2023_infant_feeding_aggregate from '../../service/moh-731/ver-2023/infant-feeding/infant-feeding-aggregate.json';
import * as moh_731_v2023_hei_feeding_patient_list_template from '../../service/moh-731/ver-2023/infant-feeding/hei-feeding-patient-list-template.json';
import * as moh_731_v2023_prep_patient_list_template from '../../service/moh-731/ver-2023/prep/prep-patient-list-template.json';
import * as tb_aggregate3x from './json-reports/moh-731/aggregations/731-tb-aggregate.json';
import * as tb_base3x from './json-reports/moh-731/aggregations/731-tb-base.json';
import * as moh_366_patient_list_template from './json-reports/moh-731/moh-366-patient-list.json';
import * as prep_patient_list_template from './json-reports/moh-731/prep-patient-list.json';
import * as claims_summary_base from './json-reports/claims-summary/claims-summary-base.json';
import * as claims_summary_aggregate from './json-reports/claims-summary/claims-summary-aggregate.json';
import * as claims_summary_patient_list_template from './json-reports/claims-summary/claim-summary-patient-list-template.json';
import * as claims_summary from './json-reports/claims-summary/claims-summary.json';

// MOH 706 report
import * as lab_706_base from './json-reports/lab-706-base.json';
import * as lab_706_aggregate from './json-reports/lab-706-aggregate.json';
import * as lab_706_patient_list from './json-reports/lab-706-patient-list.json';

// MOH 505 report
import * as moh_505_report from './json-reports/moh-505/moh-505-report.json';
import * as moh_505_base from './json-reports/moh-505/moh-505-report-base.json';
import * as moh_505_disaggregation from './json-reports/moh-505/aggregations/moh-505-report-disaggregation.json';
import * as moh_505_patient_list from './json-reports/moh-505/moh-505-patient-list-template.json';

import * as moh_510_patient_list_template from './json-reports/moh-710/moh-510-patient-list.json';
import * as moh_512_patient_list_template from './json-reports/moh-711/moh-512-patient-list-template.json';
import * as tb_patient_list_template from './json-reports/moh-711/tb-patient-list-template.json';
import * as moh_413_patient_list_template from './json-reports/moh-710/moh-413-patient-list.json';

import * as hpv_710_agregate from './json-reports/moh-710/aggregations/hpv-aggregate.json';
import * as hpv_710_base from './json-reports/moh-710/aggregations/hpv-base.json';
import * as moh_407_patient_list_template from './json-reports/moh-711/moh-407-patient-list-template.json';

import * as moh_733_report from './json-reports/moh-733/moh-733-summary.json';
import * as client_category_733_aggregate from './json-reports/moh-733/aggregations/client-category-aggregate.json';
import * as client_category_733_base from './json-reports/moh-733/aggregations/client-category-base.json';
import * as nutrition_intervention_733_aggregate from './json-reports/moh-733/aggregations/nutrition-intervention-aggregate.json';
import * as nutrition_intervention_733_base from './json-reports/moh-733/aggregations/nutrition-intervention-base.json';
import * as nutrition_status_733_aggregate from './json-reports/moh-733/aggregations/nutrition-status-aggregate.json';
import * as nutrition_status_733_base from './json-reports/moh-733/aggregations/nutrition-status-base.json';
import * as pregnant_breastfeeding_733_aggregate from './json-reports/moh-733/aggregations/pregnant-breastfeeding-aggregate.json';
import * as pregnant_breastfeeding_733_base from './json-reports/moh-733/aggregations/pregnant-breastfeeding-base.json';
import * as treatment_outcome_733_aggregate from './json-reports/moh-733/aggregations/treatment-outcome-aggregate.json';
import * as treatment_outcome_733_base from './json-reports/moh-733/aggregations/treatment-outcome-base.json';
import * as moh_733_patient_list_template from './json-reports/moh-733/moh-733-patient-list-template.json';

export class BaseMysqlReport {
  constructor(reportName, params) {
    this.reportName = reportName;
    this.params = params;
  }

  generateReport() {
    // 1. Fetch report schema
    // 2. Generate report sql using json2sql
    // 3. Execute sql statement using sql generator
    const that = this;
    return new Promise((resolve, error) => {
      // fetch reports
      that
        .fetchReportSchema(that.reportName)
        .then((reportSchemas) => {
          that.reportSchemas = reportSchemas;
          if (that.params && that.params.pruneUnusedJoins) {
            that.pruneUnusedJoins(that.reportSchemas);
          }
          // generate query
          that
            .generateReportQuery(that.reportSchemas, that.params)
            .then((sqlQuery) => {
              // allow user to use 'null' as parameter values
              sqlQuery = sqlQuery.replace(/\'null\'/g, 'null');

              that.reportQuery = sqlQuery;
              // run query
              console.log('Query', sqlQuery);
              that
                .executeReportQuery(that.reportQuery)
                .then((result) => {
                  return that.transFormResults(that.reportSchemas, result);
                })
                .then((results) => {
                  that.queryResults = results;

                  resolve({
                    schemas: that.reportSchemas,
                    sqlQuery: that.reportQuery,
                    results: that.queryResults
                  });
                })
                .catch((err) => {
                  error(err);
                });
            })
            .catch((err) => {
              error(err);
            });
        })
        .catch((err) => {
          error(err);
        });
    });
  }

  fetchReportSchema(reportName, version) {
    return new Promise((resolve, reject) => {
      switch (reportName) {
        case 'MOH-731-greencard':
          resolve({
            main: this.cloneJsonSchema(moh_731_greencard)
          });
          break;
        case 'MOH-731-bluecard':
          resolve({
            main: this.cloneJsonSchema(moh_731_bluecard)
          });
          break;
        case 'MOH-731-2023':
          resolve({
            main: this.cloneJsonSchema(moh_731_2023)
          });
          break;
        case 'Moh7312023Section3Aggregation':
          resolve({
            main: this.cloneJsonSchema(moh_731_2023_section3),
            Moh7312023SetBase: this.cloneJsonSchema(moh_731_2023_base)
          });
          break;
        case 'moh-731-2023-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(moh_731_2023_pl_template)
          });
          break;
        case 'Moh7312023Section3PatientList':
          resolve({
            main: this.cloneJsonSchema(moh_731_2023_section3_pl),
            Moh7312023PatientListBase: this.cloneJsonSchema(
              moh_731_2023_pl_base
            )
          });
          break;
        case 'Moh7312023NutritionAggregation':
          resolve({
            main: this.cloneJsonSchema(moh_731_2023_nutrition),
            Moh7312023NutritionBase: this.cloneJsonSchema(
              moh_731_2023_nutrition_base
            )
          });
          break;
        case 'patient-list-template':
          resolve({
            main: this.cloneJsonSchema(patient_list_template) //patient_list_frozen_template
          });
          break;
        case 'patient-list-frozen-template':
          resolve({
            main: this.cloneJsonSchema(patient_list_frozen_template) //patient_list_frozen_template
          });
          break;
        case 'patient-list-schedules-template':
          resolve({
            main: this.cloneJsonSchema(patient_list_schedules_template)
          });
          break;
        case 'patient-list-with-contacts-template':
          resolve({
            main: this.cloneJsonSchema(patient_list_with_contacts_template)
          });
          break;
        case 'patient-list-covid-template':
          resolve({
            main: this.cloneJsonSchema(patient_list_covid_template)
          });
          break;
        case 'prep-report-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(prep_report_patient_list_template)
          });
          break;
        case 'pmtct-rri-report-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(pmtct_rri_report_patient_list_template)
          });
          break;
        case 'mainDatasetAggregate':
          resolve({
            main: this.cloneJsonSchema(main_dataset_aggregate),
            mainDataSetBase: this.cloneJsonSchema(main_dataset_base)
          });
          break;
        case 'mainDatasetAggregateBlueCard':
          resolve({
            main: this.cloneJsonSchema(main_dataset_aggregate_blue_card),
            mainDataSetBaseBlueCard: this.cloneJsonSchema(
              main_dataset_base_blue_card
            )
          });
          break;
        case 'regimenDataSetAggregate':
          resolve({
            main: this.cloneJsonSchema(regimen_dataset_aggregate),
            regimenDataSetbase: this.cloneJsonSchema(regimen_dataset_base)
          });
          break;
        case 'retentionDataSetAggregate':
          resolve({
            main: this.cloneJsonSchema(retention_dataset_aggregate),
            retentionDataSetbase: this.cloneJsonSchema(retention_dataset_base)
          });
          break;
        case 'mainDatasetAggregateAgeDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              main_dataset_aggregate_age_disaggregation
            ),
            mainDataSetBase: this.cloneJsonSchema(main_dataset_base)
          });
          break;
        case 'mainDatasetAggregateNoDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              main_dataset_aggregate_no_disaggregation
            ),
            mainDataSetBase: this.cloneJsonSchema(main_dataset_base)
          });
          break;
        case 'mainDatasetAggregateAge15Disaggregation':
          resolve({
            main: this.cloneJsonSchema(
              main_dataset_aggregate_age15_disaggregation
            ),
            mainDataSetBaseAge15: this.cloneJsonSchema(main_dataset_base_age15)
          });
          break;
        case 'mainDatasetAggregateAge18Disaggregation':
          resolve({
            main: this.cloneJsonSchema(
              main_dataset_aggregate_age18_disaggregation
            ),
            mainDataSetBaseAge18: this.cloneJsonSchema(main_dataset_base_age18)
          });
          break;
        case 'pepDatasetAggregate':
          resolve({
            main: this.cloneJsonSchema(pep_dataset_aggregate),
            pepDataSetbase: this.cloneJsonSchema(pep_dataset_base)
          });
          break;
        case 'hivMonthlySummaryReportAggregate':
          resolve({
            main: this.cloneJsonSchema(hiv_monthly_summary_dataset_aggregation),
            hivMonthlySummaryDataSetBase: this.cloneJsonSchema(
              hiv_monthly_summary_dataset_base
            )
          });
          break;
        case 'clinicComparatorAggregate':
          resolve({
            main: this.cloneJsonSchema(clinic_comparator_aggregate),
            clinicComparatorBase: this.cloneJsonSchema(clinic_comparator_base)
          });
          break;
        case 'dataEntryStatisticsAggregate':
          resolve({
            main: this.cloneJsonSchema(dataentry_statistics_aggregate),
            dataEntryStatistics: this.cloneJsonSchema(dataentry_statistics_base)
          });
          break;
        case 'hivSummaryBaseAggregate':
          resolve({
            main: this.cloneJsonSchema(hiv_summary_aggregate),
            hivSummaryBase: this.cloneJsonSchema(hiv_summary_base)
          });
          break;
        case 'patientFlow':
          resolve({
            main: this.cloneJsonSchema(patient_flow)
          });
          break;
        case 'clinicHivComparativeOverviewAggregate':
          resolve({
            main: this.cloneJsonSchema(
              clinical_hiv_comparative_overview_aggregate
            ),
            clinicHivComparativeOverviewBase: this.cloneJsonSchema(
              clinical_hiv_comparative_overview_base
            )
          });
          break;
        case 'clinicalArtOverviewAggregeate':
          resolve({
            main: this.cloneJsonSchema(clinical_art_overview_aggregate),
            clinicalArtOverviewBase: this.cloneJsonSchema(
              clinical_art_overview_base
            )
          });
          break;
        case 'dailyAppointmentsAggregate':
          resolve({
            main: this.cloneJsonSchema(daily_appointments_aggregate),
            dailyAppointmentsBase: this.cloneJsonSchema(
              daily_appointments_base
            ),
            dailyAppointmentlatestRtcCohortBase: this.cloneJsonSchema(
              daily_appointment_latest_rtc_cohort_base
            )
          });
          break;
        case 'dailyAttendanceAggregate':
          resolve({
            main: this.cloneJsonSchema(daily_attendance_aggregate),
            dailyAttendanceBase: this.cloneJsonSchema(daily_attendance_base)
          });
          break;
        case 'dailyHasNotReturnedAggregate':
          resolve({
            main: this.cloneJsonSchema(daily_has_not_returned_aggregate),
            dailyHasNotReturnedBase: this.cloneJsonSchema(
              daily_has_not_returned_base
            ),
            dailyHasNotReturnedCohort: this.cloneJsonSchema(
              daily_has_not_returned_cohort
            ),
            nextDrugPickupEncounterBase: this.cloneJsonSchema(
              next_drug_pickup_encounter_base
            )
          });
          break;
        case 'dailyHasNotReturnedCohort':
          resolve({
            main: this.cloneJsonSchema(daily_has_not_returned_cohort)
          });
          break;
        case 'patintChangeStatusTrackerAggregate':
          resolve({
            main: this.cloneJsonSchema(patint_change_status_tracker_aggregate),
            patintChangeStatusTrackerDataSetbase: this.cloneJsonSchema(
              patint_change_status_tracker_base
            )
          });
          break;
        case 'everOnARTAggregate':
          resolve({
            main: this.cloneJsonSchema(ever_on_art_aggregate),
            everOnARTBase: this.cloneJsonSchema(ever_on_art_base)
          });
          break;
        case 'everOnARTDisaggregation':
          resolve({
            main: this.cloneJsonSchema(ever_on_art_disaggregation),
            everOnARTBase: this.cloneJsonSchema(ever_on_art_base)
          });
          break;
        case 'referral-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(referral_patient_list_template)
          });
          break;
        case 'patients-requiring-viral-load-template':
          resolve({
            main: this.cloneJsonSchema(patients_requiring_viral_load_template)
          });
          break;
        case 'referralAggregate':
          resolve({
            main: this.cloneJsonSchema(referral_aggregate),
            referralDatasetbase: this.cloneJsonSchema(referral_dataset_base)
          });
          break;
        case 'referral-patient-peer-navigator-list':
          resolve({
            main: this.cloneJsonSchema(referral_peer_aggregate),
            referralDatasetbase: this.cloneJsonSchema(
              referral_patient_list_peer_base
            )
          });
          break;
        case 'StartingARTAggregationAge15':
          resolve({
            main: this.cloneJsonSchema(starting_art_aggregation_age15),
            StartingARTSetBaseAge15: this.cloneJsonSchema(
              starting_art_base_age15
            )
          });
          break;
        case 'StartingARTDisaggregationAge15':
          resolve({
            main: this.cloneJsonSchema(starting_art_disaggregation_age15),
            StartingARTSetBaseAge15: this.cloneJsonSchema(
              starting_art_base_age15
            )
          });
          break;
        case 'StartingARTAggregationAgeGreen':
          resolve({
            main: this.cloneJsonSchema(starting_art_aggregation_age_green),
            StartingARTSetBaseAgeGreen: this.cloneJsonSchema(
              starting_art_base_age_green
            )
          });
          break;
        case 'StartingARTDisaggregationAgeGreen':
          resolve({
            main: this.cloneJsonSchema(starting_art_disaggregation_age_green),
            StartingARTSetBaseAgeGreen: this.cloneJsonSchema(
              starting_art_base_age_green
            )
          });
          break;
        case 'StartingARTDisaggregationAgeOnlyGreen':
          resolve({
            main: this.cloneJsonSchema(
              starting_art_disaggregation_age_only_green
            ),
            StartingARTSetBaseAgeGreen: this.cloneJsonSchema(
              starting_art_base_age_green
            )
          });
        case 'medicalHistoryReport':
          resolve({
            main: this.cloneJsonSchema(medical_history_dataset_base)
          });
          break;
        case 'breastCancerDailySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              breast_cancer_daily_screening_summary_aggregate
            ),
            breastCancerMonthlySummaryBase: this.cloneJsonSchema(
              breast_cancer_monthly_screening_summary_base
            )
          });
        case 'breastCancerMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              breast_cancer_monthly_screening_summary_aggregate
            ),
            breastCancerMonthlySummaryBase: this.cloneJsonSchema(
              breast_cancer_monthly_screening_summary_base
            )
          });
          break;
        case 'lungCancerTreatmentMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              lung_cancer_treatment_monthly_summary_aggregate
            ),
            lungCancerTreatmentMonthlySummaryBase: this.cloneJsonSchema(
              lung_cancer_treatment_monthly_summary_base
            )
          });
          break;
        case 'lungCancerTreatmentDailySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              lung_cancer_treatment_daily_summary_aggregate
            ),
            lungCancerTreatmentSummaryBase: this.cloneJsonSchema(
              lung_cancer_treatment_summary_base
            )
          });
          break;
        case 'lung_cancer_treatment_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(
              lung_cancer_treatment_patient_list_template
            )
          });
          break;
        case 'combinedBreastCervicalCancerDailySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              combined_breast_cervical_cancer_daily_screening_summary_aggregate
            ),
            combinedBreastCervicalCancerDailySummaryBase: this.cloneJsonSchema(
              combined_breast_cervical_cancer_daily_screening_summary_base
            )
          });
        case 'combinedBreastCervicalCancerMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              combined_breast_cervical_cancer_monthly_screening_summary_aggregate
            ),
            combinedBreastCervicalCancerMonthlySummaryBase: this.cloneJsonSchema(
              combined_breast_cervical_cancer_monthly_screening_summary_base
            )
          });
          break;
        case 'breast_cancer_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(breast_cancer_patient_list_template)
          });
          break;
        case 'combined_breast_cervical_cancer_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(
              combined_breast_cervical_cancer_patient_list_template
            )
          });
          break;
        case 'cervicalCancerDailySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              cervical_cancer_daily_screening_summary_aggregate
            ),
            cervicalCancerMonthlyReportBase: this.cloneJsonSchema(
              cervical_cancer_monthly_screening_summary_base
            )
          });
        case 'cervicalCancerMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              cervical_cancer_monthly_screening_summary_aggregate
            ),
            cervicalCancerMonthlyReportBase: this.cloneJsonSchema(
              cervical_cancer_monthly_screening_summary_base
            )
          });
          break;

        case 'lungCancerDailySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              lung_cancer_daily_screening_summary_aggregate
            ),
            lungCancerMonthlySummaryBase: this.cloneJsonSchema(
              lung_cancer_monthly_screening_summary_base
            )
          });
        case 'lungCancerMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              lung_cancer_monthly_screening_summary_aggregate
            ),
            lungCancerMonthlySummaryBase: this.cloneJsonSchema(
              lung_cancer_monthly_screening_summary_base
            )
          });
          break;
        case 'lung_cancer_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(lung_cancer_patient_list_template)
          });
          break;

        case 'labsReportAggregate':
          resolve({
            main: this.cloneJsonSchema(labs_report_aggregate),
            labsReportBase: this.cloneJsonSchema(labs_report_base)
          });
          break;
        case 'patients-requiring-viral-load-template':
          resolve({
            main: this.cloneJsonSchema(patients_requiring_viral_load_template)
          });
          break;
        case 'clinicLabOrdersReport':
          resolve({
            main: this.cloneJsonSchema(clinic_lab_orders_report)
          });
          break;
        case 'cdmPatientSummary':
          resolve({
            main: this.cloneJsonSchema(cdm_dataset_base)
          });
          break;
        // PMTCT-RRI
        case 'pmtct_rri_aggregate_summary':
          resolve({
            main: this.cloneJsonSchema(pmtct_rri)
          });
          break;
        case 'pmtctrripatientlisttemplate':
          resolve({
            main: this.cloneJsonSchema(pmtct_rri_patient_list_template)
          });
          break;
        case 'pmtctRriCalhivAggregate':
          resolve({
            main: this.cloneJsonSchema(pmtct_rri_cal_hiv_aggregate),
            pmtctRriCalhivDataSetBase: this.cloneJsonSchema(
              pmtc_rri_calhiv_dataset_base
            )
          });
          break;

        case 'pmtctRriPbfwAggregate':
          resolve({
            main: this.cloneJsonSchema(pmtct_rri_pbfw_aggregate),
            pmtctRriPbfwDataSetBase: this.cloneJsonSchema(
              pmtc_rri__pbfw_dataset_base
            )
          });
          break;

        case 'pmtctRriWraAggregate':
          resolve({
            main: this.cloneJsonSchema(pmtct_rri_wra_aggregate),
            pmtctRriWraDataSetBase: this.cloneJsonSchema(
              pmtc_rri_wra_dataset_base
            )
          });
          break;
        case 'pmtctRriHeiAggregate':
          resolve({
            main: this.cloneJsonSchema(pmtct_rri_hei_aggregate),
            heiInfantRriTestingBase: this.cloneJsonSchema(
              pmtc_rri_hei_dataset_base
            )
          });
          break;
        case 'clinicalReminderReport':
          resolve({
            main: this.cloneJsonSchema(clinical_reminders_report),
            flatLabsAndImagingDataSetbase: this.cloneJsonSchema(
              labs_and_imaging_dataset_base
            )
          });
          break;
        case 'enhancedAdherenceHIVProgramAggregate':
          resolve({
            main: this.cloneJsonSchema(
              enhanced_adherence_hiv_program_aggregate
            ),
            enhancedAdherenceHIVProgramBase: this.cloneJsonSchema(
              enhanced_adherence_hiv_program_base
            ),
            patientProgramCohort: this.cloneJsonSchema(patient_program_cohort),
            enhancedAdherenceHIVProgramCohort: this.cloneJsonSchema(
              enhanced_adherence_hiv_program_cohort
            ),
            hivLatestClinicalEncounterDateBase: this.cloneJsonSchema(
              hiv_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'currentlyEnrolledPatientsAggregate':
          resolve({
            main: this.cloneJsonSchema(currently_enrolled_patients_aggregate),
            currentlyEnrolledPatientsBase: this.cloneJsonSchema(
              currently_enrolled_patients_base
            )
          });
          break;
        case 'differentiatedCareProgramAggregate':
          resolve({
            main: this.cloneJsonSchema(differentiated_care_program_aggregate),
            differentiatedCareProgramBase: this.cloneJsonSchema(
              differentiated_care_program_base
            ),
            hivLatestClinicalEncounterDateBase: this.cloneJsonSchema(
              hiv_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'surgeReport':
          resolve({
            main: this.cloneJsonSchema(surge_report_aggregate),
            surgeReport: this.cloneJsonSchema(surge_report_base)
          });
          break;
        case 'surgeDailyReport':
          resolve({
            main: this.cloneJsonSchema(surge_daily_report_aggregate),
            surgeDailyReport: this.cloneJsonSchema(surge_daily_report_base)
          });
          break;
        case 'prepReport':
          resolve({
            main: this.cloneJsonSchema(prep_aggregate_report),
            prepBaseReport: this.cloneJsonSchema(prep_base_report),
            prepDatasetReport: this.cloneJsonSchema(prep_dataset_report)
          });
          break;
        case 'ahd-monthly-summary':
          resolve({
            main: this.cloneJsonSchema(ahd_monthly_summary)
          });
          break;
        case 'ahdMonthlySummaryReport':
          resolve({
            main: this.cloneJsonSchema(ahd_monthly_summary),
            ahdMonthlyDataSetBase: this.cloneJsonSchema(
              ahd_monthly_dataset_base
            )
          });
          break;
        case 'ahd-monthly-report-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(ahd_monthly_patient_list_template)
          });
          break;
        case 'ahdMonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(ahd_monthly_aggregate),
            ahdMonthlyDataSetBase: this.cloneJsonSchema(
              ahd_monthly_dataset_base
            )
          });
          break;
        case 'ahdCohortMonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(ahd_cohort_monthly_aggregate),
            ahdCohortMonthlyDataSetBase: this.cloneJsonSchema(
              ahd_cohort_monthly_dataset_base
            )
          });
          break;
        case 'surgeBaselineReport':
          resolve({
            main: this.cloneJsonSchema(ltfu_surge_baseline_aggregate_report),
            surgeBaselineReport: this.cloneJsonSchema(
              ltfu_surge_baseline_report
            )
          });
          break;
        case 'surge':
          resolve({
            main: this.cloneJsonSchema(surge)
          });
          break;
        case 'retention-report':
          resolve({
            main: this.cloneJsonSchema(appointment_adherence)
          });
          break;
        case 'retentionAppointmentAdherenceAggregate':
          resolve({
            main: this.cloneJsonSchema(
              retention_appointment_adherence_aggregate
            ),
            retentionAppointmentAdherenceBase: this.cloneJsonSchema(
              retention_appointment_adherence_base
            )
          });
          break;
        case 'retentionDefaulterTracingAggregate':
          resolve({
            main: this.cloneJsonSchema(retention_defaulter_tracing_aggregate),
            retentionDefaulterTracingBase: this.cloneJsonSchema(
              retention_defaulter_tracing_base
            )
          });
          break;
        case 'retentionVisitsAggregate':
          resolve({
            main: this.cloneJsonSchema(retention_visits_aggregate),
            retentionVisitsBase: this.cloneJsonSchema(retention_visits_base),
            retentionInterventionCohort: this.cloneJsonSchema(
              retention_intervention_cohort
            )
          });
          break;
        case 'retentionLtfuAggregate':
          resolve({
            main: this.cloneJsonSchema(retention_ltfu_aggregate),
            retentionLtfuBase: this.cloneJsonSchema(retention_ltfu_base)
          });
          break;
        case 'retention-report-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(retention_report_patient_list_template)
          });
          break;
        case 'prepMonthlySummaryReport':
          resolve({
            main: this.cloneJsonSchema(prep_monthly_summary),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'prepMonthlySummaryNoDisaggregation':
          resolve({
            main: this.cloneJsonSchema(prep_monthly_summary_aggregate_report),
            prepMonthlySummaryBaseReport: this.cloneJsonSchema(
              prep_monthly_summary_base_report
            ),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'prepMonthlySummaryPopulationTypeDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              prep_monthly_populationtype_disaggregation
            ),
            prepMonthlySummaryBaseReport: this.cloneJsonSchema(
              prep_monthly_summary_base_report
            ),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'prepMonthlySummaryBreastFeedingDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              prep_monthly_breastfeeding_disaggregation
            ),
            prepMonthlySummaryBaseReport: this.cloneJsonSchema(
              prep_monthly_summary_base_report
            ),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'prepMonthlyNewlyEnrolledBreastFeedingDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              prep_monthly_newly_enrolled_breastfeeding_disaggregation
            ),
            prepMonthlySummaryBaseReport: this.cloneJsonSchema(
              prep_monthly_summary_base_report
            ),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'prepMonthlyNewlyEnrolledPregnancyDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              prep_monthly_newly_enrolled_pregnancy_disaggregation
            ),
            prepMonthlySummaryBaseReport: this.cloneJsonSchema(
              prep_monthly_summary_base_report
            ),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'prepMonthlySummaryPregnancyDisaggregation':
          resolve({
            main: this.cloneJsonSchema(prep_monthly_pregnancy_disaggregation),
            prepMonthlySummaryBaseReport: this.cloneJsonSchema(
              prep_monthly_summary_base_report
            ),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            )
          });
          break;
        case 'MOH-408':
          resolve({
            main: this.cloneJsonSchema(moh_408)
          });
          break;
        case 'heiInfantFeedingAggregate':
          resolve({
            main: this.cloneJsonSchema(hei_infant_feeding_aggregate),
            heiInfantFeedingBase: this.cloneJsonSchema(hei_infant_feeding_base)
          });
          break;
        case 'heiInfantFeedingNoDisaggregationAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hei_infant_feeding_no_disaggregation_aggregate
            ),
            heiInfantFeedingNoDisaggregationBase: this.cloneJsonSchema(
              hei_infant_feeding_no_disaggregation_base
            )
          });
          break;
        case 'heiInfantTestingAggregate':
          resolve({
            main: this.cloneJsonSchema(hei_infant_testing_aggregate),
            heiInfantTestingBase: this.cloneJsonSchema(hei_infant_testing_base)
          });
          break;
        case 'heiRetentionPairsAggregate':
          resolve({
            main: this.cloneJsonSchema(hei_retention_pairs_aggregate),
            heiRetentionPairsBase: this.cloneJsonSchema(
              hei_retention_pairs_base
            )
          });
          break;
        case 'heiMotherAggregate':
          resolve({
            main: this.cloneJsonSchema(hei_mother_aggregate),
            heiMotherBase: this.cloneJsonSchema(hei_mother_base)
          });
          break;
        case 'heiProgramOutcomeAggregate':
          resolve({
            main: this.cloneJsonSchema(hei_program_outcome_aggregate),
            heiProgramOutcomeBase: this.cloneJsonSchema(
              hei_program_outcome_base
            )
          });
          break;
        case 'heiUknownProgramOutcomeAggregate':
          resolve({
            main: this.cloneJsonSchema(hei_unknown_program_outcome_aggregate),
            heiUknownProgramOutcomeBase: this.cloneJsonSchema(
              hei_unknown_program_outcome_base
            )
          });
          break;
        case 'heiOriginalCohortAggregate':
          resolve({
            main: this.cloneJsonSchema(hei_original_cohort_aggregate),
            heiOriginalCohortBase: this.cloneJsonSchema(
              hei_original_cohort_base
            )
          });
          break;
        case 'hei-report-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(hei_report_patient_list_template)
          });
          break;
        case 'patientGainLoseAggregate':
          resolve({
            main: this.cloneJsonSchema(patient_gain_loses_aggregate),
            patientGainLosesBaseReport: this.cloneJsonSchema(
              patient_gain_loses_base
            ),
            patientGainLoseDatasetOne: this.cloneJsonSchema(
              patient_gain_lose_dataset_1
            ),
            patientGainLoseDatasetTwo: this.cloneJsonSchema(
              patient_gain_lose_dataset_2
            )
          });
          break;
        case 'ovcReport':
          resolve({
            main: this.cloneJsonSchema(ovc_report)
          });
        case 'ovcInHivDatasetAggregate':
          resolve({
            main: this.cloneJsonSchema(ovc_in_hiv_dataset_aggregate),
            ovcInHivDatasetBase: this.cloneJsonSchema(ovc_in_hiv_dataset_base)
          });
        case 'ovcInHeiDatasetAggregate':
          resolve({
            main: this.cloneJsonSchema(ovc_in_hei_dataset_aggregate),
            ovcInHeiDatasetBase: this.cloneJsonSchema(ovc_in_hei_dataset_base)
          });
        case 'ovc-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(ovc_patient_list_template)
          });
          break;
        case 'ovc-in-hei-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(ovc_in_hei_patient_list_template)
          });
          break;
        case 'prepClinicalReminderReport':
          resolve({
            main: this.cloneJsonSchema(prep_clinical_remainder),
            prepLatestClinicalEncounterDate: this.cloneJsonSchema(
              prep_latest_clinical_encounter_date_base
            ),
            prepInitialClinicalEncounterDate: this.cloneJsonSchema(
              prep_initial_encounter_date
            )
          });
          break;
        case 'TbPreventiveReport':
          resolve({
            main: this.cloneJsonSchema(tb_preventive_report)
          });
          break;
        case 'TbPreventiveIptMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(
              tb_preventive_ipt_monthly_summary_aggregate
            ),
            TbPreventiveDataSetBase: this.cloneJsonSchema(
              tb_preventive_dataSet_base
            )
          });
          break;
        case 'TbPreventiveMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(tb_preventive_monthly_summary_aggregate),
            TbPreventiveDataSetBase: this.cloneJsonSchema(
              tb_preventive_dataSet_base
            )
          });
          break;
        case 'monthly-gains-and-losses':
          resolve({
            main: this.cloneJsonSchema(monthly_gains_losses)
          });
          break;
        case 'hivMonthlyLossesAggregate':
          resolve({
            main: this.cloneJsonSchema(hiv_monthly_loss_aggregate),
            hivMonthlyLossesBase: this.cloneJsonSchema(hiv_monthly_loss_base)
          });
        case 'hivMonthlyGainsAggregate':
          resolve({
            main: this.cloneJsonSchema(hiv_monthly_gains_aggregate),
            hivMonthlyGainsBase: this.cloneJsonSchema(hiv_monthly_gains_base)
          });
        case 'patient-gains-and-losses-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(
              patient_gains_and_losses_patient_list_template
            )
          });
          break;
        case 'MOH-412-report':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_report
            )
          });
          break;
        case 'MOH-412-PCF-report':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_pcf_report
            )
          });
          break;
        case 'hivCervicalCancerScreeningMonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_aggregate
            ),
            hivCervicalCancerScreeningMonthlyBase: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_base
            )
          });
          break;
        case 'hivCervicalCancerScreeningMonthlyPcfAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_pcf_aggregate
            ),
            hivCervicalCancerScreeningMonthlyBase: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_base
            )
          });
          break;
        case 'hivCervicalCancerPositiveScreeningMonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_positive_screening_monthly_aggregate
            ),
            hivCervicalCancerPositiveScreeningMonthlyBase: this.cloneJsonSchema(
              hiv_cervical_cancer_positive_screening_monthly_base
            )
          });
          break;
        case 'hivCervicalCancerPositiveScreeningMonthlyPcfAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_positive_screening_monthly_pcf_aggregate
            ),
            hivCervicalCancerPositiveScreeningMonthlyBase: this.cloneJsonSchema(
              hiv_cervical_cancer_positive_screening_monthly_base
            )
          });
          break;
        case 'hivCervicalCancerTreatmentMonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_treatment_monthly_aggregate
            ),
            hivCervicalCancerTreatmentMonthlyBase: this.cloneJsonSchema(
              hiv_cervical_cancer_treatment_monthly_base
            )
          });
          break;
        case 'hivCervicalCancerTreatmentMonthlyPcfAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_treatment_monthly_pcf_aggregate
            ),
            hivCervicalCancerTreatmentMonthlyBase: this.cloneJsonSchema(
              hiv_cervical_cancer_treatment_monthly_base
            )
          });
          break;
        case 'hivPositiveCervicalCancerScreeningMonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_positive_cervical_cancer_screening_monthly_aggregate
            ),
            hivPositiveCervicalCancerScreeningMonthlyBase: this.cloneJsonSchema(
              hiv_positive_cervical_cancer_screening_monthly_base
            )
          });
          break;
        case 'hivPositiveCervicalCancerScreeningMonthlyPcfAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_positive_cervical_cancer_screening_monthly_pcf_aggregate
            ),
            hivPositiveCervicalCancerScreeningMonthlyBase: this.cloneJsonSchema(
              hiv_positive_cervical_cancer_screening_monthly_base
            )
          });
          break;
        case 'hivCervicalCancerScreeningMonthlyMainDatasetAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_main_dataset_aggregate
            ),
            hivCervicalCancerScreeningMonthlyMainDatasetBase: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_main_dataset_base
            )
          });
          break;
        case 'hivCervicalCancerScreeningMonthlyMainDatasetPcfAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_main_dataset_pcf_aggregate
            ),
            hivCervicalCancerScreeningMonthlyMainDatasetBase: this.cloneJsonSchema(
              hiv_cervical_cancer_screening_monthly_main_dataset_base
            )
          });
          break;
        case 'hivCervicalCancerMonthlySummaryLesionsAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_monthly_summary_lesions_aggregate
            ),
            hivCervicalCancerMonthlySummaryLesionsBase: this.cloneJsonSchema(
              hiv_cervical_cancer_monthly_summary_lesions_base
            )
          });
          break;
        case 'hivCervicalCancerMonthlySummaryLesionsPcfAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_cervical_cancer_monthly_summary_lesions_pcf_aggregate
            ),
            hivCervicalCancerMonthlySummaryLesionsBase: this.cloneJsonSchema(
              hiv_cervical_cancer_monthly_summary_lesions_base
            )
          });
          break;
        case 'defaulterListAggregate':
          resolve({
            main: this.cloneJsonSchema(defaulter_list_aggregate),
            defaulterListBase: this.cloneJsonSchema(defaulter_list_base)
          });
          break;
        case 'mlWeeklyPredictionsAggregate':
          resolve({
            main: this.cloneJsonSchema(ml_weekly_predictions_aggregate),
            mlWeeklyPredictionsBase: this.cloneJsonSchema(
              ml_weekly_predictions_base
            )
          });
          break;
        case 'clinicFlowProviderStatisticsAggregate':
          resolve({
            main: this.cloneJsonSchema(
              clinic_flow_provider_statistics_aggregate
            ),
            clinicFlowProviderStatisticsBase: this.cloneJsonSchema(
              clinic_flow_provider_statistics_base
            )
          });
          break;
        case 'covid19SummaryReportAggregate':
          resolve({
            main: this.cloneJsonSchema(covid_19_summary_aggregate),
            covid19SummaryReportBase: this.cloneJsonSchema(
              covid_19_summary_base
            )
          });
          break;
        case 'covid19CumulativeSummaryReportAggregate':
          resolve({
            main: this.cloneJsonSchema(covid_19_cumulative_summary_aggregate),
            covid19CumulativeSummaryReportBase: this.cloneJsonSchema(
              covid_19_cumulative_summary_base
            )
          });
          break;
        case 'hivMonthlyOnART15AndAboveAggregate':
          resolve({
            main: this.cloneJsonSchema(on_art_15_and_above_aggregate),
            hivMonthlyOnART15AndAboveBase: this.cloneJsonSchema(
              on_art_15_and_above_base
            )
          });
          break;
        case 'hivMonthlyNotScreenedForCovidAggregate':
          resolve({
            main: this.cloneJsonSchema(
              hiv_monthly_not_screened_for_covid_aggregate
            ),
            hivMonthlyNotScreenedForCovidBase: this.cloneJsonSchema(
              hiv_monthly_not_screened_for_covid_base
            )
          });
          break;
        case 'prep-monthly-report':
          resolve({
            main: this.cloneJsonSchema(prep_monthly_report)
          });
          break;
        case 'eligibleForPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(eligible_for_prep_aggregate),
            eligibleForPrepBase: this.cloneJsonSchema(eligible_for_prep_base)
          });
          break;
        case 'reasonForInitiationPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(reasons_for_initiation_prep_aggregate),
            reasonForInitiationPrepBase: this.cloneJsonSchema(
              reasons_for_initiation_prep_base
            )
          });
          break;
        case 'newForPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(new_for_prep_aggregate),
            newForPrepBase: this.cloneJsonSchema(new_for_prep_base)
          });
          break;
        case 'eventDrivenPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(prep_event_driven_aggregate),
            eventDrivenPrepBase: this.cloneJsonSchema(prep_event_driven_base)
          });
          break;
        case 'restartingPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(restarting_prep_aggregate),
            restartingPrepBase: this.cloneJsonSchema(restarting_prep_base)
          });
          break;
        case 'whileOnPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(while_on_prep_aggregate),
            whileOnPrepBase: this.cloneJsonSchema(while_on_prep_base)
          });
          break;
        case 'discontinuedPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(discounted_prep_aggregate),
            discontinuedPrepBase: this.cloneJsonSchema(discounted_prep_base)
          });
          break;
        case 'gbvPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(gbv_prep_aggregate),
            gbvPrepBase: this.cloneJsonSchema(gbv_prep_base)
          });
          break;
        case 'transactionalSexPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(transactional_sex_prep_aggregate),
            transactionalSexPrepBase: this.cloneJsonSchema(
              transactional_sex_prep_base
            )
          });
          break;
        case 'recentSTIPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(recent_sti_prep_aggregate),
            recentSTIPrepBase: this.cloneJsonSchema(recent_sti_prep_base)
          });
          break;
        case 'recurrentUseOfPepPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(recurrent_use_of_pep_prep_aggregate),
            recurrentUseOfPepPrepBase: this.cloneJsonSchema(
              recurrent_use_of_pep_prep_base
            )
          });
          break;
        case 'inconsistentOrNoCondomUsePrepAggregate':
          resolve({
            main: this.cloneJsonSchema(
              inconsistent_or_no_condom_use_prep_aggregate
            ),
            inconsistentOrNoCondomUsePrepBase: this.cloneJsonSchema(
              inconsistent_or_no_condom_use_prep_base
            )
          });
          break;
        case 'otherReasonsForPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(other_reasons_prep_aggregate),
            otherReasonsForPrepBase: this.cloneJsonSchema(
              other_reasons_prep_base
            )
          });
          break;
        case 'sharedNeedlesPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(shared_needles_prep_aggregate),
            sharedNeedlesPrepBase: this.cloneJsonSchema(
              shared_needles_prep_base
            )
          });
          break;
        case 'testedHIVPositivePrepAggregate':
          resolve({
            main: this.cloneJsonSchema(tested_hiv_positive_prep_aggregate),
            testedHIVPositivePrepBase: this.cloneJsonSchema(
              tested_hiv_positive_prep_base
            )
          });
          break;
        case 'lowRiskForHIVPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(low_risk_for_hiv_prep_aggregate),
            lowRiskForHIVPrepBase: this.cloneJsonSchema(
              low_risk_for_hiv_prep_base
            )
          });
          break;
        case 'prepSideEffectsAggregate':
          resolve({
            main: this.cloneJsonSchema(prep_side_effects_prep_aggregate),
            prepSideEffectsPrepBase: this.cloneJsonSchema(
              prep_side_effects_prep_base
            )
          });
          break;
        case 'nonAdherencePrepAggregate':
          resolve({
            main: this.cloneJsonSchema(non_adherence_prep_aggregate),
            nonAdherencePrepBase: this.cloneJsonSchema(non_adherence_prep_base)
          });
          break;
        case 'viralSuppressionOfHIVPositivePartnerPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(
              viral_suppression_of_hiv_positive_partner_prep_aggregate
            ),
            viralSuppressionOfHIVPositivePartnerPrepBase: this.cloneJsonSchema(
              viral_suppression_of_hiv_positive_partner_prep_base
            )
          });
          break;
        case 'tooManyHIVTestsPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(too_many_hiv_tests_prep_aggregate),
            tooManyHIVTestsPrepBase: this.cloneJsonSchema(
              too_many_hiv_tests_prep_base
            )
          });
          break;
        case 'partnerRefusalPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(partner_refusal_prep_aggregate),
            partnerRefusalPrepBase: this.cloneJsonSchema(
              partner_refusal_prep_base
            )
          });
          break;
        case 'partnerViolencePrepAggregate':
          resolve({
            main: this.cloneJsonSchema(partner_violence_prep_aggregate),
            partnerViolencePrepBase: this.cloneJsonSchema(
              partner_violence_prep_base
            )
          });
          break;
        case 'diedPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(died_prep_aggregate),
            diedPrepBase: this.cloneJsonSchema(died_prep_base)
          });
          break;
        case 'transferOutsPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(transfer_outs_prep_aggregate),
            transferOutsPrepBase: this.cloneJsonSchema(transfer_outs_prep_base)
          });
          break;
        case 'missedDrugPickupsPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(missed_drug_pickups_prep_aggregate),
            missedDrugPickupsPrepBase: this.cloneJsonSchema(
              missed_drug_pickups_prep_base
            )
          });
          break;
        case 'anyOtherReasonPrepAggregate':
          resolve({
            main: this.cloneJsonSchema(any_other_reason_prep_aggregate),
            anyOtherReasonPrepBase: this.cloneJsonSchema(
              any_other_reason_prep_base
            )
          });
          break;
        case 'covid-19-monthly-report':
          resolve({
            main: this.cloneJsonSchema(covid_19_monthly_report)
          });
          break;
        case 'txmlReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txml_aggregate_report),
            txmlReportBase: this.cloneJsonSchema(txml_base_report)
          });
          break;
        case 'txmlrstReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txml_rst_report_aggregate),
            txmlrstReportBase: this.cloneJsonSchema(txml_rst_report_base)
          });
          break;
        case 'txmltoReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txml_to_report_aggregate),
            txmltoReportBase: this.cloneJsonSchema(txml_to_report_base)
          });
          break;
        case 'txmlIITabove6ReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txml_iitabove6_report_aggregate),
            txmlIITabove6ReportBase: this.cloneJsonSchema(
              txml_iitabove6_report_base
            )
          });
          break;
        case 'txmlIIT35ReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txml_iit35_report_aggregate),
            txmlIIT35ReportBase: this.cloneJsonSchema(txml_iit35_report_base)
          });
          break;
        case 'txmlIITless3ReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txml_iitless3_report_aggregate),
            txmlIITless3ReportBase: this.cloneJsonSchema(
              txml_iitless3_report_base
            )
          });
          break;
        case 'txml-summary-report':
          resolve({
            main: this.cloneJsonSchema(txml_summary)
          });
          break;
        case 'patient-list-txml-template':
          resolve({
            main: this.cloneJsonSchema(patient_list_txml_template)
          });
          break;
        case 'txnewReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txnew_aggregate_report),
            txnewReportBase: this.cloneJsonSchema(txnew_base_report)
          });
          break;
        case 'txnew-summary-report':
          resolve({
            main: this.cloneJsonSchema(txnew_summary)
          });
          break;
        case 'txcurrReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txcurr_aggregate_report),
            txcurrReportBase: this.cloneJsonSchema(txcurr_base_report)
          });
          break;
        case 'txcurr-summary-report':
          resolve({
            main: this.cloneJsonSchema(txcurr_summary)
          });
          break;
        case 'tx1mmsReportAggregate':
          resolve({
            main: this.cloneJsonSchema(tx1mms_aggregate_report),
            tx1mmsReportBase: this.cloneJsonSchema(tx1mms_base_report)
          });
          break;
        case 'tx2mmsReportAggregate':
          resolve({
            main: this.cloneJsonSchema(tx2mms_aggregate_report),
            tx2mmsReportBase: this.cloneJsonSchema(tx2mms_base_report)
          });
          break;
        case 'tx3mmdReportAggregate':
          resolve({
            main: this.cloneJsonSchema(tx3mmd_aggregate_report),
            tx3mmdReportBase: this.cloneJsonSchema(tx3mmd_base_report)
          });
          break;
        case 'tx4mmdReportAggregate':
          resolve({
            main: this.cloneJsonSchema(tx4mmd_aggregate_report),
            tx4mmdReportBase: this.cloneJsonSchema(tx4mmd_base_report)
          });
          break;
        case 'tx5mmdReportAggregate':
          resolve({
            main: this.cloneJsonSchema(tx5mmd_aggregate_report),
            tx5mmdReportBase: this.cloneJsonSchema(tx5mmd_base_report)
          });
          break;
        case 'tx6mmdReportAggregate':
          resolve({
            main: this.cloneJsonSchema(tx6mmd_aggregate_report),
            tx6mmdReportBase: this.cloneJsonSchema(tx6mmd_base_report)
          });
          break;
        case 'txmmd-summary-report':
          resolve({
            main: this.cloneJsonSchema(txmmd_summary)
          });
          break;
        case 'txrttReportAggregate':
          resolve({
            main: this.cloneJsonSchema(txrtt_aggregate_report),
            txrttReportBase: this.cloneJsonSchema(txrtt_base_report)
          });
          break;
        case 'txrtt-summary-report':
          resolve({
            main: this.cloneJsonSchema(txrtt_summary)
          });
          break;
        case 'newCaseAggregate':
          resolve({
            main: this.cloneJsonSchema(newcase_aggregate_report),
            newCaseBase: this.cloneJsonSchema(newcase_base_report)
          });
          break;
        case 'newCase-summary-report':
          resolve({
            main: this.cloneJsonSchema(newcase_summary)
          });
          break;
        case 'linkedCaseAggregate':
          resolve({
            main: this.cloneJsonSchema(linkedCase_aggregate_report),
            linkedCaseBase: this.cloneJsonSchema(linkedCase_base_report)
          });
          break;
        case 'linkedCase-summary-report':
          resolve({
            main: this.cloneJsonSchema(linkedCase_summary)
          });
          break;
        case 'atRiskPbfwAggregate':
          resolve({
            main: this.cloneJsonSchema(atRiskPbfw_aggregate_report),
            atRiskPbfwBase: this.cloneJsonSchema(atRiskPbfw_base_report)
          });
          break;
        case 'atRiskPbfw-summary-report':
          resolve({
            main: this.cloneJsonSchema(atRiskPbfw_summary)
          });
          break;
        case 'prepLinkedAggregate':
          resolve({
            main: this.cloneJsonSchema(prepLinked_aggregate_report),
            prepLinkedBase: this.cloneJsonSchema(prepLinked_base_report)
          });
          break;
        case 'prepLinked-summary-report':
          resolve({
            main: this.cloneJsonSchema(prepLinked_summary)
          });
          break;
        case 'eligibleforVlAggregate':
          resolve({
            main: this.cloneJsonSchema(eligibleForVl_aggregate_report),
            eligibleForVlBase: this.cloneJsonSchema(eligibleForVl_base_report)
          });
          break;
        case 'eligibleforVl-summary-report':
          resolve({
            main: this.cloneJsonSchema(eligibleForVl_summary)
          });
          break;
        case 'eligibleforVlAggregate':
          resolve({
            main: this.cloneJsonSchema(eligibleForVl_aggregate_report),
            eligibleForVlBase: this.cloneJsonSchema(eligibleForVl_base_report)
          });
          break;
        case 'eligibleforVlNoOrder-summary-report':
          resolve({
            main: this.cloneJsonSchema(eligibleForVlNoOrder_summary)
          });
          break;
        case 'eligibleForVlNoOrderAggregate':
          resolve({
            main: this.cloneJsonSchema(eligibleForVlNoOrder_aggregate_report),
            eligibleForVlNoOrderBase: this.cloneJsonSchema(
              eligibleForVlNoOrder_base_report
            )
          });
          break;
        case 'heiWithoutPcrAggregate':
          resolve({
            main: this.cloneJsonSchema(heiWithoutPcr_aggregate_report),
            heiWithoutPcrBase: this.cloneJsonSchema(heiWithoutPcr_base_report)
          });
          break;
        case 'heiWithoutPcr-summary-report':
          resolve({
            main: this.cloneJsonSchema(heiWithoutPcr_summary)
          });
          break;
        case 'hei24MonthsAggregate':
          resolve({
            main: this.cloneJsonSchema(hei24months_aggregate_report),
            hei24MonthsBase: this.cloneJsonSchema(hei24months_base_report)
          });
          break;
        case 'hei24Months-summary-report':
          resolve({
            main: this.cloneJsonSchema(hei24months_summary)
          });
          break;
        case 'heiWithoutFinalOutcomeAggregate':
          resolve({
            main: this.cloneJsonSchema(heiWithoutFinalOutcome_aggregate_report),
            heiWithoutFinalOutcomeBase: this.cloneJsonSchema(
              heiWithoutFinalOutcome_base_report
            )
          });
          break;
        case 'heiWithoutFinalOutcome-summary-report':
          resolve({
            main: this.cloneJsonSchema(heiWithoutFinalOutcome_summary)
          });
          break;
        case 'hei6to8WeeksAggregate':
          resolve({
            main: this.cloneJsonSchema(hei6to8weeks_aggregate_report),
            hei6to8WeeksBase: this.cloneJsonSchema(hei6to8weeks_base_report)
          });
          break;
        case 'hei6to8Weeks-summary-report':
          resolve({
            main: this.cloneJsonSchema(hei6to8weeks_summary)
          });
          break;
        case 'patient_list_cs_template':
          resolve({
            main: this.cloneJsonSchema(cs_patient_list_template)
          });
          break;
        case 'case-surveillance-summary-report':
          resolve({
            main: this.cloneJsonSchema(caseSuveillance_summary)
          });
          break;
        case 'dprAggregate':
          resolve({
            main: this.cloneJsonSchema(dpr_aggregate),
            dprFlagsBase: this.cloneJsonSchema(dpr_flags_base),
            dprStatusBase: this.cloneJsonSchema(dpr_status_base),
            dprLookupsBase: this.cloneJsonSchema(dpr_lookups_base),
            dprEncounterSummaryBase: this.cloneJsonSchema(
              dpr_encounter_summary_base
            ),
            dprEncounterBase: this.cloneJsonSchema(dpr_encounter_base),
            dprCohortBase: this.cloneJsonSchema(dpr_cohort_base)
          });
          break;
        case 'dqa-dpr-report':
          resolve({
            main: this.cloneJsonSchema(dpr_report)
          });
          break;
        case 'plhiv-ncd-v2-monthly-report':
          resolve({
            main: this.cloneJsonSchema(plhiv_ncd_v2_monthly_report)
          });
          break;
        case 'htnPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(htn_plhiv_aggregate),
            htnPlhivBase: this.cloneJsonSchema(htn_plhiv_base)
          });
          break;
        case 'dmPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(dm_plhiv_aggregate),
            dmPlhivBase: this.cloneJsonSchema(dm_plhiv_base)
          });
          break;

        case 'depPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(dep_plhiv_aggregate),
            depPlhivBase: this.cloneJsonSchema(dep_plhiv_base)
          });
          break;

        case 'anxPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(anx_plhiv_aggregate),
            anxPlhivBase: this.cloneJsonSchema(anx_plhiv_base)
          });
          break;

        case 'bipPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(bip_plhiv_aggregate),
            bipPlhivBase: this.cloneJsonSchema(bip_plhiv_base)
          });
          break;

        case 'perPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(per_plhiv_aggregate),
            perPlhivBase: this.cloneJsonSchema(per_plhiv_base)
          });
          break;
        case 'fedPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(fed_plhiv_aggregate),
            fedPlhivBase: this.cloneJsonSchema(fed_plhiv_base)
          });
          break;

        case 'ocdPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(ocd_plhiv_aggregate),
            ocdPlhivBase: this.cloneJsonSchema(ocd_plhiv_base)
          });
          break;

        case 'genMDPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(genMD_plhiv_aggregate),
            genMDPlhivBase: this.cloneJsonSchema(genMD_plhiv_base)
          });
          break;
        case 'stMDPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(stMD_plhiv_aggregate),
            stMDPlhivBase: this.cloneJsonSchema(stMD_plhiv_base)
          });
          break;
        case 'totMDPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(totMD_plhiv_aggregate),
            totMDPlhivBase: this.cloneJsonSchema(totMD_plhiv_base)
          });
          break;
        case 'cvdPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(cvd_plhiv_aggregate),
            cvdPlhivBase: this.cloneJsonSchema(cvd_plhiv_base)
          });
          break;
        case 'neuPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(neu_plhiv_aggregate),
            neuPlhivBase: this.cloneJsonSchema(neu_plhiv_base)
          });
          break;
        case 'rhePlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(rhe_plhiv_aggregate),
            rhePlhivBase: this.cloneJsonSchema(rhe_plhiv_base)
          });
          break;
        case 'kdPlhivAggregate':
          resolve({
            main: this.cloneJsonSchema(kd_plhiv_aggregate),
            kdPlhivBase: this.cloneJsonSchema(kd_plhiv_base)
          });
          break;
        case 'mlMonthlySummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(ml_summary_aggregate)
          });
          break;
        case 'highRiskClientAggregate':
          resolve({
            main: this.cloneJsonSchema(high_risk_client_aggregate),
            highRiskBase: this.cloneJsonSchema(high_risk_client_base)
          });
          break;
        case 'highRiskContactedAggregate':
          resolve({
            main: this.cloneJsonSchema(high_risk_client_contacted_aggregate),
            highRiskContactedBase: this.cloneJsonSchema(
              high_risk_client_contacted_base
            )
          });
          break;
        case 'homeFollowUpAggregate':
          resolve({
            main: this.cloneJsonSchema(home_follow_up_aggregate),
            homeFollowUpBase: this.cloneJsonSchema(home_follow_up_base)
          });
          break;
        case 'phoneFollowUpAggregate':
          resolve({
            main: this.cloneJsonSchema(phone_follow_up_aggregate),
            phoneFollowUpBase: this.cloneJsonSchema(phone_follow_up_base)
          });
          break;
        case 'successfulContactAggregate':
          resolve({
            main: this.cloneJsonSchema(successful_contact_attempt_aggregate),
            successfulContactBase: this.cloneJsonSchema(
              successful_contact_attempt_base
            )
          });
          break;
        case 'successfulContactKeptAppointmentAggregate':
          resolve({
            main: this.cloneJsonSchema(
              successful_contact_kept_appointment_aggregate
            ),
            successfulContactKeptAppintmentBase: this.cloneJsonSchema(
              successful_contact_kept_appointment_base
            )
          });
          break;
        case 'successfulContactMissedAppointmentAggregate':
          resolve({
            main: this.cloneJsonSchema(
              successful_contact_missed_appointment_aggregate
            ),
            successfulContactMissedAppintmentBase: this.cloneJsonSchema(
              successful_contact_missed_appointment_base
            )
          });
          break;
        case 'unsuccessfulContactAttemptsAggregate':
          resolve({
            main: this.cloneJsonSchema(unsuccessful_contact_attempts_aggregate),
            unsuccessfulContactAttemptsBase: this.cloneJsonSchema(
              unsuccessful_contact_attempts_base
            )
          });
          break;
        case 'noContactAttemptAggregate':
          resolve({
            main: this.cloneJsonSchema(no_contact_attempt_aggregate),
            noContactAttemptBase: this.cloneJsonSchema(no_contact_attempt_base)
          });
          break;
        case 'noContactAttemptKepAppointmentAggregate':
          resolve({
            main: this.cloneJsonSchema(
              no_contact_attempt_kept_appointment_aggregate
            ),
            noContactAttemptKepAppointmentBase: this.cloneJsonSchema(
              no_contact_attempt_kept_appointment_base
            )
          });
          break;
        case 'rescheduledAppointmentAggregate':
          resolve({
            main: this.cloneJsonSchema(rescheduled_aggregate),
            rescheduledBase: this.cloneJsonSchema(rescheduled_base)
          });
          break;
        case 'unsuccessfulKeptAppointmentAggregate':
          resolve({
            main: this.cloneJsonSchema(
              unsuccessful_contact_attempts_kept_appointment_aggregate
            ),
            unsuccessfulKeptAppointmentBase: this.cloneJsonSchema(
              unsuccessful_contact_attempts_kept_appointment_base
            )
          });
          break;
        case 'moh731Report':
          resolve({
            main: this.cloneJsonSchema(moh_report)
          });
          break;
        case '731ANCAggregate':
          resolve({
            main: this.cloneJsonSchema(anc_731_aggregate_aggregate),
            anc731Base: this.cloneJsonSchema(anc_731_aggregate_base)
          });
          break;
        case 'establishedAggregate':
          resolve({
            main: this.cloneJsonSchema(established_aggregate),
            establishedBase: this.cloneJsonSchema(established_base)
          });
          break;
        case '731OnARTAggregate':
          resolve({
            main: this.cloneJsonSchema(on_art_731_aggregate),
            onArt731Base: this.cloneJsonSchema(on_art_731_base)
          });
          break;
        case '731PositivesAggregate':
          resolve({
            main: this.cloneJsonSchema(positives_731_aggregate),
            positives731Base: this.cloneJsonSchema(positives_731_base)
          });
          break;
        case '731PostExposureAggregate':
          resolve({
            main: this.cloneJsonSchema(post_exposure_731_aggregate),
            postExposure731Base: this.cloneJsonSchema(post_exposure_731_base)
          });
          break;
        case '731PrepAggregate':
          resolve({
            main: this.cloneJsonSchema(prep_731_aggregate),
            prep731Base: this.cloneJsonSchema(prep_731_base)
          });
          break;
        case '731StartARTAggregate':
          resolve({
            main: this.cloneJsonSchema(start_art_731_aggregate),
            startART731Base: this.cloneJsonSchema(start_art_731_base)
          });
          break;
        case '731TBScreenAggregate':
          resolve({
            main: this.cloneJsonSchema(tb_731_aggregate),
            tbScreen731Base: this.cloneJsonSchema(tb_731_base)
          });
          break;

        case '731NutritionAggregate':
          resolve({
            main: this.cloneJsonSchema(nutrition_731_aggregate),
            nutrition731Base: this.cloneJsonSchema(nutrition_731_base)
          });
          break;
        case 'hivSetting731Aggregate':
          resolve({
            main: this.cloneJsonSchema(hiv_setting_731_aggregate),
            hivSetting731Base: this.cloneJsonSchema(hiv_setting_731_base)
          });
          break;
        case 'tptAggregate':
          resolve({
            main: this.cloneJsonSchema(tpt_aggregate),
            tptBase: this.cloneJsonSchema(tpt_base)
          });
          break;
        case 'breastFeeding731Aggregate':
          resolve({
            main: this.cloneJsonSchema(breast_feeding_731_aggregate),
            breastFeeding731Base: this.cloneJsonSchema(breast_feeding_731_base)
          });
          break;
        case 'maternalHaart731Aggregate':
          resolve({
            main: this.cloneJsonSchema(maternal_haart_731_aggregate),
            maternalHaart731Base: this.cloneJsonSchema(maternal_haart_731_base)
          });
          break;
        case 'ayp731Aggregate':
          resolve({
            main: this.cloneJsonSchema(ayp_731_aggregate),
            ayp731Base: this.cloneJsonSchema(ayp_731_base)
          });
          break;
        case 'infantProphylaxis731Aggregate':
          resolve({
            main: this.cloneJsonSchema(infant_prophylaxis_731_aggregate),
            infantProphylaxis731Base: this.cloneJsonSchema(
              infant_prophylaxis_731_base
            )
          });
          break;
        case 'communityFaciltiyAggregate':
          resolve({
            main: this.cloneJsonSchema(community_facility_aggregate),
            communityFacilityBase: this.cloneJsonSchema(community_facility_base)
          });
          break;
        case 'patient_list_731':
          resolve({
            main: this.cloneJsonSchema(patient_list_template_731)
          });
          break;
        case 'hbvAnc731Aggregate':
          resolve({
            main: this.cloneJsonSchema(hbv_anc_731_aggregate),
            hbvAnc731Base: this.cloneJsonSchema(hbv_anc_731_base)
          });
          break;
        case 'tbAggregate':
          resolve({
            main: this.cloneJsonSchema(tb_aggregate),
            tbBase: this.cloneJsonSchema(tb_base)
          });
          break;
        case 'tbScreenLess15Aggregate':
          resolve({
            main: this.cloneJsonSchema(tb_screen__less_15_aggregate),
            tbScreenLess15Base: this.cloneJsonSchema(tb_screen__less_15_base)
          });
          break;
        case 'nutritionMamAggregate':
          resolve({
            main: this.cloneJsonSchema(nutrition_mam_aggregate),
            nutritionMamBase: this.cloneJsonSchema(nutrition_mam_base)
          });
          break;
        case 'serviceQueueDailyAggregate':
          resolve({
            main: this.cloneJsonSchema(service_queue_daily_aggregate),
            serviceQueueDailyBase: this.cloneJsonSchema(
              service_queue_daily_base
            )
          });
          break;
        case 'service-queue-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(service_queue_patient_list_template)
          });
          break;
        case 'MOH-706-report':
          resolve({
            main: this.cloneJsonSchema(moh_706_report)
          });
          break;
        case 'lab706Aggregate':
          resolve({
            main: this.cloneJsonSchema(lab_706_aggregate),
            lab706Base: this.cloneJsonSchema(lab_706_base)
          });
          break;
        case 'lab-706-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(lab_706_patient_list_template)
          });
          break;
        case 'MOH-505-report':
          resolve({
            main: this.cloneJsonSchema(moh_505_report)
          });
          break;
        case 'moh505AgeDisaggregation':
          resolve({
            main: this.cloneJsonSchema(moh_505_disaggregation),
            moh505ReportBase: this.cloneJsonSchema(moh_505_base)
          });
          break;
        case 'moh710Report':
          resolve({
            main: this.cloneJsonSchema(moh_710_report)
          });
          break;
        case 'immunizationAggregate':
          resolve({
            main: this.cloneJsonSchema(immunization_aggregate),
            immunizationBase: this.cloneJsonSchema(immunization_base)
          });
          break;
        case 'immunizationAggregate':
          resolve({
            main: this.cloneJsonSchema(immunization_aggregate),
            immunizationBase: this.cloneJsonSchema(immunization_base)
          });
          break;
        case 'tetanusAggregate':
          resolve({
            main: this.cloneJsonSchema(tetanus_710_aggregate),
            tetanusBase: this.cloneJsonSchema(tetanus_710_base)
          });
          break;
        case 'moh711Report':
          resolve({
            main: this.cloneJsonSchema(moh_711_report)
          });
          break;
        case 'ancAggregate':
          resolve({
            main: this.cloneJsonSchema(anc_711_aggregate),
            ancBase: this.cloneJsonSchema(anc_711_base)
          });
          break;
        case 'gbvAggregate':
          resolve({
            main: this.cloneJsonSchema(gbv_711_aggregate),
            gbvBase: this.cloneJsonSchema(gbv_711_base)
          });
          break;
        case 'maternityAggregate':
          resolve({
            main: this.cloneJsonSchema(maternity_711_aggregate),
            maternityBase: this.cloneJsonSchema(maternity_711_base)
          });
          break;
        case 'cervicalCancerAggregate':
          resolve({
            main: this.cloneJsonSchema(cervical_cancer_711_aggregate),
            cervicalCancerBase: this.cloneJsonSchema(cervical_cancer_711_base)
          });
          break;
        case 'familyPlanningAggregate':
          resolve({
            main: this.cloneJsonSchema(family_planning_711_aggregate),
            familyPlanningBase: this.cloneJsonSchema(family_planning_711_base)
          });
          break;
        case 'pncAggregate':
          resolve({
            main: this.cloneJsonSchema(pnc_711_aggregate),
            pncBase: this.cloneJsonSchema(pnc_711_base)
          });
          break;
        case 'socialWorkAggregate':
          resolve({
            main: this.cloneJsonSchema(social_work_711_aggregate),
            socialWorkBase: this.cloneJsonSchema(social_work_711_base)
          });
          break;
        case 'tbScreeningAggregate':
          resolve({
            main: this.cloneJsonSchema(tb_screening_711_aggregate),
            tbScreeningBase: this.cloneJsonSchema(tb_screening_711_base)
          });
          break;
        case 'chanisAggregate':
          resolve({
            main: this.cloneJsonSchema(chanis_711_aggregate),
            chanisBase: this.cloneJsonSchema(chanis_711_base)
          });
          break;
        case 'moh717Report':
          resolve({
            main: this.cloneJsonSchema(moh_717_report)
          });
        case 'generalOutpatientAggregate':
          resolve({
            main: this.cloneJsonSchema(general_outpatient_717_aggregate),
            generalOutpatientBase: this.cloneJsonSchema(
              general_outpatient_717_base
            )
          });
          break;
        case 'generalOutpatientUnder5Aggregate':
          resolve({
            main: this.cloneJsonSchema(
              general_outpatient_under_5_717_aggregate
            ),
            generalOutpatientBase: this.cloneJsonSchema(
              general_outpatient_717_base
            )
          });
          break;
        case 'specialClinicsAggregate':
          resolve({
            main: this.cloneJsonSchema(special_clinics_717_aggregate),
            specialClinicsBase: this.cloneJsonSchema(special_clinics_717_base)
          });
          break;
        case 'mchFPAggregate':
          resolve({
            main: this.cloneJsonSchema(mch_fp_717_aggregate),
            mchFPBase: this.cloneJsonSchema(mch_fp_717_base)
          });
          break;
        case 'dentalAggregate':
          resolve({
            main: this.cloneJsonSchema(dental_717_aggregate),
            dentalBase: this.cloneJsonSchema(dental_717_base)
          });
          break;
        case 'dentalExtractionsAggregate':
          resolve({
            main: this.cloneJsonSchema(dental_extractions_717_aggregate),
            dentalExtractionsBase: this.cloneJsonSchema(
              dental_extractions_717_base
            )
          });
          break;
        case 'otherServicesAggregate':
          resolve({
            main: this.cloneJsonSchema(other_services_717_aggregate),
            otherServicesBase: this.cloneJsonSchema(other_services_717_base)
          });
          break;
        case 'otherServicesProcedureAggregate':
          resolve({
            main: this.cloneJsonSchema(other_services_procedure_717_aggregate),
            otherServicesProcedureBase: this.cloneJsonSchema(
              other_services_procedure_717_base
            )
          });
          break;
        case 'inpatientAggregate':
          resolve({
            main: this.cloneJsonSchema(inpatient_services_717_aggregate),
            inpatientBase: this.cloneJsonSchema(inpatient_services_717_base)
          });
          break;
        case 'maternityAggregate':
          resolve({
            main: this.cloneJsonSchema(maternity_717_aggregate),
            maternityBase: this.cloneJsonSchema(maternity_717_base)
          });
          break;
        case 'operationsAggregate':
          resolve({
            main: this.cloneJsonSchema(operations_717_aggregate),
            operationsBase: this.cloneJsonSchema(operations_717_base)
          });
          break;
        case 'orthopaedicTraumaAggregate':
          resolve({
            main: this.cloneJsonSchema(orthopaedic_trauma_717_aggregate),
            orthopaedicTraumaBase: this.cloneJsonSchema(
              orthopaedic_trauma_717_base
            )
          });
          break;
        case 'orthopaedicRemovalAggregate':
          resolve({
            main: this.cloneJsonSchema(orthopaedic_removal_717_aggregate),
            orthopaedicRemovalBase: this.cloneJsonSchema(
              orthopaedic_removal_717_base
            )
          });
          break;
        case 'specialServicesAggregate':
          resolve({
            main: this.cloneJsonSchema(special_services_717_aggregate),
            specialServicesBase: this.cloneJsonSchema(special_services_717_base)
          });
          break;
        case 'pharmacyAggregate':
          resolve({
            main: this.cloneJsonSchema(pharmacy_717_aggregate),
            pharmacyBase: this.cloneJsonSchema(pharmacy_717_base)
          });
          break;
        case 'mortuaryAggregate':
          resolve({
            main: this.cloneJsonSchema(mortuary_717_aggregate),
            mortuaryBase: this.cloneJsonSchema(mortuary_717_base)
          });
          break;
        case 'medicalRecordsAggregate':
          resolve({
            main: this.cloneJsonSchema(medical_records_717_aggregate),
            medicalRecordsBase: this.cloneJsonSchema(medical_records_717_base)
          });
          break;
        case 'moh745Report':
          resolve({
            main: this.cloneJsonSchema(moh_745_report)
          });
        case 'moh745CervicalCancerScreeningAgeVisitTypeDisaggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_745_cervical_cancer_screening_age_visit_type_disaggregate
            ),
            moh745CervicalCancerScreeningMainDatasetBase: this.cloneJsonSchema(
              moh_745_cervicalCancer_screening_main_datasetBase
            )
          });
          break;
        case 'moh745CervicalCancerScreeningAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_745_cervical_cancer_screening_aggregate
            ),
            moh745CervicalCancerScreeningMainDatasetBase: this.cloneJsonSchema(
              moh_745_cervicalCancer_screening_main_datasetBase
            )
          });
          break;
        case 'moh745CervicalCancerTreatmentMonthlyDisAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_745_cervical_cancer_treatment_monthly_dis_aggregate
            ),
            moh745CervicalCancerTreatmentMonthlyBase: this.cloneJsonSchema(
              moh_745_cervical_cancer_treatment_monthly_base
            )
          });
          break;
        case 'moh745CervicalCancerTreatmentMonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_745_cervical_cancer_treatment_monthly_aggregate
            ),
            moh745CervicalCancerTreatmentMonthlyBase: this.cloneJsonSchema(
              moh_745_cervical_cancer_treatment_monthly_base
            )
          });
          break;
        case 'moh705AReport':
          resolve({
            main: this.cloneJsonSchema(moh_705a_report)
          });
        case 'moh705AAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_705a_aggregate),
            moh705ABase: this.cloneJsonSchema(moh_705a_base)
          });
          break;
        case 'moh705BReport':
          resolve({
            main: this.cloneJsonSchema(moh_705b_report)
          });
        case 'moh705BAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_705b_aggregate),
            moh705BBase: this.cloneJsonSchema(moh_705b_base)
          });
          break;
        case 'MOH-740-report':
          resolve({
            main: this.cloneJsonSchema(moh_740_report)
          });
          break;
        case 'diabetesAndHypertentionComprehensiveCareReportDisAggregation':
          resolve({
            main: this.cloneJsonSchema(
              diabetes_and_hypertention_comprehensive_care_report_disaggregation
            ),
            diabetesAndHypertentionComprehensiveCareReportBase: this.cloneJsonSchema(
              diabetes_and_hypertention_comprehensive_care_report_base
            )
          });
          break;
        case 'diabetesType1AgeGenderDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              diabetes_type_1_age_gender_disaggregation
            ),
            diabetesType1AgeBase: this.cloneJsonSchema(diabetes_type_1_age_base)
          });
          break;
        case 'diabetesType2AgeGenderDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              diabetes_type_2_age_gender_disaggregation
            ),
            diabetesType2AgeBase: this.cloneJsonSchema(diabetes_type_2_age_base)
          });
          break;
        case 'diabetesGestationalGenderDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              diabetes_gestational_gender_disaggregation
            ),
            diabetesGestationalBase: this.cloneJsonSchema(
              diabetes_gestational_base
            )
          });
          break;
        case 'hypertentionAgeGenderDisaggregation':
          resolve({
            main: this.cloneJsonSchema(
              hypertention_type_age_gender_disaggregation
            ),
            hypertentionAgeBase: this.cloneJsonSchema(hypertention_age_base)
          });
          break;
        case 'moh740ReportAggregation':
          resolve({
            main: this.cloneJsonSchema(moh_740_report_aggregation),
            moh740ReportBase: this.cloneJsonSchema(moh_740_report_base)
          });
          break;
        case 'diabetesType1AgeDisaggregation':
          resolve({
            main: this.cloneJsonSchema(diabetes_type_1_age_disaggregation),
            diabetesType1AgeBase: this.cloneJsonSchema(diabetes_type_1_age_base)
          });
        case 'diabetesType2AgeDisaggregation':
          resolve({
            main: this.cloneJsonSchema(diabetes_type_2_age_disaggregation),
            diabetesType2AgeBase: this.cloneJsonSchema(diabetes_type_2_age_base)
          });
          break;
        case 'hypertentionAgeDisaggregation':
          resolve({
            main: this.cloneJsonSchema(hypertention_type_age_disaggregation),
            hypertentionAgeBase: this.cloneJsonSchema(hypertention_age_base)
          });
          break;
        case 'moh-740-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(moh_740_patient_list_template)
          });
          break;
        case 'moh_705A_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_705a_patient_list_template)
          });
          break;
        case 'moh_705B_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_705b_patient_list_template)
          });
          break;
        case 'moh_209_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_209_patient_list_template)
          });
          break;
        case 'moh_333_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_333_patient_list_template)
          });
          break;
        case 'moh_405_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_405_patient_list_template)
          });
          break;
        case 'moh_406_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_406_patient_list_template)
          });
          break;
        case 'moh_511_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_511_patient_list_template)
          });
          break;
        case 'moh_412_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_412_patient_list_template)
          });
          break;
        case 'moh731MonthlyReport':
          resolve({
            main: this.cloneJsonSchema(moh_731_report_summary)
          });
          break;
        case 'moh731V2023HivTestsAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_hiv_tests_aggregate),
            moh731V2023HivTestsBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_base
            ),
            moh731V2023HivTestEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_encounters
            ),
            moh731V2023HivTestDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_days
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023HivPositiveResultsAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_hiv_positive_results_aggregate
            ),
            moh731V2023HivTestsBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_base
            ),
            moh731V2023HivTestEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_encounters
            ),
            moh731V2023HivTestDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_days
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023MaternalHivTestingAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_maternal_hiv_testing_aggregate
            ),
            moh731V2023HivTestsBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_base
            ),
            moh731V2023HivTestEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_encounters
            ),
            moh731V2023HivTestDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_days
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023MaternalHivPositiveResultsAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_maternal_hiv_positive_results_aggregate
            ),
            moh731V2023HivTestsBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_base
            ),
            moh731V2023HivTestEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_encounters
            ),
            moh731V2023HivTestDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_days
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023PrepInitiatedAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_prep_initiated_aggregate),
            moh731V2023PrepVisitsBase: this.cloneJsonSchema(
              moh_731_v2023_prep_visits_base
            ),
            moh731V2023PrepEncounters: this.cloneJsonSchema(
              moh_731_v2023_prep_encounters
            ),
            moh731V2023PrepLatestPerDay: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_per_day
            ),
            moh731V2023PrepLatestInitial: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_initial
            )
          });
          break;
        case 'moh731V2023PrepStiAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_prep_sti_aggregate),
            moh731V2023PrepVisitsBase: this.cloneJsonSchema(
              moh_731_v2023_prep_visits_base
            ),
            moh731V2023PrepEncounters: this.cloneJsonSchema(
              moh_731_v2023_prep_encounters
            ),
            moh731V2023PrepLatestPerDay: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_per_day
            ),
            moh731V2023PrepLatestInitial: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_initial
            )
          });
          break;
        case 'moh731V2023PrepSeroconvertedAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_prep_seroconverted_aggregate
            ),
            moh731V2023PrepVisitsBase: this.cloneJsonSchema(
              moh_731_v2023_prep_visits_base
            ),
            moh731V2023PrepEncounters: this.cloneJsonSchema(
              moh_731_v2023_prep_encounters
            ),
            moh731V2023PrepLatestPerDay: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_per_day
            ),
            moh731V2023PrepLatestInitial: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_initial
            )
          });
          break;
        case 'moh731V2023AncKnownPositiveAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_aggregate
            ),
            moh731V2023AncKnownPositiveBase: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_base
            ),
            moh731V2023AncKnownPositiveEncounters: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_encounters
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023MaternalHaartAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_maternal_haart_aggregate),
            moh731V2023AncKnownPositiveBase: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_base
            ),
            moh731V2023AncKnownPositiveEncounters: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_encounters
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023MaternalHaartStartAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_maternal_haart_start_aggregate
            ),
            moh731V2023HivTestsBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_base
            ),
            moh731V2023HivTestEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_encounters
            ),
            moh731V2023HivTestDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_days
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023InfantProphylaxisAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_infant_prophylaxis_aggregate
            ),
            moh731V2023HivPositiveMothersBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_positive_mothers_base
            ),
            moh731V2023HivPositiveMotherEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_positive_mother_encounters
            ),
            moh731V2023HivPositiveMotherDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_positive_mother_days
            )
          });
          break;
        case 'moh731V2023InfantFeedingAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_infant_feeding_aggregate),
            moh731V2023HeiFeedingBase: this.cloneJsonSchema(
              moh_731_v2023_hei_feeding_base
            ),
            moh731V2023HeiFeedingEncounters: this.cloneJsonSchema(
              moh_731_v2023_hei_feeding_encounters
            )
          });
          break;
        case 'moh731V2023HeiFeedingPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_hei_feeding_patient_list_template
            )
          });
          break;
        case 'moh731V2023HivPositiveMothersPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_hiv_positive_mothers_patient_list_template
            )
          });
          break;
        case 'moh731V2023AgywKnownPositiveAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_agyw_known_positive_aggregate
            ),
            moh731V2023AncKnownPositiveBase: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_base
            ),
            moh731V2023AncKnownPositiveEncounters: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_encounters
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023AgywTestsAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_agyw_tests_aggregate),
            moh731V2023HivTestsBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_base
            ),
            moh731V2023HivTestEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_encounters
            ),
            moh731V2023HivTestDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_days
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023AncKnownPositivePatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_anc_known_positive_patient_list_template
            )
          });
          break;
        case 'moh731V2023PrepPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_prep_patient_list_template)
          });
          break;
        case 'moh731V2023HbvScreeningAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_hbv_screening_aggregate),
            moh731V2023AncHbvBase: this.cloneJsonSchema(
              moh_731_v2023_anc_hbv_base
            ),
            moh731V2023AncHbvEncounters: this.cloneJsonSchema(
              moh_731_v2023_anc_hbv_encounters
            ),
            moh731V2023AncHbvDays: this.cloneJsonSchema(
              moh_731_v2023_anc_hbv_days
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023StartingArtAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_starting_art_aggregate),
            moh731V2023ArtMonthlyBase: this.cloneJsonSchema(
              moh_731_v2023_art_monthly_base
            )
          });
          break;
        case 'moh731V2023CurrentlyOnArtAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_currently_on_art_aggregate
            ),
            moh731V2023ArtMonthlyBase: this.cloneJsonSchema(
              moh_731_v2023_art_monthly_base
            )
          });
          break;
        case 'moh731V2023TbScreenUnder15Aggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_tb_screen_under_15_aggregate
            ),
            moh731V2023TbScreenUnder15Base: this.cloneJsonSchema(
              moh_731_v2023_tb_screen_under_15_base
            )
          });
          break;
        case 'moh731V2023TbScreen15PlusAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_tb_screen_15_plus_aggregate
            ),
            moh731V2023TbScreen15PlusBase: this.cloneJsonSchema(
              moh_731_v2023_tb_screen_15_plus_base
            )
          });
          break;
        case 'moh731V2023StartingTptAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_starting_tpt_aggregate),
            moh731V2023StartingTptBase: this.cloneJsonSchema(
              moh_731_v2023_starting_tpt_base
            )
          });
          break;
        case 'moh731V2023DsdEstablishedAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_dsd_established_aggregate),
            moh731V2023DsdEstablishedBase: this.cloneJsonSchema(
              moh_731_v2023_dsd_established_base
            ),
            moh731V2023DsdLatestObs: this.cloneJsonSchema(
              moh_731_v2023_dsd_latest_obs
            )
          });
          break;
        case 'moh731V2023DsdCommunityFacilityAggregate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_dsd_community_facility_aggregate
            ),
            moh731V2023DsdCommunityFacilityBase: this.cloneJsonSchema(
              moh_731_v2023_dsd_community_facility_base
            ),
            moh731V2023DsdLatestObs: this.cloneJsonSchema(
              moh_731_v2023_dsd_latest_obs
            )
          });
          break;
        case 'moh731V2023TbDsdPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_tb_dsd_patient_list_template
            )
          });
          break;
        case 'moh731V2023ArtPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_art_patient_list_template)
          });
          break;
        case 'moh731V2023AncHbvPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_anc_hbv_patient_list_template
            )
          });
          break;
        case 'moh731V2023HivTestsPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_patient_list_template
            )
          });
          break;
        case 'moh731V2023PepAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_pep_aggregate),
            moh731V2023PepBase: this.cloneJsonSchema(moh_731_v2023_pep_base),
            moh731V2023PepDays: this.cloneJsonSchema(moh_731_v2023_pep_days),
            moh731V2023PepEncounters: this.cloneJsonSchema(
              moh_731_v2023_pep_encounters
            )
          });
          break;
        case 'moh731V2023PepPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_pep_patient_list_template)
          });
          break;

        case 'moh731V2023NutritionAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_nutrition_aggregate),
            moh731V2023NutritionBase: this.cloneJsonSchema(
              moh_731_v2023_nutrition_base
            ),
            moh731V2023NutritionLatest: this.cloneJsonSchema(
              moh_731_v2023_nutrition_latest
            ),
            moh731V2023NutritionEncounters: this.cloneJsonSchema(
              moh_731_v2023_nutrition_encounters
            )
          });
          break;
        /* MOH 362 register: the MOH 731 1.1 tests base, one row per test, with
           the register's details joined on */
        case 'moh731V2023Moh362Register':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_362_base),
            moh731V2023HivTestsBase: this.cloneJsonSchema(
              moh_731_v2023_hiv_tests_base
            ),
            moh731V2023HivTestDays: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_days
            ),
            moh731V2023HivTestEncounters: this.cloneJsonSchema(
              moh_731_v2023_hiv_test_encounters
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            ),
            moh731V2023Moh362Tests: this.cloneJsonSchema(
              moh_731_v2023_moh_362_tests
            ),
            moh731V2023Moh362TestGroups: this.cloneJsonSchema(
              moh_731_v2023_moh_362_test_groups
            ),
            moh731V2023Moh362EncounterObs: this.cloneJsonSchema(
              moh_731_v2023_moh_362_encounter_obs
            )
          });
          break;
        /* MOH 267 register: the MOH 731 PrEP visits base, one row per visit,
           with the register's columns */
        case 'moh731V2023Moh267Register':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_267_base),
            moh731V2023PrepVisitsBase: this.cloneJsonSchema(
              moh_731_v2023_prep_visits_base
            ),
            moh731V2023PrepEncounters: this.cloneJsonSchema(
              moh_731_v2023_prep_encounters
            ),
            moh731V2023PrepLatestPerDay: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_per_day
            ),
            moh731V2023PrepLatestInitial: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_initial
            )
          });
          break;
        /* TB presumptive register: one row per TB presumptive encounter, with
           the form's answers pivoted per encounter */
        case 'tbPresumptiveRegister':
          resolve({
            main: this.cloneJsonSchema(tb_presumptive_base),
            tbPresumptiveEncounterObs: this.cloneJsonSchema(
              tb_presumptive_encounter_obs
            )
          });
          break;
        case 'moh731V2023Moh729b':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_base),
            moh731V2023Moh729bArtBase: this.cloneJsonSchema(
              moh_731_v2023_moh_729b_art_base
            )
          });
          break;
        case 'moh731V2023Moh729bPrep':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_prep_base),
            moh731V2023PrepVisitsBase: this.cloneJsonSchema(
              moh_731_v2023_prep_visits_base
            ),
            moh731V2023PrepEncounters: this.cloneJsonSchema(
              moh_731_v2023_prep_encounters
            ),
            moh731V2023PrepLatestPerDay: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_per_day
            ),
            moh731V2023PrepLatestInitial: this.cloneJsonSchema(
              moh_731_v2023_prep_latest_initial
            )
          });
          break;
        case 'moh731V2023Moh729bPep':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_pep_base),
            moh731V2023Moh729bPepSignature: this.cloneJsonSchema(
              moh_731_v2023_moh_729b_pep_signature
            ),
            moh731V2023Moh729bPepMeds: this.cloneJsonSchema(
              moh_731_v2023_moh_729b_pep_meds
            ),
            moh731V2023PepBase: this.cloneJsonSchema(moh_731_v2023_pep_base),
            moh731V2023PepDays: this.cloneJsonSchema(moh_731_v2023_pep_days),
            moh731V2023PepEncounters: this.cloneJsonSchema(
              moh_731_v2023_pep_encounters
            )
          });
          break;
        case 'moh731V2023Moh729bHbv':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_hbv_base),
            moh731V2023AncHbvBase: this.cloneJsonSchema(
              moh_731_v2023_anc_hbv_base
            ),
            moh731V2023AncHbvDays: this.cloneJsonSchema(
              moh_731_v2023_anc_hbv_days
            ),
            moh731V2023AncHbvEncounters: this.cloneJsonSchema(
              moh_731_v2023_anc_hbv_encounters
            ),
            moh731V2023HbvScreening: this.cloneJsonSchema(
              moh_731_v2023_hbv_screening
            )
          });
          break;
        case 'moh731V2023Moh729bTpt':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_tpt_base)
          });
          break;
        case 'moh731V2023Moh729bCm':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_cm_base),
            moh731V2023Moh729bCmEncounters: this.cloneJsonSchema(
              moh_731_v2023_moh_729b_cm_encounters
            )
          });
          break;
        case 'moh731V2023Moh729bProphylaxis':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_prophylaxis_base),
            moh731V2023Moh729bProphylaxisEncounters: this.cloneJsonSchema(
              moh_731_v2023_moh_729b_prophylaxis_encounters
            )
          });
          break;
        case 'moh731V2023Moh729bInfant':
          resolve({
            main: this.cloneJsonSchema(moh_731_v2023_moh_729b_infant_base),
            moh731V2023Moh729bInfantEncounters: this.cloneJsonSchema(
              moh_731_v2023_moh_729b_infant_encounters
            )
          });
          break;
        case 'careTreatmentAggregate':
          resolve({
            main: this.cloneJsonSchema(care_and_treatment_aggregate),
            careTreatmentBase: this.cloneJsonSchema(care_and_treatment_base)
          });
          break;
        case 'careTreatmentPatientList':
          resolve({
            main: this.cloneJsonSchema(care_and_treatment_patient_list),
            careTreatmentPage: this.cloneJsonSchema(care_and_treatment_page),
            careTreatmentBase: this.cloneJsonSchema(care_and_treatment_base)
          });
          break;
        case 'presumptiveTbRegister':
          resolve({
            main: this.cloneJsonSchema(presumptive_tb_base),
            presumptiveTbEncounters: this.cloneJsonSchema(
              presumptive_tb_encounters
            )
          });
          break;
        case 'moh731V2023NutritionPatientListTemplate':
          resolve({
            main: this.cloneJsonSchema(
              moh_731_v2023_nutrition_patient_list_template
            )
          });
          break;
        case 'tbAggregate3X':
          resolve({
            main: this.cloneJsonSchema(tb_aggregate3x),
            tbBase3X: this.cloneJsonSchema(tb_base3x)
          });
          break;
        case 'moh_366_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_366_patient_list_template)
          });
          break;
        case 'prep_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(prep_patient_list_template)
          });
          break;
        case 'claimsSummary':
          resolve({
            main: this.cloneJsonSchema(claims_summary)
          });
          break;
        case 'claimsSummaryAggregate':
          resolve({
            main: this.cloneJsonSchema(claims_summary_aggregate),
            claimsSummaryBase: this.cloneJsonSchema(claims_summary_base)
          });
          break;
        case 'claim_summary_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(claims_summary_patient_list_template)
          });
          break;
        case 'lab706Aggregate':
          resolve({
            main: this.cloneJsonSchema(lab_706_aggregate),
            lab706Base: this.cloneJsonSchema(lab_706_base)
          });
          break;
        case 'lab706PatientList':
          resolve({
            main: this.cloneJsonSchema(lab_706_patient_list),
            lab706Base: this.cloneJsonSchema(lab_706_base)
          });
          break;
        case 'MOH-505-report':
          resolve({
            main: this.cloneJsonSchema(moh_505_report)
          });
          break;
        case 'moh505AgeDisaggregation':
          resolve({
            main: this.cloneJsonSchema(moh_505_disaggregation),
            moh505ReportBase: this.cloneJsonSchema(moh_505_base)
          });
          break;
        case 'moh505PatientList':
          resolve({
            main: this.cloneJsonSchema(moh_505_patient_list)
          });
          break;
        case 'moh_510_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_510_patient_list_template)
          });
          break;
        case 'moh_512_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_512_patient_list_template)
          });
          break;
        case 'tb_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(tb_patient_list_template)
          });
          break;
        case 'moh_413_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_413_patient_list_template)
          });
          break;
        case 'hpvAggregate':
          resolve({
            main: this.cloneJsonSchema(hpv_710_agregate),
            hpvBase: this.cloneJsonSchema(hpv_710_base)
          });
          break;
        case 'moh_407_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_407_patient_list_template)
          });
          break;
        case 'MOH-645-report':
          resolve({
            main: this.cloneJsonSchema(moh_645_report)
          });
          break;
        case 'moh645MonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_645_monthly_aggregate),
            moh645ActivityBase: this.cloneJsonSchema(moh_645_activity_base)
          });
          break;
        case 'moh645DiagnosticsAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_645_diagnostics_aggregate),
            moh645DiagnosticsBase: this.cloneJsonSchema(
              moh_645_diagnostics_base
            )
          });
          break;
        case 'moh-645-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(moh_645_patient_list_template)
          });
          break;
        case 'MOH-643-report':
          resolve({
            main: this.cloneJsonSchema(moh_643_report)
          });
          break;
        case 'moh643MonthlyAggregate':
          resolve({
            main: this.cloneJsonSchema(moh_643_monthly_aggregate),
            moh643TestsBase: this.cloneJsonSchema(moh_643_tests_base)
          });
          break;
        case 'moh-643-patient-list-template':
          resolve({
            main: this.cloneJsonSchema(moh_643_patient_list_template)
          });
          break;
        case 'moh733Report':
          resolve({
            main: this.cloneJsonSchema(moh_733_report)
          });
          break;
        case 'clientCategoryAggregate':
          resolve({
            main: this.cloneJsonSchema(client_category_733_aggregate),
            clientCategoryBase: this.cloneJsonSchema(client_category_733_base)
          });
          break;
        case 'nutritionInterventionAggregate':
          resolve({
            main: this.cloneJsonSchema(nutrition_intervention_733_aggregate),
            nutritionInterventionBase: this.cloneJsonSchema(
              nutrition_intervention_733_base
            )
          });
          break;
        case 'nutritionStatusAggregate':
          resolve({
            main: this.cloneJsonSchema(nutrition_status_733_aggregate),
            nutritionStatusBase: this.cloneJsonSchema(nutrition_status_733_base)
          });
          break;
        case 'pregnantBreastfeedingAggregate':
          resolve({
            main: this.cloneJsonSchema(pregnant_breastfeeding_733_aggregate),
            pregnantBreastfeedingBase: this.cloneJsonSchema(
              pregnant_breastfeeding_733_base
            )
          });
          break;
        case 'treatmentOutcomeAggregate':
          resolve({
            main: this.cloneJsonSchema(treatment_outcome_733_aggregate),
            treatmentOutcomeBase: this.cloneJsonSchema(
              treatment_outcome_733_base
            )
          });
          break;
        case 'moh_733_patient_list_template':
          resolve({
            main: this.cloneJsonSchema(moh_733_patient_list_template)
          });
        default:
          reject('Unknown report ', reportName);
          break;
      }
    });
  }

  // Base datasets carry LEFT JOINs for columns that only patient lists show
  // (latest viral load, vitals, identifiers...). An aggregate that never reads
  // those columns still pays for the joins, and some of them build a derived
  // table over every patient in the database. Drop each LEFT JOIN that no
  // column used by the other schemas, and no filter or kept join, refers to.
  // INNER JOINs are always kept since they decide which rows are counted.
  pruneUnusedJoins(reportSchemas) {
    const referencesAlias = (text, alias) =>
      new RegExp('\\b' + alias + '\\.').test(text);
    const columnText = (column) =>
      JSON.stringify([column.column, column.expressionOptions]);

    Object.keys(reportSchemas).forEach((name) => {
      const base = reportSchemas[name];
      if (!base || !Array.isArray(base.sources) || !base.columns) {
        return;
      }
      const prunable = base.sources
        .filter((s) => s.join && s.join.type === 'LEFT' && s.alias)
        .map((s) => s.alias);
      if (prunable.length === 0) {
        return;
      }

      const consumers = JSON.stringify(
        Object.keys(reportSchemas)
          .filter((other) => other !== name)
          .map((other) => {
            const s = reportSchemas[other];
            return [s.columns, s.filters, s.groupBy];
          })
      );
      const usedColumns = base.columns.filter((c) =>
        new RegExp('\\b' + c.alias + '\\b').test(consumers)
      );

      let neededText = JSON.stringify([
        usedColumns.map(columnText),
        base.filters,
        base.groupBy
      ]);
      // A kept join can refer to another joined table in its condition.
      let needed = new Set();
      let grew = true;
      while (grew) {
        grew = false;
        prunable.forEach((alias) => {
          if (!needed.has(alias) && referencesAlias(neededText, alias)) {
            needed.add(alias);
            const source = base.sources.find((s) => s.alias === alias);
            neededText += JSON.stringify(source.join.joinCondition);
            grew = true;
          }
        });
      }

      const dropped = prunable.filter((alias) => !needed.has(alias));
      if (dropped.length === 0) {
        return;
      }
      base.sources = base.sources.filter((s) => !dropped.includes(s.alias));
      base.columns = base.columns.filter(
        (c) => !dropped.some((alias) => referencesAlias(columnText(c), alias))
      );
    });
  }

  generateReportQuery(reportSchemas, params) {
    let jSql = this.getJson2Sql(reportSchemas, params);
    return new Promise((resolve, reject) => {
      try {
        resolve(jSql.generateSQL().toString());
      } catch (error) {
        console.error('Error generating report sql statement', error);
        reject('Encountered an unexpected error', error);
      }
    });
  }

  getJson2Sql(reportSchemas, params) {
    return new Json2Sql(reportSchemas.main, reportSchemas, params);
  }

  executeReportQuery(sqlQuery) {
    let runner = this.getSqlRunner();
    return new Promise((resolve, reject) => {
      runner
        .executeQuery(sqlQuery)
        .then((results) => {
          resolve({
            results: results
          });
        })
        .catch((error) => {
          console.error('Error Executing Mysql Query', error);
          reject(error);
        });
    });
  }

  transFormResults(reportSchemas, result) {
    return new Promise((resolve, reject) => {
      try {
        if (
          reportSchemas &&
          reportSchemas.main &&
          reportSchemas.main.transFormDirectives &&
          reportSchemas.main.transFormDirectives.disaggregationColumns &&
          reportSchemas.main.transFormDirectives.joinColumn
        ) {
          const reportProcessorHelpersService = new ReportProcessorHelpersService();
          let final = reportProcessorHelpersService.tranform(result.results, {
            use: reportSchemas.main.transFormDirectives.disaggregationColumns,
            skip: reportSchemas.main.transFormDirectives.skipColumns || [],
            joinColumn: reportSchemas.main.transFormDirectives.joinColumn
          });
          result.results = final;
        }
        resolve(result);
      } catch (error) {
        console.error(error);
        reject(error);
        // expected output: SyntaxError: unterminated string literal
        // Note - error messages will vary depending on browser
      }
    });
  }

  getSqlRunner() {
    return new QueryService();
  }

  cloneJsonSchema(schema) {
    return JSON.parse(JSON.stringify(schema));
  }
}

const db = require('../../etl-db');

export class MOHRegistersService {
  constructor() {}

  getMoh511Register(locationUuid, startDate, endDate) {
    if (!locationUuid) {
      throw new Error('Location not defined');
    }
    if (!startDate) {
      throw new Error('startDate not defined');
    }
    if (!endDate) {
      throw new Error('endDate not defined');
    }

    const locationUuids = (Array.isArray(locationUuid)
      ? locationUuid
      : String(locationUuid).split(',')
    )
      .map((uuid) => uuid.trim())
      .filter(Boolean);

    return new Promise((resolve, reject) => {
      const sql = `SELECT 
    a.encounter_datetime as date,
    pi.identifier as cr_number,
    null as cwc_number,
    a.birth_notification_number as birth_notification_number,
    CONCAT_WS(' ', COALESCE(pn.given_name, ''), COALESCE(pn.middle_name, ''), COALESCE(pn.family_name, '')) as full_names,
    a.age_in_years as age,
    p.gender as sex,
    pa.county_district as county_subcounty,
    pa.city_village as village_estate_landmark,
    attribute.value as phone_number,
    a.weight as weight_in_kgs,
    a.weight_category as weight_category,
    a.height as height,
    a.height_category as height_category,
    a.muac as muac,
    a.exclusive_breastfeeding_less_6_months as exclusive_breastfeeding_less_6_months,
    a.vitamin_a as vitamin_a_supplimentation,
    a.dewormed as dewormed,
    a.mnps_supplimentation as mnps_supplimentation,
    a.developmental_milestones as developmental_milestones_assessment,
    a.danger_signs as danger_signs,
    a.disability as disability,
    a.immunization_status_up_to_date as immunization_status_up_to_date,
    a.llin_given as llin_given,
    a.follow_up as follow_up_for,
    a.referred_from as referred_from,
    a.referred_to as referred_to,
    a.reason_for_referral as reason_for_referral,
    a.remarks as remarks
FROM
    etl.flat_moh_710 a
        INNER JOIN
    amrs.person p ON p.person_id = a.person_id AND p.voided = 0
        INNER JOIN
    amrs.location l ON l.location_id = a.location_id
        LEFT JOIN
    amrs.patient_identifier pi ON pi.patient_id = a.person_id AND pi.identifier_type = 55 AND pi.voided = 0
        INNER JOIN
    amrs.person_name pn ON pn.person_id = a.person_id AND (pn.voided IS NULL || pn.voided = 0) AND pn.preferred = 1
        LEFT JOIN 
    amrs.person_address pa ON a.person_id = pa.person_id AND pa.voided = 0
        LEFT JOIN
    amrs.person_attribute attribute ON attribute.person_id = a.person_id AND attribute.person_attribute_type_id = 10
WHERE l.uuid IN (?)
  AND DATE(a.encounter_datetime) >= ?
  AND DATE(a.encounter_datetime) <= ?
  group by a.person_id`;
      const queryParts = {
        sql: sql,
        values: [locationUuids, startDate, endDate]
      };
      db.queryServer(queryParts, function (result) {
        result.sql = sql;
        resolve(result.result);
      });
    });
  }

  getMoh368Register(locationUuid, startDate, endDate) {
    if (!locationUuid) {
      throw new Error('Location not defined');
    }
    if (!startDate) {
      throw new Error('startDate not defined');
    }
    if (!endDate) {
      throw new Error('endDate not defined');
    }

    const locationUuids = (Array.isArray(locationUuid)
      ? locationUuid
      : String(locationUuid).split(',')
    )
      .map((uuid) => uuid.trim())
      .filter(Boolean);

    return new Promise((resolve, reject) => {
      const sql = `SELECT 
    a.encounter_datetime as admission_date,
    pi.identifier as nutrition_reg_number,
    a.birth_notification_number as birth_notification_number,
    CONCAT_WS(' ', COALESCE(pn.given_name, ''), COALESCE(pn.middle_name, ''), COALESCE(pn.family_name, '')) as client_name,
    pa.city_village as address,
    a.age as age,
    p.gender as sex,
    null as inhousehold_food_security,
    a.admission_criteria as admission_criteria,
    a.type_of_admission as type_of_admission,
    a.serostatus as serostatus,
    a.tb_status as tb_status,
    a.height as height,
    a.weight as weight,
    a.weight_for_height as whz_score,
    a.muac_diagnosis as muac,
    pa.county_district as county_subcounty,
    attribute.value as phone_number,
    a.weight as weight_in_kgs,
    a.height as height,
    a.muac as muac,
    null as discharge_weight,
    null as discharge_height,
    null as discharge_whz,
    null as discharge_muac,
    if(a.nutrition_outcome is not null AND a.nutrition_outcome != '', a.encounter_datetime, null) as exit_date,
    null as length_of_stay,
    a.nutrition_outcome,
    a.remarks
FROM
    etl.flat_moh_711 a
        INNER JOIN
    amrs.person p ON p.person_id = a.person_id AND p.voided = 0
        INNER JOIN
    amrs.location l ON l.location_id = a.location_id
        LEFT JOIN
    amrs.patient_identifier pi ON pi.patient_id = a.person_id AND pi.identifier_type = 55 AND pi.voided = 0
        INNER JOIN
    amrs.person_name pn ON pn.person_id = a.person_id AND (pn.voided IS NULL || pn.voided = 0) AND pn.preferred = 1
        LEFT JOIN 
    amrs.person_address pa ON a.person_id = pa.person_id AND pa.voided = 0
        LEFT JOIN
    amrs.person_attribute attribute ON attribute.person_id = a.person_id AND attribute.person_attribute_type_id = 10
WHERE l.uuid IN (?)
  AND DATE(a.encounter_datetime) >= ?
  AND DATE(a.encounter_datetime) <= ?
  AND a.encounter_type in (80,168)
  group by a.person_id`;
      const queryParts = {
        sql: sql,
        values: [locationUuids, startDate, endDate]
      };
      db.queryServer(queryParts, function (result) {
        result.sql = sql;
        resolve(result.result);
      });
    });
  }

  getMoh409Register(locationUuid, startDate, endDate) {
    if (!locationUuid) {
      throw new Error('Location not defined');
    }
    if (!startDate) {
      throw new Error('startDate not defined');
    }
    if (!endDate) {
      throw new Error('endDate not defined');
    }

    const locationUuids = (Array.isArray(locationUuid)
      ? locationUuid
      : String(locationUuid).split(',')
    )
      .map((uuid) => uuid.trim())
      .filter(Boolean);

    return new Promise((resolve, reject) => {
      const sql = `SELECT 
    a.encounter_datetime as date,
    pi.identifier as cr_id,
    CONCAT_WS(' ', COALESCE(pn.given_name, ''), COALESCE(pn.middle_name, ''), COALESCE(pn.family_name, '')) as client_name,
    a.serostatus as serostatus,
    if(a.therapeutic_foods = 'F-100','f100', null) as f100,
    if(a.therapeutic_foods = 'F-75','f75', null) as f75,
    if(a.therapeutic_foods = 'RUTF','rutf', null) as rutf,
    if(a.therapeutic_foods = 'RUSF','rusf', null) as rusf,
    null as corn_soy_blend_300g,
    null as corn_soy_blend_1_5kg,
    null as fortified_blended_food_children,
    null as fortified_blended_food_adults,
    null as fortified_blended_food_pregnant,
    null as micronutrient_powder,
    null as others


FROM
    etl.flat_moh_711 a
        INNER JOIN
    amrs.person p ON p.person_id = a.person_id AND p.voided = 0
        INNER JOIN
    amrs.location l ON l.location_id = a.location_id
        LEFT JOIN
    amrs.patient_identifier pi ON pi.patient_id = a.person_id AND pi.identifier_type = 55 AND pi.voided = 0
        INNER JOIN
    amrs.person_name pn ON pn.person_id = a.person_id AND (pn.voided IS NULL || pn.voided = 0) AND pn.preferred = 1
WHERE l.uuid IN (?)
  AND DATE(a.encounter_datetime) >= ?
  AND DATE(a.encounter_datetime) <= ?
  AND a.encounter_type in (80,168)
  group by a.person_id`;
      const queryParts = {
        sql: sql,
        values: [locationUuids, startDate, endDate]
      };
      db.queryServer(queryParts, function (result) {
        result.sql = sql;
        resolve(result.result);
      });
    });
  }

  getMoh405Register(locationUuid, startDate, endDate) {
    if (!locationUuid) {
      throw new Error('Location not defined');
    }
    if (!startDate) {
      throw new Error('startDate not defined');
    }
    if (!endDate) {
      throw new Error('endDate not defined');
    }

    const locationUuids = (Array.isArray(locationUuid)
      ? locationUuid
      : String(locationUuid).split(',')
    )
      .map((uuid) => uuid.trim())
      .filter(Boolean);

    return new Promise((resolve, reject) => {
      const sql = `SELECT
    pn.uuid AS patient_uuid,
    a.person_id AS person_id,
    a.encounter_datetime AS date_of_visit,
    anc_number.identifier AS anc_number,
    nupi.identifier AS nupi,
    cr.identifier AS cr_id,
    a.anc_visit_number AS number_of_anc_visits,

    CONCAT_WS(
        ' ',
        COALESCE(person_name.given_name, ''),
        COALESCE(person_name.middle_name, ''),
        COALESCE(person_name.family_name, '')
    ) AS full_names,

    pn.birthdate AS date_of_birth,
    a.age AS age,
    pa.county_district AS county_sub_county,
    pa.city_village AS village_estate_landmark,
    attribute.value AS phone_number,
    a.marital_status AS marital_status,
    a.parity AS parity,
    a.gravidae AS gravidae,
    a.last_lmp_date AS last_lmp_date,
    a.edd AS edd,
    a.gestation_in_weeks AS gestation_in_weeks,
    a.muac AS muac,
    a.height AS height,
    a.weight AS weight,
    a.bp_systolic AS bp_systolic,
    a.bp_diastolic AS bp_diastolic,

    CONCAT_WS(
        '/',
        a.bp_systolic,
        a.bp_diastolic
    ) AS blood_pressure,

    a.breast_exam_done AS breast_exam_done,
    a.breast_exam_done AS breast_exam_finding,

    IF(a.fgm_complications = 1, 'Y', 'N') AS fgm,

    a.fgm_complications AS fgm_complications,
    a.haemoglobin AS haemoglobin,
    a.blood_sugar_test AS blood_sugar_test,
    a.blood_group_status AS blood_group_status,
    a.urinalysis AS urinalysis,
    a.rpr_vdrl_duo AS rpr_vdrl_duo,
    a.rpr_vdrl_duo_results AS rpr_vdrl_duo_results,
    a.hepatitisB AS hepatitisB,
    a.hepatitisB_treatment AS hepatitisB_treatment,
    a.tb_screening AS tb_screening,
    a.hiv_test_type AS hiv_test_type,

    -- HIV Test 1
    a.hiv_test_1_kit_name AS hiv_test_1_kit_name,
    a.hiv_test_1_lot_no AS hiv_test_1_lot_no,
    a.hiv_test_1_expiry_date AS hiv_test_1_expiry_date,
    a.hiv_test_1_test_result AS hiv_test_1_test_result,

    -- HIV Test 2
    a.hiv_test_2_kit_name AS hiv_test_2_kit_name,
    a.hiv_test_2_lot_no AS hiv_test_2_lot_no,
    a.hiv_test_2_expiry_date AS hiv_test_2_expiry_date,
    a.hiv_test_2_test_result AS hiv_test_2_test_result,

    -- HIV Test 3
    a.hiv_test_3_kit_name AS hiv_test_3_kit_name,
    a.hiv_test_3_lot_no AS hiv_test_3_lot_no,
    a.hiv_test_3_expiry_date AS hiv_test_3_expiry_date,
    a.hiv_test_3_test_result AS hiv_test_3_test_result,

    a.hiv_results AS hiv_results,
    a.maternal_haart AS maternal_haart,
    a.infant_prophylaxis AS infant_prophylaxis,
    a.partner_tested_for_hiv AS partner_tested_for_hiv,
    a.other_conditions AS other_conditions,
    a.other_conditions AS other_conditions_treatment,
    a.deworming AS deworming,
    a.ipt_dose AS ipt_dose,
    a.tt_dose AS tt_dose,
    a.supplimentation AS supplementation,
    a.llins_anc_clients AS llitns,
    a.referred_from AS referral_from,
    a.referred_to AS referral_to,
    a.reason_for_referral AS reason_for_referral,
    a.remarks AS remarks,
    a.visit_type AS visit_type,
    a.rtc AS rtc,
    a.haemoglobin AS hb,
    a.maturity_in_weeks AS maturity_in_weeks,

    IF(
        a.hiv_results IS NOT NULL,
        a.encounter_datetime,
        NULL
    ) AS date_of_hiv_test

FROM etl.flat_moh_711 a

INNER JOIN amrs.person pn
    ON pn.person_id = a.person_id
INNER JOIN
    amrs.location l ON l.location_id = a.location_id

LEFT JOIN amrs.patient_identifier anc_number
    ON anc_number.patient_id = a.person_id
    AND anc_number.identifier_type = 48

LEFT JOIN amrs.patient_identifier nupi
    ON nupi.patient_id = a.person_id
    AND nupi.identifier_type = 45

INNER JOIN amrs.person_name person_name
    ON a.person_id = person_name.person_id
    AND (
        person_name.voided IS NULL
        OR person_name.voided = 0
    )
    AND person_name.preferred = 1

LEFT JOIN amrs.person_attribute attribute
    ON attribute.person_id = a.person_id
    AND attribute.person_attribute_type_id = 10

LEFT JOIN amrs.patient_identifier cr
    ON a.person_id = cr.patient_id
    AND (
        cr.voided IS NULL
        OR cr.voided = 0
    )
    AND cr.identifier_type = 55

LEFT JOIN amrs.person_address pa
    ON a.person_id = pa.person_id

WHERE a.encounter_type IN (264, 265)
AND l.uuid IN (?)
  AND DATE(a.encounter_datetime) >= ?
  AND DATE(a.encounter_datetime) <= ?

GROUP BY a.person_id

ORDER BY a.encounter_datetime ASC`;
      const queryParts = {
        sql: sql,
        values: [locationUuids, startDate, endDate]
      };
      db.queryServer(queryParts, function (result) {
        result.sql = sql;
        resolve(result.result);
      });
    });
  }

  getMoh406Register(locationUuid, startDate, endDate) {
    if (!locationUuid) {
      throw new Error('Location not defined');
    }
    if (!startDate) {
      throw new Error('startDate not defined');
    }
    if (!endDate) {
      throw new Error('endDate not defined');
    }

    const locationUuids = (Array.isArray(locationUuid)
      ? locationUuid
      : String(locationUuid).split(',')
    )
      .map((uuid) => uuid.trim())
      .filter(Boolean);

    return new Promise((resolve, reject) => {
      const sql = `
      SELECT
    pn.uuid AS patient_uuid,
    a.person_id AS person_id,
    a.encounter_datetime AS date_of_visit,
    pnc_number.identifier AS pnc_number,
    nupi.identifier AS nupi,
    cr.identifier AS cr_id,

    CONCAT_WS(
        ' ',
        COALESCE(person_name.given_name, ''),
        COALESCE(person_name.middle_name, ''),
        COALESCE(person_name.family_name, '')
    ) AS full_names,

    pn.birthdate AS date_of_birth,
    a.age AS age,
    pa.county_district AS county_sub_county,
    pa.city_village AS village_estate_landmark,
    attribute.value AS phone_number,
    a.marital_status AS marital_status,
    a.date_of_delivery AS date_of_delivery,
    a.place_of_delivery AS place_of_delivery,
    a.mode_of_delivery AS mode_of_delivery,
    a.post_partum_timing_mother AS timing_mother,
    a.post_partum_care_infants AS timing_baby,
    a.temperature AS temperature,
    a.pulse AS pulse,

    CONCAT_WS(
        '/',
        a.bp_systolic,
        a.bp_diastolic
    ) AS blood_pressure,

    a.pallor_present AS pallor_present,
    a.breast_exam AS breast,
    a.uterus AS uterus,
    a.pph AS pph,
    a.c_section_site AS c_section_site,
    a.lochia AS lochia,
    a.episiotomy AS episiotomy,
    a.fistula AS fistula,
    a.tb_screening AS tb_screening,
    a.hiv_test_type AS tested_pnc,

    -- HIV Test 1
    a.hiv_test_1_kit_name AS hiv_test_1_kit_name,
    a.hiv_test_1_lot_no AS hiv_test_1_lot_no,
    a.hiv_test_1_expiry_date AS hiv_test_1_expiry_date,
    a.hiv_test_1_test_result AS hiv_test_1_test_result,

    -- HIV Test 2
    a.hiv_test_2_kit_name AS hiv_test_2_kit_name,
    a.hiv_test_2_lot_no AS hiv_test_2_lot_no,
    a.hiv_test_2_expiry_date AS hiv_test_2_expiry_date,
    a.hiv_test_2_test_result AS hiv_test_2_test_result,

    -- HIV Test 3
    a.hiv_test_3_kit_name AS hiv_test_3_kit_name,
    a.hiv_test_3_lot_no AS hiv_test_3_lot_no,
    a.hiv_test_3_expiry_date AS hiv_test_3_expiry_date,
    a.hiv_test_3_test_result AS hiv_test_3_test_result,

    -- HIV results and prophylaxis
    a.hiv_results AS hiv_test_results_pnc,
    NULL AS hiv_result_pnc_less_6_weeks,
    NULL AS hiv_result_pnc_greater_6_weeks,
    NULL AS maternal_haart_less_6_weeks,
    NULL AS maternal_haart_greater_6_weeks,
    NULL AS infant_prophylaxis_less_6_weeks,
    NULL AS infant_prophylaxis_greater_6_weeks,

    -- Cervical cancer screening
    a.cervical_cancer_method AS cervical_cancer_method,
    a.cervical_cancer_result AS cervical_cancer_result,

    -- Postpartum family planning
    a.women_received_post_partum_fp AS ppfp_method,
    a.women_couselled_on_post_partum_fp
        AS women_couselled_on_post_partum_fp,

    a.maternal_haart AS maternal_haart,
    a.maternal_complications AS other_maternal_complications,
    a.haemanitics AS haemanitics,

    -- Referrals
    a.referred_from AS referral_from,
    a.referred_to AS referral_to,
    a.reason_for_referral AS reason_for_referral,
    a.remarks AS remarks,

    -- Vitals and additional information
    a.weight AS weight,
    a.height AS height,
    a.bp_systolic AS bp_systolic,
    a.bp_diastolic AS bp_diastolic,
    a.client_type AS client_type,
    a.women_couselled_on_post_partum_fp AS counselled,

    IF(
        a.hiv_results IS NOT NULL,
        a.encounter_datetime,
        NULL
    ) AS date_of_hiv_test

FROM etl.flat_moh_711 a

INNER JOIN amrs.person pn
    ON pn.person_id = a.person_id
    AND pn.voided = 0

INNER JOIN
    amrs.location l ON l.location_id = a.location_id

LEFT JOIN amrs.patient_identifier pnc_number
    ON pnc_number.patient_id = a.person_id
    AND pnc_number.identifier_type = 48

LEFT JOIN amrs.patient_identifier nupi
    ON nupi.patient_id = a.person_id
    AND nupi.identifier_type = 45

LEFT JOIN amrs.person_name person_name
    ON a.person_id = person_name.person_id
    AND (
        person_name.voided IS NULL
        OR person_name.voided = 0
    )
    AND person_name.preferred = 1

LEFT JOIN amrs.person_attribute attribute
    ON attribute.person_id = a.person_id
    AND attribute.person_attribute_type_id = 10

LEFT JOIN amrs.patient_identifier cr
    ON a.person_id = cr.patient_id
    AND (
        cr.voided IS NULL
        OR cr.voided = 0
    )
    AND cr.identifier_type = 55

LEFT JOIN amrs.person_address pa
    ON a.person_id = pa.person_id

WHERE a.encounter_type IN (266, 267)
AND l.uuid IN (?)
  AND DATE(a.encounter_datetime) >= ?
  AND DATE(a.encounter_datetime) <= ?

GROUP BY a.person_id

ORDER BY a.encounter_datetime ASC
      `;
      const queryParts = {
        sql: sql,
        values: [locationUuids, startDate, endDate]
      };
      db.queryServer(queryParts, function (result) {
        result.sql = sql;
        resolve(result.result);
      });
    });
  }

  getMoh333Register(locationUuid, startDate, endDate) {
    console.log('Executing getMoh333Register');
    console.log('getMoh333Register', locationUuid, startDate, endDate);
    if (!locationUuid) {
      throw new Error('Location not defined');
    }
    if (!startDate) {
      throw new Error('startDate not defined');
    }
    if (!endDate) {
      throw new Error('endDate not defined');
    }

    const locationUuids = (Array.isArray(locationUuid)
      ? locationUuid
      : String(locationUuid).split(',')
    )
      .map((uuid) => uuid.trim())
      .filter(Boolean);

    return new Promise((resolve, reject) => {
      const sql = `
      SELECT
    a.person_id AS person_id,
    a.encounter_type AS encounter_type,
    a.encounter_id AS encounter_id,

    MIN(
        CASE
            WHEN a.encounter_type = 273
            THEN a.encounter_datetime
        END
    ) AS admission_date,

    cr_id.identifier AS cr_id,
    mat_number.identifier AS mat_number,
    nupi.identifier AS nupi,

    CONCAT_WS(
        ' ',
        COALESCE(person_name.given_name, ''),
        COALESCE(person_name.middle_name, ''),
        COALESCE(person_name.family_name, '')
    ) AS full_names,

    pn.birthdate AS date_of_birth,
    a.age AS age,
    pa.county_district AS county_sub_county,
    pa.city_village AS village_estate_landmark,
    attribute.value AS phone_number,
    a.marital_status AS marital_status,
    a.parity AS parity,
    a.gravidae AS gravidae,
    a.anc_visit_number AS no_of_anc_visits,
    a.last_lmp_date AS last_lmp_date,
    a.edd AS edd,
    a.diagnosis AS diagnosis,

    -- Delivery information
    a.duration_of_labour AS duration_of_labour,
    a.date_of_delivery AS date_of_delivery,
    a.time_of_delivery AS time_of_delivery,
    a.gestation_at_birth AS gestation_at_birth,
    a.mode_of_delivery AS mode_of_delivery,
    a.no_of_babies_delivered AS no_of_babies_delivered,
    a.placenta_complete AS placenta_complete,
    a.uterotonic_given AS uterotonic_given,
    a.vaginal_examination AS vaginal_examination,
    a.blood_loss AS blood_loss,
    a.mothers_status_after_delivery AS mothers_status_after_delivery,

    -- Maternal death notification
    IF(
        a.date_maternal_death_notified IS NOT NULL,
        'Y',
        'NA'
    ) AS maternal_deaths_notified,

    a.date_maternal_death_notified AS date_maternal_death_notified,
    a.maternal_complications AS delivery_complication,

    -- Newborn information
    a.apgar_score_at_5_min AS apgar_score,
    a.birth_outcome AS birth_outcome,
    a.child_birth_weight AS birth_weight,
    a.child_gender AS sex,
    a.bf_within_1_hour AS initiated_on_bf_in_1_hour,
    a.kangaroo_mother_care AS kangaroo_mother_care,
    a.tetracycline_given AS teo_given_at_birth,
    a.chlorhexidine_applied AS chlorhexidine_applied_on_cord_stamp,
    a.birth_with_deformity AS birth_with_deformity,
    a.type_of_deformity AS type_of_deformity,
    a.vitamin_k AS vitamin_k_given,

    -- Syphilis testing
    a.rpr_vdrl_duo AS vdrl_rpr_results,
    a.rpr_vdrl_duo_results AS duo_test_result,

    -- HIV Test 1
    a.hiv_test_1_kit_name AS hiv_test_1_kit_name,
    a.hiv_test_1_lot_no AS hiv_test_1_lot_no,
    a.hiv_test_1_expiry_date AS hiv_test_1_expiry_date,
    a.hiv_test_1_test_result AS hiv_test_1_test_result,

    -- HIV Test 2
    a.hiv_test_2_kit_name AS hiv_test_2_kit_name,
    a.hiv_test_2_lot_no AS hiv_test_2_lot_no,
    a.hiv_test_2_expiry_date AS hiv_test_2_expiry_date,
    a.hiv_test_2_test_result AS hiv_test_2_test_result,

    -- HIV Test 3
    a.hiv_test_3_kit_name AS hiv_test_3_kit_name,
    a.hiv_test_3_lot_no AS hiv_test_3_lot_no,
    a.hiv_test_3_expiry_date AS hiv_test_3_expiry_date,
    a.hiv_test_3_test_result AS hiv_test_3_test_result,

    -- HIV results and prophylaxis
    a.hiv_results AS hiv_result_maternity,
    a.hiv_test_type AS hiv_test_type,
    a.maternal_haart AS maternal_haart,
    a.infant_prophylaxis AS infant_prophylaxis,
    a.partner_tested_for_hiv AS partner_tested_for_hiv,
    a.counselled_on_infant_feeding AS counselled_on_infant_feeding,

    -- Delivery conducted by
    IF(
        o.concept_id = 12092,
        o.value_text,
        NULL
    ) AS delivery_conducted_by,

    a.birth_notification_number AS birth_notification_number,

    -- Discharge information
    MAX(
        CASE
            WHEN a.encounter_type = 274
            THEN a.encounter_datetime
        END
    ) AS discharge_date,

    CASE
        WHEN o.value_coded = 159 THEN 'Dead'
        WHEN o.value_coded = 8701 THEN 'Alive'
        ELSE NULL
    END AS discharge_status,

    -- Referral information
    a.referred_from AS referral_from,
    a.referred_to AS referred_to,
    a.reason_for_referral AS reason_for_referral,
    a.remarks AS comments,

    IF(
        a.hiv_results is not null,
        a.encounter_datetime,
        NULL
    ) AS date_of_hiv_test

FROM etl.flat_moh_711 a

INNER JOIN amrs.person pn
    ON pn.person_id = a.person_id

INNER JOIN
    amrs.location l ON l.location_id = a.location_id

LEFT JOIN amrs.patient_identifier mat_number
    ON mat_number.patient_id = a.person_id
    AND mat_number.identifier_type = 49

LEFT JOIN amrs.patient_identifier nupi
    ON nupi.patient_id = a.person_id
    AND nupi.identifier_type = 45

INNER JOIN amrs.person_name person_name
    ON a.person_id = person_name.person_id
    AND (
        person_name.voided IS NULL
        OR person_name.voided = 0
    )
    AND person_name.preferred = 1

LEFT JOIN amrs.person_attribute attribute
    ON attribute.person_id = a.person_id
    AND attribute.person_attribute_type_id = 10

LEFT JOIN amrs.patient_identifier cr_id
    ON a.person_id = cr_id.patient_id
    AND (
        cr_id.voided IS NULL
        OR cr_id.voided = 0
    )
    AND cr_id.identifier_type = 55

LEFT JOIN amrs.person_address pa
    ON a.person_id = pa.person_id

LEFT JOIN amrs.obs o
    ON o.encounter_id = a.encounter_id
    AND o.voided = 0
    AND (
        o.concept_id = 12092
        OR o.value_coded IN (159, 8701)
    )

WHERE a.encounter_type IN (196, 274, 273, 269)
AND l.uuid IN (?)
  AND DATE(a.encounter_datetime) >= ?
  AND DATE(a.encounter_datetime) <= ?

GROUP BY a.person_id

ORDER BY a.encounter_datetime ASC
      `;
      const queryParts = {
        sql: sql,
        values: [locationUuids, startDate, endDate]
      };
      db.queryServer(queryParts, function (result) {
        result.sql = sql;
        resolve(result.result);
      });
    });
  }
}

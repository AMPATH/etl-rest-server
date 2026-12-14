const EMAIL_ATTRIBUTE_TYPE_UUID = 'ecabe213-160b-11ef-ad65-a0d3c1fcd41c';
const PHONE_NUMBER_ATTRIBUTE_TYPE_UUID = '72a759a8-1359-11df-a1f1-0026b9348838';

const QUERY_TIMEOUT_MS = 10000;

const CONTACT_SQL = `
  SELECT pat.uuid AS attribute_type_uuid, pa.value
  FROM amrs.users u
  JOIN amrs.person_attribute pa
    ON pa.person_id = u.person_id AND pa.voided = 0
  JOIN amrs.person_attribute_type pat
    ON pat.person_attribute_type_id = pa.person_attribute_type_id
  WHERE (u.username = ? OR u.system_id = ?)
    AND u.retired = 0
    AND pat.uuid IN (?, ?)
  ORDER BY pa.date_created DESC`;

/**
 * Looks up the OTP delivery contacts for a user from the database, so that
 * the destination can never be chosen by the caller.
 */
class ContactService {
  constructor(db) {
    this.db = db || require('../../etl-db');
  }

  query(sql, values) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error('Timed out looking up contact details')),
        QUERY_TIMEOUT_MS
      );
      this.db.queryServer({ sql, values }, (result) => {
        clearTimeout(timer);
        if (result.error) {
          reject(new Error('Failed to look up contact details'));
        } else {
          resolve(result.result || []);
        }
      });
    });
  }

  async getContacts(username) {
    const rows = await this.query(CONTACT_SQL, [
      username,
      username,
      EMAIL_ATTRIBUTE_TYPE_UUID,
      PHONE_NUMBER_ATTRIBUTE_TYPE_UUID
    ]);

    // Rows are newest first; keep the most recent non-empty value of each type.
    const find = (typeUuid) => {
      const row = rows.find(
        (r) =>
          r.attribute_type_uuid === typeUuid &&
          typeof r.value === 'string' &&
          r.value.trim() !== ''
      );
      return row ? row.value.trim() : null;
    };

    return {
      email: find(EMAIL_ATTRIBUTE_TYPE_UUID),
      phone: find(PHONE_NUMBER_ATTRIBUTE_TYPE_UUID)
    };
  }
}

module.exports = ContactService;

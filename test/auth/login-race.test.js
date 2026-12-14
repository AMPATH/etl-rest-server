/**
 * Two OpenMRS 3 logins at the same time each get their own role and user.
 *
 * Login resolves the user's locations from the database between reading the
 * OpenMRS user and building the credentials. With the user kept in shared
 * state, a second login during that wait gave the first user the second
 * user's privileges. Uses the real etl-authorizer, with a fake OpenMRS and a
 * location lookup that answers the first login last.
 */
const http = require('http');

let mockOpenmrsPort;

jest.mock(
  '../../conf/config',
  () => ({
    openmrs: {
      host: '127.0.0.1',
      get port() {
        return mockOpenmrsPort;
      },
      applicationName: 'amrs',
      https: false
    }
  }),
  { virtual: true }
);

// First lookup answers after the second.
let mockLookups = 0;
jest.mock('../../dao/analytics/etl-analytics-dao', () => ({
  resolveLocationUuidsToName: (uuids, cb) => {
    const wait = mockLookups++ === 0 ? 60 : 5;
    setTimeout(() => cb(uuids.map((uuid) => ({ uuid, name: uuid }))), wait);
  }
}));

const authorizer = require('../../authorization/etl-authorizer');
const {
  validateSessionAsync
} = require('../../authorization/openmrs-cookie-auth');

const USERS = {
  clinician: {
    uuid: 'uuid-clinician',
    username: 'clinician',
    privileges: [{ display: 'View Patients' }],
    roles: [{ display: 'Clinician' }],
    userProperties: { grantAccessToLocationOperationalData: 'loc-1' }
  },
  analyst: {
    uuid: 'uuid-analyst',
    username: 'analyst',
    privileges: [{ display: 'View Data Analytics' }],
    roles: [{ display: 'Analyst' }],
    userProperties: { grantAccessToLocationOperationalData: 'loc-2' }
  }
};

let openmrs;

beforeAll(async () => {
  openmrs = http.createServer((req, res) => {
    const id = /JSESSIONID=([^;]+)/.exec(req.headers.cookie || '')[1];
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ authenticated: true, user: USERS[id] }));
  });
  await new Promise((resolve) => openmrs.listen(0, '127.0.0.1', resolve));
  mockOpenmrsPort = openmrs.address().port;
});

afterAll(() => new Promise((resolve) => openmrs.close(resolve)));

test('concurrent logins each get their own privileges and user', async () => {
  const isSuperUser = jest.spyOn(authorizer, 'isSuperUser');
  isSuperUser.mockReturnValue(false);
  try {
    const [clinician, analyst] = await Promise.all([
      validateSessionAsync('clinician'),
      validateSessionAsync('analyst')
    ]);

    expect(clinician.username).toBe('clinician');
    expect(clinician.role).toEqual(['View Patients']);
    expect(clinician.openmrsUser.uuid).toBe('uuid-clinician');
    expect(clinician.authorizedLocations.map((l) => l.uuid)).toEqual(['loc-1']);
    expect(clinician.session).toBe('JSESSIONID=clinician');

    expect(analyst.role).toEqual(['View Data Analytics']);
    expect(analyst.openmrsUser.uuid).toBe('uuid-analyst');
  } finally {
    isSuperUser.mockRestore();
  }
});

test('login does not change the process-wide user', async () => {
  await validateSessionAsync('clinician');
  expect(authorizer.getUser()).toBe(null);
});

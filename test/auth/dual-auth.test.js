/**
 * One server, two frontends: the Angular app (HTTP Basic) and OpenMRS 3
 * (JSESSIONID cookie, calling routes without the '/etl' prefix).
 *
 * Builds a hapi server with the real auth strategies and prefix-compat hook,
 * against a fake OpenMRS session endpoint.
 */
const http = require('http');

const VALID_SESSION = 'valid-session-id';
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
jest.mock('../../authorization/etl-authorizer', () => ({
  setUser: jest.fn(),
  getUserAuthorizedLocations: (props, cb) => cb([{ uuid: '*', name: 'All' }]),
  isSuperUser: () => false,
  getAllPrivilegesArray: () => [],
  getCurrentUserPreviliges: () => ['View Patients']
}));
jest.mock('../../request-config', () => ({ setAuthorization: jest.fn() }));

const Hapi = require('hapi');
const Basic = require('hapi-auth-basic');
const authStrategies = require('../../authorization/auth-strategies');
const etlPrefixCompat = require('../../lib/etl-prefix-compat');

function fakeOpenmrs() {
  return http.createServer((req, res) => {
    const valid = (req.headers.cookie || '').includes(
      'JSESSIONID=' + VALID_SESSION
    );
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify(
        valid
          ? {
              authenticated: true,
              sessionLocation: { uuid: 'loc-1' },
              user: { username: 'o3user', userProperties: {} }
            }
          : { authenticated: false }
      )
    );
  });
}

function basicValidate(username, password, callback) {
  if (username === 'angular' && password === 'secret') {
    return callback(null, true, { username: 'angular', role: [] });
  }
  return callback(null, false);
}

const whoami = (request, reply) =>
  reply({
    strategy: request.auth.strategy,
    username: request.auth.credentials.username,
    path: request.path
  });

let openmrs;
let server;

beforeAll((done) => {
  openmrs = fakeOpenmrs().listen(0, '127.0.0.1', () => {
    mockOpenmrsPort = openmrs.address().port;
    server = new Hapi.Server();
    server.connection({ port: 0, routes: { cors: true } });
    server.register(Basic, (err) => {
      if (err) return done(err);
      authStrategies.register(server, basicValidate);
      server.route([
        { method: 'GET', path: '/etl/patient/{uuid}/vitals', handler: whoami },
        { method: 'GET', path: '/etl/only-prefixed', handler: whoami },
        { method: 'GET', path: '/unprefixed', handler: whoami },
        // A root catch-all matches every path; it must not stop rewrites.
        {
          method: 'GET',
          path: '/{param*}',
          config: { auth: false },
          handler: (request, reply) => reply('catch-all')
        },
        {
          method: 'GET',
          path: '/etl/public',
          config: { auth: false },
          handler: (request, reply) => reply('ok')
        }
      ]);
      etlPrefixCompat.register(server);
      server.initialize(done);
    });
  });
});

afterAll((done) => {
  server.stop(() => openmrs.close(done));
});

const inject = (url, headers = {}) =>
  server.inject({ method: 'GET', url, headers });
const basic = (u, p) => 'Basic ' + Buffer.from(u + ':' + p).toString('base64');

describe('dual auth', () => {
  test('Angular: Basic credentials authenticate via the simple strategy', async () => {
    const res = await inject('/etl/patient/1/vitals', {
      authorization: basic('angular', 'secret')
    });
    expect(res.statusCode).toBe(200);
    expect(res.result).toMatchObject({
      strategy: 'simple',
      username: 'angular'
    });
  });

  test('Angular: wrong password is a 401 that keeps the Basic challenge', async () => {
    const res = await inject('/etl/patient/1/vitals', {
      authorization: basic('angular', 'wrong')
    });
    expect(res.statusCode).toBe(401);
    expect(res.headers['www-authenticate']).toMatch(/Basic/);
  });

  test('OpenMRS 3: a valid JSESSIONID authenticates via the cookie strategy', async () => {
    const res = await inject('/etl/patient/1/vitals', {
      cookie: 'other=1; JSESSIONID=' + VALID_SESSION
    });
    expect(res.statusCode).toBe(200);
    expect(res.result).toMatchObject({
      strategy: 'openmrs-cookie',
      username: 'o3user'
    });
  });

  test('OpenMRS 3: an invalid JSESSIONID is a 401 with no browser challenge', async () => {
    const res = await inject('/etl/patient/1/vitals', {
      cookie: 'JSESSIONID=expired'
    });
    expect(res.statusCode).toBe(401);
    expect(res.headers['www-authenticate']).toBeUndefined();
  });

  test('Basic is tried first: a stale cookie does not block valid Basic credentials', async () => {
    const res = await inject('/etl/patient/1/vitals', {
      authorization: basic('angular', 'secret'),
      cookie: 'JSESSIONID=expired'
    });
    expect(res.statusCode).toBe(200);
    expect(res.result.strategy).toBe('simple');
  });

  test('no credentials at all is a 401', async () => {
    const res = await inject('/etl/patient/1/vitals');
    expect(res.statusCode).toBe(401);
  });

  test('auth: false routes stay public', async () => {
    const res = await inject('/etl/public');
    expect(res.statusCode).toBe(200);
  });
});

describe('/etl prefix compatibility', () => {
  test('a path without /etl is served by its /etl route', async () => {
    const res = await inject('/patient/1/vitals?x=1', {
      cookie: 'JSESSIONID=' + VALID_SESSION
    });
    expect(res.statusCode).toBe(200);
    expect(res.result.path).toBe('/etl/patient/1/vitals');
  });

  test('a path that has its own route is not rewritten', async () => {
    const res = await inject('/unprefixed', {
      authorization: basic('angular', 'secret')
    });
    expect(res.statusCode).toBe(200);
    expect(res.result.path).toBe('/unprefixed');
  });

  test('an unknown path still falls to the catch-all', async () => {
    const res = await inject('/does-not-exist');
    expect(res.result).toBe('catch-all');
  });

  test('CORS preflight for an unprefixed path is matched to the /etl route', async () => {
    const res = await server.inject({
      method: 'OPTIONS',
      url: '/only-prefixed',
      headers: {
        origin: 'https://o3.example',
        'access-control-request-method': 'GET'
      }
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe(
      'https://o3.example'
    );
  });
});

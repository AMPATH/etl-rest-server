/**
 * One server, two frontends: the Angular app (HTTP Basic) and OpenMRS 3
 * (JSESSIONID cookie, calling routes without the '/etl' prefix).
 *
 * Builds a hapi 21 server the way etl-server.js does (real auth strategies,
 * routes loader, legacy reply adapter and prefix-compat hook), against a fake
 * OpenMRS session endpoint.
 */
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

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

const Hapi = require('@hapi/hapi');
const Basic = require('@hapi/basic');
const { adaptRoutes } = require('../../lib/hapi-legacy-handler');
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
let routesDir;

// A route module like the ones in app/routes, loaded by lib/hapi-routes-loader.
const ROUTE_MODULE = `
const routes = [
  {
    method: 'GET',
    path: '/etl/from-routes-dir',
    config: {
      handler: function (request, reply) {
        reply({ strategy: request.auth.strategy });
      }
    }
  }
];
exports.routes = (server) => server.route(routes);
`;

beforeAll(async () => {
  await new Promise((resolve) => {
    openmrs = fakeOpenmrs().listen(0, '127.0.0.1', resolve);
  });
  mockOpenmrsPort = openmrs.address().port;

  routesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etl-routes-'));
  fs.writeFileSync(path.join(routesDir, 'sample.route.js'), ROUTE_MODULE);

  server = Hapi.server({
    port: 0,
    routes: { cors: true, response: { emptyStatusCode: 200 } }
  });
  // Same order as etl-server.js: auth before any route.
  await server.register(Basic);
  authStrategies.register(server, basicValidate);
  await server.register({
    plugin: require('../../lib/hapi-routes-loader'),
    options: { dir: routesDir }
  });
  server.route(
    adaptRoutes([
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
    ])
  );
  etlPrefixCompat.register(server);
  await server.initialize();
});

afterAll(async () => {
  await server.stop();
  await new Promise((resolve) => openmrs.close(resolve));
  fs.rmSync(routesDir, { recursive: true, force: true });
});

const inject = async (url, headers = {}) => {
  const res = await server.inject({ method: 'GET', url, headers });
  res.body = res.result;
  return res;
};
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

  test('routes loaded from app/routes are protected by the default auth', async () => {
    const anonymous = await inject('/etl/from-routes-dir');
    expect(anonymous.statusCode).toBe(401);
    const res = await inject('/etl/from-routes-dir', {
      cookie: 'JSESSIONID=' + VALID_SESSION
    });
    expect(res.statusCode).toBe(200);
    expect(res.result.strategy).toBe('openmrs-cookie');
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

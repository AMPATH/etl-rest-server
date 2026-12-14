/**
 * The role (hapi-authorization 4) and location (location-authorizer plugin)
 * checks on hapi 21, as etl-server.js registers them.
 *
 * A test auth scheme takes the credentials from an `x-test-user` header, so
 * each test controls the user's roles and authorized locations.
 */
const Hapi = require('@hapi/hapi');
const Boom = require('@hapi/boom');
const hapiAuthorization = require('hapi-authorization');
const locationAuthorizer = require('../../authorization/location-authorizer.plugin');
const { adaptRoutes } = require('../../lib/hapi-legacy-handler');

const ok = (request, reply) => reply('ok');

let server;

beforeAll(async () => {
  server = Hapi.server();
  server.auth.scheme('test', () => ({
    authenticate: (request, h) => {
      const header = request.headers['x-test-user'];
      if (!header) {
        throw Boom.unauthorized(null, 'Test');
      }
      return h.authenticated({ credentials: JSON.parse(header) });
    }
  }));
  server.auth.strategy('test', 'test');
  server.auth.default('test');

  await server.register([
    {
      plugin: hapiAuthorization,
      options: { roles: ['View Patients', 'View Data Analytics'] }
    },
    { plugin: locationAuthorizer, options: {} }
  ]);

  server.route(
    adaptRoutes([
      {
        method: 'GET',
        path: '/etl/needs-role',
        config: {
          plugins: { hapiAuthorization: { role: 'View Patients' } },
          handler: ok
        }
      },
      {
        method: 'GET',
        path: '/etl/by-location',
        config: {
          plugins: {
            openmrsLocationAuthorizer: {
              locationParameter: [{ type: 'query', name: 'locationUuids' }]
            }
          },
          handler: ok
        }
      }
    ])
  );
  await server.initialize();
});

afterAll(() => server.stop());

const user = (overrides = {}) =>
  JSON.stringify(
    Object.assign(
      {
        username: 'u',
        role: ['View Patients'],
        authorizedLocations: [{ uuid: 'loc-1', type: 'operational' }]
      },
      overrides
    )
  );

const get = (url, credentials) =>
  server.inject({
    method: 'GET',
    url,
    headers: credentials ? { 'x-test-user': credentials } : {}
  });

describe('role checks (hapi-authorization)', () => {
  test('a user with the role gets through', async () => {
    const res = await get('/etl/needs-role', user());
    expect(res.statusCode).toBe(200);
  });

  test('a user without the role is forbidden', async () => {
    const res = await get(
      '/etl/needs-role',
      user({ role: ['View Data Analytics'] })
    );
    expect(res.statusCode).toBe(403);
  });

  test('no credentials is a 401', async () => {
    const res = await get('/etl/needs-role');
    expect(res.statusCode).toBe(401);
  });
});

describe('location checks (location-authorizer plugin)', () => {
  test('an authorized location gets through', async () => {
    const res = await get('/etl/by-location?locationUuids=loc-1', user());
    expect(res.statusCode).toBe(200);
  });

  test('an unauthorized location is forbidden', async () => {
    const res = await get('/etl/by-location?locationUuids=loc-2', user());
    expect(res.statusCode).toBe(403);
  });

  test('a user with access to all locations gets through', async () => {
    const res = await get(
      '/etl/by-location?locationUuids=loc-2',
      user({ authorizedLocations: [{ uuid: '*', type: 'operational' }] })
    );
    expect(res.statusCode).toBe(200);
  });
});

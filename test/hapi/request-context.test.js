/**
 * The OpenMRS session used by request-config.js belongs to the request being
 * handled, not to whoever logged in last (lib/request-context.js).
 *
 * Runs a real hapi server and a fake OpenMRS that echoes the Cookie header it
 * receives, and fires overlapping requests from different users.
 */
const http = require('http');

// etl-authorizer loads the analytics DAO, which needs a database config.
jest.mock('../../dao/analytics/etl-analytics-dao', () => ({}));

const Hapi = require('@hapi/hapi');
const Bluebird = require('bluebird');
const mysql = require('mysql');
const Connection = require('mysql/lib/Connection');
const requestContext = require('../../lib/request-context');
const requestConfig = require('../../request-config');
const authorizer = require('../../authorization/etl-authorizer');
const { adaptRoute } = require('../../lib/hapi-legacy-handler');

let openmrs;
let openmrsUrl;
let server;

// Shared between the /wait and /release routes in the bluebird test.
let release = null;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

beforeAll(async () => {
  openmrs = http.createServer((req, res) => {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ cookie: req.headers.cookie || '' }));
  });
  await new Promise((resolve) => openmrs.listen(0, '127.0.0.1', resolve));
  openmrsUrl = `http://127.0.0.1:${openmrs.address().port}/session`;

  server = Hapi.server({ routes: { response: { emptyStatusCode: 200 } } });
  // Stands in for the Basic and cookie strategies: credentials.session is the
  // OpenMRS session cookie, as both real strategies set it.
  server.auth.scheme('test', () => ({
    authenticate: (request, h) => {
      const user = request.headers['x-user'];
      if (!user) {
        throw require('@hapi/boom').unauthorized(null, 'test');
      }
      return h.authenticated({
        credentials: {
          username: user,
          session: `JSESSIONID=${user}`,
          openmrsUser: {
            uuid: `uuid-${user}`,
            privileges: [{ display: `privilege-${user}` }],
            roles: [{ display: `role-${user}` }]
          }
        }
      });
    }
  }));
  server.auth.strategy('test', 'test');
  server.auth.default('test');

  server.route(
    [
      {
        // The handler waits `ms` before calling OpenMRS, so requests overlap.
        method: 'GET',
        path: '/openmrs/{ms}',
        handler: (request, reply) => {
          setTimeout(() => {
            requestConfig
              .getRequestPromise({}, openmrsUrl)
              .then((body) => reply(body.cookie))
              .catch((err) => reply(err));
          }, Number(request.params.ms));
        }
      },
      {
        method: 'GET',
        path: '/wait',
        handler: (request, reply) => {
          new Bluebird((resolve) => {
            release = resolve;
          }).then(() => reply(requestConfig.getAuthorization()));
        }
      },
      {
        method: 'GET',
        path: '/release',
        handler: (request, reply) => {
          release();
          reply('released');
        }
      },
      {
        method: 'GET',
        path: '/public',
        config: {
          auth: false,
          handler: (request, reply) => reply(requestConfig.getAuthorization())
        }
      },
      {
        // Reads the user after `ms`, as DAOs do after a query.
        method: 'GET',
        path: '/whoami/{ms}',
        handler: (request, reply) => {
          setTimeout(() => {
            reply({
              uuid: authorizer.getUser().uuid,
              privileges: authorizer.getCurrentUserPreviliges(),
              roles: authorizer.getCurrentUserRoles()
            });
          }, Number(request.params.ms));
        }
      },
      {
        method: 'GET',
        path: '/set-then-read',
        handler: (request, reply) => {
          requestConfig.setAuthorization('JSESSIONID=changed-in-handler');
          reply(requestConfig.getAuthorization());
        }
      }
    ].map(adaptRoute)
  );
  await server.initialize();
});

afterAll(async () => {
  await server.stop();
  await new Promise((resolve) => openmrs.close(resolve));
});

afterEach(() => {
  requestConfig.setAuthorization('');
});

function get(url, user) {
  return server.inject({
    method: 'GET',
    url,
    headers: user ? { 'x-user': user } : {}
  });
}

describe('per-request OpenMRS session', () => {
  test('overlapping requests each call OpenMRS with their own session', async () => {
    // Earlier requests wait longest, so they call OpenMRS after the later
    // logins: with one shared session they would all send the last user's.
    const users = Array.from({ length: 20 }, (_, i) => `user${i}`);
    const responses = await Promise.all(
      users.map((user, i) => get(`/openmrs/${(20 - i) * 3}`, user))
    );
    responses.forEach((res, i) => {
      expect(res.statusCode).toBe(200);
      expect(res.payload).toBe(`JSESSIONID=${users[i]}`);
    });
  });

  test('a bluebird callback keeps the session of the request that registered it', async () => {
    const waiting = get('/wait', 'alice');
    await delay(20);
    // bob's request resolves alice's promise.
    const released = await get('/release', 'bob');
    expect(released.payload).toBe('released');
    expect((await waiting).payload).toBe('JSESSIONID=alice');
  });

  test('a route without auth sends no session, even when a default is set', async () => {
    requestConfig.setAuthorization('JSESSIONID=worker');
    const res = await get('/public');
    expect(res.statusCode).toBe(200);
    expect(res.payload).toBe('');
  });

  test('setAuthorization inside a request changes only that request', async () => {
    const res = await get('/set-then-read', 'carol');
    expect(res.payload).toBe('JSESSIONID=changed-in-handler');
    expect(requestConfig.getAuthorization()).toBe('');
  });

  test('outside a request, setAuthorization sets the default (worker scripts)', () => {
    requestConfig.setAuthorization('Basic d29ya2Vy');
    expect(requestConfig.getAuthorization()).toBe('Basic d29ya2Vy');
  });
});

describe('per-request user (etl-authorizer)', () => {
  test('overlapping requests each see their own user', async () => {
    const users = Array.from({ length: 20 }, (_, i) => `user${i}`);
    const responses = await Promise.all(
      users.map((user, i) => get(`/whoami/${(20 - i) * 3}`, user))
    );
    responses.forEach((res, i) => {
      expect(JSON.parse(res.payload)).toEqual({
        uuid: `uuid-${users[i]}`,
        privileges: [`privilege-${users[i]}`],
        roles: [`role-${users[i]}`]
      });
    });
  });

  test('setUser inside a request does not change the process-wide user', () => {
    requestContext.run({ authorization: '', user: null }, () => {
      authorizer.setUser({ uuid: 'inside', privileges: [], roles: [] });
      expect(authorizer.getUser().uuid).toBe('inside');
    });
    expect(authorizer.getUser()).toBe(null);
  });

  test('getUserPrivileges reads a user without making it current', () => {
    const privileges = authorizer.getUserPrivileges({
      privileges: [{ display: 'View Patients' }]
    });
    expect(privileges).toEqual(['View Patients']);
    expect(authorizer.getUser()).toBe(null);
  });
});

describe('mysql callbacks', () => {
  const sessionNow = () => requestConfig.getAuthorization();

  test('a query callback runs in the context of the caller, not of the socket', () => {
    let seen = [];
    const queries = requestContext.run({ authorization: 'A' }, () => [
      Connection.createQuery('select 1', () => seen.push(sessionNow())),
      Connection.createQuery('select ?', [1], () => seen.push(sessionNow())),
      Connection.createQuery({ sql: 'select 1' }, () => seen.push(sessionNow()))
    ]);
    // mysql calls the callback from the pooled socket, which may belong to
    // another request's context.
    requestContext.run({ authorization: 'B' }, () => {
      queries.forEach((query) => query._callback(null, []));
    });
    expect(seen).toEqual(['A', 'A', 'A']);
  });

  test('a pool.getConnection callback runs in the context of the caller', () => {
    const pool = mysql.createPool({ connectionLimit: 1 });
    const fakeConnection = {};
    pool._freeConnections.push(fakeConnection);
    // Hand the connection back from another context, as a socket would.
    pool.acquireConnection = (connection, cb) =>
      requestContext.run({ authorization: 'B' }, () => cb(null, connection));

    let seen;
    requestContext.run({ authorization: 'A' }, () =>
      pool.getConnection(() => {
        seen = sessionNow();
      })
    );
    expect(seen).toBe('A');
  });
});

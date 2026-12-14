/**
 * hapi 16 style handlers, `function (request, reply)`, run on hapi 21 through
 * lib/hapi-legacy-handler. Each test registers one route and injects a request.
 */
const Hapi = require('@hapi/hapi');
const Boom = require('boom');
const { adaptRoute } = require('../../lib/hapi-legacy-handler');

async function run(handler, routeExtra = {}) {
  const server = Hapi.server({
    routes: { response: { emptyStatusCode: 200 } }
  });
  server.route(
    adaptRoute({
      method: 'GET',
      path: '/t',
      config: Object.assign({ handler }, routeExtra)
    })
  );
  await server.initialize();
  return server.inject({ method: 'GET', url: '/t' });
}

describe('legacy reply adapter', () => {
  test('reply(value) sends the value', async () => {
    const res = await run((request, reply) => reply({ a: 1 }));
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.payload)).toEqual({ a: 1 });
  });

  test('reply from an async callback', async () => {
    const res = await run((request, reply) => {
      setTimeout(() => reply('later'), 5);
    });
    expect(res.payload).toBe('later');
  });

  test('reply(value).code().header() chains apply', async () => {
    const res = await run((request, reply) => {
      reply({ created: true }).code(201).header('x-test', 'yes');
    });
    expect(res.statusCode).toBe(201);
    expect(res.headers['x-test']).toBe('yes');
  });

  test('reply().type().header() with no payload', async () => {
    const res = await run((request, reply) => {
      reply().type('text/plain').header('x-empty', '1');
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['x-empty']).toBe('1');
    expect(res.payload).toBe('');
  });

  test('reply(Boom error) sends the error status', async () => {
    const res = await run((request, reply) => reply(Boom.badData('nope')));
    expect(res.statusCode).toBe(422);
    expect(JSON.parse(res.payload).message).toBe('nope');
  });

  test('reply(new Error()) is a 500', async () => {
    const res = await run((request, reply) => reply(new Error('boom')));
    expect(res.statusCode).toBe(500);
  });

  test('reply(promise) replies with its result', async () => {
    const res = await run((request, reply) => reply(Promise.resolve('done')));
    expect(res.payload).toBe('done');
  });

  test('reply.response(value).code() chains apply', async () => {
    const res = await run((request, reply) => {
      reply.response('Internal Server Error').code(500);
    });
    expect(res.statusCode).toBe(500);
    expect(res.payload).toBe('Internal Server Error');
  });

  test('reply.redirect(uri)', async () => {
    const res = await run((request, reply) => reply.redirect('/elsewhere'));
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe('/elsewhere');
  });

  test('a synchronous throw is a 500, not a hung request', async () => {
    const res = await run(() => {
      throw new Error('sync');
    });
    expect(res.statusCode).toBe(500);
  });

  test('an async handler that rejects is a 500, not a hung request', async () => {
    const res = await run(async () => {
      throw new Error('async');
    });
    expect(res.statusCode).toBe(500);
  });

  test("a reply handler's return value is ignored (e.g. a DAO's own result)", async () => {
    const res = await run((request, reply) => {
      setTimeout(() => reply('from reply'), 5);
      return { notTheResponse: true };
    });
    expect(res.payload).toBe('from reply');
  });

  test('only the first reply counts', async () => {
    const res = await run((request, reply) => {
      reply('first');
      reply('second');
    });
    expect(res.payload).toBe('first');
  });

  test('hapi 21 style: (request, h) returning a value', async () => {
    const res = await run(function (request, h) {
      return { modern: true };
    });
    expect(JSON.parse(res.payload)).toEqual({ modern: true });
  });

  test('hapi 21 style: async handler returning h.response()', async () => {
    const res = await run(async (request, h) => h.response('ok').code(202));
    expect(res.statusCode).toBe(202);
  });

  test('hapi 16 handlers named h that call h.response() (family-history)', async () => {
    const res = await run(function (request, h) {
      Promise.resolve({ type: 'Success' }).then((r) => {
        h.response(r);
      });
    });
    expect(JSON.parse(res.payload)).toEqual({ type: 'Success' });
  });

  test('validate.query on a parameterless path is kept; params is dropped', async () => {
    const Joi = require('joi');
    const route = adaptRoute({
      method: 'GET',
      path: '/v',
      config: {
        handler: (request, reply) => reply('v'),
        validate: { params: { x: Joi.string() }, query: { q: Joi.string() } }
      }
    });
    expect(route.config.validate.params).toBeUndefined();
    expect(route.config.validate.query).toBeDefined();
  });

  test('non-function handlers (inert directory) are left alone', () => {
    const handler = { directory: { path: '/tmp' } };
    const route = adaptRoute({
      method: 'GET',
      path: '/files/{param*}',
      config: { handler }
    });
    expect(route.config.handler).toBe(handler);
  });
});

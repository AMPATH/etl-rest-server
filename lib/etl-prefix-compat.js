'use strict';
/**
 * Backward compatibility for clients that call routes without the '/etl'
 * prefix (the OpenMRS 3 frontend, built against the former cookie-auth
 * branch, which had dropped the prefix from etl-routes.js).
 *
 * '/etl' is the canonical prefix. On each request, if the path has no route of
 * its own but '/etl' + path does, the request is rewritten to the '/etl' route.
 * Paths that already match a route are left alone, so nothing that works today
 * changes. Remove this once every client calls '/etl/...'.
 */
var PREFIX = '/etl';

// A root catch-all such as '/{param*}' (etl-routes has one for OPTIONS)
// matches every path, so it does not count as the path having its own route.
var ROOT_CATCH_ALL = /^\/\{[^}]+\*\d*\}$/;

function routeExists(server, method, path) {
  try {
    var route = server.match(method, path);
    return !!route && !ROOT_CATCH_ALL.test(route.path);
  } catch (e) {
    return false;
  }
}

function register(server) {
  server.ext('onRequest', function (request, reply) {
    var path = request.path;
    if (path === PREFIX || path.indexOf(PREFIX + '/') === 0) {
      return reply.continue();
    }
    // A CORS preflight is matched against the method it asks about.
    var method =
      request.method === 'options'
        ? request.headers['access-control-request-method'] || 'get'
        : request.method;
    method = method.toLowerCase();

    if (
      !routeExists(server, method, path) &&
      routeExists(server, method, PREFIX + path)
    ) {
      var search = request.url.search || '';
      request.setUrl(PREFIX + path + search);
    }
    return reply.continue();
  });
}

module.exports = { register: register, PREFIX: PREFIX };

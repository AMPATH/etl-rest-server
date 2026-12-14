'use strict';
/**
 * Runs hapi 16 style route handlers, `function (request, reply)`, on hapi 21.
 *
 * hapi 21 handlers return their response (or throw); hapi 16 handlers call
 * `reply(...)`, often later from a callback or promise. Rather than rewrite
 * every handler, each route's handler is wrapped when the route is added:
 * the wrapper gives the handler a `reply` with the hapi 16 surface, built on
 * hapi 21's response toolkit `h`, and resolves the request when it is called.
 *
 *   reply(value)          -> h.response(value); returns the response, so
 *                            reply(x).code(201).header(...) chains still work
 *   reply(error)          -> the error becomes the response (Boom or Error)
 *   reply()               -> empty response
 *   reply.response(value) / reply.redirect(uri) / reply.file(path)
 *                          -> h.response / h.redirect / h.file
 *
 * A handler whose second parameter is named `h` (hapi 21 style) may instead
 * return its response, or a promise of it. For `reply` handlers the return
 * value is ignored, because many return a DAO's own value or promise before
 * calling reply. A thrown error or rejected promise becomes the response.
 *
 * Routes whose handler is not a function (e.g. inert's `{ directory: ... }`)
 * are left untouched.
 *
 * Each handler runs in its own request context (lib/request-context.js), which
 * holds the user's OpenMRS session for request-config.js.
 */
var requestContext = require('./request-context');

function isError(value) {
  return value instanceof Error || (value && value.isBoom === true);
}

function isThenable(value) {
  return value && typeof value.then === 'function';
}

function isHapiResponse(value) {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof value.code === 'function' &&
    typeof value.takeover === 'function'
  );
}

// Name of a function's second parameter, e.g. 'reply' or 'h'.
function secondParamName(fn) {
  var src = Function.prototype.toString.call(fn);
  var match = src.match(
    /^(?:async\s+)?(?:function\b[^(]*)?\(?\s*[A-Za-z_$][\w$]*\s*,\s*([A-Za-z_$][\w$]*)/
  );
  return match ? match[1] : null;
}

function wrapHandler(handler) {
  if (typeof handler !== 'function' || handler.__hapiLegacyWrapped) {
    return handler;
  }
  var usesReturnValue = secondParamName(handler) === 'h';

  var wrapped = function (request, h) {
    var self = this;
    return requestContext.runForRequest(request, function () {
      return run.call(self, request, h);
    });
  };

  function run(request, h) {
    var self = this;
    return new Promise(function (resolve, reject) {
      var settled = false;

      function settle(value) {
        if (settled) {
          return value;
        }
        settled = true;
        if (isError(value)) {
          reject(value);
          return value;
        }
        resolve(value);
        return value;
      }

      var reply = function (value) {
        if (isError(value)) {
          return settle(value);
        }
        if (isThenable(value)) {
          // hapi 16 accepted reply(promise) and replied with its result.
          value.then(function (result) {
            settle(isError(result) ? result : h.response(result));
          }, settle);
          return undefined;
        }
        return settle(h.response(value));
      };
      reply.response = function (value) {
        return settle(h.response(value));
      };
      reply.redirect = function (uri) {
        return settle(h.redirect(uri));
      };
      reply.file = function () {
        return settle(h.file.apply(h, arguments));
      };
      reply.view = function () {
        return settle(h.view.apply(h, arguments));
      };

      var returned;
      try {
        returned = handler.call(self, request, reply);
      } catch (err) {
        return settle(err);
      }

      Promise.resolve(returned).then(
        function (value) {
          // hapi 21 style: the handler returned its response. A returned hapi
          // response object (`return h.response(x)`) is always used; any other
          // value only when the handler's second parameter is `h` (Babel hides
          // the names of async functions, so those must return h.response()).
          if (
            isHapiResponse(value) ||
            (usesReturnValue && value !== undefined)
          ) {
            settle(value);
          }
        },
        function (err) {
          settle(err);
        }
      );
    });
  }
  wrapped.__hapiLegacyWrapped = true;
  return wrapped;
}

/**
 * Prepares one route definition for hapi 21: wraps its handler and drops
 * validate.params/path on paths that have no parameters (ignored by hapi 16,
 * rejected by hapi 21 at registration).
 */
function adaptRoute(route) {
  if (!route || typeof route !== 'object') {
    return route;
  }
  if (route.handler) {
    route.handler = wrapHandler(route.handler);
  }
  var opts = route.options || route.config;
  if (opts && typeof opts === 'object') {
    if (opts.handler) {
      opts.handler = wrapHandler(opts.handler);
    }
    if (opts.validate && !/\{[^}]+\}/.test(route.path || '')) {
      delete opts.validate.params;
      delete opts.validate.path;
    }
  }
  return route;
}

function adaptRoutes(routes) {
  return [].concat(routes).map(adaptRoute);
}

module.exports = {
  wrapHandler: wrapHandler,
  adaptRoute: adaptRoute,
  adaptRoutes: adaptRoutes
};

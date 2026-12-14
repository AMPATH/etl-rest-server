'use strict';
/**
 * Per-request context, so code deep in a request (DAOs, OpenMRS REST
 * services) can find the user who made that request, and their OpenMRS
 * session, without them being passed down every call.
 *
 * Before this, request-config.js and etl-authorizer.js kept the session and
 * the user in module variables that every login overwrote. Under concurrent
 * requests, user A's request could call OpenMRS with user B's session or
 * record user B as the actor.
 *
 * Every route handler runs inside `runForRequest` (see hapi-legacy-handler.js),
 * which starts an AsyncLocalStorage context holding the session and OpenMRS
 * user from `request.auth.credentials` (`session`, `openmrsUser`). Node
 * carries that context through callbacks, timers, native promises and
 * `await`.
 *
 * Two libraries this server uses don't carry it on their own, so `install()`
 * fixes them:
 *   - bluebird runs `.then` callbacks from its own queue, in whatever context
 *     drained it; `asyncHooks: true` makes it keep the caller's context.
 *   - mysql runs query and getConnection callbacks from the pooled socket,
 *     whose context is that of the request that first opened the connection;
 *     the callbacks are bound to the context of the code that made the call.
 * Without these, a callback could see an earlier request's session.
 */
var asyncHooks = require('async_hooks');

var storage = new asyncHooks.AsyncLocalStorage();

function getStore() {
  return storage.getStore();
}

function run(store, fn) {
  return storage.run(store, fn);
}

// Runs fn in a new context holding the request's OpenMRS session and user.
function runForRequest(request, fn) {
  var credentials = (request && request.auth && request.auth.credentials) || {};
  return storage.run(
    {
      authorization: credentials.session || '',
      user: credentials.openmrsUser || null
    },
    fn
  );
}

// Wraps a callback so it runs in the context active now, not the context of
// whatever later calls it. Keeps the caller's `this`.
function bindToCurrentContext(fn) {
  if (typeof fn !== 'function') {
    return fn;
  }
  var resource = new asyncHooks.AsyncResource('etl.request-context');
  return function () {
    var args = [fn, this].concat(Array.prototype.slice.call(arguments));
    return resource.runInAsyncScope.apply(resource, args);
  };
}

var installed = false;

function install() {
  if (installed) {
    return;
  }
  installed = true;

  require('bluebird').config({ asyncHooks: true });

  var Connection = require('mysql/lib/Connection');
  var Pool = require('mysql/lib/Pool');

  // Every query goes through Connection.createQuery: connection.query,
  // pool.query and promise-mysql. Its callback may come as any argument.
  var createQuery = Connection.createQuery;
  Connection.createQuery = function (sql, values, callback) {
    return createQuery.call(
      this,
      bindToCurrentContext(sql),
      bindToCurrentContext(values),
      bindToCurrentContext(callback)
    );
  };

  var getConnection = Pool.prototype.getConnection;
  Pool.prototype.getConnection = function (callback) {
    return getConnection.call(this, bindToCurrentContext(callback));
  };
}

install();

module.exports = {
  getStore: getStore,
  run: run,
  runForRequest: runForRequest,
  bindToCurrentContext: bindToCurrentContext,
  install: install
};

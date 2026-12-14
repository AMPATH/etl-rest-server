/*jshint -W003, -W097, -W117, -W026 */
'use strict';
var db = require('../../etl-db');
var _ = require('underscore');
var cache = require('../../session-cache');
var Boom = require('boom');

module.exports = (function () {
  function invalidateUserSession(request, callback) {
    // Cookie (OpenMRS 3) sessions are not cached here: OpenMRS owns them and
    // ends them on its own logout, so there is nothing to remove.
    if (request.auth && request.auth.strategy === 'openmrs-cookie') {
      return callback(
        'user session was invalidated successfully in etl server'
      );
    }
    var key = cache.credentialsKeyFromAuthHeader(request.headers.authorization);
    if (!key) {
      return callback(Boom.badData('Missing or invalid authorization header'));
    }
    cache.removeFromCache(key);
    callback('user session was invalidated successfully in etl server');
  }

  return {
    invalidateUserSession: invalidateUserSession
  };
})();

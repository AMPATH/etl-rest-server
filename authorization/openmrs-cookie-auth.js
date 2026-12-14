'use strict';
/**
 * hapi auth scheme that authenticates a request with the caller's OpenMRS
 * session cookie (JSESSIONID), as sent by the OpenMRS 3 frontend.
 *
 * It runs alongside the 'simple' (HTTP Basic) strategy used by the Angular
 * frontend. hapi tries the strategies listed in the server default in order:
 *  - no JSESSIONID cookie  -> Boom.unauthorized(null, 'Cookie'): hapi marks the
 *    error "missing" and moves on to the next strategy;
 *  - JSESSIONID present but OpenMRS rejects it -> a 401 with a message, which
 *    stops the chain.
 */
var http = require('http');
var https = require('https');
var Boom = require('@hapi/boom');
var config = require('../conf/config');
var authorizer = require('./etl-authorizer');

var SCHEME = 'Cookie';

function getJsessionId(cookieHeader) {
  if (typeof cookieHeader !== 'string') {
    return null;
  }
  var match = cookieHeader.match(/(?:^|;)\s*JSESSIONID\s*=\s*([^;]+)/);
  return match ? match[1].trim() : null;
}

/**
 * Asks OpenMRS for the session behind the cookie. Calls back with
 * (err, currentUser): currentUser is null when the session is not valid.
 */
function validateSession(jsessionId, callback) {
  var sessionCookie = 'JSESSIONID=' + jsessionId;
  var contextPath = config.openmrs.applicationName || 'amrs';
  var client = config.openmrs.https ? https : http;
  var options = {
    hostname: config.openmrs.host,
    port: config.openmrs.port,
    path: '/' + contextPath + '/ws/rest/v1/session',
    headers: { Cookie: sessionCookie, Accept: 'application/json' }
  };

  client
    .get(options, function (res) {
      var body = '';
      res.on('data', function (chunk) {
        body += chunk;
      });
      res.on('end', function () {
        if (res.statusCode === 401 || res.statusCode === 403) {
          return callback(null, null);
        }
        if (res.statusCode !== 200) {
          return callback(
            new Error('OpenMRS session check returned ' + res.statusCode)
          );
        }
        var result;
        try {
          result = JSON.parse(body);
        } catch (parseError) {
          return callback(
            new Error('OpenMRS session check returned a non-JSON response')
          );
        }
        if (result.authenticated !== true || !result.user) {
          return callback(null, null);
        }

        // The user goes into this request's credentials, never into shared
        // state: another login can run while locations resolve.
        authorizer.getUserAuthorizedLocations(
          result.user.userProperties,
          function (authorizedLocations) {
            var currentUser = {
              username: result.user.username,
              role: authorizer.isSuperUser()
                ? authorizer.getAllPrivilegesArray()
                : authorizer.getUserPrivileges(result.user),
              authorizedLocations: authorizedLocations,
              sessionLocation: result.sessionLocation || null,
              openmrsUser: result.user,
              // request-config.js uses this for the request's OpenMRS calls.
              session: sessionCookie
            };
            callback(null, currentUser);
          }
        );
      });
    })
    .on('error', function (error) {
      callback(error);
    });
}

// Promise form of validateSession.
function validateSessionAsync(jsessionId) {
  return new Promise(function (resolve, reject) {
    validateSession(jsessionId, function (err, currentUser) {
      return err ? reject(err) : resolve(currentUser);
    });
  });
}

function scheme(server, options) {
  return {
    authenticate: async function (request, h) {
      var jsessionId = getJsessionId(request.headers.cookie);
      if (!jsessionId) {
        // Not a cookie request: let the next strategy try.
        throw Boom.unauthorized(null, SCHEME);
      }
      var currentUser;
      try {
        currentUser = await validateSessionAsync(jsessionId);
      } catch (err) {
        console.error('OpenMRS cookie authentication error:', err.message);
        throw Boom.unauthorized('Authentication failed', SCHEME);
      }
      if (!currentUser) {
        throw Boom.unauthorized('Invalid or expired OpenMRS session', SCHEME);
      }
      return h.authenticated({ credentials: currentUser });
    }
  };
}

module.exports = {
  scheme: scheme,
  getJsessionId: getJsessionId,
  validateSessionAsync: validateSessionAsync
};

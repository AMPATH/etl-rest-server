'use strict';
/**
 * Auth setup shared by both frontends on one deployment:
 *  - 'simple'         HTTP Basic, sent by the Angular app;
 *  - 'openmrs-cookie' the OpenMRS JSESSIONID cookie, sent by OpenMRS 3.
 *
 * Routes do not name a strategy; they use the server default, which tries
 * 'simple' first and falls through to 'openmrs-cookie' when the request has no
 * Authorization header. A route can still opt out with `auth: false`.
 *
 * Requires the @hapi/basic plugin to be registered on the server first.
 */
var openmrsCookieAuth = require('./openmrs-cookie-auth');

var STRATEGIES = ['simple', 'openmrs-cookie'];

/**
 * Promise form of a hapi 16 style Basic validate function,
 * `validate(username, password, callback(err, isValid, credentials))`, as
 * @hapi/basic expects: `async (request, username, password, h)` resolving to
 * `{ isValid, credentials }`.
 */
function toBasicValidate(legacyValidate) {
  return function (request, username, password, h) {
    return new Promise(function (resolve) {
      legacyValidate(username, password, function (err, isValid, credentials) {
        resolve({
          isValid: !err && isValid === true,
          credentials: credentials
        });
      });
    });
  };
}

/**
 * Registers both strategies and makes them the default. Call it after the
 * @hapi/basic plugin is registered and BEFORE any route is added: in hapi
 * 17+ the default auth only applies to routes added after it is set.
 */
function register(server, basicValidate) {
  server.auth.strategy('simple', 'basic', {
    validate: toBasicValidate(basicValidate)
  });
  server.auth.scheme('openmrs-cookie', openmrsCookieAuth.scheme);
  server.auth.strategy('openmrs-cookie', 'openmrs-cookie');
  server.auth.default({ strategies: STRATEGIES });

  // A 401 for a request with no Authorization header would carry a
  // 'WWW-Authenticate: Basic' challenge, which makes the browser show its own
  // login prompt to OpenMRS 3 (cookie) users. Only send the challenge to
  // requests that actually used Basic auth.
  server.ext('onPreResponse', function (request, h) {
    var response = request.response;
    if (
      response &&
      response.isBoom &&
      response.output.statusCode === 401 &&
      !request.headers.authorization
    ) {
      delete response.output.headers['WWW-Authenticate'];
    }
    return h.continue;
  });
}

module.exports = {
  register: register,
  toBasicValidate: toBasicValidate,
  STRATEGIES: STRATEGIES
};

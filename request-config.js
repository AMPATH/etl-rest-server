'use strict';
var axios = require('axios');
var https = require('https');
var requestContext = require('./lib/request-context');

/**
 * HTTP calls to OpenMRS (and the EID server) on behalf of the current user.
 *
 * The session cookie sent is the one of the request being handled: it comes
 * from the request's context (lib/request-context.js), set from
 * request.auth.credentials.session when the route handler starts. Outside a
 * request, such as in a worker script, the process-wide default set with
 * setAuthorization is used.
 */
module.exports = (function () {
  // Only used outside a request (worker scripts).
  var defaultAuthorization = '';

  // OpenMRS may run behind a self-signed certificate in internal deployments;
  // keep the TLS behavior the previous request-promise client had.
  var httpsAgent = new https.Agent({ rejectUnauthorized: false });

  function getAuthorization() {
    var store = requestContext.getStore();
    return store ? store.authorization || '' : defaultAuthorization;
  }

  function setAuthorization(authorization) {
    var store = requestContext.getStore();
    if (store) {
      store.authorization = authorization;
    } else {
      defaultAuthorization = authorization;
    }
  }

  return {
    getRequestPromise: function getRequestPromise(queryString, url) {
      return axios
        .get(url, {
          params: queryString,
          headers: {
            'User-Agent': 'Request-Promise',
            Cookie: getAuthorization()
          },
          httpsAgent: httpsAgent
        })
        .then(function (response) {
          return response.data;
        });
    },
    setAuthorization: setAuthorization,
    getAuthorization: getAuthorization,
    postRequestPromise: function postRequestPromise(payload, uri) {
      return axios
        .post(uri, payload, {
          headers: {
            'User-Agent': 'Request-Promise',
            Cookie: getAuthorization(),
            'content-type': 'application/json'
          },
          httpsAgent: httpsAgent
        })
        .then(function (response) {
          return response.data;
        });
    },
    deleteRequestPromise: function deleteRequestPromise(uri) {
      // Resolves with the full response (status, headers, data), matching
      // the previous resolveWithFullResponse behavior.
      return axios.delete(uri, {
        headers: {
          'User-Agent': 'Request-Promise',
          Cookie: getAuthorization()
        },
        httpsAgent: httpsAgent
      });
    }
  };
})();

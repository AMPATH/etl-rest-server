try {
  var Hapi = require('hapi');
  var mysql = require('mysql');
  var Good = require('good');
  var requestConfig = require('./request-config');
  var Basic = require('hapi-auth-basic');
  // var etlBroadcast =require('./etl-broadcast');
  var https = require('http');
  var config = require('./conf/config');

  // Security: squel 5.x does not escape single quotes in values by default
  // (GHSA-4qhx-g9wp-g9m6), so any user-controlled value could break out of
  // the generated SQL. Registering a global String value handler escapes
  // every string value before it is inlined. Note: a custom handler replaces
  // squel's default formatting entirely, so this handler must emit the full
  // SQL literal, including the surrounding quotes.
  require('squel').registerValueHandler('string', function (
    value,
    asParam,
    formattingOptions
  ) {
    if (asParam) {
      return value; // bind parameter: the driver escapes it
    }
    var escaped = String(value).replace(/'/g, "''");
    if (formattingOptions && formattingOptions.dontQuote) {
      return escaped;
    }
    return "'" + escaped + "'";
  });

  var requestConfig = require('./request-config');
  var corsHeaders = require('hapi-cors-headers');
  var _ = require('underscore');
  var moment = require('moment');
  var tls = require('tls');
  var fs = require('fs');
  var routes = require('./etl-routes');
  var elasticRoutes = require('./elastic/routes/care.treatment.routes');
  var Inert = require('inert');
  var Vision = require('vision');
  var HapiSwagger = require('hapi-swagger');
  var Pack = require('./package');
  var hapiAuthorization = require('hapi-authorization');
  var authorizer = require('./authorization/etl-authorizer');
  var cluster = require('cluster');
  var os = require('os');
  var locationAuthorizer = require('./authorization/location-authorizer.plugin');
  var cache = require('./session-cache');
  var authStrategies = require('./authorization/auth-strategies');
  var etlPrefixCompat = require('./lib/etl-prefix-compat');
  var numCPUs = os.cpus().length;
  var authencticated = false;
  var server = new Hapi.Server({
    connections: {
      //routes: {cors:{origin:["https://amrs.ampath.or.ke:8443"]}}
      routes: {
        cors: {
          additionalHeaders: ['JSNLog-RequestId']
        }
      }
    }
  });

  var tls_config = false;
  if (config.etl.tls) {
    tls_config = tls.createServer({
      key: fs.readFileSync(config.etl.key),
      cert: fs.readFileSync(config.etl.cert)
    });
  }

  if (config.testMode === true) {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  }

  server.connection({
    port: config.etl.port,
    host: config.etl.host,
    tls: tls_config,
    routes: { log: true }
  });
  var pool = mysql.createPool(config.mysql);

  var validate = function (username, password, callback) {
    try {
      //Openmrs context
      var openmrsAppName = config.openmrs.applicationName || 'amrs';
      var authBuffer = new Buffer(username + ':' + password).toString('base64');
      var options = {
        hostname: config.openmrs.host,
        port: config.openmrs.port,
        path: '/' + openmrsAppName + '/ws/rest/v1/session',
        headers: {
          Authorization: 'Basic ' + authBuffer
        }
      };
      // Key the cached OpenMRS session by username AND password, so a cached
      // session is only reused when the caller presents the correct password.
      var key = cache.credentialsKey(username, password);
      if (config.openmrs.https) {
        https = require('https');
      }
      var session = cache.getFromToCache(key);
      if (session !== null) {
        options.headers['Cookie'] = session.session;
        delete options.headers.Authorization;
      }
      https
        .get(options, function (res) {
          var body = '';
          res.on('data', function (chunk) {
            body += chunk;
          });
          res.on('end', function () {
            var result;
            try {
              result = JSON.parse(body);
            } catch (err) {
              if (session !== null) {
                cache.removeFromCache(key);
                return validate(username, password, callback);
              } else {
                return callback(null, false);
              }
            }
            if (result.authenticated === true) {
              authorizer.setUser(result.user);
              authorizer.getUserAuthorizedLocations(
                result.user.userProperties,
                function (authorizedLocations) {
                  var currentUser = {
                    username: username,
                    role: authorizer.isSuperUser()
                      ? authorizer.getAllPrivilegesArray()
                      : authorizer.getCurrentUserPreviliges(),
                    authorizedLocations: authorizedLocations
                  };
                  var sessionCookie =
                    res.headers['set-cookie'] &&
                    res.headers['set-cookie'].length > 0
                      ? res.headers['set-cookie'][0]
                      : session.session;
                  cache.saveToCache(key, {
                    result: result,
                    currentUser: currentUser,
                    session: sessionCookie
                  });
                  currentUser.session = sessionCookie;
                  requestConfig.setAuthorization(sessionCookie);
                  callback(null, result.authenticated, currentUser);
                }
              );
            } else {
              console.log(
                'An error occurred while trying to validate; user is not authenticated'
              );
              callback(null, false);
            }
          });
        })
        .on('error', function (error) {
          //console.log(error);
          callback(null, false);
        });
    } catch (ex) {
      console.log('An error occurred while trying to validate', ex);
      callback(null, false);
    }
  };

  var HapiSwaggerOptions = {
    info: {
      title: 'REST API Documentation',
      version: Pack.version
    },
    tags: [
      {
        name: 'patient'
      },
      {
        name: 'location'
      }
    ],
    sortEndpoints: 'path'
  };

  // Register the auth strategies BEFORE the route plugins: hapi-routes loads
  // app/routes while it registers, and a route that names a strategy that does
  // not exist yet throws "Unknown authentication strategy" (which hapi
  // swallows, so the server silently never starts).
  //
  // Two strategies serve the two frontends from one deployment:
  //  - 'simple'         HTTP Basic, sent by the Angular app;
  //  - 'openmrs-cookie' the OpenMRS JSESSIONID cookie, sent by OpenMRS 3.
  // Routes do not name a strategy; they use the server default, which tries
  // 'simple' first and falls through to 'openmrs-cookie' when the request has
  // no Authorization header.
  server.register({ register: Basic, options: {} }, function (basicErr) {
    if (basicErr) {
      console.error(basicErr);
      throw basicErr;
    }
    authStrategies.register(server, validate);

    server.register(
      [
        Inert,
        Vision,
        {
          register: HapiSwagger,
          options: HapiSwaggerOptions
        },
        {
          register: require('hapi-routes'),
          options: {
            dir: `${__dirname}/app/routes`
          }
        },
        {
          register: hapiAuthorization,
          options: {
            roles: authorizer.getAllPrivilegesArray()
          }
        },
        {
          register: Good,
          options: {
            reporters: []
          }
        },
        {
          register: locationAuthorizer,
          options: {}
        }
        // {
        //   'register': Nes,
        //   'options': etlBroadcast.getOptions(server)
        // }
      ],

      function (err) {
        if (err) {
          console.error(err);
          throw err; // something bad happened loading the plugin
        }

        //Adding routes
        for (var route in routes) {
          try {
            server.route(routes[route]);
          } catch (badThing) {
            console.error(badThing);
          }
        }

        for (var route in elasticRoutes) {
          server.route(elasticRoutes[route]);
        }

        server.on('response', function (request) {
          if (request.response === undefined || request.response === null) {
            console.log('No response');
          } else {
            var user = '';
            if (request.auth && request.auth.credentials)
              user = request.auth.credentials.username;
            console.log(
              'Username:',
              user +
                '\n' +
                moment().local().format('YYYY-MM-DD HH:mm:ss') +
                ': ' +
                server.info.uri +
                ': ' +
                request.method.toUpperCase() +
                ' ' +
                request.url.path +
                ' \n ' +
                request.response.statusCode
            );
          }
        });

        // OpenMRS 3 calls routes without the '/etl' prefix; see the module.
        etlPrefixCompat.register(server);

        server.ext('onPreResponse', corsHeaders);

        if (config.clusteringEnabled === true && cluster.isMaster) {
          for (var i = 0; i < numCPUs; i++) {
            cluster.fork();
          }

          cluster.on('exit', function (worker, code, signal) {
            //refork the cluster
            //cluster.fork();
          });
        } else {
          //TODO start HAPI server here
          server.start(function () {
            console.log('info', 'Server running at: ' + server.info.uri);
            server.log('info', 'Server running at: ' + server.info.uri);
          });
        }
      }
    );
  });
  module.exports = server;
} catch (error) {
  console.log('error-starting', error);
  throw error;
}

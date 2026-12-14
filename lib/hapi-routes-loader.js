'use strict';

const fs = require('fs');
const path = require('path');
const { adaptRoute } = require('./hapi-legacy-handler');

/**
 * Minimal replacement for the hapi-routes plugin (hapi 16-era, no hapi 21
 * build): registers every first-party route module found in `options.dir`.
 * Each module may export `routes` as a function taking the server (the style
 * used in app/routes), a single route object, an array of routes, or an
 * object whose values are routes/arrays of routes. Each route goes through
 * adaptRoute, so hapi 16 style `(request, reply)` handlers keep working.
 */
exports.plugin = {
  name: 'hapi-routes-loader',
  version: '1.0.0',
  register: async function (server, options) {
    const dir = options.dir;
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.js') && !f.endsWith('.min.js'));

    for (const file of files) {
      const modulePath = path.join(dir, file);
      let exported;
      try {
        exported = require(modulePath);
      } catch (err) {
        console.error('Failed to load route module ' + file, err);
        continue;
      }
      const routeGroups = [];
      const pushExports = (value) => {
        if (Array.isArray(value)) {
          value.forEach((v) => routeGroups.push(v));
        } else if (value && typeof value === 'object') {
          routeGroups.push(value);
        }
      };
      if (exported && typeof exported.routes === 'function') {
        // app/routes modules export `routes = (server) => server.route(...)`:
        // give them a server whose route() adapts each route first.
        const routeServer = Object.create(server);
        routeServer.route = (r) => server.route([].concat(r).map(adaptRoute));
        try {
          exported.routes(routeServer);
        } catch (err) {
          console.error('Failed to register routes from ' + file, err);
        }
        continue;
      }
      if (exported && Array.isArray(exported.routes)) {
        exported.routes.forEach((r) => routeGroups.push(r));
      } else if (exported && typeof exported === 'object') {
        Object.keys(exported).forEach((k) => pushExports(exported[k]));
      }

      const validRoutes = routeGroups
        .filter((r) => r && r.method && r.path)
        .map(adaptRoute);
      if (validRoutes.length > 0) {
        try {
          server.route(validRoutes);
        } catch (err) {
          console.error('Failed to register routes from ' + file, err);
        }
      }
    }
  }
};

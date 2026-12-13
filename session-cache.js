var cache = require('memory-cache');
var bcrypt = require('bcryptjs');
var crypto = require('crypto');

// Per-process random secret so cache keys cannot be precomputed from credentials.
var keySecret = crypto.randomBytes(32);
var moduleDefinition = {
  getFromToCache: getFromToCache,
  saveToCache: saveToCache,
  encriptKey: encriptKey,
  removeFromCache: removeFromCache,
  credentialsKey: credentialsKey,
  credentialsKeyFromAuthHeader: credentialsKeyFromAuthHeader
};

/**
 * Cache key for an authenticated session, derived from both the username and
 * the password. Never key sessions by username alone: that would let any
 * password reuse another user's cached session.
 */
function credentialsKey(username, password) {
  return (
    'session:' +
    crypto
      .createHmac('sha256', keySecret)
      .update(String(username) + ':' + String(password))
      .digest('hex')
  );
}

/**
 * Same key as credentialsKey, computed from a "Basic <base64>" header.
 * Returns null when the header is not valid Basic auth.
 */
function credentialsKeyFromAuthHeader(header) {
  if (typeof header !== 'string' || header.indexOf('Basic ') !== 0) {
    return null;
  }
  var decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  var separator = decoded.indexOf(':');
  if (separator < 0) {
    return null;
  }
  return credentialsKey(
    decoded.slice(0, separator),
    decoded.slice(separator + 1)
  );
}

function getFromToCache(key) {
  return cache.get(key);
}

function saveToCache(key, value) {
  cache.put(key, value, 900000);
}

function encriptKey(key, success, error) {
  var saltRounds = 10;
  bcrypt.hash(key, saltRounds, function (err, hash) {
    // Store hash in your password DB.
    if (err) {
      error(err);
    }
    success('key' + hash + 'key');
  });
}

function removeFromCache(key) {
  cache.del(key);
}
module.exports = moduleDefinition;

const OtpService = require('../otp/otp.service');

const OTP_TTL_SECONDS = 120;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_REQUESTS_PER_HOUR = 5;
const MAX_VERIFY_ATTEMPTS = 5;

const KEY_PREFIX = 'otp:login';

let sharedRedis = null;

function getDefaultRedis() {
  if (!sharedRedis) {
    // Lazily connect so that importing this module does not open a connection.
    const Redis = require('ioredis');
    const config = require('../../conf/config.json');
    sharedRedis = new Redis({
      host: config.redis.REDIS_HOST,
      port: config.redis.REDIS_PORT,
      password: config.redis.REDIS_PASSWORD
    });
  }
  return sharedRedis;
}

class OtpRateLimitError extends Error {
  constructor(message, retryAfterSeconds) {
    super(message);
    this.name = 'OtpRateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .toLowerCase();
}

class OtpStore {
  constructor(redisClient) {
    this.redis = redisClient || getDefaultRedis();
    this.otpService = new OtpService();
  }

  keys(username) {
    const user = normalizeUsername(username);
    return {
      code: `${KEY_PREFIX}:code:${user}`,
      attempts: `${KEY_PREFIX}:attempts:${user}`,
      cooldown: `${KEY_PREFIX}:cooldown:${user}`,
      hourly: `${KEY_PREFIX}:hourly:${user}`
    };
  }

  /**
   * Reserves the right to send an OTP for this user. Enforces a resend
   * cooldown and an hourly cap. Throws OtpRateLimitError when exceeded.
   */
  async reserveSend(username) {
    const keys = this.keys(username);

    const reserved = await this.redis.set(
      keys.cooldown,
      '1',
      'EX',
      RESEND_COOLDOWN_SECONDS,
      'NX'
    );
    if (reserved !== 'OK') {
      const ttl = await this.redis.ttl(keys.cooldown);
      throw new OtpRateLimitError(
        'Please wait before requesting another OTP.',
        ttl > 0 ? ttl : RESEND_COOLDOWN_SECONDS
      );
    }

    const count = await this.redis.incr(keys.hourly);
    if (count === 1) {
      await this.redis.expire(keys.hourly, 3600);
    }
    if (count > MAX_REQUESTS_PER_HOUR) {
      const ttl = await this.redis.ttl(keys.hourly);
      throw new OtpRateLimitError(
        'Too many OTP requests. Please try again later.',
        ttl > 0 ? ttl : 3600
      );
    }
  }

  /**
   * Releases the resend cooldown, e.g. when no OTP could be delivered.
   */
  async releaseSend(username) {
    await this.redis.del(this.keys(username).cooldown);
  }

  /**
   * Stores a hash of the OTP (replacing any previous one) and resets attempts.
   */
  async storeOtp(username, otp) {
    const keys = this.keys(username);
    await this.redis.set(
      keys.code,
      this.otpService.hashOtp(otp),
      'EX',
      OTP_TTL_SECONDS
    );
    await this.redis.del(keys.attempts);
  }

  async discardOtp(username) {
    const keys = this.keys(username);
    await this.redis.del(keys.code, keys.attempts);
  }

  async verify(username, otp) {
    const keys = this.keys(username);
    const storedHash = await this.redis.get(keys.code);

    if (!storedHash) {
      return {
        data: username,
        success: false,
        message: 'OTP is invalid or has expired. Please request a new one.'
      };
    }

    const attempts = await this.redis.incr(keys.attempts);
    if (attempts === 1) {
      await this.redis.expire(keys.attempts, OTP_TTL_SECONDS);
    }
    if (attempts > MAX_VERIFY_ATTEMPTS) {
      await this.discardOtp(username);
      return {
        data: username,
        success: false,
        message: 'Too many incorrect attempts. Please request a new OTP.'
      };
    }

    if (!this.otpService.matchesHash(otp, storedHash)) {
      return { data: username, success: false, message: 'Invalid OTP!' };
    }

    await this.discardOtp(username);
    return { data: username, success: true };
  }
}

module.exports = OtpStore;
module.exports.OtpRateLimitError = OtpRateLimitError;
module.exports.normalizeUsername = normalizeUsername;
module.exports.limits = {
  OTP_TTL_SECONDS,
  RESEND_COOLDOWN_SECONDS,
  MAX_REQUESTS_PER_HOUR,
  MAX_VERIFY_ATTEMPTS
};

/**
 * Minimal in-memory stand-in for the ioredis commands used by OtpStore.
 * Expiry is driven by a controllable clock (advance(seconds)).
 */
class FakeRedis {
  constructor() {
    this.data = new Map();
    this.now = 0;
  }

  advance(seconds) {
    this.now += seconds;
  }

  _alive(key) {
    const entry = this.data.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && entry.expiresAt <= this.now) {
      this.data.delete(key);
      return null;
    }
    return entry;
  }

  async set(key, value, ...args) {
    let ttl = null;
    let nx = false;
    for (let i = 0; i < args.length; i++) {
      if (args[i] === 'EX') ttl = Number(args[++i]);
      else if (args[i] === 'NX') nx = true;
    }
    if (nx && this._alive(key)) return null;
    this.data.set(key, {
      value: String(value),
      expiresAt: ttl === null ? null : this.now + ttl
    });
    return 'OK';
  }

  async get(key) {
    const entry = this._alive(key);
    return entry ? entry.value : null;
  }

  async del(...keys) {
    let removed = 0;
    keys.forEach((key) => {
      if (this.data.delete(key)) removed++;
    });
    return removed;
  }

  async incr(key) {
    const entry = this._alive(key);
    const value = (entry ? Number(entry.value) : 0) + 1;
    this.data.set(key, {
      value: String(value),
      expiresAt: entry ? entry.expiresAt : null
    });
    return value;
  }

  async expire(key, seconds) {
    const entry = this._alive(key);
    if (!entry) return 0;
    entry.expiresAt = this.now + seconds;
    return 1;
  }

  async ttl(key) {
    const entry = this._alive(key);
    if (!entry) return -2;
    if (entry.expiresAt === null) return -1;
    return entry.expiresAt - this.now;
  }
}

module.exports = FakeRedis;

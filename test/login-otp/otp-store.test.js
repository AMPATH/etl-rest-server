const FakeRedis = require('../../test-helpers/fake-redis');
const OtpStore = require('../../service/otp-store/otp-store.service');
const OtpService = require('../../service/otp/otp.service');

const { OtpRateLimitError, limits } = OtpStore;

describe('OtpStore', () => {
  let redis;
  let store;

  beforeEach(() => {
    redis = new FakeRedis();
    store = new OtpStore(redis);
  });

  describe('reserveSend', () => {
    it('enforces the resend cooldown', async () => {
      await store.reserveSend('yoshi');
      await expect(store.reserveSend('yoshi')).rejects.toBeInstanceOf(
        OtpRateLimitError
      );

      redis.advance(limits.RESEND_COOLDOWN_SECONDS);
      await expect(store.reserveSend('yoshi')).resolves.toBeUndefined();
    });

    it('reports how long to wait', async () => {
      await store.reserveSend('yoshi');
      redis.advance(20);
      await expect(store.reserveSend('yoshi')).rejects.toMatchObject({
        retryAfterSeconds: limits.RESEND_COOLDOWN_SECONDS - 20
      });
    });

    it('treats usernames case-insensitively', async () => {
      await store.reserveSend('Yoshi');
      await expect(store.reserveSend(' yoshi ')).rejects.toBeInstanceOf(
        OtpRateLimitError
      );
    });

    it('caps the number of sends per hour', async () => {
      for (let i = 0; i < limits.MAX_REQUESTS_PER_HOUR; i++) {
        await store.reserveSend('yoshi');
        redis.advance(limits.RESEND_COOLDOWN_SECONDS);
      }
      await expect(store.reserveSend('yoshi')).rejects.toThrow(
        /Too many OTP requests/
      );
    });

    it('allows sending again once the cooldown is released', async () => {
      await store.reserveSend('yoshi');
      await store.releaseSend('yoshi');
      await expect(store.reserveSend('yoshi')).resolves.toBeUndefined();
    });
  });

  describe('verify', () => {
    it('accepts the correct OTP once', async () => {
      await store.storeOtp('yoshi', '12345');
      await expect(store.verify('yoshi', '12345')).resolves.toMatchObject({
        success: true
      });
      await expect(store.verify('yoshi', '12345')).resolves.toMatchObject({
        success: false
      });
    });

    it('does not store the OTP in plain text', async () => {
      await store.storeOtp('yoshi', '12345');
      const stored = [...redis.data.values()].map((e) => e.value);
      expect(stored).not.toContain('12345');
    });

    it('rejects a wrong OTP', async () => {
      await store.storeOtp('yoshi', '12345');
      await expect(store.verify('yoshi', '54321')).resolves.toMatchObject({
        success: false
      });
    });

    it('rejects an expired OTP', async () => {
      await store.storeOtp('yoshi', '12345');
      redis.advance(limits.OTP_TTL_SECONDS);
      await expect(store.verify('yoshi', '12345')).resolves.toMatchObject({
        success: false
      });
    });

    it('invalidates the OTP after too many wrong attempts', async () => {
      await store.storeOtp('yoshi', '12345');
      for (let i = 0; i < limits.MAX_VERIFY_ATTEMPTS; i++) {
        await store.verify('yoshi', '00000');
      }
      const res = await store.verify('yoshi', '12345');
      expect(res.success).toBe(false);
      expect(res.message).toMatch(/Too many incorrect attempts/);
      // and the code is gone
      await expect(store.verify('yoshi', '12345')).resolves.toMatchObject({
        success: false
      });
    });

    it('resets attempts when a new OTP is issued', async () => {
      await store.storeOtp('yoshi', '12345');
      for (let i = 0; i < limits.MAX_VERIFY_ATTEMPTS - 1; i++) {
        await store.verify('yoshi', '00000');
      }
      await store.storeOtp('yoshi', '67890');
      for (let i = 0; i < limits.MAX_VERIFY_ATTEMPTS - 1; i++) {
        await store.verify('yoshi', '00000');
      }
      await expect(store.verify('yoshi', '67890')).resolves.toMatchObject({
        success: true
      });
    });

    it('does not let one user verify against another user’s OTP', async () => {
      await store.storeOtp('yoshi', '12345');
      await expect(store.verify('mario', '12345')).resolves.toMatchObject({
        success: false
      });
    });
  });
});

describe('OtpService', () => {
  const service = new OtpService();

  it('generates numeric codes of the requested length', () => {
    for (let i = 0; i < 50; i++) {
      expect(service.generateOtp(5)).toMatch(/^\d{5}$/);
    }
  });

  it('masks contacts', () => {
    expect(service.maskEmail('jane.doe@ampath.or.ke')).toBe(
      'j***@ampath.or.ke'
    );
    expect(service.maskPhone('+254 712 345 678')).toBe('***678');
    expect(service.maskEmail('not-an-email')).toBeNull();
  });

  it('matches hashes only for the right code', () => {
    const hash = service.hashOtp('12345');
    expect(service.matchesHash('12345', hash)).toBe(true);
    expect(service.matchesHash('12346', hash)).toBe(false);
    expect(service.matchesHash(undefined, hash)).toBe(false);
  });
});

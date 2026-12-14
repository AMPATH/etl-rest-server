const FakeRedis = require('../../test-helpers/fake-redis');
const OtpStore = require('../../service/otp-store/otp-store.service');
const ContactService = require('../../service/login-otp/contact.service');
const {
  requestOtp,
  verifyOtp
} = require('../../service/login-otp/otp-handlers');

function makeDeps(overrides = {}) {
  const sent = [];
  return {
    sent,
    otpStore: new OtpStore(new FakeRedis()),
    contactService: {
      getContacts: jest.fn().mockResolvedValue({
        email: 'yoshi@ampath.or.ke',
        phone: '0712345678'
      })
    },
    emailService: {
      sendOtp: jest.fn(async (to, message) => {
        sent.push({ channel: 'email', to, message });
        return { success: true };
      })
    },
    smsService: {
      sendOtp: jest.fn(async (to, message) => {
        sent.push({ channel: 'sms', to, message });
        return { success: true };
      })
    },
    ...overrides
  };
}

const authed = (username, extra = {}) => ({
  auth: { credentials: { username } },
  ...extra
});

const codeFrom = (message) => message.match(/(\d{5})/)[1];

describe('requestOtp', () => {
  it('sends to the contacts on record, ignoring client-supplied destinations', async () => {
    const deps = makeDeps();
    const res = await requestOtp(
      authed('yoshi', {
        query: {
          username: 'yoshi',
          email: 'attacker@evil.test',
          phone: '0799999999',
          key: 'whatever'
        }
      }),
      deps
    );

    expect(res.statusCode).toBe(200);
    expect(deps.contactService.getContacts).toHaveBeenCalledWith('yoshi');
    expect(deps.sent.map((s) => s.to).sort()).toEqual([
      '0712345678',
      'yoshi@ampath.or.ke'
    ]);
  });

  it('masks contacts in the response', async () => {
    const res = await requestOtp(authed('yoshi'), makeDeps());
    expect(res.body.data).toContain('y***@ampath.or.ke');
    expect(res.body.data).toContain('***678');
    expect(res.body.data).not.toContain('0712345678');
  });

  it('requires an authenticated user', async () => {
    const deps = makeDeps();
    const res = await requestOtp({ query: { username: 'yoshi' } }, deps);
    expect(res.statusCode).toBe(401);
    expect(deps.sent).toHaveLength(0);
  });

  it('refuses to send an OTP for a different user', async () => {
    const deps = makeDeps();
    const res = await requestOtp(
      authed('yoshi', { query: { username: 'mario' } }),
      deps
    );
    expect(res.statusCode).toBe(403);
    expect(deps.sent).toHaveLength(0);
  });

  it('rate limits repeated requests with 429 and Retry-After', async () => {
    const deps = makeDeps();
    await requestOtp(authed('yoshi'), deps);
    const res = await requestOtp(authed('yoshi'), deps);

    expect(res.statusCode).toBe(429);
    expect(Number(res.headers['Retry-After'])).toBeGreaterThan(0);
    // Only the first request delivered anything (one email + one SMS)
    expect(deps.sent).toHaveLength(2);
  });

  it('sends a single OTP when many requests arrive at once', async () => {
    const deps = makeDeps();
    const results = await Promise.all(
      Array.from({ length: 5 }, () => requestOtp(authed('yoshi'), deps))
    );
    expect(results.filter((r) => r.statusCode === 200)).toHaveLength(1);
    expect(deps.sent).toHaveLength(2);
  });

  it('lets the user retry immediately when nothing could be delivered', async () => {
    const deps = makeDeps({
      smsService: { sendOtp: jest.fn().mockResolvedValue({ success: false }) },
      emailService: { sendOtp: jest.fn().mockResolvedValue({ success: false }) }
    });
    const first = await requestOtp(authed('yoshi'), deps);
    const second = await requestOtp(authed('yoshi'), deps);
    expect(first.statusCode).toBe(500);
    expect(second.statusCode).toBe(500); // not 429
  });

  it('returns 400 when the user has no contacts configured', async () => {
    const deps = makeDeps({
      contactService: {
        getContacts: jest.fn().mockResolvedValue({ email: null, phone: null })
      }
    });
    const res = await requestOtp(authed('yoshi'), deps);
    expect(res.statusCode).toBe(400);
  });
});

describe('verifyOtp', () => {
  it('verifies the OTP that was sent, in the shape the frontend expects', async () => {
    const deps = makeDeps();
    await requestOtp(authed('yoshi'), deps);
    const otp = codeFrom(deps.sent[0].message);

    const res = await verifyOtp(
      authed('yoshi', { payload: { username: 'yoshi', otp } }),
      deps
    );
    expect(res.statusCode).toBe(200);
    expect(res.body.data.success).toBe(true);
  });

  it('uses the authenticated user, not the payload username', async () => {
    const deps = makeDeps();
    await requestOtp(authed('yoshi'), deps);
    const otp = codeFrom(deps.sent[0].message);

    const res = await verifyOtp(
      authed('mario', { payload: { username: 'yoshi', otp } }),
      deps
    );
    expect(res.statusCode).toBe(403);
  });

  it('requires an authenticated user', async () => {
    const res = await verifyOtp(
      { payload: { username: 'yoshi', otp: '12345' } },
      makeDeps()
    );
    expect(res.statusCode).toBe(401);
  });
});

describe('ContactService', () => {
  const EMAIL = 'ecabe213-160b-11ef-ad65-a0d3c1fcd41c';
  const PHONE = '72a759a8-1359-11df-a1f1-0026b9348838';

  it('returns the newest non-empty email and phone with a parameterised query', async () => {
    const db = {
      queryServer: jest.fn((parts, cb) =>
        cb({
          result: [
            { attribute_type_uuid: PHONE, value: '  ' },
            { attribute_type_uuid: EMAIL, value: 'new@ampath.or.ke' },
            { attribute_type_uuid: PHONE, value: '0712345678' },
            { attribute_type_uuid: EMAIL, value: 'old@ampath.or.ke' }
          ]
        })
      )
    };
    const contacts = await new ContactService(db).getContacts("yoshi' OR 1=1");

    expect(contacts).toEqual({
      email: 'new@ampath.or.ke',
      phone: '0712345678'
    });
    const { sql, values } = db.queryServer.mock.calls[0][0];
    expect(sql).not.toContain('yoshi');
    expect(values).toEqual(["yoshi' OR 1=1", "yoshi' OR 1=1", EMAIL, PHONE]);
  });

  it('rejects on database errors', async () => {
    const db = { queryServer: (parts, cb) => cb({ error: new Error('boom') }) };
    await expect(new ContactService(db).getContacts('yoshi')).rejects.toThrow(
      /Failed to look up/
    );
  });
});

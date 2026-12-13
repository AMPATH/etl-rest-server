const OtpService = require('../otp/otp.service');
const OtpStore = require('../otp-store/otp-store.service');
const { OtpRateLimitError, normalizeUsername, limits } = OtpStore;

const OTP_LENGTH = 5;

function authenticatedUsername(request) {
  const credentials = (request.auth && request.auth.credentials) || {};
  return credentials.username;
}

/**
 * Rejects requests where a client-supplied username differs from the
 * authenticated user, so one user cannot act on another user's OTP.
 */
function usernameMismatch(authUsername, suppliedUsername) {
  return (
    suppliedUsername !== undefined &&
    suppliedUsername !== null &&
    suppliedUsername !== '' &&
    normalizeUsername(suppliedUsername) !== normalizeUsername(authUsername)
  );
}

/**
 * Sends a login OTP to the authenticated user's registered email/phone.
 * Destinations are always looked up server-side; any email/phone supplied
 * by the client is ignored.
 *
 * @returns {Promise<{statusCode: number, body: object, headers?: object}>}
 */
async function requestOtp(request, deps) {
  const otpService = deps.otpService || new OtpService();
  const { otpStore, contactService, smsService, emailService } = deps;

  const username = authenticatedUsername(request);
  if (!username) {
    return {
      statusCode: 401,
      body: { success: false, message: 'Unauthorized' }
    };
  }

  const query = request.query || {};
  if (usernameMismatch(username, query.username)) {
    return {
      statusCode: 403,
      body: { success: false, message: 'Forbidden' }
    };
  }

  try {
    await otpStore.reserveSend(username);
  } catch (err) {
    if (err instanceof OtpRateLimitError) {
      return {
        statusCode: 429,
        headers: { 'Retry-After': String(err.retryAfterSeconds) },
        body: {
          success: false,
          message: err.message,
          retryAfter: err.retryAfterSeconds
        }
      };
    }
    console.error('Failed to reserve OTP send:', err.message);
    return {
      statusCode: 500,
      body: { success: false, message: 'Failed to generate OTP' }
    };
  }

  let contacts;
  try {
    contacts = await contactService.getContacts(username);
  } catch (err) {
    console.error('Failed to look up OTP contacts:', err.message);
    await otpStore.releaseSend(username);
    return {
      statusCode: 500,
      body: { success: false, message: 'Failed to generate OTP' }
    };
  }

  const { email, phone } = contacts || {};
  if (!email && !phone) {
    await otpStore.releaseSend(username);
    return {
      statusCode: 400,
      body: {
        success: false,
        message:
          'Neither email nor phone number has been configured. Please contact system administrator for assistance.'
      }
    };
  }

  const otp = otpService.generateOtp(OTP_LENGTH);
  const minutes = Math.round(limits.OTP_TTL_SECONDS / 60);
  const message = `Your OTP code is: ${otp}. It expires after ${minutes} minutes`;

  try {
    await otpStore.storeOtp(username, otp);
  } catch (err) {
    console.error('Failed to store OTP:', err.message);
    await otpStore.releaseSend(username);
    return {
      statusCode: 500,
      body: { success: false, message: 'Failed to generate OTP' }
    };
  }

  const sentTo = [];
  const sends = [];

  if (email) {
    sends.push(
      emailService.sendOtp(email, message).then((res) => {
        if (res && res.success) {
          sentTo.push(`email (${otpService.maskEmail(email)})`);
        } else {
          console.error(
            `OTP email failed for user ${username}:`,
            res && (res.error || res.message)
          );
        }
      })
    );
  }

  if (phone) {
    sends.push(
      smsService.sendOtp(phone, message).then((res) => {
        if (res && res.success) {
          sentTo.push(`phone number (${otpService.maskPhone(phone)})`);
        } else {
          console.error(
            `OTP SMS failed for user ${username}:`,
            res && (res.error || res.message)
          );
        }
      })
    );
  }

  await Promise.all(sends);

  if (sentTo.length === 0) {
    // Nothing was delivered: drop the code and let the user retry immediately.
    await otpStore.discardOtp(username);
    await otpStore.releaseSend(username);
    return {
      statusCode: 500,
      body: {
        success: false,
        message: 'OTP could not be sent to email or phone number'
      }
    };
  }

  return {
    statusCode: 200,
    body: {
      success: true,
      data: `OTP successfully sent to your ${sentTo.join(' and ')}`
    }
  };
}

/**
 * Verifies a login OTP for the authenticated user.
 * Response shape is kept compatible with the existing frontend:
 * `{ data: { success, message }, code }`.
 */
async function verifyOtp(request, deps) {
  const { otpStore } = deps;
  const username = authenticatedUsername(request);
  const payload = request.payload || {};

  if (!username) {
    return {
      statusCode: 401,
      body: { success: false, message: 'Unauthorized' }
    };
  }

  if (usernameMismatch(username, payload.username)) {
    return {
      statusCode: 403,
      body: { success: false, message: 'Forbidden' }
    };
  }

  try {
    const res = await otpStore.verify(username, payload.otp);
    return { statusCode: 200, body: { data: res, code: 200 } };
  } catch (err) {
    console.error('Failed to verify OTP:', err.message);
    return {
      statusCode: 500,
      body: { success: false, message: 'Failed to verify OTP' }
    };
  }
}

module.exports = { requestOtp, verifyOtp };

const crypto = require('crypto');

class OtpService {
  /**
   * Generates a numeric OTP using a cryptographically secure RNG.
   */
  generateOtp(length) {
    let otp = '';
    for (let i = 0; i < length; i++) {
      otp += crypto.randomInt(0, 10).toString();
    }
    return otp;
  }

  hashOtp(otp) {
    return crypto.createHash('sha256').update(String(otp)).digest('hex');
  }

  /**
   * Constant-time comparison of a submitted OTP against a stored hash.
   */
  matchesHash(otp, storedHash) {
    if (typeof storedHash !== 'string' || otp === undefined || otp === null) {
      return false;
    }
    const provided = Buffer.from(this.hashOtp(otp), 'hex');
    const expected = Buffer.from(storedHash, 'hex');
    if (provided.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(provided, expected);
  }

  maskEmail(email) {
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return null;
    }
    const [local, domain] = email.split('@');
    const visible = local.slice(0, 1);
    return `${visible}***@${domain}`;
  }

  maskPhone(phone) {
    if (!phone) {
      return null;
    }
    const digits = String(phone).replace(/\D/g, '');
    if (digits.length < 4) {
      return '***';
    }
    return `***${digits.slice(-3)}`;
  }
}

module.exports = OtpService;

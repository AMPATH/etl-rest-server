const cache = require('../../session-cache');

describe('session cache keys', () => {
  it('differ when the password differs', () => {
    expect(cache.credentialsKey('yoshi', 'right')).not.toBe(
      cache.credentialsKey('yoshi', 'wrong')
    );
  });

  it('are stable for the same credentials', () => {
    expect(cache.credentialsKey('yoshi', 'right')).toBe(
      cache.credentialsKey('yoshi', 'right')
    );
  });

  it('do not contain the username or password', () => {
    const key = cache.credentialsKey('yoshi', 'secret');
    expect(key).not.toMatch(/yoshi|secret/);
  });

  it('can be derived from a Basic auth header (passwords may contain colons)', () => {
    const header = 'Basic ' + Buffer.from('yoshi:pa:ss').toString('base64');
    expect(cache.credentialsKeyFromAuthHeader(header)).toBe(
      cache.credentialsKey('yoshi', 'pa:ss')
    );
  });

  it('rejects malformed headers', () => {
    expect(cache.credentialsKeyFromAuthHeader(undefined)).toBeNull();
    expect(cache.credentialsKeyFromAuthHeader('Bearer abc')).toBeNull();
    expect(
      cache.credentialsKeyFromAuthHeader(
        'Basic ' + Buffer.from('nocolon').toString('base64')
      )
    ).toBeNull();
  });
});

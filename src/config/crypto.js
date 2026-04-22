const crypto = require('crypto');

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const iterations = 100000;
  const keylen = 64;
  const digest = 'sha512';
  const hash = crypto.pbkdf2Sync(password, salt, iterations, keylen, digest).toString('hex');

  return {
    salt,
    hash: `pbkdf2$${iterations}$${digest}$${salt}$${hash}`
  };
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash).split('$');
  if (parts.length !== 5 || parts[0] !== 'pbkdf2') return false;

  const iterations = Number(parts[1]);
  const digest = parts[2];
  const salt = parts[3];
  const originalHashHex = parts[4];

  const derived = crypto.pbkdf2Sync(password, salt, iterations, 64, digest).toString('hex');

  const a = Buffer.from(originalHashHex, 'hex');
  const b = Buffer.from(derived, 'hex');
  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

module.exports = { hashPassword, verifyPassword };

const db = require('../config/db');

async function createUser({ username, passwordHash, salt }) {
  const [result] = await db.execute(
    'INSERT INTO users (username, password_hash, salt, balance) VALUES (?, ?, ?, ?)',
    [username, passwordHash, salt, 1000.00]
  );
  return result.insertId;
}

async function findByUsername(username) {
  const [rows] = await db.execute(
    'SELECT id, username, password_hash, salt, balance, created_at FROM users WHERE username = ? LIMIT 1',
    [username]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await db.execute(
    'SELECT id, username, balance, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function getAllUsers() {
  const [rows] = await db.execute(
    'SELECT id, username, balance, created_at FROM users ORDER BY username'
  );
  return rows;
}

async function updateBalance(userId, newBalance, connection = null) {
  const executor = connection || db;
  await executor.execute(
    'UPDATE users SET balance = ? WHERE id = ?',
    [newBalance, userId]
  );
}

module.exports = {
  createUser,
  findByUsername,
  findById,
  getAllUsers,
  updateBalance
};

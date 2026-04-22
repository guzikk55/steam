const db = require('../config/db');

async function createTransaction(data, connection) {
  const {
    type,
    itemId = null,
    itemId2 = null,
    fromUserId = null,
    toUserId = null,
    amount = 0
  } = data;

  await connection.execute(
    `INSERT INTO transactions (type, item_id, item_id_2, from_user_id, to_user_id, amount)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [type, itemId, itemId2, fromUserId, toUserId, amount]
  );
}

async function getHistory(userId = null) {
  if (userId) {
    const [rows] = await db.execute(
      `SELECT t.*, 
              i.name AS item_name,
              i2.name AS item_name_2,
              uf.username AS from_username,
              ut.username AS to_username
       FROM transactions t
       LEFT JOIN items i ON t.item_id = i.id
       LEFT JOIN items i2 ON t.item_id_2 = i2.id
       LEFT JOIN users uf ON t.from_user_id = uf.id
       LEFT JOIN users ut ON t.to_user_id = ut.id
       WHERE t.from_user_id = ? OR t.to_user_id = ?
       ORDER BY t.created_at DESC`,
      [userId, userId]
    );
    return rows;
  }

  const [rows] = await db.execute(
    `SELECT t.*, 
            i.name AS item_name,
            i2.name AS item_name_2,
            uf.username AS from_username,
            ut.username AS to_username
     FROM transactions t
     LEFT JOIN items i ON t.item_id = i.id
     LEFT JOIN items i2 ON t.item_id_2 = i2.id
     LEFT JOIN users uf ON t.from_user_id = uf.id
     LEFT JOIN users ut ON t.to_user_id = ut.id
     ORDER BY t.created_at DESC`
  );
  return rows;
}

module.exports = {
  createTransaction,
  getHistory
};

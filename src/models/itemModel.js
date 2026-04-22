const db = require('../config/db');

async function getAllItems() {
  const [rows] = await db.execute(
    `SELECT i.id, i.name, i.price, i.owner_id, i.in_store, u.username AS owner_username
     FROM items i
     LEFT JOIN users u ON i.owner_id = u.id
     ORDER BY i.id DESC`
  );
  return rows;
}

async function getStoreItems() {
  const [rows] = await db.execute(
    `SELECT id, name, price
     FROM items
     WHERE in_store = 1 AND owner_id IS NULL
     ORDER BY id DESC`
  );
  return rows;
}

async function getItemById(id, connection = null) {
  const executor = connection || db;
  const [rows] = await executor.execute(
    `SELECT i.id, i.name, i.price, i.owner_id, i.in_store, u.username AS owner_username
     FROM items i
     LEFT JOIN users u ON i.owner_id = u.id
     WHERE i.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function getUserItems(userId) {
  const [rows] = await db.execute(
    `SELECT id, name, price, owner_id
     FROM items
     WHERE owner_id = ? ORDER BY id DESC`,
    [userId]
  );
  return rows;
}

async function updateItemOwnership(itemId, ownerId, inStore, connection) {
  await connection.execute(
    'UPDATE items SET owner_id = ?, in_store = ? WHERE id = ?',
    [ownerId, inStore ? 1 : 0, itemId]
  );
}

module.exports = {
  getAllItems,
  getStoreItems,
  getItemById,
  getUserItems,
  updateItemOwnership
};

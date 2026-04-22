const db = require('../config/db');
const Item = require('../models/itemModel');
const User = require('../models/userModel');
const Transaction = require('../models/transactionModel');

async function buyItem(req, res) {
  const itemId = Number(req.params.id);
  const buyerId = req.session.user.id;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const item = await Item.getItemById(itemId, connection);
    if (!item) throw new Error('Przedmiot nie istnieje.');
    if (!item.in_store || item.owner_id) throw new Error('Ten przedmiot nie jest już dostępny w sklepie.');

    const buyer = await User.findById(buyerId);
    if (Number(buyer.balance) < Number(item.price)) throw new Error('Brak wystarczających środków.');

    const newBalance = Number(buyer.balance) - Number(item.price);
    await User.updateBalance(buyerId, newBalance, connection);
    await Item.updateItemOwnership(itemId, buyerId, false, connection);

    await Transaction.createTransaction({
      type: 'BUY',
      itemId,
      fromUserId: null,
      toUserId: buyerId,
      amount: item.price
    }, connection);

    await connection.commit();
    req.session.user.balance = newBalance;
    res.redirect('/my-items');
  } catch (error) {
    await connection.rollback();
    res.status(400).send(`Błąd zakupu: ${error.message}`);
  } finally {
    connection.release();
  }
}

function renderSellForm(req, res) {
  res.render('trades/sell', { error: null, success: null });
}

async function sellItem(req, res) {
  const sellerId = req.session.user.id;
  const { itemId, buyerUsername, price } = req.body;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const item = await Item.getItemById(Number(itemId), connection);
    if (!item) throw new Error('Przedmiot nie istnieje.');
    if (Number(item.owner_id) !== sellerId) throw new Error('Możesz sprzedać tylko swój przedmiot.');

    const buyer = await User.findByUsername(buyerUsername);
    if (!buyer) throw new Error('Nie znaleziono kupującego.');

    const salePrice = Number(price);
    if (!salePrice || salePrice <= 0) throw new Error('Nieprawidłowa cena.');

    if (Number(buyer.balance) < salePrice) throw new Error('Kupujący nie ma wystarczających środków.');

    const seller = await User.findById(sellerId);

    const sellerNewBalance = Number(seller.balance) + salePrice;
    const buyerNewBalance = Number(buyer.balance) - salePrice;

    await User.updateBalance(sellerId, sellerNewBalance, connection);
    await User.updateBalance(buyer.id, buyerNewBalance, connection);
    await Item.updateItemOwnership(Number(itemId), buyer.id, false, connection);

    await Transaction.createTransaction({
      type: 'SELL',
      itemId: Number(itemId),
      fromUserId: sellerId,
      toUserId: buyer.id,
      amount: salePrice
    }, connection);

    await connection.commit();
    req.session.user.balance = sellerNewBalance;
    res.redirect('/my-items');
  } catch (error) {
    await connection.rollback();
    res.status(400).send(`Błąd sprzedaży: ${error.message}`);
  } finally {
    connection.release();
  }
}

function renderExchangeForm(req, res) {
  res.render('trades/exchange', { error: null, success: null });
}

async function exchangeItems(req, res) {
  const userId = req.session.user.id;
  const { myItemId, otherUserUsername, otherItemId } = req.body;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const myItem = await Item.getItemById(Number(myItemId), connection);
    if (!myItem) throw new Error('Twój przedmiot nie istnieje.');
    if (Number(myItem.owner_id) !== userId) throw new Error('Nie posiadasz tego przedmiotu.');

    const otherUser = await User.findByUsername(otherUserUsername);
    if (!otherUser) throw new Error('Nie znaleziono drugiego użytkownika.');

    const theirItem = await Item.getItemById(Number(otherItemId), connection);
    if (!theirItem) throw new Error('Drugi przedmiot nie istnieje.');
    if (Number(theirItem.owner_id) !== otherUser.id) throw new Error('Drugi użytkownik nie posiada tego przedmiotu.');

    await Item.updateItemOwnership(Number(myItemId), otherUser.id, false, connection);
    await Item.updateItemOwnership(Number(otherItemId), userId, false, connection);

    await Transaction.createTransaction({
      type: 'EXCHANGE',
      itemId: Number(myItemId),
      itemId2: Number(otherItemId),
      fromUserId: userId,
      toUserId: otherUser.id,
      amount: 0
    }, connection);

    await connection.commit();
    res.redirect('/my-items');
  } catch (error) {
    await connection.rollback();
    res.status(400).send(`Błąd wymiany: ${error.message}`);
  } finally {
    connection.release();
  }
}

async function history(req, res) {
  const transactions = await Transaction.getHistory(req.session.user.id);
  res.render('trades/history', { transactions });
}

module.exports = {
  buyItem,
  renderSellForm,
  sellItem,
  renderExchangeForm,
  exchangeItems,
  history
};

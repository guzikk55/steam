const Item = require('../models/itemModel');
const User = require('../models/userModel');

async function home(req, res) {
  const items = await Item.getStoreItems();
  const userItems = req.session.user ? await Item.getUserItems(req.session.user.id) : [];
  res.render('index', { items, userItems });
}

async function catalog(req, res) {
  const items = await Item.getAllItems();
  res.render('items/list', { items });
}

async function myItems(req, res) {
  const items = await Item.getUserItems(req.session.user.id);
  const user = await User.findById(req.session.user.id);
  res.render('items/my-items', { items, user });
}

module.exports = {
  home,
  catalog,
  myItems
};

const { hashPassword, verifyPassword } = require('../config/crypto');
const User = require('../models/userModel');

function renderLogin(req, res) {
  res.render('auth/login', { error: null, success: null });
}

function renderRegister(req, res) {
  res.render('auth/register', { error: null, success: null });
}

async function register(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.render('auth/register', { error: 'Wszystkie pola są wymagane.', success: null });
    }

    const existingUser = await User.findByUsername(username);

    if (existingUser) {
      return res.render('auth/register', { error: 'Użytkownik już istnieje.', success: null });
    }

    const { salt, hash } = hashPassword(password);
    await User.createUser({ username, passwordHash: hash, salt });

    res.render('auth/login', { error: null, success: 'Konto zostało utworzone. Zaloguj się.' });
  } catch (error) {
    console.error(error);
    res.render('auth/register', { error: 'Błąd podczas rejestracji.', success: null });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.render('auth/login', { error: 'Podaj login i hasło.', success: null });
    }

    const user = await User.findByUsername(username);
    if (!user) {
      return res.render('auth/login', { error: 'Nieprawidłowy login lub hasło.', success: null });
    }

    const ok = verifyPassword(password, user.password_hash);
    if (!ok) {
      return res.render('auth/login', { error: 'Nieprawidłowy login lub hasło.', success: null });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      balance: Number(user.balance)
    };

    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.render('auth/login', { error: 'Błąd podczas logowania.', success: null });
  }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.redirect('/login');
  });
}

module.exports = {
  renderLogin,
  renderRegister,
  register,
  login,
  logout
};

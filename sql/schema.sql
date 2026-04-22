CREATE DATABASE IF NOT EXISTS game_items_db;
USE game_items_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  salt VARCHAR(255) NOT NULL,
  balance DECIMAL(10,2) NOT NULL DEFAULT 1000.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  owner_id INT NULL,
  in_store TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_owner
    FOREIGN KEY (owner_id) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('BUY','SELL','EXCHANGE') NOT NULL,
  item_id INT NULL,
  item_id_2 INT NULL,
  from_user_id INT NULL,
  to_user_id INT NULL,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_item1 FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE SET NULL,
  CONSTRAINT fk_transactions_item2 FOREIGN KEY (item_id_2) REFERENCES items(id) ON DELETE SET NULL,
  CONSTRAINT fk_transactions_from_user FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_transactions_to_user FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO items (name, price, in_store) VALUES
('Skin Dragon Fire', 250.00, 1),
('Miecz Cienia', 180.00, 1),
('Zbroja Titan', 320.00, 1),
('Plecak Explorer', 90.00, 1),
('Pistolet Neon', 210.00, 1);

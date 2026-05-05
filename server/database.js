import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const db = mysql
  .createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
  })
  .promise();

// User
async function createUser(email, password) {
  const [result] = await db.query(
    "INSERT INTO users (email, password) VAlUES (?, ?)",
    [email, password],
  );
  return await getUserById(result.insertId);
}

async function getUserByEmail(email) {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
}

async function getUserById(id) {
  const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0];
}

// Product
async function getProducts() {
  const [rows] = await db.query("SELECT * FROM products");
  return rows;
}

async function getProductById(id) {
  const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
  return rows[0];
}

async function createProduct(name, price, description) {
  const [result] = await db.query(
    "INSERT INTO products (name, price, description) VALUES (?, ?, ?)",
    [name, price, description],
  );
  return { id: result.insertId, name, price, description };
}

async function updateProduct(id, name, price, description) {
  const [result] = await db.query(
    "UPDATE products SET name = ?, price = ?, description = ? WHERE id = ?",
    [name, price, description, id],
  );
  return result;
}

async function deleteProduct(id) {
  const [result] = await db.query("DELETE FROM products WHERE id = ?", [id]);
  return result;
}

// Cart
async function addToCart(user_id, product_id, quantity) {
  const [result] = await db.query(
    "INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)",
    [user_id, product_id, quantity],
  );
  return { id: result.insertId, user_id, product_id, quantity };
}

async function getCarts(user_id) {
  const [rows] = await db.query(
    "SELECT products.*, carts.quantity FROM carts JOIN products ON carts.product_id = products.id WHERE carts.user_id = ?",
    [user_id],
  );
  return rows;
}

async function removeFromCart(user_id, product_id) {
  const [result] = await db.query(
    "DELETE FROM carts WHERE user_id = ? AND product_id = ?",
    [user_id, product_id],
  );
  return result;
}

// Order
async function createOrder(user_id, products) {
  const total_price = products.reduce(
    (total, product) => total + product.price * product.quantity,
    0,
  ); // total price calculate from 0
  const [result] = await db.query(
    "INSERT INTO orders (user_id, total_price) VALUES (?, ?)",
    [user_id, total_price],
  );

  // save products to order_items table
  for (const product of products) {
    await db.query(
      "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
      [result.insertId, product.id, product.quantity, product.price],
    );
  }
  // clear cart after order is created
  await db.query("DELETE FROM carts WHERE user_id = ?", [user_id]);

  return { id: result.insertId, user_id, total_price };
}

export default {
  createUser,
  getUserByEmail,
  getUserById,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addToCart,
  getCarts,
  removeFromCart,
  createOrder,
};

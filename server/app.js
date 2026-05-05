import express from "express";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import db from "./database.js";

dotenv.config();
const app = express();
app.use(express.json());

// Product
app.get("/products", async (req, res) => {
	const products = await db.getProducts();

	res.json(products);
});

app.get("/products/:id", async (req, res) => {
	const { id } = req.params;
	const product = await db.getProductById(id);

	res.json(product);
});

app.post("/products", async (req, res) => {
	const { name, price, description } = req.body;
	const newProduct = await db.createProduct(name, price, description);

	if (!newProduct) return res.sendStatus(500);

	res.sendStatus(201).json(newProduct);
});

app.put("/products/:id", async (req, res) => {
	const { id } = req.params;
	const { name, price, description } = req.body;
	const updatedProduct = await db.updateProduct(id, name, price, description);

	if (!updatedProduct) return res.sendStatus(500);

	res.json(updatedProduct);
});

app.delete("/products/:id", async (req, res) => {
	const { id } = req.params;
	const deletedProduct = await db.deleteProduct(id);

	if (!deletedProduct) return res.sendStatus(500);

	res.sendStatus(204);
});

// Cart
app.post("/carts", async (req, res) => {
	const { user_id = 1, product_id, quantity } = req.body;
	const newCartItem = await db.addToCart(user_id, product_id, quantity);

	if (!newCartItem) return res.sendStatus(500);

	res.sendStatus(201).json(newCartItem);
});

app.get("/carts/:user_id", async (req, res) => {
	const { user_id } = req.params;
	const cartItems = await db.getCarts(user_id);

	res.json(cartItems);
});

app.delete("/carts/:id", async (req, res) => {
	const { id } = req.params;
	const removedCart = await db.removeFromCart(1, id);

	res.sendStatus(204);
});

// Order
app.post("/orders", async (req, res) => {
	const { user_id = 1, products } = req.body;
	const newOrder = await db.createOrder(user_id, products);

	if (!newOrder) return res.sendStatus(500);

	res.sendStatus(201).json(newOrder);
});

function authenticateJWT(req, res, next) {
	const token = req.headers["authorization"].split(" ")[1];
	if (!token) return res.status(400);

	jwt.verify(token, process.env.ACCESS_SECRET, (err, user) => {
		if (err) return res.status(403);
		req.user = user;
		next();
	});
}

app.listen(4000);

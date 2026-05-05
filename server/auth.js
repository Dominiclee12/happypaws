import express from "express";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import db from "./database.js";
import cors from "cors";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  }),
);

app.use(express.json());

app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await db.createUser(email, hashedPassword);

  if (!user) return res.sendStatus(500);

  return res.sendStatus(201);
});

app.post("/login", async (req, res) => {
  // authenticate user
  const isPasswordValid = await authenticateUser(
    req.body.email,
    req.body.password,
  );
  if (!isPasswordValid) return res.sendStatus(401);
  // generate access token
  const user = { email: req.body.email };
  const accessToken = jwt.sign(user, process.env.ACCESS_SECRET);
  // todo: store access token

  return res.json({ accessToken: accessToken });
});

async function authenticateUser(email, password) {
  const user = await db.getUserByEmail(email);
  if (!user) return false;

  return bcrypt.compare(password, user.password);
}

app.listen(3000);

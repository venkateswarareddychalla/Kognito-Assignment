import express from "express";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// middlewares
app.use(express.json());
app.use(cors());

const dbPath = join(__dirname, "database.db");
let db = null;

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    await db.exec(`
            CREATE TABLE IF NOT EXISTS users(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(250) NOT NULL,
            email VARCHAR(250) UNIQUE,
            password VARCHAR(250)
            );`);

    await db.exec(`
                CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message VARCHAR(1000) NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    userId INTEGER NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id)
);
                `);

    app.listen(3000, () => {
      console.log("Server is listening at http://localhost:3000/");
    });
  } catch (error) {
    console.log(`DB Error: ${error.message}`);
    process.exit(1);
  }
};

initializeDBAndServer();

// health
app.get("/", (req, res) => {
  res.send("Api is Working");
});

const JWT_SECRET_KEY = "#JWT_SECRET_KEY";
const generateJWTToken = async (id) => {
  return jwt.sign({ id }, JWT_SECRET_KEY, { expiresIn: "30d" });
};

// 1. Register User API
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, Email and Password are required",
    });
  }

  try {
    const userExists = await db.get(`SELECT * FROM users WHERE email = ?`, [
      email,
    ]);
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    const genSalt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, genSalt);

    const newUser = await db.run(
      `INSERT INTO users(name, email, password) VALUES(?, ?, ?)`,
      [name, email, hashedPassword]
    );

    const token = await generateJWTToken(newUser.lastID);

    res
      .status(200)
      .json({ success: true, message: "User Registered Successfully", token });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// 2. Login User API
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await db.get(`SELECT * FROM users WHERE email = ?`, [email]);

  if (!user) {
    return res.status(400).json({ success: false, message: "Invalid User" });
  }

  try {
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Password" });
    }

    const token = await generateJWTToken(user.id);
    return res
      .status(200)
      .json({ success: true, message: "Login Successful", token });
  } catch (error) {}
});

// authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ success: false, message: "Invalid Token" });
    console.log("No token");
  }

  jwt.verify(token, JWT_SECRET_KEY, (error, payload) => {
    if (error) {
      return res.status(403).json({ success: false, message: "Invalid Token" }); // 403 -> forbidden
    }

    req.userId = payload.id;
    next();
  });
};

// 3. post message API
app.post("/messages", authenticateToken, async (req, res) => {
  const { message } = req.body;
  const userId = req.userId;
  if (!message) {
    return res
      .status(400)
      .json({ success: false, message: "Message is required" });
  }
  try {
    await db.run(`INSERT INTO messages (message, userId) VALUES (?, ?)`, [
      message,
      userId,
    ]);
    res
      .status(200)
      .json({ success: true, message: "Message posted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// 4. get user messages
app.get("/user/messages", authenticateToken, async (req, res) => {
  const userId = req.userId;
  try {
    const messages = await db.all(
      `SELECT id, message, timestamp FROM messages WHERE userId = ? ORDER BY timestamp DESC`,
      [userId]
    );
    res.status(200).json({ success: true, messages });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  } 
});

// 5. get messages API
app.get("/messages", authenticateToken, async (req, res) => {
  try {

    const messages = await db.all(
      `SELECT messages.id, messages.message, messages.timestamp, users.name 
            FROM messages
            INNER JOIN users ON messages.userId = users.id
            ORDER BY messages.timestamp ASC`
    );
    res.status(200).json({ success: true, messages });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});




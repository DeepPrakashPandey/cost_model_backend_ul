const express = require("express");
const db = require("../db/dbConnection");
const router = express.Router();
// const bcrypt = require("bcrypt");
const bcrypt = require("bcryptjs");
const pool = require("../db/dbConnection");
const { jwtSecret, jwtExpiresIn } = require("../jwtToken/keys");
const jwt = require("jsonwebtoken");
const verifyToken = require("../jwtToken/middleware");

router.post("/login", async (req, res) => {
  const { userName, password } = req.body;
  console.log(req.body, "Request body received");

  // Validate input
  if (!userName || !password) {
    return res.status(400).json({
      message: "Username and password are required",
    });
  }

  try {
    // SQL query to fetch the user data based on userName
    const query = "SELECT * FROM login_data WHERE User_name = ?";
    const [results] = await pool.query(query, [userName]);
    console.log(results, "Query results");
    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const user = results[0];
    console.log(user.Password, password, "Hash vs Plaintext password");

    // Compare password with hashed password in the database
    const isPasswordValid = await bcrypt.compare(password, user.Password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Generate a JWT token
    const tokenPayload = {
      id: user.id,
      username: user.User_name,
      isAdmin: user.Is_admin,
    };
    const token = jwt.sign(tokenPayload, jwtSecret, {
      expiresIn: jwtExpiresIn,
    });

    // Respond with success message and token if login is successful
    res.status(200).json({
      message: "Login successful",
      token, // Send token to the client
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/createUser", async (req, res) => {
  const { userName, password, isAdmin, userId } = req.body;

  // Validate input
  if (!userName || !password || isAdmin === undefined || !userId) {
    return res.status(400).json({
      message: "Username, password, isAdmin, and userId are required",
    });
  }
  console.log(userName, password, isAdmin, userId);

  try {
    // Hash the password for secure storage
    const hashedPassword = await bcrypt.hash(password, 10);

    // SQL query to insert user data into the database
    const query = `
      INSERT INTO login_data (User_name, Password, Is_admin, User_id)
      VALUES (?, ?, ?, ?)
    `;
    const values = [userName, hashedPassword, isAdmin, userId];

    // Use the pool's promise-based query execution
    const [results] = await pool.query(query, values);

    // Return success response
    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error("Unexpected error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;

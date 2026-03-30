const express = require('express');
const db = require('../db/dbConnection');
const router = express.Router();

router.get('/students', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM `student` WHERE 1');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

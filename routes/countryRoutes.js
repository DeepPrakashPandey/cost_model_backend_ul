const express = require("express");
const db = require("../db/dbConnection");
const router = express.Router();

router.get("/Country", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM `country_db` WHERE 1");
    if (rows.length < 1) {
      return res.status(400).json({ message: "No data available" });
    }
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/getCountryList", async (req, res) => {
  try {
    const query =
      "SELECT DISTINCT(Country) FROM master_data WHERE Country IS NOT NULL ORDER BY Country ASC";
    const [data] = await db.query(query);
    if (data.length < 1) {
      return res.status(404).json({ message: "No data available" });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// router.get("/getCountryList", async (req, res) => {
//   try {
//     const query =
//       "SELECT DISTINCT(Country) FROM master_data WHERE Country IS NOT NULL ORDER BY Country ASC";
//     const [data] = await db.query(query);
//     if (data.length < 1) {
//       return res.status(404).json({ message: "No data available" });
//     }
//     res.json(data);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

router.post("/postCountry", async (req, res) => {
  const { country } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  try {
    const [existingRows] = await db.query(
      "SELECT * FROM `country_db` WHERE `Country` = ?",
      [country]
    );
    if (existingRows.length > 0) {
      return res.status(409).json({ message: "Country already exists" });
    }
    const [result] = await db.query(
      "INSERT INTO `country_db` (`Country`) VALUES (?)",
      [country]
    );
    if (result.affectedRows > 0) {
      return res.status(201).json({ message: "Country added successfully" });
    }
    res.status(500).json({ message: "Failed to add country" });
  } catch (error) {
    console.error("Error adding country:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/getCountryListOfModel", async (req, res) => {
  const { modelName } = req.body;
  try {
    const query =
      "SELECT DISTINCT(Country) FROM admin_data WHERE cost_model_name =?  ORDER BY Country ASC";
    const [data] = await db.execute(query, [modelName]);
    if (data.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }
    res.json(data);
  } catch (error) {
    console.error("Database Query Error:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
});

module.exports = router;

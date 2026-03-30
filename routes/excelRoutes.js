const express = require("express");
const router = express.Router();
const db = require("../db/dbConnection");
const multer = require("multer");
const xlsx = require("xlsx");
const upload = multer({ dest: "uploads/" });
// const storage = multer.memoryStorage();
// const upload = multer({ storage: storage });
const fs = require("fs");

const processSheet = async (sheetName, workbook, res) => {
  console.log(sheetName, workbook, res, "zdfgsdgih");

  try {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) {
      return res.status(400).send(`Sheet "${sheetName}" not found.`);
    }

    // Extract headers from the first row
    const headers = extractHeaders(sheet);
    console.log("Extracted Headers:", headers);
    const newHeaders = [...new Set(headers)];
    console.log(newHeaders, "newHeaders");

    if (!newHeaders || newHeaders.length === 0) {
      return res
        .status(400)
        .send(`Sheet "${sheetName}" has no valid newHeaders.`);
    }
    const tableName = sheetName.replace(/\s+/g, "_").toLowerCase();
    console.log(tableName, "tableName");

    // Generate CREATE TABLE query
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS \`${tableName}\` (
        id INT AUTO_INCREMENT PRIMARY KEY, 
        ${newHeaders.map((header) => `\`${header}\` VARCHAR(255)`).join(", ")}
      );
    `;
    console.log("CREATE TABLE Query:", createTableQuery);

    // Create the table
    await db.execute(createTableQuery);

    // Convert sheet data to JSON
    const data = xlsx.utils.sheet_to_json(sheet); // Use default header extraction
    if (data.length === 0) {
      return res.json({
        message: `Table "${tableName}" created with column names only, as the sheet is empty.`,
      });
    }

    // Prepare Insert Query
    const insertQuery = `
      INSERT INTO \`${tableName}\` (${newHeaders
      .map((header) => `\`${header}\``)
      .join(", ")})
      VALUES ?
    `;
    console.log("INSERT Query:", insertQuery);

    // Prepare Values for Insert
    const values = data.map((row) =>
      newHeaders.map((header) => row[header] || null)
    );

    // Execute Insert Query
    const [result] = await db.query(insertQuery, [values]);

    console.log(`Sheet "${sheetName}" - ${result.affectedRows} rows inserted.`);
    res.json({
      message: `Table "${tableName}" created and data inserted successfully.`,
    });
  } catch (err) {
    console.error("Error processing sheet:", err);
    res.status(500).send("Error processing the sheet.");
  }
};

const extractHeaders = (sheet) => {
  const range = xlsx.utils.decode_range(sheet["!ref"]); // Get the sheet range
  const headers = [];
  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = xlsx.utils.encode_cell({ c: col, r: range.s.r }); // Header row (usually first row)
    const cell = sheet[cellAddress];
    headers.push(cell ? String(cell.v).trim() : `Column${col + 1}`); // Use `ColumnX` if header is missing
  }
  return headers;
};

router.post("/upload/:sheetName", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }
  try {
    // const workbook = xlsx.readFile(req.file.path);
    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });

    const { sheetName } = req.params;
    // Check if the specified sheet exists
    if (!workbook.SheetNames.includes(sheetName)) {
      return res
        .status(400)
        .send(`Sheet "${sheetName}" not found in the uploaded file.`);
    }
    await processSheet(sheetName, workbook, res);
  } catch (err) {
    console.error("Error processing the file:", err);
    res.status(500).send("Error processing the file.");
  }
});

router.post("/getExcelData/:dbName", async (req, res) => {
  const tableName = req.params.dbName;
  try {
    const createTableQuery = `SELECT * FROM ${tableName}`;
    const [results] = await db.execute(createTableQuery);
    const { name } = req.body;
    const result = results.filter((ele) => {
      return ele.Country === name;
    });
    res.status(200).json(result);
  } catch (err) {
    console.error("Error fetching data:", err);
    res.status(500).json({ message: "Database error.", error: err });
  }
});

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;
const BATCH_SIZE = 10;

const executeQueryWithRetry = async (query, values, retries = 0) => {
  try {
    console.log(`Attempt ${retries + 1}: Executing query...`);
    const [result] = await db.query(query, values);
    console.log("Query successful:", result);
    return result;
  } catch (err) {
    if (err.code === "ER_LOCK_DEADLOCK" && retries < MAX_RETRIES) {
      console.log(
        `Deadlock detected. Retrying (${retries + 1}/${MAX_RETRIES})...`
      );
      await new Promise((res) => setTimeout(res, RETRY_DELAY_MS)); // Delay before retry
      return executeQueryWithRetry(query, values, retries + 1);
    }
    console.error("Query failed:", err);
    throw err;
  }
};

// const processDataInBatches = async (data, headers, query) => {
//   const BATCH_SIZE = 10;
//   for (let i = 0; i < data.length; i += BATCH_SIZE) {
//     const batch = data.slice(i, i + BATCH_SIZE);
//     const values = batch
//       .map((row) => headers.map((h) => row[h] || null))
//       .flat();

//     try {
//       console.log(`Processing batch ${i / BATCH_SIZE + 1}...`);
//       await executeQueryWithRetry(query, values); // Process batch with retry
//     } catch (err) {
//       console.error(`Batch ${i / BATCH_SIZE + 1} failed:`, err);
//     }
//   }
// };

const processQuery = async (query, country, componentsType, component, res) => {
  try {
    const [data] = await db.execute(query, [
      `%${country}%`,
      `%${componentsType}%`,
      `%${component}%`,
    ]);
    // const [data] = await db.query(queryData);
    if (data.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error: error });
  }
};

// router.post("/insert-data", upload.single("file"), async (req, res) => {
//   try {
//     const file = req.file;
//     if (!file) {
//       return res.status(400).send("No file uploaded.");
//     }

//     const workbook = xlsx.readFile(file.path);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     const headers = [...new Set(extractHeaders(sheet))];
//     const tableName = workbook.SheetNames[0].replace(/\s+/g, "_").toLowerCase();
//     console.log(tableName, 'tableName');

//     const data = xlsx.utils.sheet_to_json(sheet);
//     console.log(headers, tableName, "headers");

//     if (!headers.length || !data.length) {
//       return res.status(400).send("Invalid or empty file.");
//     }

//     // const insertQuery = `
//     //   INSERT INTO \`${tableName}\` (${headers
//     //   .map((h) => `\`${h}\``)
//     //   .join(", ")})
//     //   VALUES (${headers.map(() => "?").join(", ")})
//     //   ON DUPLICATE KEY UPDATE ${headers
//     //     .map((h) => `\`${h}\` = VALUES(\`${h}\`)`)
//     //     .join(", ")};
//     // `;
//     const insertQuery = `
//   INSERT INTO \`${tableName}\` (${headers
//   .map((h) => `\`${h}\``)
//   .join(", ")})
//   VALUES (${headers.map(() => "?").join(", ")});
// `;

//     await processDataInBatches(data, headers, insertQuery);
//     fs.unlinkSync(file.path); // Cleanup uploaded file
//     res.status(200).send("Data processed successfully.");
//   } catch (err) {
//     console.error("Error:", err);
//     res.status(500).send("Failed to process data.");
//   }
// });

router.post("/getComponents", async (req, res) => {
  const { country, componentsType } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  try {
    const [data] = await db.query(
      `SELECT DISTINCT(Component)  FROM master_data WHERE country LIKE '${country}' AND  \`component_type\` LIKE '${componentsType}' ORDER BY Component ASC`
      // `SELECT DISTINCT(Component)  FROM master_data WHERE Country LIKE '${country}' AND  \`Component type\` LIKE '${componentsType}' ORDER BY Component ASC`
    );
    if (data.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error adding country:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/getFinanceRate", async (req, res) => {
  const { country, componentsType } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  try {
    const [data] = await db.query(
      `SELECT Dates,value FROM master_data WHERE country = '${country}' AND  \`component_type\` LIKE '${componentsType}' ORDER BY Component ASC`
      // `SELECT DISTINCT(Component)  FROM master_data WHERE Country LIKE '${country}' AND  \`Component type\` LIKE '${componentsType}' ORDER BY Component ASC`
    );
    if (data.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }
    res.json({ data: data, length: data.length });
  } catch (error) {
    console.error("Error adding country:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
router.post("/getGrade", async (req, res) => {
  const { country, componentsType, component } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  try {
    const [data] = await db.query(
      `SELECT DISTINCT grade , component FROM master_data WHERE country LIKE '${country}' AND  \`component_type\` LIKE '${componentsType}' AND component LIKE '${component}' AND grade IS NOT NULL ORDER BY component ASC`
      // `SELECT DISTINCT(Grade) FROM master_data WHERE Country LIKE '${country}' AND  \`Component type\` LIKE '${componentsType}' AND Component LIKE '${component}' AND Grade IS NOT NULL ORDER BY Component ASC`
    );
    if (data.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }
    res.json(data);
  } catch (error) {
    console.error("Error adding country:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/getTimePeriod", async (req, res) => {
  const { country, componentsType, component } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  const query = `SELECT Distinct Dates , component  FROM master_data WHERE country LIKE ? AND \`component_type\` LIKE ? AND component LIKE ? ORDER BY component ASC`;
  processQuery(query, country, componentsType, component, res);
});

const mysql = require("mysql2/promise");

// const ensureColumnsExist = async (tableName, headers) => {
//   try {
//     const [columns] = await db.execute(`SHOW COLUMNS FROM \`${tableName}\``);
//     const existingColumns = columns.map((col) => col.Field);

//     // Find missing columns
//     const newColumns = headers.filter((h) => !existingColumns.includes(h));

//     if (newColumns.length > 0) {
//       console.log(`Adding new columns: ${newColumns.join(", ")}`);

//       for (const column of newColumns) {
//         const alterQuery = `ALTER TABLE \`${tableName}\` ADD COLUMN \`${column}\` VARCHAR(255) NULL;`;
//         await db.execute(alterQuery);
//         console.log(`Added column: ${column}`);
//       }

//       // Re-fetch columns to ensure updated schema
//       const [updatedColumns] = await db.execute(
//         `SHOW COLUMNS FROM \`${tableName}\``
//       );
//       return updatedColumns.map((col) => col.Field);
//     }

//     return existingColumns;
//   } catch (error) {
//     console.error("Error ensuring columns exist:", error);
//     return headers; // Fallback to original headers if DB query fails
//   }
// };

const processDataInBatches = async (data, headers, query) => {
  console.log(headers, "headersheaders");

  const BATCH_SIZE = 10;
  for (let i = 0; i < data.length; i += BATCH_SIZE) {
    const batch = data.slice(i, i + BATCH_SIZE);
    const values = batch
      .map((row) => headers.map((h) => row[h] || null))
      .flat();

    try {
      console.log(`Processing batch ${i / BATCH_SIZE + 1}...`);
      await executeQueryWithRetry(query, values);
    } catch (err) {
      console.error(`Batch ${i / BATCH_SIZE + 1} failed:`, err);
    }
  }
};

// router.post("/insert-data", upload.single("file"), async (req, res) => {
//   try {
//     const file = req.file;
//     if (!file) return res.status(400).send("No file uploaded.");

//     const workbook = xlsx.readFile(file.path);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     let headers = [...new Set(extractHeaders(sheet).map((h) => h.trim()))];
//     const tableName = "master_data";

//     console.log("Extracted Headers:", headers);

//     if (!headers.length) return res.status(400).send("Invalid or empty file.");

//     // Ensure all required columns exist in the table
//     headers = await ensureColumnsExist(tableName, headers);

//     // Read data
//     const data = xlsx.utils.sheet_to_json(sheet);
//     if (!data.length) return res.status(400).send("No data found in file.");

//     // Construct the INSERT query
//     const insertQuery = `
//       INSERT INTO \`${tableName}\` (${headers
//       .map((h) => `\`${h}\``)
//       .join(", ")})
//       VALUES (${headers.map(() => "?").join(", ")})
//       ON DUPLICATE KEY UPDATE ${headers
//         .map((h) => `\`${h}\` = VALUES(\`${h}\`)`)
//         .join(", ")};
//     `;

//     console.log("Insert Query:", insertQuery);

//     await processDataInBatches(data, headers, insertQuery);
//     fs.unlinkSync(file.path); // Cleanup uploaded file

//     res.status(200).send("Data processed successfully.");
//   } catch (err) {
//     console.error("Error:", err);
//     res.status(500).send("Failed to process data.");
//   }
// });

// const sanitizeColumnName = (name) => {
//   return name
//     .trim()
//     .toLowerCase()
//     .replace(/[^a-z0-9_]/g, "_"); // Replace special characters with "_"
// };

// const ensureColumnsExist = async (tableName, headers) => {
//   try {
//     const [columns] = await db.execute(`SHOW COLUMNS FROM \`${tableName}\``);
//     const existingColumns = columns.map((col) => col.Field.toLowerCase());

//     const columnMapping = {}; // Store original and sanitized names
//     const newColumns = [];

//     headers.forEach((h) => {
//       const sanitized = sanitizeColumnName(h);
//       columnMapping[h] = sanitized;
//       if (!existingColumns.includes(sanitized)) {
//         newColumns.push(sanitized);
//       }
//     });

//     if (newColumns.length > 0) {
//       console.log(`Adding new columns: ${newColumns.join(", ")}`);
//       for (const column of newColumns) {
//         const alterQuery = `ALTER TABLE \`${tableName}\` ADD COLUMN \`${column}\` VARCHAR(255) NULL;`;
//         await db.execute(alterQuery);
//         console.log(`Added column: ${column}`);
//       }
//     }

//     return columnMapping;
//   } catch (error) {
//     console.error("Error ensuring columns exist:", error);
//     return null;
//   }
// };

// router.post("/insert-data", upload.single("file"), async (req, res) => {
//   try {
//     const file = req.file;
//     if (!file) return res.status(400).send("No file uploaded.");

//     const workbook = xlsx.readFile(file.path);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     let headers = [...new Set(extractHeaders(sheet).map((h) => h.trim()))];
//     const tableName = "master_data";

//     console.log("Original Headers:", headers);

//     // Ensure database columns exist and sanitize headers
//     const columnMapping = await ensureColumnsExist(tableName, headers);
//     if (!columnMapping)
//       return res.status(500).send("Failed to process headers.");
//     console.log(headers, "headers");

//     headers = headers && headers.map((h) => columnMapping[h]); // Use sanitized column names
//     console.log("Sanitized Headers:", headers);

//     const data = xlsx.utils.sheet_to_json(sheet);
//     console.log("Extracted Data Sample:", data.slice(0, 5));

//     if (!data.length) return res.status(400).send("No data found in file.");

//     // Prepare query
//     // const insertQuery = `
//     //   INSERT INTO \`${tableName}\` (${headers
//     //   .map((h) => `\`${h}\``)
//     //   .join(", ")})
//     //   VALUES (${headers.map(() => "?").join(", ")})
//     //   ON DUPLICATE KEY UPDATE ${headers
//     //     .map((h) => `\`${h}\` = VALUES(\`${h}\`)`)
//     //     .join(", ")};
//     // `;

//     const insertQuery = `
//     INSERT INTO \`${tableName}\` (${headers.map((h) => `\`${h}\``).join(", ")})
//     VALUES ${data.map(() => `(${headers.map(() => "?").join(", ")})`).join(", ")};
//   `;
//     console.log("Insert Query:", insertQuery);

//     // Process data
//     await processDataInBatches(
//       data.map((row) =>
//         Object.fromEntries(
//           Object.entries(row).map(([key, value]) => [columnMapping[key], value])
//         )
//       ),
//       headers,
//       insertQuery
//     );

//     fs.unlinkSync(file.path); // Cleanup uploaded file

//     res.status(200).send("Data processed successfully.");
//   } catch (err) {
//     console.error("Error:", err);
//     res.status(500).send("Failed to process data.");
//   }
// });

const sanitizeColumnName = (name) => {
  return name
    ? name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "_") // Replace special characters with "_"
    : "";
};

const ensureColumnsExist = async (tableName, headers) => {
  try {
    const [columns] = await db.execute(`SHOW COLUMNS FROM \`${tableName}\``);
    const existingColumns = columns.map((col) => col.Field.toLowerCase());

    const columnMapping = {};
    const newColumns = [];

    headers.forEach((h) => {
      if (!h) return;
      const sanitized = sanitizeColumnName(h);
      columnMapping[h] = sanitized;
      if (!existingColumns.includes(sanitized)) {
        newColumns.push(sanitized);
      }
    });

    if (newColumns.length > 0) {
      console.log(`Adding new columns: ${newColumns.join(", ")}`);
      for (const column of newColumns) {
        const alterQuery = `ALTER TABLE \`${tableName}\` ADD COLUMN \`${column}\` VARCHAR(255) NULL;`;
        await db.execute(alterQuery);
        console.log(`Added column: ${column}`);
      }
    }

    return columnMapping;
  } catch (error) {
    console.error("Error ensuring columns exist:", error);
    return null;
  }
};

const insertDataInBatches = async (
  data,
  headers,
  tableName,
  batchSize = 50
) => {
  try {
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      const valuesPlaceholder = batch
        .map(() => `(${headers.map(() => "?").join(", ")})`)
        .join(", ");
      const insertQuery = `
        INSERT INTO \`${tableName}\` (${headers
        .map((h) => `\`${h}\``)
        .join(", ")})
        VALUES ${valuesPlaceholder};
      `;

      const values = batch.flatMap((row) => headers.map((h) => row[h] ?? "")); // Replace null/undefined with empty string

      console.log(`Executing batch ${i / batchSize + 1}...`);
      await db.execute(insertQuery, values);
    }
  } catch (error) {
    console.error("Batch insert failed:", error);
    throw error;
  }
};

// working code for inserting data from excel to db before adding duplicate check
// router.post("/insert-data", upload.single("file"), async (req, res) => {
//   try {
//     const file = req.file;
//     if (!file) return res.status(400).send("No file uploaded.");

//     const workbook = xlsx.readFile(file.path);
//     // const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     let headers = extractHeaders(sheet)
//       .map((h) => h?.trim())
//       .filter(Boolean);
//     const tableName = "master_data";

//     console.log("Original Headers:", headers);

//     const columnMapping = await ensureColumnsExist(tableName, headers);
//     if (!columnMapping)
//       return res.status(500).send("Failed to process headers.");

//     headers = headers.map((h) => columnMapping[h]).filter(Boolean);
//     console.log("Sanitized Headers:", headers);

//     let data = xlsx.utils.sheet_to_json(sheet);
//     console.log("Extracted Data Sample:", data.slice(0, 5));

//     if (!data.length) return res.status(400).send("No data found in file.");

//     data = data
//       .filter((row) => row && Object.keys(row).length > 0)
//       .map((row) =>
//         Object.fromEntries(
//           Object.entries(row).map(([key, value]) => [
//             columnMapping[key] || key,
//             value ?? "",
//           ])
//         )
//       );

//     console.log("Processed Data Sample:", data.slice(0, 5));

//     await insertDataInBatches(data, headers, tableName, 50);

//     fs.unlinkSync(file.path);

//     res.status(200).send("Data processed successfully.");
//   } catch (err) {
//     console.error("Error:", err);
//     res.status(500).send("Failed to process data.");
//   }
// });

// router.post("/insert-data", upload.single("file"), async (req, res) => {
//   try {
//     const file = req.file;
//     if (!file) return res.status(400).send("No file uploaded.");

//     const workbook = xlsx.readFile(file.path);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];

//     let headers = extractHeaders(sheet).map((h) => h?.trim()).filter(Boolean);
//     const tableName = "master_data";

//     // Ensure DB columns exist and get mapping
//     const columnMapping = await ensureColumnsExist(tableName, headers);
//     if (!columnMapping) return res.status(500).send("Failed to process headers.");

//     headers = headers.map((h) => columnMapping[h]).filter(Boolean);

//     let data = xlsx.utils.sheet_to_json(sheet);
//     if (!data.length) return res.status(400).send("No data found in file.");

//     // Clean and map row keys
//     data = data
//       .filter((row) => row && Object.keys(row).length > 0)
//       .map((row) =>
//         Object.fromEntries(
//           Object.entries(row).map(([key, value]) => [
//             columnMapping[key] || key,
//             value ?? "",
//           ])
//         )
//       );

//     // Fetch existing rows for duplicate check
//     const [existingRows] = await db.query(
//       `SELECT component, country, dates, value FROM ${tableName}`
//     );

//     const existingSet = new Set(
//       existingRows.map(
//         (row) => `${row.component}|${row.country}|${row.dates}|${row.value}`
//       )
//     );

//     // Filter unique rows
//     const filteredData = data.filter((row) => {
//       const key = `${row.component}|${row.country}|${row.dates}|${row.value}`;
//       return !existingSet.has(key);
//     });

//     if (filteredData.length === 0) {
//       fs.unlinkSync(file.path);
//       return res.status(200).send("No new unique data to insert.");
//     }

//     await insertDataInBatches(filteredData, headers, tableName, 50);
//     fs.unlinkSync(file.path);

//     res.status(200).send("Data processed successfully. New rows inserted.");
//   } catch (err) {
//     console.error("Error:", err);
//     res.status(500).send("Failed to process data.");
//   }
// });

router.post("/insert-data", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).send("No file uploaded.");

    const workbook = xlsx.readFile(file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    let headers = extractHeaders(sheet)
      .map((h) => h?.trim())
      .filter(Boolean);
    const tableName = "master_data";
    console.log(headers, "headers");

    // Ensure DB columns exist and get mapping
    const columnMapping = await ensureColumnsExist(tableName, headers);
    if (!columnMapping)
      return res.status(500).send("Failed to process headers.");

    headers = headers.map((h) => columnMapping[h]).filter(Boolean);

    let data = xlsx.utils.sheet_to_json(sheet);
    if (!data.length) return res.status(400).send("No data found in file.");

    // Clean and map row keys
    data = data
      .filter((row) => row && Object.keys(row).length > 0)
      .map((row) =>
        Object.fromEntries(
          // Object.entries(row).map(([key, value]) => [
          //   columnMapping[key] || key,
          //   value ?? "",
          // ])
          Object.entries(row).map(([key, value]) => {
            const trimmedKey = key.trim();
            return [columnMapping[trimmedKey] || trimmedKey, value ?? ""];
          })
        )
      );
    // console.log(data, "objhbhj");

    // Fetch existing rows for duplicate check
    const [existingRows] = await db.query(
      `SELECT component, country, dates, value FROM ${tableName}`
    );

    const existingSet = new Set(
      existingRows.map(
        (row) => `${row.component}|${row.country}|${row.dates}|${row.value}`
      )
    );

    // Filter unique rows and prepare for updates
    const rowsToInsert = [];
    const rowsToUpdate = [];

    for (const row of data) {
      const key = `${row.component}|${row.country}|${row.dates}|${row.value}`;
      if (existingSet.has(key)) {
        rowsToUpdate.push(row); // Mark this row for update
      } else {
        rowsToInsert.push(row); // Mark this row for insertion
      }
    }

    // Update the existing rows
    if (rowsToUpdate.length > 0) {
      await updateData(rowsToUpdate, tableName); // Custom update function (described below)
    }

    // Insert new rows
    if (rowsToInsert.length > 0) {
      await insertDataInBatches(rowsToInsert, headers, tableName, 50);
    }

    // Delete the file after processing
    fs.unlinkSync(file.path);

    res
      .status(200)
      .send("Data processed successfully. Rows inserted or updated.");
  } catch (err) {
    console.error("Error:", err);
    res.status(500).send("Failed to process data.");
  }
});

// Custom function for updating rows in the database
async function updateData(rows, tableName) {
  for (const row of rows) {
    const { component, country, dates, value } = row;

    // Construct the update query for the row
    const updateQuery = `
      UPDATE ${tableName}
      SET value = ?
      WHERE component = ? AND country = ? AND dates = ? AND value != ?;
    `;
    // Update the row in the database
    await db.query(updateQuery, [value, component, country, dates, value]);
  }
}

module.exports = router;

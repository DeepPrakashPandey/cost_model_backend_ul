//working code
// const express = require("express");
// const db = require("../db/dbConnection");
// const router = express.Router();

// async function insertData(tablesData) {
//   const connection = await db.getConnection();
//   try {
//     console.log("Starting transaction...");
//     await connection.beginTransaction();

//     for (const [table, rows] of Object.entries(tablesData)) {
//       console.log("Processing table:", table);

//       for (const row of rows) {
//         const columns = Object.keys(row).join(", ");
//         const placeholders = Object.keys(row)
//           .map(() => "?")
//           .join(", ");
//         const query = `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`;
//         const insertValues = [...Object.keys(row).map((key) => row[key])];

//         console.log(`Executing INSERT query for table ${table}:`, query);
//         console.log("With values:", insertValues);

//         try {
//           const [result] = await connection.query(query, insertValues);
//           console.log(
//             `Query executed for table ${table}. Rows inserted:`,
//             result.affectedRows
//           );
//         } catch (queryError) {
//           console.error(
//             `Error executing INSERT query for table ${table}:`,
//             queryError.message
//           );
//           throw queryError;
//         }
//       }
//     }

//     // Commit the transaction
//     await connection.commit();
//     console.log("Transaction committed successfully!");
//     return { success: true };
//   } catch (error) {
//     console.error("Error in transaction:", error.message);
//     await connection.rollback();
//     throw error;
//   } finally {
//     connection.release();
//   }
// }

// router.post("/insert-cost-model-data", async (req, res) => {
//   const { tablesData } = req.body;
//   if (typeof tablesData !== "object" || tablesData === null) {
//     return res.status(400).json({
//       success: false,
//       message:
//         "Invalid input. 'tablesData' should be an object mapping tables to rows.",
//     });
//   }

//   try {
//     const result = await insertData(tablesData);
//     res.status(200).json({
//       success: true,
//       message: "Data inserted successfully.",
//       result,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Failed to insert data.",
//       error: error.message,
//     });
//   }
// });

// module.exports = router;

const express = require("express");
const db = require("../db/dbConnection"); // Database connection module
const router = express.Router();

// async function insertData(table, dataArray) {
//   if (!Array.isArray(dataArray) || dataArray.length === 0) {
//     throw new Error(
//       "Invalid data format. Must be a non-empty array of objects."
//     );
//   }

//   const connection = await db.getConnection();
//   try {
//     console.log("Starting transaction...");
//     await connection.beginTransaction();

//     // Extract column names dynamically
//     const columns = Object.keys(dataArray[0]);
//     const placeholders = `(${columns.map(() => "?").join(", ")})`;

//     // Create bulk insert query
//     const query = `INSERT INTO ${table} (${columns.join(
//       ", "
//     )}) VALUES ${dataArray.map(() => placeholders).join(", ")}`;

//     // Flatten values for bulk insertion
//     const values = dataArray.flatMap((row) => columns.map((col) => row[col]));

//     console.log(`Executing bulk INSERT into ${table}:`, query);
//     console.log("With values:", values);

//     // Execute bulk insert in a single query
//     const [result] = await connection.query(query, values);

//     await connection.commit();
//     console.log("Transaction committed successfully!");
//     return { success: true, insertedRows: result.affectedRows };
//   } catch (error) {
//     console.error("Error in transaction:", error.message);
//     await connection.rollback();
//     throw error;
//   } finally {
//     connection.release();
//   }
// }

// working code 13-03-2025 allow duplicate
// router.post("/insert-cost-model-data", async (req, res) => {
//   const { tableName, dataArray } = req.body;
//   if (
//     !tableName ||
//     typeof tableName !== "string" ||
//     !Array.isArray(dataArray) ||
//     dataArray.length === 0
//   ) {
//     return res.status(400).json({
//       success: false,
//       message:
//         "Invalid input. 'tableName' should be a string and 'dataArray' should be a non-empty array.",
//     });
//   }

//   try {
//     const result = await insertData(tableName, dataArray);
//     res.status(200).json({
//       success: true,
//       message: "Data inserted successfully.",
//       result,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Failed to insert data.",
//       error: error.message,
//     });
//   }
// });
// async function insertData(table, dataArray) {
//   if (!Array.isArray(dataArray) || dataArray.length === 0) {
//     throw new Error(
//       "Invalid data format. Must be a non-empty array of objects."
//     );
//   }

//   const connection = await db.getConnection();
//   try {
//     console.log("Starting transaction...");
//     await connection.beginTransaction();

//     // Extract column names dynamically
//     const columns = Object.keys(dataArray[0]);
//     const placeholders = `(${columns.map(() => "?").join(", ")})`;

//     // Create ON DUPLICATE KEY UPDATE clause
//     const updateClause = columns
//       .filter(
//         (col) => !["country", "cost_model_name", "currency"].includes(col)
//       ) // Exclude unique fields
//       .map((col) => `${col} = VALUES(${col})`)
//       .join(", ");

//     const query = `
//       INSERT INTO ${table} (${columns.join(", ")})
//       VALUES ${dataArray.map(() => placeholders).join(", ")}
//       ON DUPLICATE KEY UPDATE ${updateClause};
//     `;

//     // Flatten values for bulk insertion
//     const values = dataArray.flatMap((row) => columns.map((col) => row[col]));

//     console.log(`Executing bulk INSERT into ${table}:`, query);
//     console.log("With values:", values);

//     // Execute bulk insert in a single query
//     const [result] = await connection.query(query, values);

//     await connection.commit();
//     console.log("Transaction committed successfully!");
//     return { success: true, insertedRows: result.affectedRows };
//   } catch (error) {
//     console.error("Error in transaction:", error.message);
//     await connection.rollback();
//     throw error;
//   } finally {
//     connection.release();
//   }
// }

// const processQuery = async (query,componentsType, country , component, res) => {
//   try {
//     const [data] = await db.execute(query, [
//       `%${componentsType}%`,
//       `%${country}%`,
//     ]);
//     console.log(data);

//     // const [data] = await db.query(queryData);
//     if (data.length < 1) {
//       return res.status(200).json({ message: "No data available" });
//     }
//     res.json(data);
//   } catch (error) {
//     res.status(500).json({ message: "Internal Server Error", error: error });
//   }
// };

// router.post("/insert-cost-model-data", async (req, res) => {
//   const { tableName, dataArray } = req.body;

//   if (
//     !tableName ||
//     typeof tableName !== "string" ||
//     !Array.isArray(dataArray) ||
//     dataArray.length === 0
//   ) {
//     return res.status(400).json({
//       success: false,
//       message:
//         "Invalid input. 'tableName' should be a string and 'dataArray' should be a non-empty array.",
//     });
//   }

//   try {
//     const result = await upsertDataWithCheck(tableName, dataArray);
//     res.status(200).json({
//       success: true,
//       message: "Data processed successfully.",
//       result,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Failed to insert/update data.",
//       error: error.message,
//     });
//   }
// });

// async function upsertDataWithCheck(tableName, dataArray) {
//   if (!Array.isArray(dataArray) || dataArray.length === 0) {
//     throw new Error(
//       "Invalid data format. Must be a non-empty array of objects."
//     );
//   }

//   const connection = await db.getConnection();
//   try {
//     console.log("Starting transaction...");
//     await connection.beginTransaction();

//     for (const newData of dataArray) {
//       const {
//         country,
//         cost_model_name,
//         currency,
//         product_name,
//         component_type,
//       } = newData;

//       // Fetch existing record
//       const [existingRows] = await connection.query(
//         `SELECT * FROM ${tableName} WHERE country = ? AND cost_model_name = ? AND currency = ? AND product_name = ? AND component_type = ?`,
//         [country, cost_model_name, currency, product_name, component_type]
//       );

//       if (existingRows.length > 0) {
//         const existingData = existingRows[0];
//         let updates = [];
//         let values = [];

//         // Compare each field and update only changed values
//         for (const key in newData) {
//           if (
//             key !== "country" &&
//             key !== "cost_model_name" &&
//             key !== "currency" &&
//             newData[key] !== existingData[key]
//           ) {
//             updates.push(`${key} = ?`);
//             values.push(newData[key]);
//           }
//         }

//         if (updates.length > 0) {
//           values.push(country, cost_model_name, currency);
//           const updateQuery = `UPDATE ${tableName} SET ${updates.join(
//             ", "
//           )} WHERE country = ? AND cost_model_name = ? AND currency = ?`;
//           await connection.query(updateQuery, values);
//         }
//       } else {
//         // Insert new record
//         const columns = Object.keys(newData);
//         const placeholders = columns.map(() => "?").join(", ");
//         const insertQuery = `INSERT INTO ${tableName} (${columns.join(
//           ", "
//         )}) VALUES (${placeholders})`;
//         await connection.query(insertQuery, Object.values(newData));
//       }
//     }

//     await connection.commit();
//     console.log("Transaction committed successfully!");
//     return { success: true, message: "Insert/Update successful." };
//   } catch (error) {
//     console.error("Error in transaction:", error.message);
//     await connection.rollback();
//     throw error;
//   } finally {
//     connection.release();
//   }
// }

router.post("/insert-cost-model-data", async (req, res) => {
  const { tableName, dataArray } = req.body;

  if (
    !tableName ||
    typeof tableName !== "string" ||
    !Array.isArray(dataArray) ||
    dataArray.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Invalid input. 'tableName' should be a string and 'dataArray' should be a non-empty array.",
    });
  }

  try {
    const result = await upsertDataWithCheck(tableName, dataArray);
    res.status(200).json({
      success: true,
      message: "Data processed successfully.",
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to insert/update data.",
      error: error.message,
    });
  }
});

async function upsertDataWithCheck(tableName, dataArray) {
  if (!Array.isArray(dataArray) || dataArray.length === 0) {
    throw new Error(
      "Invalid data format. Must be a non-empty array of objects."
    );
  }
  const connection = await db.getConnection();
  try {
    console.log("Starting transaction...");
    await connection.beginTransaction();

    for (const newData of dataArray) {
      const {
        country,
        cost_model_name,
        currency,
        product_name,
        component_type,
      } = newData;

      // Fetch existing record
      const [existingRows] = await connection.query(
        `SELECT * FROM ${tableName} WHERE country = ? AND cost_model_name = ? AND currency = ? AND product_name = ? AND component_type = ?`,
        [country, cost_model_name, currency, product_name, component_type]
      );

      if (existingRows.length > 0) {
        const existingData = existingRows[0];
        let updates = [];
        let values = [];

        // Compare each field and update only changed values
        for (const key in newData) {
          if (
            ![
              "country",
              "cost_model_name",
              "currency",
              "product_name",
              "component_type",
            ].includes(key)
          ) {
            const newValue =
              newData[key] === null ? null : String(newData[key]);
            const existingValue =
              existingData[key] === null ? null : String(existingData[key]);
            if (newValue !== existingValue) {
              updates.push(`${key} = ?`);
              values.push(newData[key]);
            }
          }
        }

        if (updates.length > 0) {
          values.push(
            country,
            cost_model_name,
            currency,
            product_name,
            component_type
          );
          const updateQuery = `UPDATE ${tableName} SET ${updates.join(
            ", "
          )} WHERE country = ? AND cost_model_name = ? AND currency = ? AND product_name = ? AND component_type = ?`;
          await connection.query(updateQuery, values);
        }
      } else {
        // Insert new record
        const columns = Object.keys(newData);
        const placeholders = columns.map(() => "?").join(", ");
        const insertQuery = `INSERT INTO ${tableName} (${columns.join(
          ", "
        )}) VALUES (${placeholders})`;
        await connection.query(insertQuery, Object.values(newData));
      }
    }

    await connection.commit();
    console.log("Transaction committed successfully!");
    return { success: true, message: "Insert/Update successful." };
  } catch (error) {
    console.error("Error in transaction:", error.message);
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

const processQuery = async (
  query,
  componentsType,
  country,
  component,
  // productName,
  res
) => {
  try {
    const [data] = await db.execute(query, [
      componentsType,
      country,
      component,
      // productName,
    ]);
    if (data.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }

    res.json(data);
  } catch (error) {
    console.log(error, "hkjhkk");
    debugger;
    console.error("Database Query Error:", error);
    // res
    //   .status(500)
    //   .json({ message: "Internal Server Error", error: error.message });
  }
};
const processDataQuery = async (
  query,
  country,
  modelName,
  componentsType,
  res
) => {
  try {
    const [data] = await db.execute(query, [
      country,
      modelName,
      componentsType,
    ]);
    if (data.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }
    res.json(data);
  } catch (error) {
    console.error("Database Query Error:", error);
    // res
    //   .status(500)
    //   .json({ message: "Internal Server Error", error: error.message });
  }
};

router.post("/get-admin-data", async (req, res) => {
  const { country, componentsType, component } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  const query = `SELECT  md.uom, md.Dates, md.value, ad.* 
  FROM \`master_data\` md 
  LEFT JOIN admin_data ad ON ad.country = md.country 
  AND ad.product_name = md.component 
  WHERE ad.component_type = ? 
  AND md.country = ?
  AND ad.cost_model_name = ? 
  `;
  processQuery(query, componentsType, country, component, res);
});

//value with exchange rate
// router.post("/get-admin-data-exchange-rate", async (req, res) => {
//   const { country, componentsType, component, currency, timePeriod } = req.body;

//   if (!country || !componentsType || !component || !currency || !timePeriod) {
//     return res.status(400).json({
//       message: "country, componentsType, component, currency, and timePeriod are required",
//     });
//   }

//   const query = `
//     SELECT
//       md.uom,
//       md.Dates,
//       md.value AS value_usd,
//       er.\`${currency}\` AS currency_exchange_1_1,
//       ROUND(md.value * er.\`${currency}\`, 2) AS converted_value,
//       ad.*
//     FROM
//       master_data md
//     LEFT JOIN
//       admin_data ad
//       ON ad.country = md.country
//       AND ad.product_name = md.component
//     JOIN
//       currency_exchange_1_1 er
//       ON md.Dates = er.time_period
//     WHERE
//       ad.component_type = ?
//       AND md.country = ?
//       AND ad.cost_model_name = ?
//       AND er.time_period = ?
//   `;

//   try {
//     const [results] = await db.query(query, [
//       componentsType,
//       country,
//       component,
//       timePeriod,
//     ]);
//     res.status(200).json(results);
//   } catch (err) {
//     console.error("Error fetching admin data:", err);
//     res.status(500).json({ message: "Internal server error" });
//   }
// });

// Utility to fetch currency columns from the DB
const getCurrencyColumns = async () => {
  const [columns] = await db.query(`SHOW COLUMNS FROM currency_exchange_1_1`);
  return columns
    .map((col) => col.Field)
    .filter((field) => field !== "time_period"); // exclude primary field
};

router.post("/get-admin-data-exchange-rate", async (req, res) => {
  // const { country, componentsType, component, currency, timePeriod } = req.body;
  const { country, componentsType, component, currency } = req.body;

  // Validate required fields
  // if (!country || !componentsType || !component || !currency || !timePeriod) {
  if (!country || !componentsType || !component || !currency) {
    return res.status(400).json({
      message:
        "country, componentsType, component, currency, and timePeriod are required",
    });
  }

  try {
    // Fetch allowed currencies from DB table columns
    const allowedCurrencies = await getCurrencyColumns();

    if (!allowedCurrencies.includes(currency)) {
      return res.status(400).json({
        message: `Unsupported currency: ${currency}`,
        allowedCurrencies,
      });
    }

    //   const query = `
    //   SELECT
    //     md.uom,
    //     md.Dates,
    //     md.value AS value_usd,
    //     er.\`${currency}\` AS currency_exchange_1_1,
    //     ROUND(md.value * er.\`${currency}\`, 2) AS converted_value,
    //     ad.*
    //   FROM
    //     master_data md
    //   LEFT JOIN
    //     admin_data ad
    //     ON ad.country = md.country
    //     AND ad.product_name = md.component
    //   JOIN
    //     currency_exchange_1_1 er
    //     ON md.Dates = er.time_period
    //   WHERE
    //     ad.component_type = ?
    //     AND md.country = ?
    //     AND ad.cost_model_name = ?
    //     AND er.time_period = ?
    // `;
    const query = `
      SELECT 
  md.uom,
  md.Dates,
  md.value AS value_usd,
  (
    SELECT er.\`${currency}\`
    FROM currency_exchange_1_1 er
    WHERE er.time_period = md.Dates
    LIMIT 1
  ) AS currency_exchange_1_1,
  ROUND(
    md.value * (
      SELECT er.\`${currency}\`
      FROM currency_exchange_1_1 er
      WHERE er.time_period = md.Dates
      LIMIT 1
    ), 2
  ) AS value,
  ad.*
FROM 
  master_data md
LEFT JOIN 
  admin_data ad 
  ON ad.country = md.country 
  AND ad.product_name = md.component 
WHERE 
  ad.component_type = ?
  AND md.country = ?
  AND ad.cost_model_name = ?
`;

    const [results] = await db.query(query, [
      componentsType,
      country,
      component,
    ]);

    if (results.length === 0) {
      return res.status(200).json({ message: "No matching records found" });
    }

    res.status(200).json(results);
  } catch (err) {
    console.error("Error fetching admin data with exchange rate:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// router.post("/get-admin-data-qonq", async (req, res) => {
//   const { country, componentsType, component } = req.body;
//   if (!country) {
//     return res.status(400).json({ message: "Country is required" });
//   }
//   const query = `
//     SELECT
//       md.uom,
//       md.Dates,
//       md.value,
//       ad.*,
//       (SELECT AVG(value)
//        FROM \`master_data\`
//        WHERE country = md.country
//        AND component_type = md.component_type
//        GROUP BY quarter AS value

//     FROM
//       \`master_data\` md
//       LEFT JOIN admin_data ad ON ad.country = md.country
//         AND ad.product_name = md.component
//     WHERE
//       md.country = ?
//       AND md.component_type = ?
//       AND ad.cost_model_name = ?
//   `;
//   processQuery(query, [country, componentsType, component], res);
// });

router.post("/get-admin-data-qonq", async (req, res) => {
  const { country, componentsType, component } = req.body;

  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }

  const query = `SELECT
    md.uom,
    md.Dates,
    md.value,
    ad.*,
    (
      SELECT AVG(md_sub.value)
      FROM \`master_data\` md_sub
      WHERE md_sub.country = md.country
      AND md_sub.component_type = md.component_type
    ) AS avg_value
  FROM
    \`master_data\` md
  LEFT JOIN 
    admin_data ad 
    ON ad.country = md.country
    AND ad.product_name = md.component
    AND ad.cost_model_name = ?
  WHERE
    md.country = ?
    AND md.component_type = ?;
  `;

  try {
    processQuery(query, [component, country, componentsType], res);
  } catch (error) {
    console.error("Database query error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.get("/getCostModelList", async (req, res) => {
  // const { country, componentsType, component } = req.body;
  // if (!country) {
  //   return res.status(400).json({ message: "Country is required" });
  // }
  try {
    const [data] = await db.query(
      `SELECT DISTINCT(cost_model_name) FROM admin_data`
      // WHERE Country LIKE '${country}' AND  \`Component type\` LIKE '${componentsType}' AND Component LIKE '${component}' AND Grade IS NOT NULL ORDER BY Component ASC`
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

router.get("/getCostModelListTest", async (req, res) => {
  // const { country, componentsType, component } = req.body;
  // if (!country) {
  //   return res.status(400).json({ message: "Country is required" });
  // }
  try {
    const [data] = await db.query(
      `SELECT DISTINCT(cost_model_name) FROM admin_data`
      // WHERE Country LIKE '${country}' AND  \`Component type\` LIKE '${componentsType}' AND Component LIKE '${component}' AND Grade IS NOT NULL ORDER BY Component ASC`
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
router.get("/getUoM", async (req, res) => {
  // const { country, componentsType, component } = req.body;
  // if (!country) {
  //   return res.status(400).json({ message: "Country is required" });
  // }
  try {
    const [data] = await db.query(
      `SELECT DISTINCT(UoM) FROM master_data`
      // WHERE Country LIKE '${country}' AND  \`Component type\` LIKE '${componentsType}' AND Component LIKE '${component}' AND Grade IS NOT NULL ORDER BY Component ASC`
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

router.post("/getHeaderValue", async (req, res) => {
  const { country, headerName, modelName } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }

  const query = `SELECT  DISTINCT\`${headerName}\` FROM  admin_data WHERE country = ? 
 AND cost_model_name =?`;
  try {
    const [data] = await db.execute(query, [country, modelName]);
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
  // processQuery(query, componentsType, country, component, productName, res);
});

// router.post("/getHeaderValueWIthExchange", async (req, res) => {
//   const {
//     country,
//     headerName,
//     modelName,
//     targetCurrency = "inr",
//     timePeriod,
//   } = req.body;

//   if (!country || !timePeriod) {
//     return res
//       .status(400)
//       .json({ message: "Country and Time Period are required" });
//   }

//   try {
//     // 1. Get the currency conversion rate for the given time period
//     const rateQuery = `SELECT \`${targetCurrency}\` FROM currency_exchange_1_1 WHERE time_period = ?`;
//     const [rateResult] = await db.execute(rateQuery, [timePeriod]);

//     if (rateResult.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "No currency rate found for the given time period" });
//     }

//     const conversionRate = rateResult[0][targetCurrency];

//     // 2. Get the header values from admin_data
//     const dataQuery = `SELECT DISTINCT \`${headerName}\` as value FROM admin_data WHERE country = ? AND cost_model_name = ?`;
//     const [data] = await db.execute(dataQuery, [country, modelName]);

//     if (data.length === 0) {
//       return res.status(200).json({ message: "No data available" });
//     }

//     // 3. Convert each value using the rate
//     // const convertedData = data.map((item) => {
//     //   const numericVal = parseFloat(item.value);
//     //   return {
//     //     original: item.value,
//     //     converted: isNaN(numericVal)
//     //       ? null
//     //       : (numericVal * conversionRate).toFixed(2),
//     //     currency: targetCurrency,
//     //     headerName: isNaN(numericVal)
//     //       ? item.value
//     //       : (numericVal * conversionRate).toFixed(2),
//     //   };
//     // });

//     console.log(data, "item");
//     const result = data.map((item) => {

//       const numericVal = parseFloat(item.value);
//       return {
//         [headerName]: isNaN(numericVal)
//           ? null
//           : (numericVal * conversionRate).toFixed(2),
//       };
//     });
//     res.json(result);
//     // res.json(convertedData);
//   } catch (error) {
//     console.error("Database Query Error:", error);
//     res
//       .status(500)
//       .json({ message: "Internal Server Error", error: error.message });
//   }
// });

// working code 13-03-2025 with all data response
// router.post("/getTimePeriodValueOld", async (req, res) => {
//   const { country, componentsType } = req.body;
//   if (!country) {
//     return res.status(400).json({ message: "Country is required" });
//   }
//   const query = `SELECT  DISTINCT(Dates)  FROM  master_data WHERE country = ?
//  AND  \`component_type\` = ?`;

//   try {
//     const [data] = await db.execute(query, [country, componentsType]);
//     if (data.length < 1) {
//       return res.status(200).json({ message: "No data available" });
//     }
//     res.json(data);
//   } catch (error) {
//     console.error("Database Query Error:", error);
//     res
//       .status(500)
//       .json({ message: "Internal Server Error", error: error.message });
//   }
//   // processQuery(query, componentsType, country, component, productName, res);
// });

router.post("/getHeaderValueWithExchange", async (req, res) => {
  const {
    country,
    headerName,
    modelName,
    targetCurrency = "inr",
    timePeriod,
  } = req.body;

  if (!country || !timePeriod || !headerName || !modelName) {
    return res.status(400).json({
      message: "Country, Time Period, Header Name, and Model Name are required",
    });
  }

  // Prevent SQL injection: only allow specific headerName format (alphanumeric + underscores)
  const isSafeHeader = /^[a-zA-Z0-9_]+$/.test(headerName);
  if (!isSafeHeader) {
    return res.status(400).json({ message: "Invalid headerName format" });
  }

  try {
    // 1. Get currency exchange rate
    const rateQuery = `SELECT \`${targetCurrency}\` FROM currency_exchange_1_1 WHERE time_period = ?`;
    const [rateResult] = await db.execute(rateQuery, [timePeriod]);

    if (rateResult.length === 0 || !rateResult[0][targetCurrency]) {
      return res.status(400).json({
        message:
          "No currency rate found for the given time period and currency",
      });
    }

    const conversionRate = parseFloat(rateResult[0][targetCurrency]);

    // 2. Get header values from admin_data
    const dataQuery = `SELECT DISTINCT \`${headerName}\` as value FROM admin_data WHERE country = ? AND cost_model_name = ?`;
    const [data] = await db.execute(dataQuery, [country, modelName]);

    if (data.length === 0) {
      return res.status(200).json({ message: "No data available" });
    }

    // 3. Format result with conversion or original string
    // const result = data.map(item => {
    //   const num = parseFloat(item.value);
    //   const isNumeric = !isNaN(num);
    //   return {
    //     [headerName]: isNumeric
    //       ? (num * conversionRate).toFixed(2)
    //       : item.value
    //   };
    // });
    const result = data.map((item) => {
      const num = parseFloat(item.value);
      const isNumeric = !isNaN(num);

      return {
        [headerName]:
          headerName === "throughput" ||
          headerName === "opex" ||
          headerName === "capacity"
            ? item.value
            : isNumeric
            ? (num * conversionRate).toFixed(2)
            : item.value,
      };
    });
    res.json(result);
  } catch (error) {
    console.error("Database Query Error:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
});

router.post("/getHeaderValueWithExchangeCapex", async (req, res) => {
  const { country, modelName, targetCurrency = "inr" } = req.body;

  if (!country || !modelName) {
    return res.status(400).json({
      message: "Country and Model Name are required",
    });
  }

  try {
    // 1. Get CAPEX and OPEX (only one row expected)
    const [adminData] = await db.execute(
      `SELECT capex, opex FROM admin_data WHERE country = ? AND cost_model_name = ? LIMIT 1`,
      [country, modelName]
    );

    if (adminData.length === 0) {
      return res.status(200).json({ message: "No CAPEX/OPEX data available" });
    }

    const capex = parseFloat(adminData[0].capex);
    const opex = parseFloat(adminData[0].opex);

    // 2. Get all exchange rates for the given target currency
    const [exchangeRates] = await db.execute(
      `SELECT time_period, \`${targetCurrency}\` as rate FROM currency_exchange_1_1`
    );

    // 3. Prepare response: convert CAPEX for each time_period
    const result = exchangeRates.map((row) => {
      const rate = parseFloat(row.rate) || 1;
      return {
        dates: row.time_period,
        capex: parseFloat((capex * rate).toFixed(2)),
        opex: opex,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Database Query Error:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
});

//before first null check 0206
// router.post("/getTimePeriodValue", async (req, res) => {
//   const { country, componentsType, costModelName } = req.body;

//   if (!country || !componentsType || !costModelName) {
//     return res.status(400).json({ message: "Missing required fields" });
//   }

//   try {
//     // Step 1: Get the MIN(product_name) from admin_data
//     const productQuery = `
//       SELECT MIN(product_name) AS productName
//       FROM admin_data
//       WHERE country = ? AND cost_model_name = ? AND component_type = ?
//     `;
//     const [productResult] = await db.execute(productQuery, [
//       country,
//       costModelName,
//       componentsType,
//     ]);

//     if (
//       !productResult ||
//       productResult.length === 0 ||
//       !productResult[0].productName
//     ) {
//       return res.status(200).json({ message: "No matching product found" });
//     }

//     const productName = productResult[0].productName;

//     // Step 2: Use the productName in the second query as component
//     const timeQuery = `
//       SELECT DISTINCT(master_data.dates)
//       FROM master_data
//       LEFT JOIN admin_data ON admin_data.country = master_data.country
//       WHERE master_data.country = ?
//       AND admin_data.cost_model_name = ?
//       AND master_data.component_type = ?
//       AND master_data.component = ?
//     `;
//     const [timeResult] = await db.execute(timeQuery, [
//       country,
//       costModelName,
//       componentsType,
//       productName,
//     ]);

//     if (timeResult.length < 1) {
//       return res.status(200).json({ message: "No data available" });
//     }

//     res.json(timeResult);
//   } catch (error) {
//     console.error("Database Query Error:", error);
//     res.status(500).json({
//       message: "Internal Server Error",
//       error: error.message,
//     });
//   }
// });

// router.post("/getTimePeriodValue", async (req, res) => {
//   const { country, componentsType, costModelName } = req.body;

//   if (!country || !componentsType || !costModelName) {
//     return res.status(400).json({ message: "Missing required fields" });
//   }

//   try {
//     // Step 1: Get all product_names (not just MIN)
//     const productQuery = `
//       SELECT DISTINCT product_name
//       FROM admin_data
//       WHERE country = ? AND cost_model_name = ? AND component_type = ?
//       ORDER BY product_name ASC
//     `;
//     const [productResult] = await db.execute(productQuery, [
//       country,
//       costModelName,
//       componentsType,
//     ]);

//     // Find the first non-null, non-empty product name
//     const productName = productResult.find(
//       (row) => row.product_name && row.product_name.trim() !== ""
//     )?.product_name;

//     if (!productName) {
//       return res.status(200).json({ message: "No matching product found" });
//     }

//     // Step 2: Use the productName in the second query
//     const timeQuery = `
//       SELECT DISTINCT(master_data.dates)
//       FROM master_data
//       LEFT JOIN admin_data ON admin_data.country = master_data.country
//       WHERE master_data.country = ?
//       AND admin_data.cost_model_name = ?
//       AND master_data.component_type = ?
//       AND master_data.component = ?
//     `;

//     const [timeResult] = await db.execute(timeQuery, [
//       country,
//       costModelName,
//       componentsType,
//       productName,
//     ]);

//     console.log(timeResult, productName, "oiuguiiu");
//     if (timeResult.length < 1) {
//       return res.status(200).json({ message: "No data available" });
//     }

//     res.json(timeResult);
//   } catch (error) {
//     console.error("Database Query Error:", error);
//     res.status(500).json({
//       message: "Internal Server Error",
//       error: error.message,
//     });
//   }
// });

router.post("/getTimePeriodValue", async (req, res) => {
  const { country, componentsType, costModelName } = req.body;

  if (!country || !componentsType || !costModelName) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const productQuery = `
      SELECT DISTINCT product_name
      FROM admin_data
      WHERE country = ? AND cost_model_name = ? AND component_type = ?
      ORDER BY product_name ASC
    `;
    const [productResult] = await db.execute(productQuery, [
      country,
      costModelName,
      componentsType,
    ]);

    console.log("Product Result:", productResult);

    const productName = productResult.find(
      (row) => row.product_name && row.product_name.trim() !== ""
    )?.product_name;

    if (!productName) {
      return res.status(200).json({ message: "No matching product found" });
    }

    console.log("Chosen productName:", productName);

    const timeQuery = `
      SELECT DISTINCT master_data.dates
      FROM master_data
      LEFT JOIN admin_data 
        ON admin_data.country = master_data.country
        AND admin_data.cost_model_name = ?
      WHERE master_data.country = ?
        AND master_data.component_type = ?
        AND master_data.component = ?
    `;

    const [timeResult] = await db.execute(timeQuery, [
      costModelName,
      country,
      componentsType,
      productName,
    ]);
    //   const [timeResult] = await db.execute(timeQuery, [
    //   'Mono Potassium Phosphate',
    //   'China',
    //   'Feedstock',
    //   'Phosphoric Acid',
    // ]);

    console.log("Time Query Result:", timeResult);

    if (timeResult.length < 1) {
      return res.status(200).json({ message: "No data available" });
    }

    res.json(timeResult);
  } catch (error) {
    console.error("Database Query Error:", error);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});


router.post("/get-admin-table-data", async (req, res) => {
  const { country, componentsType, component } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  const query = `SELECT  * FROM admin_data ad
  WHERE ad.component_type = ? 
  AND ad.country = ?
  AND ad.cost_model_name = ?
   `;
  processQuery(query, componentsType, country, component, res);
});

router.post("/get-admin-table-data-edit", async (req, res) => {
  const { country, componentsType, modelName } = req.body;
  if (!country) {
    return res.status(400).json({ message: "Country is required" });
  }
  const query = `SELECT  * FROM admin_data ad
  WHERE ad.country = ?
  AND ad.cost_model_name = ?
  AND ad.component_type=?
   `;
  processDataQuery(query, country, modelName, componentsType, res);
});

router.post("/postSensitivityData", async (req, res) => {
  const sensitivityData = req.body;
  if (!Array.isArray(sensitivityData) || sensitivityData.length === 0) {
    return res
      .status(400)
      .json({ message: "Invalid input data. Expecting an array of objects." });
  }

  try {
    const values = [];
    for (const item of sensitivityData) {
      const { country, element, modelName } = item;
      if (!country || !element || !modelName) {
        return res.status(400).json({
          message: "Each object must have country, element, and modelName.",
        });
      }
      values.push([country, element, modelName]);
    }

    const query =
      "INSERT INTO `sensitivity` (`country`, `element`, `model_name`) VALUES ?";
    const [result] = await db.query(query, [values]);

    return res.status(201).json({
      message: "Data added successfully",
      insertedRows: result.affectedRows,
    });
  } catch (error) {
    console.error("Error adding sensitivity data:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/getFinanceCharges", async (req, res) => {
  const { country } = req.body; // Expecting an array of objects

  if (!country) {
    return res.status(400).json({ message: "Country name is required" });
  }

  try {
    const query =
      "SELECT DISTINCT(bank__interest_charges) FROM master_data WHERE country = ?";
    const [result] = await db.query(query, [country]);

    return res.status(201).json({
      result,
    });
  } catch (error) {
    console.error("Error adding sensitivity data:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/getFinanceTimePeriod", async (req, res) => {
  const { country, componentsType, costModel } = req.body; // Expecting an array of objects

  if (!country) {
    return res.status(400).json({ message: "Country name is required" });
  }

  try {
    const query =
      "SELECT DISTINCT(time_period_on_working_capital) FROM admin_data WHERE country = ? AND component_type = ? AND cost_model_name = ?";
    const [result] = await db.query(query, [
      country,
      componentsType,
      costModel,
    ]);
    return res.status(201).json({
      result,
    });
  } catch (error) {
    console.error("Error adding sensitivity data:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// router.post("/updateAdminData", async (req, res) => {
//   const { updates, componentType, costModel, product_name } = req.body;

//   if (
//     !updates ||
//     typeof updates !== "object" ||
//     Object.keys(updates).length === 0
//   ) {
//     return res.status(400).json({ message: "Invalid update data" });
//   }

//   try {
//     const columns = Object.keys(updates)
//       .map((col) => `?? = ?`)
//       .join(", ");
//     const values = Object.entries(updates).flat();

//     const query = `UPDATE admin_data SET ${columns} WHERE component_type = ? AND cost_model_name = ? AND product_name = ?`;

//     await db.query(query, [...values, componentType, costModel, product_name]);

//     return res.status(200).json({ message: "Data updated successfully" });
//   } catch (error) {
//     console.error("Error updating data:", error);
//     res.status(500).json({ message: "Internal Server Error" });
//   }
// });
// router.post("/updateAdminData", async (req, res) => {
//   const { updatesArray } = req.body;

//   if (!Array.isArray(updatesArray) || updatesArray.length === 0) {
//     return res.status(400).json({ message: "Invalid update data" });
//   }

//   let connection;

//   try {
//     connection = await db.getConnection(); // Get a transaction-enabled connection
//     await connection.beginTransaction(); // Start transaction

//     for (const update of updatesArray) {
//       const { updates, componentType, costModel, product_name } = update;

//       if (
//         !updates ||
//         typeof updates !== "object" ||
//         Object.keys(updates).length === 0
//       ) {
//         throw new Error("Invalid update format in array");
//       }

//       const columns = Object.keys(updates)
//         .map((col) => `?? = ?`)
//         .join(", ");
//       const values = Object.values(updates);

//       const query = `UPDATE admin_data SET ${columns} WHERE component_type = ? AND cost_model_name = ? AND product_name = ?`;

//       console.log("Executing Query:", query);
//       console.log("With Values:", [
//         ...values,
//         componentType,
//         costModel,
//         product_name,
//       ]);

//       await connection.query(query, [
//         ...Object.keys(updates),
//         ...values,
//         componentType,
//         costModel,
//         product_name,
//       ]);
//     }

//     await connection.commit(); // Commit transaction
//     return res.status(200).json({ message: "All rows updated successfully" });
//   } catch (error) {
//     if (connection) await connection.rollback(); // Rollback on error
//     console.error("Error updating multiple rows:", error);
//     res.status(500).json({ message: "Internal Server Error" });
//   } finally {
//     if (connection) connection.release(); // Release the connection back to the pool
//   }
// });

router.post("/updateAdminData", async (req, res) => {
  const { updatesArray } = req.body;

  if (!Array.isArray(updatesArray) || updatesArray.length === 0) {
    return res.status(400).json({ message: "Invalid update data" });
  }

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    for (const update of updatesArray) {
      const { updates, componentType, costModel, product_name } = update;

      if (
        !updates ||
        typeof updates !== "object" ||
        Object.keys(updates).length === 0
      ) {
        throw new Error("Invalid update format in array");
      }
      const columns = Object.keys(updates)
        .map((col) => `\`${col}\` = ?`)
        .join(", ");
      const values = Object.values(updates);

      const query = `
        UPDATE admin_data 
        SET ${columns} 
        WHERE component_type = ? 
        AND cost_model_name = ? 
        AND product_name = ?
      `;

      await connection.query(query, [
        ...values,
        componentType,
        costModel,
        product_name,
      ]);
    }

    await connection.commit();
    return res.status(200).json({ message: "All rows updated successfully" });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error updating multiple rows:", error);
    res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (connection) connection.release();
  }
});

router.post("/getAdminHeaderData", async (req, res) => {
  const { cost_model_name, country } = req.body;
  try {
    const query =
      "SELECT capex, opex , land , throughput , capacity , UoM, product_unit, product_grade , process , currency FROM admin_data WHERE  cost_model_name = ? AND country = ?  Limit 1";
    const [result] = await db.query(query, [cost_model_name, country]);
    return res.status(201).json({
      result,
    });
  } catch (error) {
    console.error("Error adding sensitivity data:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// router.post("/updateHeaderData", async (req, res) => {
//   const { country, cost_model_name } = req.body;
//   try {
//     const query = `UPDATE admin_data
//     SET opex =? capex =?
//     WHERE country=? AND cost_model_name =?`;

//     const result = await db.query(query, [country, cost_model_name]);
//   } catch (error) {}
// });
router.post("/updateHeaderData", async (req, res) => {
  const { country, cost_model_name, ...updateFields } = req.body;
  if (!country || !cost_model_name) {
    return res
      .status(400)
      .json({ error: "Missing required fields: country and cost_model_name" });
  }
  const keys = Object.keys(updateFields);
  if (keys.length === 0) {
    return res.status(400).json({ error: "No fields provided to update" });
  }
  const setClause = keys.map((key) => `${key} = ?`).join(", ");
  const values = [...Object.values(updateFields), country, cost_model_name];
  try {
    const query = `UPDATE admin_data SET ${setClause} WHERE country = ? AND cost_model_name = ?`;
    const [result] = await db.query(query, values);
    if (result.affectedRows > 0) {
      res.status(200).json({ message: "Data updated successfully" });
    } else {
      res.status(404).json({ error: "No matching record found" });
    }
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;

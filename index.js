const express = require("express");
const userRoutes = require("./routes/userRoutes");
const loginRoutes = require("./routes/loginRoutes");
const excelRoutes = require("./routes/excelRoutes");
const countryRoutes = require("./routes/countryRoutes");
const costModelRoutes = require("./routes/costModelData");
const dotenv = require("dotenv");
const bodyParser = require("body-parser");
const app = express();
const cors = require("cors");
const middleware = require("./jwtToken/middleware");

// Load environment variables
dotenv.config();
app.use(cors());
// Middleware
app.use(express.json());
app.use(bodyParser.json());
// app.use(middleware)
// Routes
app.use("/api", userRoutes);
app.use("/user", loginRoutes);
app.use("/excel", excelRoutes);
app.use("/country", countryRoutes);
// app.use("/costModel",middleware,  costModelRoutes);
app.use("/costModel", costModelRoutes);
app.use("/", (req, res, next) => {
  res.status("404").json({message: "Not found"})
});

// Start the server
// const PORT = process.env.PORT;
const server =process.env.DB_HOST ;
const PORT = process.env.PORT || 3011;
// const HOST = '0.0.0.0'; // <- required for Docker

// app.listen(PORT, HOST, () => {
//   console.log(`Server running on http://${HOST}:${PORT}`);
// });

app.listen(PORT, () => {
  console.log(`Server running on http://${server}:${PORT}`);
});
// module.exports = app;
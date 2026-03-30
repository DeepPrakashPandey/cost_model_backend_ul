const jwt = require("jsonwebtoken");
const { jwtSecret } = require("./keys"); // Ensure this contains your JWT secret

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log(authHeader, "authHeader");

  // Check if the authorization header exists
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Access token is missing or invalid" });
  }

  const token = authHeader.split(" ")[1]; // Extract token from "Bearer <token>"

  try {
    const decoded = jwt.verify(token, jwtSecret); // Verify token
    req.user = decoded; // Attach user data to the request

    // Check if the user is an admin (or any other condition)
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: "Access denied: Admin only" });
    }

    next(); // Proceed to the next middleware or route
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

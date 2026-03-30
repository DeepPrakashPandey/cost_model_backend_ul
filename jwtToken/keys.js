module.exports = {
    jwtSecret: process.env.JWT_SECRET || "your-secret-key",
    jwtExpiresIn: "1h", // Token expiry (e.g., 1 hour)
  };
  
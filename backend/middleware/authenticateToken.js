const jwt = require("jsonwebtoken");

const { ACCESS_COOKIE, getCookie } = require("../utils/authCookies");

require("dotenv").config();

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  let headerToken = null;

  if (authHeader) {
    const parts = authHeader.split(" ");
    if (parts.length === 2 && parts[0] === "Bearer") {
      const candidate = parts[1].replace(/"/g, "").trim();
      if (candidate && candidate !== "null" && candidate !== "undefined") {
        headerToken = candidate;
      }
    }
  }

  const cookieToken = getCookie(req, ACCESS_COOKIE);
  const tokens = [...new Set([cookieToken, headerToken].filter(Boolean))];

  if (!tokens.length) {
    return res.status(401).json({ message: "Token không được cung cấp." });
  }

  const verifyNextToken = (index) => {
    if (index >= tokens.length) {
      return res.status(401).json({ message: "Token không hợp lệ." });
    }

    jwt.verify(tokens[index], process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
      if (err) {
        return verifyNextToken(index + 1);
      }

      req.user = decoded;
      return next();
    });
  };

  return verifyNextToken(0);
};

module.exports = authenticateToken;

const jwt = require("jsonwebtoken");
const User = require("../model/usermodel.cjs");

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization || req.headers.Authorization;
    if (!token) return next();

    const splitToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
    const verifyToken = jwt.verify(splitToken, process.env.JWT_SECRET);
    const user = await User.findByPk(verifyToken.id);

    if (user) {
      req.id = verifyToken.id;
      req.user = user;
    }
  } catch {
    // Invalid token on public routes — continue without auth
  }
  next();
};

module.exports = optionalAuth;

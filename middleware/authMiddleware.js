const jwt = require("jsonwebtoken");

const SECRET_KEY = "secret123";

function authenticate(req, res, next) {
  const token = req.headers["authorization"];

  if (!token) return res.status(403).send("No token");

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).send("Invalid token");

    req.user = user;
    next();
  });
}

module.exports = authenticate;
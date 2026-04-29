const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const speakeasy = require("speakeasy");
const QRCode = require("qrcode");

const SECRET_KEY = "secret123";


exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const secret = speakeasy.generateSecret({ length: 20 });

  db.query(
    "INSERT INTO users (name, email, password, role, twofa_secret) VALUES (?, ?, ?, ?, ?)",
    [name, email, hashedPassword, role, secret.base32],
    async (err) => {
      if (err) return res.status(500).send(err);

      const qr = await QRCode.toDataURL(secret.otpauth_url);

      res.json({
        message: "User registered",
        qrCode: qr
      });
    }
  );
};
exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err || result.length === 0) {
      return res.status(400).send("User not found");
    }

    const user = result[0];

    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.status(400).send("Wrong password");

    res.json({
      message: "Enter 2FA code",
      userId: user.id
    });
  });
};


exports.verify2FA = (req, res) => {
  const { userId, token } = req.body;

  db.query("SELECT * FROM users WHERE id = ?", [userId], (err, result) => {
    if (err || result.length === 0) {
      return res.status(400).send("User not found");
    }

    const user = result[0];

    const verified = speakeasy.totp({
      secret: user.twofa_secret,
      encoding: "base32",
      token: token
    });

    if (!verified) return res.status(400).send("Invalid 2FA");

    const jwtToken = jwt.sign(
      { id: user.id, role: user.role },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

 
 res.json({
  message: "Login successful",
  token: jwtToken
});

  });
};
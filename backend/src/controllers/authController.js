const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sendOTPEmail } = require("../utils/mailer");

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "Username, email and password are required" });
    }

    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) {
          return res.status(500).json({ message: "Database error" });
        }

        if (results.length > 0) {
          return res.status(400).json({ message: "Email already registered" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
          "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
          [username, email, hashedPassword],
          (err) => {
            if (err) {
              return res
                .status(500)
                .json({ message: "Failed to register user" });
            }

            return res.status(201).json({
              message: "User registered successfully",
            });
          },
        );
      },
    );
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) {
          return res.status(500).json({ message: "Database error" });
        }

        if (results.length === 0) {
          return res.status(400).json({ message: "Invalid email or password" });
        }

        const user = results[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
          { id: user.id, email: user.email },
          process.env.JWT_SECRET,
          { expiresIn: "1h" },
        );

        return res.status(200).json({
          message: "Login successful",
          token: token,
          username: user.username,
        });
      },
    );
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.forgotPassword = (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (results.length === 0) {
        return res.status(400).json({ message: "Email not found" });
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      const expiry = new Date(Date.now() + 10 * 60 * 1000);

      db.query(
        "INSERT INTO password_resets (email, otp_code, otp_expiry) VALUES (?, ?, ?)",
        [email, otp, expiry],
        async (err) => {
          if (err)
            return res.status(500).json({ message: "Failed to save OTP" });

          await sendOTPEmail(email, otp);

          return res.json({ message: "OTP sent to email" });
        },
      );
    },
  );
};

exports.verifyOtp = (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  db.query(
    "SELECT * FROM password_resets WHERE email = ? AND otp_code = ? ORDER BY created_at DESC LIMIT 1",
    [email, otp],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (results.length === 0) {
        return res.status(400).json({ message: "Invalid OTP" });
      }

      const record = results[0];

      if (new Date() > new Date(record.otp_expiry)) {
        return res.status(400).json({ message: "OTP expired" });
      }

      return res.json({ message: "OTP verified" });
    },
  );
};

exports.resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: "All fields are required" });
  }

  db.query(
    "SELECT * FROM password_resets WHERE email = ? AND otp_code = ? ORDER BY created_at DESC LIMIT 1",
    [email, otp],
    async (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (results.length === 0) {
        return res.status(400).json({ message: "Invalid OTP" });
      }

      const record = results[0];

      if (new Date() > new Date(record.otp_expiry)) {
        return res.status(400).json({ message: "OTP expired" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);

      db.query(
        "UPDATE users SET password = ? WHERE email = ?",
        [hashedPassword, email],
        (err) => {
          if (err)
            return res
              .status(500)
              .json({ message: "Failed to update password" });

          db.query("DELETE FROM password_resets WHERE email = ?", [email]);

          return res.json({ message: "Password reset successful" });
        },
      );
    },
  );
};

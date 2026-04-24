// src/routes/authRoutes.js
const express = require("express");
const bcrypt = require("bcryptjs");
const { body, validationResult } = require("express-validator");
const { users } = require("../data/store");
const { generateToken } = require("../middleware/auth");

const router = express.Router();

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT token
 */
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email required.").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required."),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed.",
          errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
        });
      }

      const { email, password } = req.body;
      const user = users.find((u) => u.email === email);

      if (!user) {
        return res.status(401).json({ success: false, message: "Invalid email or password." });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: "Invalid email or password." });
      }

      const token = generateToken(user);

      res.json({
        success: true,
        message: "Login successful.",
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

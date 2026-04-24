// src/routes/userRoutes.js
const express = require("express");
const bcrypt = require("bcryptjs");
const { users, uuidv4 } = require("../data/store");
const { authenticate, requireAdmin } = require("../middleware/auth");
const {
  createUserRules,
  updateUserRules,
  validate,
} = require("../validators/userValidator");

const router = express.Router();

// Helper: strip password from user object before sending
const sanitizeUser = (user) => {
  const { password, ...safe } = user;
  return safe;
};

// ─── GET ALL USERS ──────────────────────────────────────────────────────────
/**
 * GET /api/users
 * Returns a list of all users. Supports optional ?role= and ?search= query params.
 * Requires authentication.
 */
router.get("/", authenticate, (req, res) => {
  let result = [...users];

  // Filter by role
  if (req.query.role) {
    result = result.filter((u) => u.role === req.query.role);
  }

  // Search by name or email
  if (req.query.search) {
    const q = req.query.search.toLowerCase();
    result = result.filter(
      (u) =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    count: result.length,
    users: result.map(sanitizeUser),
  });
});

// ─── GET USER BY ID ──────────────────────────────────────────────────────────
/**
 * GET /api/users/:id
 * Returns a single user by ID.
 * Requires authentication.
 */
router.get("/:id", authenticate, (req, res) => {
  const user = users.find((u) => u.id === req.params.id);

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  res.json({ success: true, user: sanitizeUser(user) });
});

// ─── CREATE USER ─────────────────────────────────────────────────────────────
/**
 * POST /api/users
 * Creates a new user.
 * Requires authentication + admin role.
 * Body: { name, email, password, role? }
 */
router.post(
  "/",
  authenticate,
  requireAdmin,
  createUserRules,
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password, role = "user" } = req.body;

      // Check for duplicate email
      const exists = users.find((u) => u.email === email);
      if (exists) {
        return res
          .status(409)
          .json({ success: false, message: "A user with that email already exists." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const now = new Date().toISOString();

      const newUser = {
        id: uuidv4(),
        name,
        email,
        role,
        password: hashedPassword,
        createdAt: now,
        updatedAt: now,
      };

      users.push(newUser);

      res.status(201).json({
        success: true,
        message: "User created successfully.",
        user: sanitizeUser(newUser),
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── UPDATE USER ─────────────────────────────────────────────────────────────
/**
 * PUT /api/users/:id
 * Updates an existing user by ID.
 * Requires authentication. Users can update themselves; admins can update anyone.
 * Body: { name?, email?, password?, role? }
 */
router.put(
  "/:id",
  authenticate,
  updateUserRules,
  validate,
  async (req, res, next) => {
    try {
      const index = users.findIndex((u) => u.id === req.params.id);

      if (index === -1) {
        return res.status(404).json({ success: false, message: "User not found." });
      }

      // Non-admins can only edit their own profile
      if (req.user.role !== "admin" && req.user.id !== req.params.id) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied. You can only edit your own profile." });
      }

      // Non-admins cannot change their role
      if (req.body.role && req.user.role !== "admin") {
        return res
          .status(403)
          .json({ success: false, message: "Access denied. Only admins can change roles." });
      }

      // Check email uniqueness if changing email
      if (req.body.email) {
        const emailTaken = users.find(
          (u) => u.email === req.body.email && u.id !== req.params.id
        );
        if (emailTaken) {
          return res
            .status(409)
            .json({ success: false, message: "That email is already in use by another account." });
        }
      }

      const { name, email, password, role } = req.body;
      const user = users[index];

      if (name) user.name = name;
      if (email) user.email = email;
      if (role) user.role = role;
      if (password) user.password = await bcrypt.hash(password, 10);
      user.updatedAt = new Date().toISOString();

      res.json({
        success: true,
        message: "User updated successfully.",
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE USER ─────────────────────────────────────────────────────────────
/**
 * DELETE /api/users/:id
 * Deletes a user by ID.
 * Requires authentication + admin role.
 */
router.delete("/:id", authenticate, requireAdmin, (req, res) => {
  const index = users.findIndex((u) => u.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  // Prevent deleting yourself
  if (req.user.id === req.params.id) {
    return res
      .status(400)
      .json({ success: false, message: "You cannot delete your own account." });
  }

  const [deleted] = users.splice(index, 1);

  res.json({
    success: true,
    message: "User deleted successfully.",
    user: sanitizeUser(deleted),
  });
});

module.exports = router;

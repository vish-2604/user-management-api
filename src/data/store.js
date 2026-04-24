// src/data/store.js
// In-memory data store (simulates a database)
const { v4: uuidv4 } = require("uuid");
const bcrypt = require("bcryptjs");

const users = [
  {
    id: "1",
    name: "Alice Johnson",
    email: "alice@example.com",
    role: "admin",
    password: bcrypt.hashSync("password123", 10),
    createdAt: new Date("2024-01-01").toISOString(),
    updatedAt: new Date("2024-01-01").toISOString(),
  },
  {
    id: "2",
    name: "Bob Smith",
    email: "bob@example.com",
    role: "user",
    password: bcrypt.hashSync("password456", 10),
    createdAt: new Date("2024-02-15").toISOString(),
    updatedAt: new Date("2024-02-15").toISOString(),
  },
];

module.exports = { users, uuidv4 };

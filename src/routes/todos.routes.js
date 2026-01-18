const express = require("express");
const fs = require("fs");
const path = require("path");

const rateLimiter = require("../middleware/rateLimiter.middleware");
const validateTodo = require("../middleware/validateTodo.middleware");

const router = express.Router();
const dbPath = path.join(__dirname, "../db.json");

// Helpers
const readDB = () => JSON.parse(fs.readFileSync(dbPath, "utf-8"));
const writeDB = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

/**
 * POST /todos/add
 */
router.post("/add", validateTodo, (req, res) => {
  const db = readDB();

  const newTodo = {
    id: Date.now().toString(),
    title: req.body.title,
    completed: false
  };

  db.todos.push(newTodo);
  writeDB(db);

  res.status(201).json(newTodo);
});

/**
 * GET /todos
 */
router.get("/", rateLimiter, (req, res) => {
  const db = readDB();
  res.json(db.todos);
});

/**
 * GET /todos/:todoId
 */
router.get("/:todoId", (req, res) => {
  const db = readDB();
  const todo = db.todos.find(t => t.id === req.params.todoId);

  if (!todo) {
    return res.status(404).json({ error: "Todo not found" });
  }

  res.json(todo);
});

/**
 * PUT /todos/update/:todoId
 */
router.put("/update/:todoId", (req, res) => {
  const db = readDB();
  const index = db.todos.findIndex(t => t.id === req.params.todoId);

  if (index === -1) {
    return res.status(404).json({ error: "Todo not found" });
  }

  db.todos[index] = { ...db.todos[index], ...req.body };
  writeDB(db);

  res.json(db.todos[index]);
});

/**
 * DELETE /todos/delete/:todoId
 */
router.delete("/delete/:todoId", (req, res) => {
  const db = readDB();
  const filtered = db.todos.filter(t => t.id !== req.params.todoId);

  if (filtered.length === db.todos.length) {
    return res.status(404).json({ error: "Todo not found" });
  }

  db.todos = filtered;
  writeDB(db);

  res.json({ message: "Todo deleted" });
});

module.exports = router;

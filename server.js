const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const dataFile = path.join(__dirname, "data", "entries.json");

app.use(express.json());
app.use(express.static("public"));

const readData = () => JSON.parse(fs.readFileSync(dataFile));
const writeData = (data) =>
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));

app.get("/api/data", (req, res) => {
  res.json(readData());
});

app.post("/api/todo", (req, res) => {
  const data = readData();
  data.todos.push({
    id: Date.now(),
    text: req.body.text,
    completed: false
  });
  writeData(data);
  res.json({ success: true });
});

app.put("/api/todo/:id", (req, res) => {
  const data = readData();
  const todo = data.todos.find(t => t.id == req.params.id);
  if (todo) todo.completed = !todo.completed;
  writeData(data);
  res.json({ success: true });
});

app.delete("/api/todo/:id", (req, res) => {
  const data = readData();
  data.todos = data.todos.filter(t => t.id != req.params.id);
  writeData(data);
  res.json({ success: true });
});

app.post("/api/journal", (req, res) => {
  const data = readData();
  data.journals.push({
    id: Date.now(),
    title: req.body.title,
    text: req.body.text,
    image: req.body.image,
    date: new Date()
  });
  writeData(data);
  res.json({ success: true });
});

app.delete("/api/journal/:id", (req, res) => {
  const data = readData();
  data.journals = data.journals.filter(j => j.id != req.params.id);
  writeData(data);
  res.json({ success: true });
});

app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);

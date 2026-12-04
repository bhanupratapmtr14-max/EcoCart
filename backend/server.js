const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5001;
const DATA_DIR = path.join(__dirname, "data");

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN ? process.env.FRONTEND_ORIGIN.split(",") : true
}));
app.use(express.json({ limit: "1mb" }));

function readData(file) {
  const fullPath = path.join(DATA_DIR, file);
  if (!fs.existsSync(fullPath)) return [];
  try { return JSON.parse(fs.readFileSync(fullPath, "utf8")); }
  catch { return []; }
}
function writeData(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2));
}

const products = [
  { id: 1, name: "Bamboo Toothbrush Set", category: "Bamboo", price: 199 },
  { id: 2, name: "Reusable Steel Bottle", category: "Reusable", price: 599 },
  { id: 3, name: "Organic Cotton Tote", category: "Reusable", price: 349 },
  { id: 4, name: "Coconut Shell Bowl", category: "Home", price: 449 },
  { id: 5, name: "Recycled Paper Notebook", category: "Stationery", price: 179 },
  { id: 6, name: "Bamboo Cutlery Kit", category: "Bamboo", price: 299 },
  { id: 7, name: "Natural Soy Candle", category: "Home", price: 399 },
  { id: 8, name: "Reusable Produce Bags", category: "Reusable", price: 249 }
];

app.get("/", (req, res) => res.json({ message: "EcoCart API is running 🌿" }));
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "EcoCart API" }));
app.get("/api/products", (req, res) => {
  const { category, search } = req.query;
  let result = products;
  if (category && category !== "All") result = result.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  if (search) result = result.filter(p => p.name.toLowerCase().includes(String(search).toLowerCase()));
  res.json({ products: result });
});

app.post("/api/orders", (req, res) => {
  const { name, email, address, items, total } = req.body;
  if (!name || !email || !address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Please provide customer details and at least one cart item." });
  }
  const cleanItems = [];
  for (const item of items) {
    const product = products.find(p => p.id === Number(item.id));
    const qty = Number(item.qty);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({ message: "One or more cart items are invalid." });
    }
    cleanItems.push({ productId: product.id, name: product.name, price: product.price, qty });
  }
  const calculatedTotal = cleanItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const orders = readData("orders.json");
  const order = {
    id: `ECO-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    address: String(address).trim(),
    items: cleanItems,
    total: calculatedTotal,
    status: "Received",
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  writeData("orders.json", orders);
  res.status(201).json({ message: "Order placed successfully.", order });
});

app.get("/api/orders", (req, res) => {
  // Demo/admin endpoint. Protect this endpoint before using real customer data.
  res.json({ orders: readData("orders.json") });
});

app.post("/api/customers", (req, res) => {
  const { name, email } = req.body;
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return res.status(400).json({ message: "Enter a valid name and email address." });
  }
  const customers = readData("customers.json");
  const normalizedEmail = String(email).trim().toLowerCase();
  if (customers.some(c => c.email === normalizedEmail)) {
    return res.status(409).json({ message: "This email is already registered in the demo." });
  }
  customers.push({ id: `CUS-${Date.now()}`, name: String(name).trim(), email: normalizedEmail, createdAt: new Date().toISOString() });
  writeData("customers.json", customers);
  res.status(201).json({ message: "Demo customer profile created. Welcome to EcoCart!" });
});

app.post("/api/newsletter", (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  const subscribers = readData("subscribers.json");
  const normalizedEmail = String(email).trim().toLowerCase();
  if (subscribers.some(s => s.email === normalizedEmail)) {
    return res.status(409).json({ message: "This email is already subscribed." });
  }
  subscribers.push({ email: normalizedEmail, subscribedAt: new Date().toISOString() });
  writeData("subscribers.json", subscribers);
  res.status(201).json({ message: "Thanks for joining our greener community!" });
});

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.listen(PORT, () => console.log(`EcoCart API running at http://localhost:${PORT}`));

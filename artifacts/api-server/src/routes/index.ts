import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import healthRouter from "./health";
import { store, type OrderStatus } from "../lib/store";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";

/* ── Image upload storage ── */
const imagesDir = path.resolve(process.cwd(), "artifacts/restoran-menu/public/images");
fs.mkdirSync(imagesDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, imagesDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".png";
    cb(null, `upload-${Date.now()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files allowed"));
  },
});

const router: IRouter = Router();

router.use(healthRouter);

const generateToken = (role: string) => {
  const exp = Date.now() + 24 * 60 * 60 * 1000;
  const payload = JSON.stringify({ role, exp });
  return Buffer.from(payload).toString("base64");
};

const verifyToken = (token: string) => {
  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
};

const authMiddleware = (roles: string[]) => (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.split(" ")[1];
  const payload = verifyToken(token);
  if (!payload || !roles.includes(payload.role)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  (req as any).user = payload;
  next();
};

/* ── POST /api/upload → saves image, returns { url } ── */
router.post("/upload", authMiddleware(["admin"]), upload.single("image"), (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }
  res.json({ url: `/images/${req.file.filename}` });
});

router.post("/auth/login", (req, res) => {
  const { role, pin } = req.body;
  if (role === "waiter" && pin === "1234") {
    res.json({ token: generateToken("waiter"), role: "waiter" });
  } else if (role === "admin" && pin === "9999") {
    res.json({ token: generateToken("admin"), role: "admin" });
  } else {
    res.status(401).json({ error: "Invalid PIN" });
  }
});

router.get("/tables", (req, res) => {
  store.updateTableStats();
  res.json(store.tables);
});

router.post("/tables", authMiddleware(["admin"]), (req, res) => {
  const { name, location } = req.body;
  if (!name) { res.status(400).json({ error: "name is required" }); return; }
  const nextNumber = store.tables.length > 0 ? Math.max(...store.tables.map((t: any) => t.number)) + 1 : 1;
  const newTable = {
    id: nextNumber.toString(),
    number: nextNumber,
    location: location || "İç Salon",
    status: "available" as const,
    activeOrderCount: 0,
  };
  store.tables.push(newTable);
  res.status(201).json(newTable);
});

router.put("/tables/:id", authMiddleware(["admin"]), (req, res) => {
  const index = store.tables.findIndex((t: any) => t.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Table not found" }); return; }
  store.tables[index] = { ...store.tables[index], ...req.body, id: req.params.id };
  res.json(store.tables[index]);
});

router.delete("/tables/:id", authMiddleware(["admin"]), (req, res) => {
  const index = store.tables.findIndex((t: any) => t.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Table not found" }); return; }
  store.tables.splice(index, 1);
  res.status(204).send();
});

router.get("/tables/:id", (req, res) => {
  const table = store.tables.find((t: any) => t.id === req.params.id);
  if (!table) { res.status(404).json({ error: "Table not found" }); return; }
  const activeOrders = store.orders.filter((o: any) => o.tableId === req.params.id && o.status !== "teslim edildi" && o.status !== "iptal");
  res.json({ ...table, activeOrders });
});

router.get("/orders", (req, res) => {
  const { tableId } = req.query;
  let orders = store.orders;
  if (tableId) {
    orders = orders.filter((o: any) => o.tableId === tableId);
  }
  res.json(orders);
});

router.post("/orders", (req, res) => {
  const { tableId, items } = req.body;
  if (!tableId || !items || !Array.isArray(items)) {
    res.status(400).json({ error: "Invalid order data" });
    return;
  }
  const orderItems = items.map((item: any) => {
    const menuItem = store.menu.find((m: any) => m.id === item.menuItemId);
    const cachedName = menuItem?.name?.tr || "Unknown";
    return { ...item, menuItemName: cachedName, price: menuItem?.price || 0 };
  });
  const totalPrice = orderItems.reduce((sum: number, item: any) => sum + ((item.price || 0) * item.quantity), 0);
  const newOrder = {
    id: Math.random().toString(36).substr(2, 9),
    tableId,
    items: orderItems,
    status: "bekliyor" as OrderStatus,
    createdAt: new Date().toISOString(),
    totalPrice
  };
  store.orders.push(newOrder);
  store.updateTableStats();
  res.status(201).json(newOrder);
});

router.patch("/orders/:id", (req, res) => {
  const { status } = req.body;
  const order = store.orders.find((o: any) => o.id === req.params.id);
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  order.status = status;
  store.updateTableStats();
  res.json(order);
});

router.delete("/orders/:id", (req, res) => {
  const index = store.orders.findIndex((o: any) => o.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Order not found" }); return; }
  store.orders.splice(index, 1);
  store.updateTableStats();
  res.status(204).send();
});

router.get("/menu", (req, res) => {
  const { showHidden } = req.query;
  if (showHidden === "1") {
    res.json(store.menu);
  } else {
    res.json(store.menu.filter((m: any) => !m.hidden));
  }
});

router.post("/menu", authMiddleware(["admin"]), (req, res) => {
  const newItem = { ...req.body, id: req.body.id || Math.random().toString(36).substr(2, 9) };
  store.menu.push(newItem);
  res.status(201).json(newItem);
});

router.put("/menu/:id", authMiddleware(["admin"]), (req, res) => {
  const index = store.menu.findIndex((m: any) => m.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Menu item not found" }); return; }
  store.menu[index] = { ...req.body, id: req.params.id };
  res.json(store.menu[index]);
});

router.patch("/menu/:id", authMiddleware(["admin"]), (req, res) => {
  const index = store.menu.findIndex((m: any) => m.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Menu item not found" }); return; }
  store.menu[index] = { ...store.menu[index], ...req.body, id: req.params.id };
  res.json(store.menu[index]);
});

router.delete("/menu/:id", authMiddleware(["admin"]), (req, res) => {
  const index = store.menu.findIndex((m: any) => m.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Menu item not found" }); return; }
  store.menu.splice(index, 1);
  res.status(204).send();
});

router.get("/categories", (req, res) => {
  const categories = store.categories.filter((c: any) => c.id !== "all").sort((a: any, b: any) => a.order - b.order);
  res.json(categories);
});

router.post("/categories", authMiddleware(["admin"]), (req, res) => {
  const { id, name, order } = req.body;
  if (!id || !name?.tr) { res.status(400).json({ error: "id and name.tr are required" }); return; }
  if (store.categories.some((c: any) => c.id === id)) { res.status(409).json({ error: "Category id already exists" }); return; }
  const newCat = { id, name, order: order || store.categories.length };
  store.categories.push(newCat);
  res.status(201).json(newCat);
});

router.put("/categories/:id", authMiddleware(["admin"]), (req, res) => {
  const index = store.categories.findIndex((c: any) => c.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Category not found" }); return; }
  store.categories[index] = { ...req.body, id: req.params.id };
  res.json(store.categories[index]);
});

router.delete("/categories/:id", authMiddleware(["admin"]), (req, res) => {
  const index = store.categories.findIndex((c: any) => c.id === req.params.id);
  if (index === -1) { res.status(404).json({ error: "Category not found" }); return; }
  store.categories.splice(index, 1);
  res.status(204).send();
});

router.post("/waiter-call", (req, res) => {
  const { tableId } = req.body;
  if (!tableId) { res.status(400).json({ error: "tableId is required" }); return; }
  if (!store.waiterCalls.some((c: any) => c.tableId === tableId)) {
    store.waiterCalls.push({ tableId, createdAt: new Date().toISOString() });
  }
  res.status(201).json({ success: true });
});

router.get("/waiter-calls", (req, res) => {
  res.json(store.waiterCalls);
});

router.delete("/waiter-calls/:tableId", (req, res) => {
  const index = store.waiterCalls.findIndex((c: any) => c.tableId === req.params.tableId);
  if (index === -1) { res.status(404).json({ error: "Call not found" }); return; }
  store.waiterCalls.splice(index, 1);
  res.status(204).send();
});

router.get("/settings", (req, res) => {
  res.json(store.settings);
});

router.put("/settings", authMiddleware(["admin"]), (req, res) => {
  const { logo, restaurantName } = req.body;
  if (logo !== undefined) store.settings.logo = logo;
  if (restaurantName !== undefined) store.settings.restaurantName = restaurantName;
  res.json(store.settings);
});

router.get("/qr", (req, res) => {
  const origin = req.headers.origin || `https://${req.headers.host}` || "";
  const qrCodes = store.tables.map((t: any) => ({
    tableId: t.id,
    tableNumber: t.number,
    url: `${origin}/masa/${t.id}?qr=true`
  }));
  res.json(qrCodes);
});

export default router;

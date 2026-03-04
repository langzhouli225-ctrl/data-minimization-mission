import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db: any;
try {
  db = new Database("logs.db");
  console.log("Database initialized: logs.db");

  // Initialize database
  db.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_name TEXT,
      removed_fields TEXT,
      flag TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log("Table 'logs' verified/created");
} catch (err) {
  console.error("DATABASE INITIALIZATION ERROR:", err);
  // Fallback to a mock db if it fails to start, so the server doesn't crash
  db = {
    prepare: () => ({ run: () => {}, all: () => [] }),
    exec: () => {}
  };
}

console.log(">>> SERVER.TS BOOTSTRAP STARTING <<<");

async function startServer() {
  console.log(">>> STARTING EXPRESS SERVER <<<");
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Root health check - move to top
  app.get("/health", (req, res) => {
    console.log(">>> HEALTH CHECK REQUEST RECEIVED <<<");
    res.json({ 
      status: "UP", 
      env: process.env.NODE_ENV,
      cwd: process.cwd(),
      distExists: fs.existsSync(path.join(__dirname, "dist")),
      time: new Date().toISOString()
    });
  });

  app.get("/test", (req, res) => {
    console.log(">>> TEST REQUEST RECEIVED <<<");
    res.send("Express Server Test - If you see this, the server is reachable.");
  });

  // API routes
  app.post("/api/logs", (req, res) => {
    try {
      const { player_name, removed_fields, flag } = req.body;
      const stmt = db.prepare("INSERT INTO logs (player_name, removed_fields, flag) VALUES (?, ?, ?)");
      stmt.run(player_name, removed_fields, flag);
      res.json({ status: "success" });
    } catch (err) {
      console.error("API LOGS POST ERROR:", err);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.get("/api/logs", (req, res) => {
    try {
      const logs = db.prepare("SELECT * FROM logs ORDER BY created_at DESC").all();
      res.json(logs);
    } catch (err) {
      console.error("API LOGS GET ERROR:", err);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // Vite middleware for development
  const distPath = path.join(__dirname, "dist");
  const isProd = process.env.NODE_ENV === "production" || fs.existsSync(distPath);
  
  if (isProd) {
    console.log(">>> MODE: PRODUCTION <<<");
    console.log(">>> SERVING STATIC FROM:", distPath);
    app.use(express.static(distPath));
    app.get("*", (req, res, next) => {
      // Don't intercept API calls or health checks
      if (req.path.startsWith('/api') || req.path === '/health' || req.path === '/test') {
        return next();
      }
      const indexPath = path.join(distPath, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Production build not found. Please run build.");
      }
    });
  } else {
    console.log(">>> MODE: DEVELOPMENT <<<");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`>>> SERVER LISTENING ON 0.0.0.0:${PORT} <<<`);
  });
}

startServer().catch(err => {
  console.error(">>> FATAL SERVER ERROR <<<");
  console.error(err);
});

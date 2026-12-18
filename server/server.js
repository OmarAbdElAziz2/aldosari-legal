"use strict";
/* Express app for the Aldosari Legal API.
 *
 * Standalone:            node server.js            (listens on PORT)
 * Mounted by a parent:   const { app } = require("./server");
 *
 * It never listens when it is required, so the shared service can mount the
 * router at /api/aldosari-legal without a second server on the box.
 */

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const routes = require("./routes");

const app = express();

app.use(cors({ origin: "*", methods: ["GET", "POST", "PATCH", "OPTIONS"] }));
app.use(express.json({ limit: "200kb" }));

app.use("/api/aldosari-legal", routes);

/* convenience: the router is also reachable at the root of a standalone run */
app.use("/", (req, res, next) => {
  if (req.path === "/health" || req.path.startsWith("/api/")) return next();
  return next();
});

app.get("/health", (req, res) => {
  res.json({
    ok: mongoose.connection.readyState === 1,
    db: mongoose.connection.name || null,
    service: "aldosari-legal"
  });
});

async function connect(uri) {
  const target = uri || process.env.MONGODB_URI;
  if (!target) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(target, { dbName: process.env.DB_NAME || "aldosari" });
  return mongoose.connection;
}

async function disconnect() {
  await mongoose.disconnect();
}

if (require.main === module) {
  const port = Number(process.env.PORT || 4000);
  connect()
    .then(() => {
      app.listen(port, () => console.log(`[aldosari-legal] api on :${port}`));
    })
    .catch((error) => {
      console.error("[aldosari-legal] mongo connection failed:", error.message);
      process.exit(1);
    });
}

module.exports = { app, connect, disconnect };

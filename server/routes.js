"use strict";
/* All routes for the Aldosari Legal site, mounted by the shared service at
   /api/aldosari-legal. Self-contained: it reads process.env at request time,
   exports a plain Router and never starts a server. */

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  Site, PracticeArea, TeamMember, Branch, Insight, Testimonial, Consultation, User
} = require("./models");

const router = express.Router();

const STATUSES = ["جديد", "قيد المراجعة", "مغلق"];

function secret() {
  return process.env.JWT_SECRET || "aldosari-dev-secret";
}

function sign(user) {
  return jwt.sign({ sub: String(user._id), email: user.email, role: user.role, name: user.name },
    secret(), { expiresIn: "12h" });
}

function auth(requiredRole) {
  return function (req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "missing_token" });
    let payload;
    try {
      payload = jwt.verify(token, secret());
    } catch (error) {
      return res.status(401).json({ error: "invalid_token" });
    }
    if (requiredRole && payload.role !== requiredRole) {
      return res.status(403).json({ error: "forbidden" });
    }
    req.user = payload;
    return next();
  };
}

function asyncRoute(handler) {
  return function (req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

/* ------------------------------------------------------------ content */
router.get("/health", (req, res) => {
  res.json({ ok: true, service: "aldosari-legal", time: new Date().toISOString() });
});

router.get("/site", asyncRoute(async (req, res) => {
  const site = await Site.findOne({ key: "site" }).lean();
  if (!site) return res.status(404).json({ error: "not_seeded" });
  res.json({
    settings: site.settings,
    stats: site.stats,
    navigation: site.navigation,
    hero: site.hero,
    management_message: site.management_message,
    about: site.about,
    values: site.values
  });
}));

router.get("/practice-areas", asyncRoute(async (req, res) => {
  const items = await PracticeArea.find().sort({ order: 1, _id: 1 }).lean();
  res.json(items.map(({ _id, __v, createdAt, updatedAt, ...rest }) => rest));
}));

router.get("/team", asyncRoute(async (req, res) => {
  const items = await TeamMember.find().sort({ order: 1, _id: 1 }).lean();
  res.json(items.map(({ _id, __v, createdAt, updatedAt, ...rest }) => rest));
}));

router.get("/branches", asyncRoute(async (req, res) => {
  const items = await Branch.find().sort({ _id: 1 }).lean();
  res.json(items.map(({ _id, __v, createdAt, updatedAt, ...rest }) => rest));
}));

router.get("/insights", asyncRoute(async (req, res) => {
  const items = await Insight.find().sort({ order: 1, _id: 1 }).lean();
  res.json(items.map(({ _id, __v, createdAt, updatedAt, ...rest }) => rest));
}));

router.get("/testimonials", asyncRoute(async (req, res) => {
  const items = await Testimonial.find().sort({ order: 1, _id: 1 }).lean();
  res.json(items.map(({ _id, __v, createdAt, updatedAt, ...rest }) => rest));
}));

/* --------------------------------------------------------------- auth */
router.post("/auth/login", asyncRoute(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) return res.status(400).json({ error: "missing_credentials" });

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "invalid_credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "invalid_credentials" });

  res.json({ token: sign(user), user: user.toPublic() });
}));

router.get("/auth/me", auth(), asyncRoute(async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(401).json({ error: "invalid_token" });
  res.json({ user: user.toPublic() });
}));

/* ------------------------------------------------------ main action */
router.post("/consultations", asyncRoute(async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: "missing_fields" });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ error: "invalid_email" });
  }

  const area = await PracticeArea.findOne({ slug: body.area }).lean();
  const year = new Date().getFullYear();
  const existing = await Consultation.find({}, { reference: 1 }).lean();
  const highest = existing.reduce((max, doc) => {
    const n = parseInt(String(doc.reference).split("-").pop(), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 100);
  const reference = `REQ-${year}-${String(highest + 1).padStart(4, "0")}`;

  const created = await Consultation.create({
    reference,
    name,
    email,
    phone,
    area: body.area || "general",
    area_title: area ? area.title : "استشارة عامة",
    branch: body.branch || "",
    message,
    status: "جديد"
  });

  res.status(201).json(created.toJSON());
}));

router.get("/consultations", auth(), asyncRoute(async (req, res) => {
  const items = await Consultation.find({ email: req.user.email }).sort({ created_at: -1 });
  res.json(items.map((doc) => doc.toJSON()));
}));

/* --------------------------------------------------------------- admin */
router.get("/admin/consultations", auth("admin"), asyncRoute(async (req, res) => {
  const items = await Consultation.find().sort({ created_at: -1 });
  res.json(items.map((doc) => doc.toJSON()));
}));

router.patch("/admin/consultations/:id", auth("admin"), asyncRoute(async (req, res) => {
  const status = String((req.body || {}).status || "");
  if (!STATUSES.includes(status)) return res.status(400).json({ error: "invalid_status" });

  const doc = await Consultation.findOneAndUpdate(
    { reference: req.params.id },
    { status },
    { new: true }
  );
  if (!doc) return res.status(404).json({ error: "not_found" });
  res.json(doc.toJSON());
}));


/* ------------------------------------------------- content management */
const CONTENT_ROUTES = {
  "practice-areas": { model: PracticeArea, slugged: true },
  team: { model: TeamMember },
  branches: { model: Branch },
  insights: { model: Insight, slugged: true },
  testimonials: { model: Testimonial }
};

const PROTECTED_FIELDS = ["_id", "__v", "id", "createdAt", "updatedAt", "created_at", "updated_at", "slug"];

function cleanBody(body) {
  const out = {};
  Object.keys(body || {}).forEach((key) => {
    if (PROTECTED_FIELDS.includes(key)) return;
    out[key] = body[key];
  });
  return out;
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function shape(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  delete obj._id;
  delete obj.__v;
  return obj;
}

Object.keys(CONTENT_ROUTES).forEach((route) => {
  const { model, slugged } = CONTENT_ROUTES[route];

  router.post(`/${route}`, auth("admin"), asyncRoute(async (req, res) => {
    const data = cleanBody(req.body);
    data.id = (req.body && req.body.id) || makeId(route);
    if (slugged) data.slug = (req.body && req.body.slug) || data.id;
    const doc = await model.create(data);
    res.status(201).json(shape(doc));
  }));

  router.patch(`/${route}/:id`, auth("admin"), asyncRoute(async (req, res) => {
    const doc = await model.findOneAndUpdate(
      { id: req.params.id },
      { $set: cleanBody(req.body) },
      { new: true }
    );
    if (!doc) return res.status(404).json({ error: "not_found" });
    res.json(shape(doc));
  }));

  router.delete(`/${route}/:id`, auth("admin"), asyncRoute(async (req, res) => {
    const doc = await model.findOneAndDelete({ id: req.params.id });
    if (!doc) return res.status(404).json({ error: "not_found" });
    res.json({ deleted: true, id: req.params.id });
  }));
});

router.put("/settings", auth("admin"), asyncRoute(async (req, res) => {
  const site = await Site.findOne({ key: "site" });
  if (!site) return res.status(404).json({ error: "not_seeded" });
  const body = req.body || {};
  ["settings", "hero", "about", "management_message"].forEach((section) => {
    if (body[section] && typeof body[section] === "object") {
      site[section] = Object.assign({}, site[section] ? site[section].toObject ? site[section].toObject() : site[section] : {}, body[section]);
      site.markModified(section);
    }
  });
  await site.save();
  res.json({
    settings: site.settings,
    stats: site.stats,
    navigation: site.navigation,
    hero: site.hero,
    management_message: site.management_message,
    about: site.about,
    values: site.values
  });
}));

router.delete("/admin/consultations/:id", auth("admin"), asyncRoute(async (req, res) => {
  const doc = await Consultation.findOneAndDelete({ reference: req.params.id });
  if (!doc) return res.status(404).json({ error: "not_found" });
  res.json({ deleted: true, id: req.params.id });
}));

router.use((error, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error("[aldosari-legal]", error.message);
  res.status(500).json({ error: "server_error" });
});

module.exports = router;
module.exports.STATUSES = STATUSES;

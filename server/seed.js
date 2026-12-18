"use strict";
/* Seeds MongoDB from the same content module the site renders from
 * (../assets/js/data.js), so the API and the static demo can never drift.
 *
 *   MONGODB_URI="mongodb://127.0.0.1:27017" DB_NAME=aldosari node seed.js
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const {
  Site, PracticeArea, TeamMember, Branch, Insight, Testimonial, Consultation, User
} = require("./models");

function loadSeed() {
  const file = path.join(__dirname, "..", "assets", "js", "data.js");
  const source = fs.readFileSync(file, "utf8");
  const sandbox = { window: {}, console };
  vm.runInNewContext(source, sandbox, { filename: file });
  return sandbox.window.SEED;
}

async function seed() {
  const SEED = loadSeed();

  await Promise.all([
    Site.deleteMany({}),
    PracticeArea.deleteMany({}),
    TeamMember.deleteMany({}),
    Branch.deleteMany({}),
    Insight.deleteMany({}),
    Testimonial.deleteMany({}),
    Consultation.deleteMany({}),
    User.deleteMany({})
  ]);

  await Site.create({
    key: "site",
    settings: SEED.settings,
    stats: SEED.stats,
    navigation: SEED.navigation,
    hero: SEED.hero,
    management_message: SEED.management_message,
    about: SEED.about,
    values: SEED.values
  });

  await PracticeArea.insertMany(SEED.practice_areas.map((area, index) => ({ ...area, order: index })));
  await TeamMember.insertMany(SEED.team.map((member, index) => ({ ...member, order: index })));
  await Branch.insertMany(SEED.branches);
  await Insight.insertMany(SEED.insights.map((post, index) => ({ ...post, order: index })));
  await Testimonial.insertMany(SEED.testimonials.map((quote, index) => ({ ...quote, order: index })));

  await Consultation.insertMany(SEED.consultations.map((item) => ({
    reference: item.id,
    name: item.name,
    email: item.email,
    phone: item.phone,
    area: item.area,
    area_title: (SEED.practice_areas.find((a) => a.slug === item.area) || {}).title || "",
    branch: item.branch,
    message: item.message,
    status: item.status,
    created_at: new Date(item.created_at)
  })));

  for (const user of SEED.users) {
    await User.create({
      name: user.name,
      email: user.email,
      passwordHash: await bcrypt.hash(user.password, 10),
      role: user.role
    });
  }

  return {
    practice_areas: SEED.practice_areas.length,
    team: SEED.team.length,
    branches: SEED.branches.length,
    insights: SEED.insights.length,
    testimonials: SEED.testimonials.length,
    consultations: SEED.consultations.length,
    users: SEED.users.length
  };
}

if (require.main === module) {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const dbName = process.env.DB_NAME || "aldosari";
  mongoose
    .connect(uri, { dbName })
    .then(async () => {
      const counts = await seed();
      console.log(`[seed] database "${dbName}"`, counts);
      await mongoose.disconnect();
    })
    .catch((error) => {
      console.error("[seed] failed:", error.message);
      process.exit(1);
    });
}

module.exports = { seed, loadSeed };

"use strict";
/* Mongoose models for the Aldosari Legal API. */

const mongoose = require("mongoose");

const { Schema } = mongoose;

const siteSchema = new Schema({
  key: { type: String, unique: true, default: "site" },
  settings: { type: Schema.Types.Mixed, required: true },
  stats: { type: [Schema.Types.Mixed], default: [] },
  navigation: { type: [Schema.Types.Mixed], default: [] },
  hero: { type: Schema.Types.Mixed, required: true },
  management_message: { type: Schema.Types.Mixed, required: true },
  about: { type: Schema.Types.Mixed, required: true },
  values: { type: [Schema.Types.Mixed], default: [] }
}, { timestamps: true });

const practiceAreaSchema = new Schema({
  id: { type: String, index: true },
  slug: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  icon: { type: String, default: "scales" },
  summary: { type: String, required: true },
  fee: { type: Number, required: true },
  unit: { type: String, default: "استشارة" },
  matters: { type: Number, default: 0 },
  order: { type: Number, default: 0 }
}, { timestamps: true, id: false });

const teamMemberSchema = new Schema({
  id: { type: String, index: true },
  name: { type: String, required: true },
  role: { type: String, required: true },
  focus: { type: String, default: "" },
  years: { type: Number, default: 0 },
  photo: { type: String, default: "" },
  bio: { type: String, default: "" },
  order: { type: Number, default: 0 }
}, { timestamps: true, id: false });

const branchSchema = new Schema({
  id: { type: String, index: true },
  city: { type: String, required: true },
  label: { type: String, default: "" },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  hours: { type: String, default: "" },
  map: { type: String, default: "" }
}, { timestamps: true, id: false });

const insightSchema = new Schema({
  id: { type: String, index: true },
  slug: { type: String, required: true, unique: true },
  category: { type: String, default: "" },
  date: { type: String, default: "" },
  read_minutes: { type: Number, default: 5 },
  title: { type: String, required: true },
  excerpt: { type: String, default: "" },
  image: { type: String, default: "" },
  order: { type: Number, default: 0 }
}, { timestamps: true, id: false });

const testimonialSchema = new Schema({
  id: { type: String, index: true },
  quote: { type: String, required: true },
  author: { type: String, required: true },
  title: { type: String, default: "" },
  rating: { type: Number, default: 5, min: 0, max: 5 },
  order: { type: Number, default: 0 }
}, { timestamps: true, id: false });

const consultationSchema = new Schema({
  reference: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true, index: true },
  phone: { type: String, required: true, trim: true },
  area: { type: String, required: true },
  area_title: { type: String, default: "" },
  branch: { type: String, default: "" },
  message: { type: String, required: true },
  status: { type: String, enum: ["جديد", "قيد المراجعة", "مغلق"], default: "جديد" },
  source: { type: String, default: "website" }
}, { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } });

consultationSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(doc, ret) {
    ret.id = ret.reference;
    return ret;
  }
});

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "client"], default: "client" }
}, { timestamps: true });

userSchema.methods.toPublic = function toPublic() {
  return { id: String(this._id), name: this.name, email: this.email, role: this.role };
};

module.exports = {
  Site: mongoose.model("Site", siteSchema),
  PracticeArea: mongoose.model("PracticeArea", practiceAreaSchema),
  TeamMember: mongoose.model("TeamMember", teamMemberSchema),
  Branch: mongoose.model("Branch", branchSchema),
  Insight: mongoose.model("Insight", insightSchema),
  Testimonial: mongoose.model("Testimonial", testimonialSchema),
  Consultation: mongoose.model("Consultation", consultationSchema),
  User: mongoose.model("User", userSchema)
};

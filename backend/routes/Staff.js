const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema(
  {
    Firstname: { type: String, required: true },
    Lastname: { type: String, required: true },
    Email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    Phone: { type: String, required: true, unique: true, trim: true },
    Skill: { type: String, required: true },
    Experience: { type: String, required: true },
    password: { type: String, required: true },
    image: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Staff", staffSchema, "Staff");

const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    Firstname: { type: String, required: true },
    Lastname: { type: String, required: true },
    Email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    Phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

// Use explicit collection name "Customer" (as in your MongoDB)
module.exports = mongoose.model("Customer", customerSchema, "Customer");

const mongoose = require("mongoose");

// ====== Service Schema ======
const ServiceSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      trim: true,
    },
    serviceName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    visitCharge: {
      type: Number,
      required: true,
    },
    offers: {
      type: String,
      default: "",
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// ====== Model Export ======
// The third argument ensures Mongoose uses the collection name "Services" exactly.
module.exports = mongoose.model("Service", ServiceSchema, "Services");

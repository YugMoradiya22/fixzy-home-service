const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    fullname: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    service: { type: String, required: true },
    address: { type: String },
    date: { type: String, required: true },
    time: { type: String, required: true },
    issue: { type: String },

    // Staff assignment
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    staffName: { type: String, default: null },
    skill: { type: String, default: null },
    status: {
      type: String,
      enum: ["Pending", "Assigned", "Accepted", "Completed"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema, "Booking");

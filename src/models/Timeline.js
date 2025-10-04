import mongoose from "mongoose";

const timelineSchema = new mongoose.Schema({
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket" },
    action: String,
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    details: String
}, { timestamps: true });

export default mongoose.model("Timeline", timelineSchema);

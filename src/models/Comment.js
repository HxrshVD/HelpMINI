import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    content: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket" },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null }
}, { timestamps: true });

export default mongoose.model("Comment", commentSchema);

import express from "express";
import { auth } from "../middlewares/auth.js";
import { roleCheck } from "../middlewares/roleCheck.js";
import {
    createTicket,
    getTickets,
    getTicketById,
    updateTicket,
    addComment
} from "../controllers/ticket.controller.js";

const router = express.Router();

router.post("/", auth, createTicket);
router.get("/", auth, getTickets);
router.get("/:id", auth, getTicketById);
router.patch("/:id", auth, roleCheck(["AGENT", "ADMIN"]), updateTicket);
router.post("/:id/comments", auth, addComment);

export default router;

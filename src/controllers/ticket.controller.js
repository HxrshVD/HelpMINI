import Ticket from "../models/Ticket.js";
import Comment from "../models/Comment.js";
import Timeline from "../models/Timeline.js";

const slaHours = { LOW: 72, MEDIUM: 48, HIGH: 24 };

export const createTicket = async (req, res) => {
    const { title, description, priority } = req.body;
    const userId = req.user.id;
    const slaDeadline = new Date(Date.now() + slaHours[priority] * 3600 * 1000);

    const ticket = await Ticket.create({
        title, description, priority, slaDeadline, createdBy: userId
    });

    await Timeline.create({ ticket: ticket._id, action: "Ticket created", actor: userId });

    res.json(ticket);
};

export const getTickets = async (req, res) => {
    const { search = "", limit = 10, offset = 0 } = req.query;
    const user = req.user;
    let filter = {
        $or: [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ]
    };

    if (user.role === "USER") filter.createdBy = user.id;
    if (user.role === "AGENT") filter.assignedTo = user.id;

    const tickets = await Ticket.find(filter)
        .skip(parseInt(offset))
        .limit(parseInt(limit))
        .populate("createdBy assignedTo");

    res.json(tickets);
};

export const getTicketById = async (req, res) => {
    const ticket = await Ticket.findById(req.params.id)
        .populate("createdBy assignedTo")
        .lean();

    ticket.comments = await Comment.find({ ticket: ticket._id }).populate("author");
    ticket.timelineLogs = await Timeline.find({ ticket: ticket._id }).populate("actor");
    res.json(ticket);
};

export const updateTicket = async (req, res) => {
    const { version, ...data } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (ticket.version !== version) return res.status(409).json({ message: "Version conflict" });

    Object.assign(ticket, data);
    ticket.version += 1;
    await ticket.save();

    await Timeline.create({ ticket: ticket._id, action: "Ticket updated", actor: req.user.id });
    res.json(ticket);
};

export const addComment = async (req, res) => {
    const { content, parent } = req.body;
    const ticketId = req.params.id;

    const comment = await Comment.create({ content, ticket: ticketId, author: req.user.id, parent });
    await Timeline.create({ ticket: ticketId, action: "Comment added", actor: req.user.id });

    res.json(comment);
};

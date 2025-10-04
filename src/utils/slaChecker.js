import Ticket from "../models/Ticket.js";
import Timeline from "../models/Timeline.js";

export const checkSla = async () => {
    const now = new Date();
    const breachedTickets = await Ticket.find({ slaDeadline: { $lt: now }, status: { $ne: "CLOSED" } });

    for (const ticket of breachedTickets) {
        await Timeline.create({ ticket: ticket._id, action: "SLA breached", actor: "system" });
    }
};

const express = require("express");
const mongoose = require("mongoose");
const auth = require("../middleware/authMiddleware");
const TenantRequest = require("../models/TenantRequest");
const ChatMessage = require("../models/ChatMessage");

const router = express.Router();

router.use(auth);

// Verify that the logged-in tenant or owner belongs to this request.
async function getChatRequest(requestId, user) {
    if (!mongoose.isValidObjectId(requestId)) return null;

    const filter = user.role === "tenant"
        ? { _id: requestId, tenant: user._id }
        : user.role === "owner"
            ? { _id: requestId, owner: user._id }
            : null;

    if (!filter) return null;

    return TenantRequest.findOne(filter)
        .populate("property", "title location image")
        .populate("tenant", "name")
        .populate("owner", "name");
}

// List conversations for the logged-in tenant or owner.
router.get("/threads", async (req, res) => {
    try {
        if (!["tenant", "owner"].includes(req.user.role)) {
            return res.status(403).json({ message: "Chat access denied" });
        }

        const filter = req.user.role === "tenant"
            ? { tenant: req.user._id }
            : { owner: req.user._id };

        const requests = await TenantRequest.find(filter)
            .populate("property", "title location image")
            .populate("tenant", "name")
            .populate("owner", "name")
            .sort({ updatedAt: -1 });

        const threads = await Promise.all(requests.map(async (request) => {
            const [lastMessage, unreadCount] = await Promise.all([
                ChatMessage.findOne({ request: request._id })
                    .sort({ createdAt: -1 })
                    .populate("sender", "name"),
                ChatMessage.countDocuments({
                    request: request._id,
                    recipient: req.user._id,
                    readAt: null
                })
            ]);

            return { request, lastMessage, unreadCount };
        }));

        res.json(threads);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get messages from one authorized conversation.
router.get("/:requestId/messages", async (req, res) => {
    try {
        const request = await getChatRequest(req.params.requestId, req.user);
        if (!request) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        const messages = await ChatMessage.find({ request: request._id })
            .populate("sender", "name role")
            .sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Send a message and notify connected users.
router.post("/:requestId/messages", async (req, res) => {
    try {
        const request = await getChatRequest(req.params.requestId, req.user);
        if (!request) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        const content = String(req.body.content || "").trim();

        if (!content || content.length > 2000) {
            return res.status(400).json({
                message: "Message must contain 1 to 2000 characters"
            });
        }

        const recipient = req.user.role === "tenant"
            ? request.owner._id
            : request.tenant._id;

        const message = await ChatMessage.create({
            request: request._id,
            sender: req.user._id,
            recipient,
            content
        });

        const savedMessage = await ChatMessage.findById(message._id)
            .populate("sender", "name role");

        const io = req.app.get("io");
        if (io) {
            io.to(`chat:${request._id}`).emit("new-message", savedMessage);
        }

        res.status(201).json(savedMessage);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Mark messages received by the logged-in user as read.
router.patch("/:requestId/read", async (req, res) => {
    try {
        const request = await getChatRequest(req.params.requestId, req.user);
        if (!request) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        const result = await ChatMessage.updateMany(
            {
                request: request._id,
                recipient: req.user._id,
                readAt: null
            },
            { $set: { readAt: new Date() } }
        );

        const io = req.app.get("io");
        if (io) {
            io.to(`chat:${request._id}`).emit("messages-read", {
                requestId: String(request._id),
                readerId: String(req.user._id)
            });
        }

        res.json({
            message: "Messages marked as read",
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

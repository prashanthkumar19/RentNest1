const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

require("dotenv").config();

const User = require("./models/user");
const TenantRequest = require("./models/TenantRequest");

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "https://v1gfd8wd-5173.inc1.devtunnels.ms/",
        methods: ["GET", "POST", "PATCH"],
        credentials: true
    }
});

app.set("io", io);

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Routes
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const tenantRoutes = require("./routes/tenantRoutes");
const chatRoutes = require("./routes/chatRoutes");

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/tenant", tenantRoutes);
app.use("/api/chat", chatRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to RentNest Backend API!");
});

// Socket.IO authentication
io.use(async (socket, next) => {
    try {
        let token = socket.handshake.auth?.token;

        if (typeof token !== "string" || !token.trim()) {
            return next(new Error("Authentication required"));
        }

        token = token.replace(/^Bearer\s+/i, "");

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");

        if (!user || !user.isActive) {
            return next(new Error("Invalid or inactive account"));
        }

        if (!["tenant", "owner"].includes(user.role)) {
            return next(new Error("Chat access denied"));
        }

        socket.user = user;
        next();
    } catch (error) {
        next(new Error("Invalid or expired token"));
    }
});

// Authenticated tenant-owner chat connections
io.on("connection", (socket) => {
    console.log(`Chat connected: ${socket.user.role}`);

    socket.on("join-chat", async (payload, callback) => {
        try {
            const requestId = typeof payload === "string" ? payload : payload?.requestId;
            if (typeof requestId !== "string" ||
                !mongoose.isValidObjectId(requestId)) {
                return callback?.({ success: false, message: "Invalid conversation" });
            }

            const filter = socket.user.role === "tenant"
                ? { _id: requestId, tenant: socket.user._id }
                : { _id: requestId, owner: socket.user._id };

            const request = await TenantRequest.findOne(filter);

            if (!request) {
                return callback?.({
                    success: false,
                    message: "You are not part of this conversation"
                });
            }

            const room = `chat:${request._id}`;
            await socket.join(room);

            callback?.({ success: true, requestId: String(request._id) });
        } catch (error) {
            callback?.({ success: false, message: "Unable to join conversation" });
        }
    });

    socket.on("leave-chat", (payload) => {
        const requestId = typeof payload === "string" ? payload : payload?.requestId;
        if (typeof requestId === "string" && mongoose.isValidObjectId(requestId)) {
            socket.leave(`chat:${requestId}`);
        }
    });

    socket.on("typing", (data) => {
        const requestId = data?.requestId;
        if (typeof requestId !== "string") return;

        const room = `chat:${requestId}`;

        if (!socket.rooms.has(room)) return;

        socket.to(room).emit("user-typing", {
            requestId,
            userId: String(socket.user._id),
            name: socket.user.name
        });
    });

    socket.on("stop-typing", (data) => {
        const requestId = data?.requestId;
        if (typeof requestId !== "string") return;

        const room = `chat:${requestId}`;

        if (!socket.rooms.has(room)) return;

        socket.to(room).emit("user-stop-typing", {
            requestId,
            userId: String(socket.user._id)
        });
    });

    socket.on("disconnect", () => {
        console.log(`Chat disconnected: ${socket.user.role}`);
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err.message);

    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error"
    });
});

// MongoDB Connection and Server Start
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        httpServer.listen(PORT, "0.0.0.0", () => {
            console.log(`RentNest server running on port ${PORT}`);
            console.log("Socket.IO chat server is ready");
        });

        httpServer.on("error", (error) => {
            console.error("SERVER START ERROR:", error.message);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });

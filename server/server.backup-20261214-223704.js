
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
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

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/tenant", tenantRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to RentNest Backend API!");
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

        const server = app.listen(PORT, "0.0.0.0", () => {
            console.log(`RentNest server running on port ${PORT}`);
        });

        server.on("error", (error) => {
            console.error("SERVER START ERROR:", error.message);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });


require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("./models/user");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) =>
    new Promise(resolve => rl.question(question, resolve));

async function promoteToAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected!");

        const email = (await ask("Existing account email: "))
            .trim()
            .toLowerCase();

        const newPassword = await ask("New Admin Password: ");

        if (!email || newPassword.length < 8) {
            throw new Error("Enter a valid email and password of at least 8 characters.");
        }

        const user = await User.findOne({ email });

        if (!user) {
            throw new Error("Account not found. Check the email.");
        }

        user.role = "admin";
        user.password = await bcrypt.hash(newPassword, 10);
        user.ownerVerificationStatus = "Not Required";
        user.isActive = true;

        await user.save();

        console.log("\nAdmin account updated successfully!");
        console.log("Name:", user.name);
        console.log("Email:", user.email);
        console.log("Role:", user.role);

    } catch (error) {
        console.error("\nAdmin setup failed:", error.message);
    } finally {
        rl.close();
        await mongoose.disconnect();
    }
}

promoteToAdmin();
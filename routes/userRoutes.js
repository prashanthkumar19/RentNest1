
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Register Tenant or Owner
router.post("/register", async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;

        if (!name || !email || !phone || !password || !role) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        const selectedRole = role === "user" ? "tenant" : role;

        if (!["tenant", "owner"].includes(selectedRole)) {
            return res.status(400).json({
                message: "Invalid role selected"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            phone,
            password: hashedPassword,
            role: selectedRole
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                ownerVerificationStatus: newUser.ownerVerificationStatus
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});

// Get logged-in user
router.get("/me", authMiddleware, async (req, res) => {
    res.status(200).json({
        user: req.user
    });
});

// ==========================================
// ADMIN: OWNER VERIFICATION
// PATCH /api/users/:id/verification
// ==========================================

router.patch(
    "/:id/verification",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can verify owners"
                });
            }

            const { status, verificationNote } = req.body;

            if (!["Approved", "Rejected"].includes(status)) {
                return res.status(400).json({
                    message: "Status must be Approved or Rejected"
                });
            }

            const owner = await User.findOne({
                _id: req.params.id,
                role: "owner"
            });

            if (!owner) {
                return res.status(404).json({
                    message: "Owner not found"
                });
            }

            owner.ownerVerificationStatus = status;
            owner.verificationNote = verificationNote || "";
            owner.verificationReviewedAt = new Date();

            await owner.save();

            res.status(200).json({
                message: `Owner ${status.toLowerCase()} successfully`,
                owner: {
                    id: owner._id,
                    name: owner.name,
                    email: owner.email,
                    ownerVerificationStatus: owner.ownerVerificationStatus,
                    verificationNote: owner.verificationNote
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Owner verification failed",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: GET PENDING OWNERS
// GET /api/users/admin/pending-owners
// ==========================================

router.get(
    "/admin/pending-owners",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can view pending owners"
                });
            }

            const owners = await User.find({
                role: "owner",
                ownerVerificationStatus: "Pending"
            }).select("-password");

            res.status(200).json(owners);

        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch pending owners",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: GET ALL USERS
// GET /api/users/admin/users
// ==========================================

router.get(
    "/admin/users",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can view users"
                });
            }

            const users = await User.find({
                role: { $ne: "admin" }
            })
                .select("-password")
                .sort({ createdAt: -1 });

            res.status(200).json(users);

        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch users",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: UPDATE USER ROLE
// PATCH /api/users/admin/users/:id/role
// ==========================================

router.patch(
    "/admin/users/:id/role",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can change user roles"
                });
            }

            const { role } = req.body;

            if (!["tenant", "owner"].includes(role)) {
                return res.status(400).json({
                    message: "Role must be tenant or owner"
                });
            }

            const user = await User.findOne({
                _id: req.params.id,
                role: { $ne: "admin" }
            });

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (user.role !== role) {
                user.role = role;

                if (role === "owner") {
                    user.ownerVerificationStatus = "Pending";
                    user.verificationNote = "";
                    user.verificationSubmittedAt = new Date();
                    user.verificationReviewedAt = null;
                } else {
                    user.ownerVerificationStatus = "Not Required";
                    user.verificationNote = "";
                }

                await user.save();
            }

            res.status(200).json({
                message: "User role updated successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    ownerVerificationStatus: user.ownerVerificationStatus
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to update user role",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: ACTIVATE / DEACTIVATE USER
// PATCH /api/users/admin/users/:id/status
// ==========================================

router.patch(
    "/admin/users/:id/status",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can change account status"
                });
            }

            const { isActive } = req.body;

            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "isActive must be true or false"
                });
            }

            const user = await User.findOne({
                _id: req.params.id,
                role: { $ne: "admin" }
            });

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            user.isActive = isActive;
            await user.save();

            res.status(200).json({
                message: isActive
                    ? "User account activated successfully"
                    : "User account deactivated successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isActive: user.isActive
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to update account status",
                error: error.message
            });
        }
    }
);

module.exports = router;

const User = require('../module/authModule');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '31d' })
}

const register = async (req, res) => {
    let { name, phone, email, password } = req.body;
    if (!name || !phone || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }
    name = req.body.name?.trim();
    email = req.body.email?.toLowerCase().trim();
    phone = req.body.phone?.trim();

    try {
        const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return res.status(400).json({ message: "User with this email or phone already exists" });
        }
        const upiId = `${phone}@phonepay`;
        const user = await User.create({ name, phone, email, password, upiId });

        if (user) {
            const token = generateToken(user._id);
            return res.status(201).json({ message: "User registered successfully", token, user });
        } else {
            return res.status(400).json({ message: "Invalid user data" });
        }
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

const login = async (req, res) => {
    let { emailOrPhone, password } = req.body;

    if (!emailOrPhone || !password || typeof password !== "string") {
        return res.status(400).json({ message: "Email/Phone and password are required" });
    }
    emailOrPhone = emailOrPhone.trim().toLowerCase();
    try {
        const user = await User.findOne({ $or: [{ email: emailOrPhone }, { phone: emailOrPhone }] }).select('+password');
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const token = generateToken(user._id);
        return res.status(200).json({ message: "Login successful", token, user: { message: `Welcome back: ${user.name}`, id: user._id } });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

const setMpin = async (req, res) => {
    const { mpin } = req.body;
    if (!mpin || !/^\d{4}$/.test(mpin)) {
        return res.status(400).json({ message: "MPIN must be a 4-digit number" });
    }
    try {
        const user = await User.findById(req.user._id).select('+mpin');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if (user.mpin) {
            return res.status(400).json({ message: "MPIN already set. Use reset flow." });
        }
        user.mpin = mpin;
        await user.save();
        return res.status(200).json({ message: "MPIN set successfully" });

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

const profile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ user });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

const resetMpin = async (req, res) => {
    const { oldMpin, newMpin } = req.body;
    if (!oldMpin || !newMpin || !/^\d{4}$/.test(oldMpin) || !/^\d{4}$/.test(newMpin)) {
        return res.status(400).json({ message: "Old MPIN and new MPIN (4-digit) are required" });
    }
    if (oldMpin === newMpin) {
        return res.status(400).json({ message: "New MPIN must be different from old MPIN" });
    }
    try {
        const user = await User.findById(req.user._id).select('+mpin');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const isMatch = await user.compareMpin(oldMpin);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid MPIN" });
        }
        user.mpin = newMpin;
        await user.save();
        return res.status(200).json({ message: "MPIN reset successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

module.exports = {
    register,
    login,
    setMpin,
    profile,
    resetMpin
}
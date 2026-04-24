const mongoose = require('mongoose');
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"]
    },
    phone: {
        type: String,
        required: [true, "Phone number is required"],
        unique: [true, "Phone number already exists"],
        index: true,
        match: [/^[6-9]\d{9}$/, "Please fill a valid 10-digit phone number"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: [true, "Email already exists"],
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Please fill a valid email address"]
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters long"],
        select: false

    },
    upiId: {
        type: String,
        unique: [true, "UPI ID already exists"],
        lowercase: true,
        trim: true
    },
    balance: {
        type: Number,
        default: 0
    },
    mpin: {
        type: String,
        select: false,
        // match: [/^\d{4,6}$/, "MPIN must be 4 to 6 digits"],
        default: null
    }
}, { timestamps: true });

userSchema.pre('save', async function () {

    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
    if (this.isModified('mpin') && this.mpin) {
        this.mpin = await bcrypt.hash(this.mpin, 10);
    }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password) return false;
    return await bcrypt.compare(candidatePassword, this.password);
};
userSchema.methods.compareMpin = async function (enteredMpin) {
    if (!this.mpin) return false;
    return await bcrypt.compare(enteredMpin, this.mpin);
};

userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    delete user.mpin;
    return user;
};

const User = mongoose.model('User', userSchema);

module.exports = User;

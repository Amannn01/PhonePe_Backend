const mongoose = require('mongoose');
const Transaction = require('../module/transaction.module');
const User = require('../module/authModule');

const sendMoney = async (req, res) => {
    let { receiverUpiId, amount, billerName, mpin } = req.body;
    if (!receiverUpiId || !billerName || !mpin || isNaN(amount) || Number(amount) <= 0 || !/^\d{4}$/.test(mpin)) {
        return res.status(400).json({ message: "Invalid input data" });
    }
    const amountInPaise = Math.round(Number(amount) * 100);
    receiverUpiId = receiverUpiId.trim().toLowerCase();

    const senderId = req.user._id;
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const sender = await User.findById(senderId).select('+mpin').session(session);
        if (!sender) throw new Error("Sender not found");

        const isMatch = await sender.compareMpin(mpin);
        if (!isMatch) throw new Error("Invalid MPIN");

        const receiver = await User.findOne({ upiId: receiverUpiId }).session(session);
        if (!receiver) throw new Error("Receiver not found");

        if (receiver._id.equals(senderId)) throw new Error("Cannot send money to yourself");

        if (sender.balance < amountInPaise) throw new Error("Insufficient balance");
        sender.balance -= amountInPaise;
        receiver.balance += amountInPaise;
        await sender.save({ session });
        await receiver.save({ session });

        const transaction = await Transaction.create([{
            sender: senderId,
            receiver: receiver._id,
            amount: amountInPaise,
            billerName: billerName,
            type: 'TRANSFER',
            status: 'completed'
        }], { session });
        await session.commitTransaction();
        return res.status(200).json({ message: "Money sent successfully", transaction: { ...transaction[0]._doc, amount: transaction[0].amount / 100 } });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.log("ERROR 👉", error);
        return res.status(400).json({ message: "Error occurred while processing the request" });
    }
    finally {
        session.endSession();
    }
};

const requestMoney = async (req, res) => { }

const transactionHistory = async (req, res) => {
    try {
        const userId = req.user._id;
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const transactions = await Transaction.find({ $or: [{ sender: userId }, { receiver: userId }] }).populate('sender', 'name email phone upiId').populate('receiver', 'name email phone upiId').sort({ createdAt: -1 }).skip(skip).limit(limit);
        const formattedTransactions = transactions.map(txn => ({
            ...txn._doc,
            amount: txn.amount / 100
        }));
        return res.status(200).json({ message: "Transaction history retrieved successfully", transactions: formattedTransactions });
    } catch (error) {
        return res.status(400).json({ message: "Server error", error: error.message });
    }
}

module.exports = {
    sendMoney,
    requestMoney,
    transactionHistory
}
const Razorpay = require("razorpay");

const User = require("../models/User");

// RAZORPAY INSTANCE

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,

  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// BUY PREMIUM
exports.buyPremium = async (req, res) => {
  try {
    const options = {
      amount: 50000,
      currency: "INR",
      receipt: "premium_receipt",
    };
    const order = await razorpay.orders.create(options);
    res.status(200).json({
      order,
      key_id: process.env.RAZORPAY_KEY_ID,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Payment Failed",
    });
  }
};

// UPDATE PREMIUM STATUS

exports.updatePremiumStatus = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        isPremium: true,
      },
      {
        new: true,
      }
    );
    res.status(200).json({
      message: "User upgraded to premium",user,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Server Error"});
  }
};

// LEADERBOARD
exports.getLeaderboard = async (req, res) => {
  try {
    const users = await User.find()
      .select("name totalExpense isPremium")
      .sort({ totalExpense: -1 });

    res.status(200).json(users);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};
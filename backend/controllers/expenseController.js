const User = require("../models/User");

const Expense = require("../models/Expense");

const getCategory = require("../services/aiService");

// ADD EXPENSE
exports.addExpense = async (req,res) => {

  try {

    const { title, amount } = req.body;

    // AI CATEGORY
    const category = await getCategory(title);

    // CREATE EXPENSE
    const expense = await Expense.create({
        title,
        amount,
        category,
        userId: req.user._id,
      });

    // UPDATE USER TOTAL EXPENSE

    await User.findByIdAndUpdate(req.user.id,{
        $inc:
         { 
          totalExpense:Number(amount),
        },
      }
    );

    res.status(201).json({message:"Expense Added Successfully",expense,

     });

  } catch (error) {

    console.log(error);

    res.status(500).json({message: "Server Error",});
  }
};




// GET EXPENSES WITH PAGINATION

exports.getExpenses = async (req,res) => {

  try {

    const page = Number(req.query.page) || 1;

    const limit = 5;

    const skip = (page - 1) * limit;


    // TOTAL DOCUMENTS
    const totalExpenses = await Expense.countDocuments({
        userId: req.user.id,
      });


    // FETCH EXPENSES
    const expenses =
      await Expense.find({
        userId: req.user.id,
      })
      .populate("userId", "name email")
      .sort({ createdAt: -1 })

      .skip(skip)

      .limit(limit);


    res.status(200).json({

      expenses,

      currentPage: page,

      totalPages: Math.ceil(totalExpenses / limit),
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};

// DELETE EXPENSE

exports.deleteExpense = async (req,res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {

      return res.status(404).json({message:"Expense Not Found"});

    }

    // UPDATE USER TOTAL
    await User.findByIdAndUpdate(
      req.user.id,
      {
        $inc: {
          totalExpense: -expense.amount,
        },
      }
    );

    // DELETE EXPENSE
    await Expense.findByIdAndDelete(req.params.id);

    res.status(200).json({ message:"Expense Deleted Successfully"});

  } catch (error) {

    console.log(error);

    res.status(500).json({ message: "Server Error"});
  }
};

// CATEGORY SUMMARY
exports.categorySummary = async (req,res) => {

  try {
    const summary = await Expense.aggregate([
        {
          $match: {
            userId: req.user._id,
          },
        },

        {
          $group: {
            _id: "$category",

            total: {
              $sum: "$amount",
            },
          },
        },
      ]);

    res.status(200).json(summary);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};
const getInsight = require("../utils/getInsight");

exports.getAIInsight = async (req, res) => {
  try {
    if (!req.user.isPremium) {
      return res.status(403).json({
        message: "Premium feature only",
      });
    }
    const expenses = await Expense.find({
      userId: req.user.id,
    });

    const summary = expenses.map((e) => ({
      title: e.title,
      amount: e.amount,
      category: e.category,
    }));

    const insight = await getInsight(summary);

    res.json({ insight });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Failed to generate insight",
    });
  }
};
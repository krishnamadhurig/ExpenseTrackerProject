const Expense = require("../models/Expense");

const generateCSV = require("../utils/csvGenerator");

exports.downloadReport = async (req, res) => {
  try {
    const expenses = await Expense.find({
      userId: req.user._id,
    });

    const csv = generateCSV(expenses);
    res.header(
      "Content-Type",
      "text/csv"
    );
    res.attachment("expenses.csv");
    return res.send(csv);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};
const express =require("express");

const router =express.Router();

const protect =require("../middleware/authMiddleware");

const {addExpense,getExpenses,deleteExpense,categorySummary,getAIInsight} = require("../controllers/expenseController");

router.post("/add-expense",protect,addExpense);

router.get("/get-expenses",protect,getExpenses);

router.delete("/delete-expense/:id",protect,deleteExpense);

router.get("/category-summary",protect,categorySummary);

router.get("/ai-insight",  protect,getAIInsight);

module.exports = router;
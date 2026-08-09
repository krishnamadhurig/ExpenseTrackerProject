const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {buyPremium,updatePremiumStatus,getLeaderboard,} = require("../controllers/premiumController");

router.get("/buy-premium",protect,buyPremium);

router.post("/update-status",protect,updatePremiumStatus);

router.get("/leaderboard",protect,getLeaderboard);

module.exports = router;
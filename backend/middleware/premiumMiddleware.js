const premiumMiddleware = (req, res, next) => {

  if (req.user.isPremium) {
    next();
  } else {
    return res.status(403).json({
      message: "Premium users only",
    });
  }
};

module.exports = premiumMiddleware;
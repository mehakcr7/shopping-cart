var express = require("express");
var router = express.Router();
var productHelper = require("../helpers/product-helpers");
var userHelper = require("../helpers/user-helper");

const verifyLogin = (req, res, next) => {
  if (req.session.loggedIn) {
    next();
  } else {
    res.redirect("/login");
  }
};

/* GET users listing. */
router.get("/", function (req, res, next) {
  console.log("User session:", req.session.user); // <-- Debug log
  let user = req.session.user;
  productHelper.getALLProducts().then((products) => {
    res.render("user/view-products", { admin: false, products, user });
  });
});

router.get("/login", function (req, res) {
  if (req.session.loggedIn) {
    res.redirect("/");
  } else {
    res.render("user/login", { loginErr: req.session.loginErr });
    req.session.loginErr = false;
  }
});

router.get("/signup", function (req, res) {
  res.render("user/signup");
});
router.post("/signup", function (req, res) {
  userHelper.doSignup(req.body).then((response) => {
    req.session.loggedIn = true;
    req.session.user = response;
    res.redirect("/");
  });
});

router.post("/login", function (req, res) {
  userHelper.doLogin(req.body).then((response) => {
    if (response.status) {
      req.session.loggedIn = true;
      req.session.user = response.user; // this must match the key returned in step 1
      res.redirect("/");
    } else {
      req.session.loginErr = true;
      res.redirect("/login");
    }
  });
});

router.get("/logout", function (req, res) {
  req.session.destroy();
  res.redirect("/");
});
router.get("/cart", verifyLogin, function (req, res) {
  userHelper.getCartProducts(req.session.user._id).then((cartItems) => {
    console.log("carrrt", cartItems);
    res.render("user/cart", { cartItems });
  });
});

router.get("/user/add-to-cart/:id", verifyLogin, (req, res) => {
  userHelper.addToCart(req.params.id, req.session.user._id);
  res.redirect("/");
});

module.exports = router;

const express = require("express");
const User = require("../models/user");
const { redirectIfAuthenticated } = require("../middlewares/authentication");

const router = express.Router();

router.get("/signin", redirectIfAuthenticated, (req, res) => {
  return res.render("signin");
});

router.post("/signin", redirectIfAuthenticated, async (req, res) => {
  const { email, password } = req.body;

  try {
    const token = await User.matchPasswordAndReturnToken(email, password);
    return res.cookie("token", token).redirect("/");
  } catch (error) {
    return res.status(401).render("signin", {
      error: "Incorrect Email or Password",
    });
  }
});

router.get("/signup", redirectIfAuthenticated, (req, res) => {
  return res.render("signup");
});

router.post("/signup", redirectIfAuthenticated, async (req, res) => {
  const { name, email, password } = req.body;
  try {
    await User.create({
      name,
      email,
      password,
    });
    return res.redirect("/user/signin");
  } catch (error) {
    const message =
      error?.code === 11000
        ? "An account with this email already exists."
        : "Unable to create account. Please check your details.";
    return res.status(400).render("signup", { error: message });
  }
});

router.get("/logout", (req, res) => {
  return res.clearCookie("token").redirect("/");
});

module.exports = router;

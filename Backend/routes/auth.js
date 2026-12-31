const express = require("express");
const router = express.Router();
const CryptoJs = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const dotenv = require("dotenv");

dotenv.config();

// REGISTRATION
router.post("/register", async (req, res) => {
  const newUser = User({
    fullname: req.body.fullname,
    email: req.body.email,
    age: req.body.age,
    country: req.body.country,
    address: req.body.address,
    password: CryptoJs.AES.encrypt(
      req.body.password,
      process.env.PASS,
    ).toString(),
  });
  try {
    const user = await newUser.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json(err);
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(401).json("You are not registered");
    }
    const hashedPassword = CryptoJs.AES.decrypt(
      user.password,
      process.env.PASS,
    );
    const originalPassword = hashedPassword.toString(CryptoJs.enc.utf8);
    if (originalPassword !== req.body.password) {
      return res.status(500).json("Wrong password");
    }
    const { password, ...info } = user._doc;
    const accesstoken = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SEC,
      { expiresIn: "10d" },
    );
    res.status(200).json({ ...info, accesstoken });
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;

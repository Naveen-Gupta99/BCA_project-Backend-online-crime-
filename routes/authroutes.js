import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Complaint from "../models/Complaints.js";

const router = express.Router();

//
// REGISTER
//
router.post("/register", async (req, res) => {
  try {
    const { fullName, mobile, password } = req.body;

    if (!fullName || !mobile || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const userExists = await User.findOne({ mobile });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const user = await User.create({
      fullName,
      mobile,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

//
// LOGIN
//
router.post("/login", async (req, res) => {
  try {
    const { mobile, password } = req.body;

    const user = await User.findOne({ mobile });

    if (!user) {
      return res.status(400).json({
        message: "Invalid mobile number",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        mobile: user.mobile,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/complaints", async (req, res) => {
  try {
    const { name, crimeType, location, description } = req.body;

    if (!name || !crimeType || !location || !description) {
      return res.status(400).json({ message: "All fields required" });
    }

    const newComplaint = new Complaint({
      name,
      crimeType,
      location,
      description,
    });

    await newComplaint.save();

    res.status(201).json({
      message: "Complaint submitted successfully",
      data: newComplaint,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
});

export default router;
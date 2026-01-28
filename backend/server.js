const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

/* ---------- MIDDLEWARE ---------- */
app.use(cors());
app.use(express.json());

/* ---------- MONGODB CONNECTION ---------- */
mongoose
  .connect("mongodb://127.0.0.1:27017/reactHookFormDB")
  .then(() => console.log("MongoDB connected ✅"))
  .catch((err) => {
    console.error("MongoDB connection failed ❌", err);
    process.exit(1);
  });

/* ---------- SCHEMA & MODEL ---------- */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      minlength: 3,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

/* ---------- ROUTES ---------- */
app.post("/api/users", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // ❌ Basic backend validation
    if (!name || !email || !password) {
      return res.status(400).json({
        errors: [{ field: "form", message: "All fields are required" }],
      });
    }

    // ❌ Duplicate email check
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        errors: [{ field: "email", message: "Email already exists" }],
      });
    }

    // ✅ Save user
    const user = await User.create({ name, email, password });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

/* ---------- SERVER ---------- */
const PORT = 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { z } = require("zod");
// const User = require('../models/User'); // Import your Mongoose model

// --- Zod Schemas ---
const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 chars"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 chars"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

exports.signup = async (req, res) => {
  try {
    // 1. Validate Input
    const result = signupSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ errors: result.error.errors });
    }

    const { username, email, password } = result.data;

    // 2. Check if user exists (Mock logic)
    // const existingUser = await User.findOne({ email });
    // if (existingUser) return res.status(400).json({ message: "User exists" });

    // 3. Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create User (Mock DB save)
    const newUser = {
      id: Date.now(),
      username,
      email,
      password: hashedPassword,
    };

    // 5. Generate Token
    const token = jwt.sign(
      { id: newUser.id, username },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    res.status(201).json({ token, user: { id: newUser.id, username, email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    // Validate Input
    const result = loginSchema.safeParse(req.body);
    if (!result.success)
      return res.status(400).json({ errors: result.error.errors });

    // Login Logic...
    // const user = await User.findOne({ email: result.data.email });
    // const isMatch = await bcrypt.compare(result.data.password, user.password);

    // Mock Success
    const token = jwt.sign(
      { id: 123, username: "DemoUser" },
      process.env.JWT_SECRET
    );
    res.json({ token, user: { id: 123, username: "DemoUser" } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

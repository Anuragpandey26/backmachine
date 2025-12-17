import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const app = express();
app.use(express.json());
const PORT = 5000;
const JWT_SECRET = "mysecretkey";
const users = [];
const resetTokens = [];


app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const exists = users.find(u => u.username === username);
  if (exists) {
    return res.status(400).json({ message: "User already exists" });
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  let user={
    id: users.length + 1,
    username,
    password: hashedPassword
  }
  users.push(user);
  res.json({ message: "User registered successfully", data : user});
});


app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ message: "Login successful", token });
});


const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "Token missing" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};


app.put("/update", authMiddleware, (req, res) => {
  const { username } = req.body;

  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  user.username = username || user.username;

  res.json({
    message: "Profile updated successfully",
    user: { id: user.id, username: user.username }
  });
});


app.post("/forgot-password", (req, res) => {
  const { username } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const resetToken = jwt.sign(
    { id: user.id },
    JWT_SECRET,
    { expiresIn: "10m" }
  );

  resetTokens.push({ userId: user.id, resetToken });

  
  res.json({
    message: "Reset token generated",
    resetToken
  });
});


app.post("/forgot-password/reset", async (req, res) => {
  const { resetToken, newPassword } = req.body;

  try {
    const decoded = jwt.verify(resetToken, JWT_SECRET);

    const tokenIndex = resetTokens.findIndex(
      t => t.resetToken === resetToken
    );

    if (tokenIndex === -1) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const user = users.find(u => u.id === decoded.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.password = await bcrypt.hash(newPassword, 10);

  
    resetTokens.splice(tokenIndex, 1);

    res.json({ message: "Password reset successful" });
  } catch {
    res.status(400).json({ message: "Invalid or expired token" });
  }
});

app.post("/logout", (req, res) => {

  res.json({ message: "Logout successful" });
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

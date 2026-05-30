const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User.js');

const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/secureLoginDB")
    .then(() => console.log("Database Connected Successfully"))
    .catch(err => console.log("Database Connection Failed", err));

const SECRET_KEY = "my_simple_secret_key";

app.post('/register', async (req, res) => {
    try {
    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({ email: email, password: hashedPassword });

    await newUser.save();
    res.status(201).json({ message: "User registered Successfully "})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Registration failed "})
    };
});

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email: email});
        if (!email) return res.status(404).json({ error: "User does not exists" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid Credentials "});

        const token = jwt.sign({ userId: user._id}, SECRET_KEY, { expiresIn: '1h'});
        res.json({ message: "Login Successful", token: token });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Login failed" });
    }
});

app.get('/api/profile', (req, res) => {
    authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: "Access Denied. No Token provided" });

    try {
        const verified = jwt.verify(token, SECRET_KEY);
        res.json({ message: "Welcome! You are authorized to see hidded information", user: verified });
    } catch (error) {
        console.log(error);
        res.status(403).json({ error: "Authorization failed" });
    };
});

app.listen(5000, () => console.log("Server is running on port 5000"));
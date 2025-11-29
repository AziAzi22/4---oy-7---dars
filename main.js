const express = require("express");
const { read_file, write_file } = require("./fs/file-manager");
require("dotenv").config();
const cors = require("cors");
const { v4 } = require("uuid");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendMessage = require("./fs/utils/email-sender");

const app = express();
app.use(cors());
app.use(express.json());

// GET
app.get("/get_all_data", (req, res) => {
  try {
    const data = read_file("data.json");
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/// POST

app.post("/add_data", (req, res) => {
  try {
    const { title, count } = req.body;

    const fileData = read_file("data.json");

    fileData.push({
      id: v4(),
      title,
      count,
    });
    write_file("data.json", fileData);
    res.status(201).json({ message: "added new data" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/// GET ONE

app.get("/get_one_data/:id", (req, res) => {
  try {
    const { id } = req.params;
    const data = read_file("data.json");

    const foundedData = data.find((item) => item.id === id);
    if (!foundedData) {
      return res.status(404).json({ message: "Data not found" });
    }
    res.status(200).json(foundedData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } 
});

/// update

app.put("/upgrade_data/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { title, count } = req.body;
    const data = read_file("data.json");

    const foundedData = data.find((item) => item.id === id);
    if (!foundedData) {
      return res.status(404).json({ message: "Data not found" });
    }

    data.forEach((item) => {
      if (item.id === id) {
        item.title = title ? title : item.title;
        item.count = count ? count : item.count;
      }
    });

    write_file("data.json", data);
    res.status(200).json({
      message: "Updated",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/// delete e

app.delete("/delete_data/:id", (req, res) => {
  try {
    const { id } = req.params;
    const data = read_file("data.json");

    const foundedData = data.find((item) => item.id === id);
    if (!foundedData) {
      return res.status(404).json({ message: "Data not found" });
    }

    data.forEach((item, index) => {
      if (item.id === id) {
        data.splice(index, 1);
      } 
    });

    write_file("data.json", data);
    res.status(200).json({
      message: "Deleted",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

///  register

app.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "username, email, password are required " });
    }
    const data = read_file("user.json");
    const foundedEmail = data.find((item) => item.email === email);

    // if (foundedEmail) {
    //   return res.status(404).json({ message: "Email already exists" });
    // }

    // const foundedUsername = data.find((item) => item.username === username);
    // if (foundedUsername) {
    //   return res.status(401).json({ message: "Username already exists" });
    // }

    const hash = await bcrypt.hash(password, 12);

    const generatedCode = +Array.from({ length: 6 }, () =>
      Math.ceil(Math.random() * 9)
    ).join("");
    await sendMessage(email, generatedCode);
    data.push({
      id: v4(),
      username,
      email,
      password: hash,
    });
    write_file("user.json", data);
    res.status(201).json({ message: "registered" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log("Server is running at:", PORT));

const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// Store BMI Records (Temporary Storage)
let bmiRecords = [];

// Serve Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "index.html"));
});

// Handle BMI Calculation
app.post("/calculate", (req, res) => {
    const name = req.body.name;
    const heightCm = parseFloat(req.body.height);
    const weight = parseFloat(req.body.weight);

    if (!name || !heightCm || !weight) {
        return res.send("Invalid input");
    }

    const height = heightCm / 100; // convert cm to meters
    const bmi = (weight / (height * height)).toFixed(2);

    let category = "";

    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 24.9) category = "Normal Weight";
    else if (bmi < 29.9) category = "Overweight";
    else category = "Obese";

    // Save Record
    bmiRecords.push({
        name,
        height: heightCm,
        weight,
        bmi,
        category
    });

    res.send(`
        <link rel="stylesheet" href="/style.css">
        <div class="container">
            <h1>${name}'s BMI Result</h1>
            <div class="result">
                <h2>${bmi}</h2>
                <p>${category}</p>
            </div>
            <a href="/dashboard" class="btn">View Dashboard</a>
            <a href="/" class="btn">Calculate Again</a>
        </div>
    `);
});

// Dashboard Route
app.get("/dashboard", (req, res) => {

    let tableRows = bmiRecords.map(record => `
        <tr>
            <td>${record.name}</td>
            <td>${record.height}</td>
            <td>${record.weight}</td>
            <td>${record.bmi}</td>
            <td>${record.category}</td>
        </tr>
    `).join("");

    res.send(`
        <link rel="stylesheet" href="/style.css">
        <div class="container">
            <h1>BMI Dashboard</h1>
            <table border="1" width="100%">
                <tr>
                    <th>Name</th>
                    <th>Height (cm)</th>
                    <th>Weight (kg)</th>
                    <th>BMI</th>
                    <th>Category</th>
                </tr>
                ${tableRows}
            </table>
            <br>
            <a href="/" class="btn">Back to Calculator</a>
        </div>
    `);
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

// PostgreSQL connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL
        ? { rejectUnauthorized: false }
        : false
});

app.use(express.json());
app.use(express.static("public"));

// Test server route
app.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Student Test App is running!"
    });
});

// Save student results
app.post("/save", async (req, res) => {
    try {
        const {
            name,
            question_attempted,
            student_score,
            missed
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Number.isInteger(question_attempted) ||
            !Number.isFinite(student_score) ||
            !Number.isInteger(missed) ||
            question_attempted < 0 ||
            student_score < 0 ||
            missed < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid student result."
            });
        }

        await pool.query(
            `INSERT INTO student_results
            (name, question_attempted, student_score, missed)
            VALUES ($1, $2, $3, $4)`,
            [name.trim(), question_attempted, student_score, missed]
        );

        res.json({
            success: true,
            message: "Student result saved successfully!"
        });

    } catch (error) {
        console.error("Save error:", error);

        res.status(500).json({
            success: false,
            message: "Could not save student result."
        });
    }
});

app.listen(PORT, () => {
    console.log(`Student Test App running on port ${PORT}`);
});

const express = require("express");
const bodyParser = require("body-parser");
const cors = require('cors');
const dbClient = require("./dbConnection");

let app = express();

// Middleware to parse JSON and URL-encoded data
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Enable CORS. Set CORS_ORIGIN to a comma-separated list or a single origin to restrict.
// Default is '*' (allow all origins) which is useful for local dev. For production set CORS_ORIGIN.
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin }));

const PORT = process.env.PORT || 3001;

// Root
app.get("/", (req, res) => {
    res.json({ status: "Backend server is up now" });
});

// Health check
app.get("/api/health-check", (req, res) => {
    res.status(200).json({ status: "Server is up now." });
});

// Register route - insert a customer document into MongoDB
app.post("/api/register", async (req, res) => {
    try {
        const { name, mobile, emailId, password } = req.body;
        console.log(req.body)

        if (!name || !mobile || !emailId || !password) {
            return res.status(400).json({ error: 'Missing required fields: name, mobile, emailId, password' });
        }

        let database;
        try {
            database = dbClient.getDB();
        } catch (err) {
            console.warn('DB not connected when handling register:', err.message);
            return res.status(503).json({ error: 'Database not connected' });
        }

        const customers = database.collection('customers');
        const doc = { name, mobile, emailId, password, createdAt: new Date() };
        const result = await customers.insertOne(doc);

        return res.status(201).json({ status: 'created', id: result.insertedId });
    } catch (err) {
        console.error('Error in /api/register:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

app.get("/api/customer", (req, res) => {
    res.json({
        status: "data received",
        data: {
            name: "Abhilash Pandey",
            Address: "Bengaluru"
        }
    });
});

// Initialize DB (non-blocking) and start server
(async function init() {
    try {
        await dbClient.connectDB();
    } catch (err) {
        console.warn('Continuing without DB connection. Register will return 503 until DB is available.');
    }

    app.listen(PORT, () => {
        console.log(`Backend server running: http://localhost:${PORT}`);
    });
})();


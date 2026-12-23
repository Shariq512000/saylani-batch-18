import express from "express";
import "dotenv/config";
import emailQueue from "./queues/emailQueue.js";


const app = express();

app.use(express.json());

// Add email job
app.post("/send-email", async (req, res) => {

    try {

        const { email, subject, message } = req.body;

        if (!email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Add job to queue
        const job = await emailQueue.add("sendEmail", {
            email,
            subject,
            message
        }, { delay: 5000 });

        res.status(202).json({
            success: true,
            message: "Email job added to queue",
            jobId: job.id
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
});

app.listen(process.env.PORT || 5000, () => {
    console.log("Server running on port 5000");
});
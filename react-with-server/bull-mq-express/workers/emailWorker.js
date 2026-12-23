import { Worker } from "bullmq";
import connection from "../config/redis.js";

const emailWorker = new Worker(
    "emailQueue",

    async (job) => {

        console.log(job.name);
        console.log("Processing job:", job.id);

        const { email, subject, message } = job.data;

        // Simulate email sending
        console.log("Sending email...");
        console.log("To:", email);
        console.log("Subject:", subject);
        console.log("Message:", message);

        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 3000));

        console.log("Email sent successfully!");

        return {
            success: true,
            email
        };
    },

    {
        connection,
        concurrency: 5
    }
);

// Job completed
emailWorker.on("completed", (job, result) => {

    console.log("Job completed:", job.id);
    console.log("Result:", result);

});

// Job failed
emailWorker.on("failed", (job, error) => {

    console.log("Job failed:", job?.id);
    console.log("Error:", error.message);

});

console.log("Email worker started...");
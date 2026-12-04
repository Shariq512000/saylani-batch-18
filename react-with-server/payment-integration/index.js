import express from "express";
import cors from "cors";
import Stripe from "stripe";
import "dotenv/config"
import path from "path";
import { Resend } from 'resend';

const port = 5000
const app = express();

const resend = new Resend(process.env.RESEND_API_KEY);

app.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    (req, res) => {

        const signature = req.headers["stripe-signature"];

        let event;

        try {

            event = stripe.webhooks.constructEvent(
                req.body,
                signature,
                process.env.STRIPE_WEBHOOK_SECRET
            );

        } catch (error) {

            console.error("Webhook signature error:", error.message);

            return res.status(400).send(
                `Webhook Error: ${error.message}`
            );
        }

        // Handle successful checkout
        if (event.type === "checkout.session.completed") {

            const session = event.data.object;

            console.log("Payment successful!");
            console.log("Session ID:", session.id);
            console.log("Customer Email:", session.customer_details?.email);
            console.log("Payment Status:", session.payment_status);
            console.log("Amount:", session.amount_total / 100);
            const amount = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: session.currency.toUpperCase()
            }).format(session.amount_total / 100);
            const customerName =
                session.customer_details?.name || "Customer";

            const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Confirmation</title>
</head>

<body style="
    margin: 0;
    padding: 0;
    background-color: #f4f6f9;
    font-family: Arial, sans-serif;
">

    <div style="
        max-width: 600px;
        margin: 30px auto;
        background: #ffffff;
        border-radius: 12px;
        overflow: hidden;
    ">

        <!-- Header -->
        <div style="
            background: #2563eb;
            padding: 30px;
            text-align: center;
            color: white;
        ">
            <h1 style="margin: 0;">
                Payment Successful!
            </h1>
            <p style="margin-bottom: 0;">
                Thank you for your purchase.
            </p>
        </div>

        <!-- Content -->
        <div style="padding: 30px;">

            <h2 style="color: #333;">
                Hello ${customerName},
            </h2>

            <p style="color: #666; line-height: 1.6;">
                Your payment has been successfully received.
                We appreciate your order!
            </p>

            <!-- Payment Details -->
            <div style="
                background: #f8fafc;
                padding: 20px;
                border-radius: 8px;
                margin-top: 25px;
            ">

                <h3 style="margin-top: 0; color: #333;">
                    Payment Details
                </h3>

                <p>
                    <strong>Session ID:</strong><br>
                    ${session.id}
                </p>

                <p>
                    <strong>Customer Email:</strong><br>
                    ${session.customer_details?.email || "N/A"}
                </p>

                <p>
                    <strong>Payment Status:</strong>
                    <span style="color: #16a34a;">
                        Paid
                    </span>
                </p>

                <p>
                    <strong>Total Amount:</strong>
                    <span style="color: #2563eb; font-size: 20px;">
                        ${amount}
                    </span>
                </p>

            </div>

            <p style="
                color: #666;
                margin-top: 25px;
                line-height: 1.6;
            ">
                We will notify you when your order is ready.
                Thank you for shopping with us!
            </p>

            <p style="color: #333;">
                Best Regards,<br>
                <strong>Your E-commerce Team</strong>
            </p>

        </div>

        <!-- Footer -->
        <div style="
            background: #f1f5f9;
            padding: 20px;
            text-align: center;
            color: #777;
            font-size: 13px;
        ">
            <p>
                This is an automated payment confirmation email.
            </p>

            <p>
                © 2026 Your Store. All rights reserved.
            </p>
        </div>

    </div>

</body>
</html>
`
            resend.emails.send({
                from: 'onboarding@resend.dev',
                to: "nonactivefollowers@gmail.com",
                subject: 'Payment Success',
                // html: `<p>The Otp is ${otp}</p>`
                html: html
            });
            // TODO: Update PostgreSQL order status to paid
        }

        res.json({ received: true });
    }
);

const stripe = new Stripe(
    process.env.STRIPE_SECRET_KEY
);

app.use(cors({ origin: ["http://localhost:3000", "*"] }))

// app.get("/", (req, res) => {
//     res.send("Hello World!")
// })


app.post("/create-checkout-session", async (req, res) => {
    try {

        const orders = [
            {
                id: 1,
                name: "Laptop",
                price: 500,
                image: "https://static.webx.pk/files/87161/Images/czone-20260604090402-87161-0-040626090420424.webp",
                quantity: 1
            },
            {
                id: 2,
                name: "Mouse",
                price: 25,
                image: "https://m.media-amazon.com/images/I/71wmqcvgKVL.jpg",
                quantity: 2
            }
        ]

        const lineItems = orders.map((product) => ({
            price_data: {
                currency: "usd",

                product_data: {
                    name: product.name,

                    images: [
                        product.image
                    ]
                },

                unit_amount: Math.round(
                    Number(product.price) * 100
                )
            },

            quantity: product.quantity
        }));


        const session = await stripe.checkout.sessions.create({

            mode: "payment",

            line_items: lineItems,

            success_url:
                `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,

            cancel_url:
                `${process.env.CLIENT_URL}/cancel`

        });

        res.status(200).send({
            success: true,
            url: session.url
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Payment session creation failed"
        });

    }
});

const __dirname = path.resolve();
const __frontend = path.join(__dirname, './web/build')
app.use('/', express.static(__frontend))
app.use("/*splat", express.static(__frontend))

app.listen(port, () => {
    console.log(`Server is running on port: ${port}`)
})
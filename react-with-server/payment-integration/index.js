import express from "express";
import cors from "cors";
import Stripe from "stripe";
import "dotenv/config"

const port = 5000
const app = express();

const stripe = new Stripe(
    process.env.STRIPE_SECRET_KEY
);

app.use(cors({ origin: ["http://localhost:3000", "*"] }))

app.get("/", (req, res) => {
    res.send("Hello World!")
})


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

        res.status(200).json({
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



app.listen(port, () => {
    console.log(`Server is running on port: ${port}`)
})
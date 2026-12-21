import express from "express";
import redisClient from "./redis.js";
import rateLimiter from "./middleware/rateLimiter.js";

const app = express();

let allProducts = ["a1", "a2", "a3", "a4"] // database

app.use(rateLimiter())

app.get("/", async (req, res) => {
    // redisClient.del("products:all")
    const requests = await redisClient.incr("requests");
    res.send("App is running");
})

app.get("/request", async (req, res) => {
    // redisClient.del("products:all")
    const requests = await redisClient.get("requests");
    res.send({ totalRequest: requests });
})

//set,get,del,exist

app.get("/products", async (req, res) => {

    const chachedProducts = await redisClient.get("products:all"); //products:page1

    if (chachedProducts) {
        res.send({ message: "Products Found", source: "redis", products: JSON.parse(chachedProducts) })
    } else {
        /// database se get kro
        redisClient.set("products:all", JSON.stringify(allProducts), { EX: 60 })
        res.send({ message: "Products Found", source: "database", products: allProducts })
    }
})

app.listen(5000, () => {
    console.log("App is Running")
})
import redisClient from "../redis.js";

// const rateLimiter = (limit, windowSeconds, prefix) => {
//     return async (req, res, next) => {
//         try {
//             const key = `${prefix}:${req.ip}`;

//             const requests = await redisClient.incr(key);

//             if (requests === 1) {
//                 await redisClient.expire(key, windowSeconds);
//             }

//             if (requests > limit) {
//                 return res.status(429).json({
//                     success: false,
//                     message: 'Rate limit exceeded'
//                 });
//             }

//             next();

//         } catch (error) {
//             next(error);
//         }
//     };
// };

const rateLimiter = (limit = 5, windowSeconds = 10) => {
    return async (req, res, next) => {
        try {
            const key = `${req.ip}`; // 10

            const requests = await redisClient.incr(key); // increament // {10: 1}

            if (requests === 1) {
                await redisClient.expire(key, windowSeconds);
            }

            if (requests > limit) {
                return res.status(429).json({
                    success: false,
                    message: 'Rate limit exceeded'
                });
            }

            next();

        } catch (error) {
            next(error);
        }
    };
};

export default rateLimiter;
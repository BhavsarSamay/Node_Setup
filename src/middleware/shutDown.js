import redisClient from "../config/redis.js";

async function shutdownGracefully(exitCode = 0) {
    console.log("Shutting down gracefully...");
    try {
        if (redisClient?.quit) {
            await redisClient.quit();
            console.log("Redis connection closed.");
        }
    } catch (err) {
        console.error("Error closing Redis:", err.message);
    } finally {
        process.exit(exitCode);
    }
}

export default shutdownGracefully;

const redisClient = require("../config/redis");

const cacheMiddleware = (moduleName = "general", ttl = 60) => {
    return async (req, res, next) => {
        try {
            if (req.method !== "GET") return next();

            const userId = req.userData ? req.userData._id.toString() : "guest";
            const key = `cache:${userId}:${moduleName}:${req.originalUrl}`;
            console.log("Cache Key:", key);

            const cachedData = await redisClient.get(key);
            if (cachedData) {
                console.log("✅ Cache HIT:", key);
                return res.json(JSON.parse(cachedData));
            }

            const originalJson = res.json.bind(res);
            res.json = (data) => {
                console.log("⚡ Cache MISS:", key);
                redisClient.setEx(key, ttl, JSON.stringify(data));
                return originalJson(data);
            };

            next();
        } catch (err) {
            console.error("Redis Cache Middleware Error:", err);
            next();
        }
    };
};

// Helper to clear cache
cacheMiddleware.clearCache = async (userId = "", moduleName = "", url = "") => {
    try {
        if (userId && moduleName && url) {
            const key = `cache:${userId}:${moduleName}:${url}`;
            await redisClient.del(key);
            console.log("🗑 Cache cleared:", key);
        } else if (userId && moduleName) {
            const pattern = `cache:${userId}:${moduleName}:*`;
            const keys = await redisClient.keys(pattern);
            if (keys.length > 0) await redisClient.del(keys);
            console.log(`🗑 All cache for module '${moduleName}' of user '${userId}' cleared`);
        } else if (userId) {
            const pattern = `cache:${userId}:*`;
            const keys = await redisClient.keys(pattern);
            if (keys.length > 0) await redisClient.del(keys);
            console.log("🗑 All cache cleared for user:", userId);
        } else {
            const keys = await redisClient.keys("cache:*");
            if (keys.length > 0) await redisClient.del(keys);
            console.log("🗑 Entire cache cleared");
        }
    } catch (err) { 
        console.error("Error clearing cache:", err);
    }
};

module.exports = cacheMiddleware;

const redis = require("redis");

const client = redis.createClient({
  url: "redis://127.0.0.1:6379" // default host and port
});

client.on("error", (err) => console.error("Redis Client Error", err));

client.connect(); // For redis v4+

module.exports = client;

const express = require("express");
const errorHandler = require("./middleware/errorHandler");
const connectionDb = require("./config/dbConnection");
const dotenv = require("dotenv").config();

const rateLimit = require('express-rate-limit');
const requestLogger = require("./middleware/requestLogger");

const {
  redisClient,
  connectRedis
} = require('./config/redis');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 15, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests, please try again later.'
});


connectionDb();
connectRedis();
const app = express();
app.use(limiter);

const PORT = process.env.PORT || 5000;

app.use(requestLogger);
app.use(express.json());
app.use("/api/contact", require("./routes/contactRouter"));
app.use("/api/user", require("./routes/userRouter"));
app.use(errorHandler);




// Test Redis connection with TTL
app.get('/redis-test', async (req, res) => {
  try {
    // Store key with 30 seconds expiration
    await redisClient.set(
      'test:key',
      'Hello Redis Cloud',
      { EX: 10 }
    );

    const value = await redisClient.get('test:key');

    // Check remaining TTL
    const ttl = await redisClient.ttl('test:key');

    res.json({
      success: true,
      message: value,
      remainingTTL: ttl
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});



app.listen(PORT, () => {
  console.log(`server runing on port ${PORT}`);
});

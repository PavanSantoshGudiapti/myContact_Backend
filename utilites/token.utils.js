const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { randomUUID } = require("crypto");
const bcrypt = require("bcrypt");

function generateAccessToken(password, user) {

    
    console.log("user details 2", password, user.password)
    if (user && (bcrypt.compare(password, user.password))) {
        return jwt.sign(
            {
                user: {
                    userName: user.userName,
                    email: user.email,
                    id: user.id,
                },
            },
            process.env.ACCESS_TOKEN_SECERT,
            { expiresIn: "15m" }
        );
    } else {
        res.status(401);
        throw new Error("email or password not vaild");
    }
}

function generateRefreshToken(userId, sessionId) {

    const jti = randomUUID();

    const token = jwt.sign(
        {
            sub: userId,
            sid: sessionId,
            jti,
            tokenUse: "refresh"
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d"
        }
    );

    return token;
}

function hashToken(token) {

    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    hashToken
};
const jwt = require("jsonwebtoken");

const JWT_SECRET = "rugoma_global_tech_jwt_secret_2024";

function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ status: "error", message: "Access denied. No token provided." });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ status: "error", message: "Invalid or expired token." });
        }
        req.user = user;
        next();
    });
}

function generateToken(user) {
    return jwt.sign(
        { userId: user.userId, username: user.username },
        JWT_SECRET,
        { expiresIn: "24h" }
    );
}

module.exports = { authenticateToken, generateToken };

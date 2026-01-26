const jwt = require("jsonwebtoken");

function authenticateJWT(req, res, next) {
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");

    if (type !== "Bearer" || !token) {
        return res.status(401).json({error: "Unauthorized", message: "Missing Bearer token"});
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = payload;
        next();
    } catch (e) {
        return res.status(401).json({error: "Unauthorized", message: "Invalid token"});
    }
}

module.exports = {authenticateJWT};

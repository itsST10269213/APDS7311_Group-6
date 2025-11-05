import jwt from "jsonwebtoken";

const checkauth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ message: "Auth failed: No token provided" });
        }

        const token = authHeader.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Auth failed: Invalid token" });

        const secret = process.env.JWT_SECRET || "this_secret_should_be_longer_than_it_is";
        const decodedToken = jwt.verify(token, secret);

        req.userData = decodedToken;
        next();
    } catch (error) {
        res.status(401).json({ message: "Token invalid" });
    }
};

export default checkauth;

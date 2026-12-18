const JWT = require("jsonwebtoken");

const secret = "I@mIR0nM@n";

/** Sign a JWT containing the authenticated user's public session claims. */
function createTokenForUser(user) {
    const payload = {
        _id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        role: user.role,
    };
    const token = JWT.sign(payload, secret);
    return token;
}

/** Verify a JWT and return its decoded payload. */
function validateToken(token) {
    const payload = JWT.verify(token, secret);
    return payload;
}

module.exports = {
    createTokenForUser,
    validateToken,
};

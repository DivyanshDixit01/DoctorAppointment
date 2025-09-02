import jwt from "jsonwebtoken";

const authAdmin = async (req, res, next) => {
  try {
    const { atoken } = req.headers;

    if (!atoken) {
      return res.json({ success: false, message: "No token provided" });
    }

    const decoded = jwt.verify(atoken, process.env.JWT_SECRET);

    if (decoded.email !== process.env.ADMIN_EMAIL) {
      return res.json({ success: false, message: "Not authorized" });
    }

    req.admin = decoded;

    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    return res.json({ success: false, message: error.message });
  }
};

export default authAdmin;
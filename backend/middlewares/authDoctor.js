import jwt from "jsonwebtoken";

const authDoctor = async (req, res, next) => {
  try {
    const { dtoken } = req.headers;

    if (!dtoken) {
      return res.json({ success: false, message: "No token provided" });
    }

    const decoded = jwt.verify(dtoken, process.env.JWT_SECRET);
    
  
    req.docId = decoded.id;
    next();
    
  } catch (error) {
    console.error("Auth error:", error);
    return res.json({ success: false, message: "Invalid or expired token" });
  }
};

export default authDoctor;
import validator from "validator";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import userModel from "../models/userModel.js";

const addDoctor = async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, about, fees, address } = req.body;
    const imageFile = req.file;

    if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address) {
      return res.status(400).json({ success: false, message: "Please fill in all fields." });
    }

    if (!imageFile) {
      return res.status(400).json({ success: false, message: "Please upload a doctor's image." });
    }

    if (!imageFile.mimetype.startsWith('image/')) {
      return res.status(400).json({ success: false, message: "Please upload a valid image file." });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email." });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters long." });
    }

    const existingDoctor = await doctorModel.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ success: false, message: "Doctor with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    try {
      const imageUpload = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "doctors",
            resource_type: "image",
          },
          (error, result) => {
            if (error) {
              console.error('Cloudinary upload error:', error);
              reject(error);
            } else {
              resolve(result);
            }
          }
        );

        uploadStream.write(imageFile.buffer);
        uploadStream.end();
      });

      const imageUrl = imageUpload.secure_url;

      let addressData;
      try {
        addressData = typeof address === 'string' ? JSON.parse(address) : address;
      } catch (error) {
        addressData = { address1: address, address2: '' };
      }

      const doctorData = {
        name,
        email,
        password: hashedPassword,
        speciality,
        degree,
        experience,
        about,
        fees: Number(fees),
        address: addressData,
        image: imageUrl,
        date: Date.now(),
      };

      const newDoctor = new doctorModel(doctorData);
      await newDoctor.save();

      return res.status(201).json({ 
        success: true, 
        message: "Doctor added successfully.",
        doctor: {
          id: newDoctor._id,
          name: newDoctor.name,
          email: newDoctor.email,
          speciality: newDoctor.speciality
        }
      });

    } catch (uploadError) {
      console.error('Image upload process error:', uploadError);
      return res.status(500).json({ 
        success: false, 
        message: "Failed to upload image. Please try again with a different image." 
      });
    }

  } catch (error) {
    console.error("Add doctor error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error." 
    });
  }
};

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
  
    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const token = jwt.sign({ email }, process.env.JWT_SECRET, {
        expiresIn: "15d",
      });
      return res.json({
        success: true,
        message: "Login successful.",
        token,
      });
    } else {
      return res.json({ success: false, message: "Invalid credentials." });
    }
  } catch (error) {
    console.error("Login admin error:", error);
    return res.json({ success: false, message: "Internal server error." });
  }
};

const allDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find().select("-password");
    res.json({ success: true, doctors });
  } catch (error) {
    console.error(error);
    return res.json({ success: false, message: "Internal server error." });
  }
};

export const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({});
    res.json({ success: true, appointments });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

const appointmentCancel = async (req, res) => {
  try {
     
    const {appointmentId}  = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId)

    

    await appointmentModel.findByIdAndUpdate(appointmentId,{cancelled:true})

    const {docId, slotDate, slotTime } = appointmentData

    const doctorData = await doctorModel.findById(docId)

    let slots_booked = doctorData.slots_booked

    slots_booked[slotDate] =slots_booked[slotDate].filter(e =>e !== slotTime)
      
   await doctorModel.findByIdAndUpdate(docId,{slots_booked})
  
   res.json({success:true,message:'Appointment Cancelled'})

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const adminDashboard = async(req,res) => {
  try {
    console.log('Admin dashboard request received');
    
    const doctors = await doctorModel.find({}).catch(err => {
      console.error('Doctor fetch error:', err);
      throw new Error('Failed to fetch doctors');
    });
    
    const users = await userModel.find({}).catch(err => {
      console.error('User fetch error:', err);
      throw new Error('Failed to fetch users');
    });
    
    const appointments = await appointmentModel.find({})
      .sort({ createdAt: -1 })
      .catch(err => {
        console.error('Appointment fetch error:', err);
        throw new Error('Failed to fetch appointments');
      });
    
    const dashData = {
      doctors: doctors.length,
      appointments: appointments.length,
      patients: users.length,
      latestAppointments: appointments.slice(0, 5)
    };
    
    console.log('Dashboard data prepared:', dashData);
    res.json({ success: true, dashData });
    
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Internal server error' 
    });
  }
};

export { addDoctor, loginAdmin, allDoctors, appointmentCancel, adminDashboard };
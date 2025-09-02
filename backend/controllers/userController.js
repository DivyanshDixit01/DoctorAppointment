import validator from 'validator'
import bcrypt from 'bcryptjs'   // ✅ correct
import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'
import { v2 as cloudinary } from 'cloudinary'
import { Readable } from "stream";
import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appointmentModel.js'
import Razorpay from 'razorpay'
import crypto from 'crypto';

const registerUser = async (req, res) => {

    try {
        const { name, email, password } = req.body
        if (!name || !email || !password) {
            return res.json({ success: false, message: "All fields are required" })
        }
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Invalid email format" })
        }

        if (password.length < 6) {
            return res.json({ success: false, message: "Weak password. Password must be at least 6 characters long and include a mix of letters, numbers, and symbols." })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const userData = {
            name,
            email,
            password: hashedPassword
        }

        const newUser = new userModel(userData)
        const user = await newUser.save()

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.json({ success: true, token })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body
        const user = await userModel.findOne({ email })

        if (!user) {
            res.json({ success: false, message: "User not found" })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (isMatch) {
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const getProfile = async (req, res) => {

    try {

        const userId = req.user.id;  
        const userData = await userModel.findById(userId).select('-password');

        res.json({ success: true, userData });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, address, dob, gender } = req.body;
    const imageFile = req.file;

    if (!userId) {
      return res.json({ success: false, message: "Missing userId" });
    }

    if (!name || !phone || !dob || !gender) {
      return res.json({ success: false, message: "Data Missing" });
    }


    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      {
        name,
        phone,
        address: JSON.parse(address),
        dob,
        gender,
      },
      { new: true }
    );

    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      const imageURL = imageUpload.secure_url;

      updatedUser.image = imageURL;
      await updatedUser.save();
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const bookAppointment = async(req,res) => {
 
  try {
   const userId = req.user.id; 
   const { docId , slotDate, slotTime}= req.body;

   const docData = await doctorModel.findById(docId).select('-password')

if(!docData.available){
  return res.json({success:false,message:'Doctor not available'});
}

let slots_booked = docData.slots_booked

if(slots_booked[slotDate]){
  if(slots_booked[slotDate].includes(slotTime)){
    return res.json({success:false,message:'Slot not available'});
  }else{
    slots_booked[slotDate].push(slotTime)
  }
}else{
  slots_booked[slotDate] = []
  slots_booked[slotDate].push(slotTime)
}

 const userData = await userModel.findById(userId).select('-password')

 delete docData.slots_booked

 const appointmentData = {
  userId,
  docId,
  userData,
  docData,
  amount:docData.fees,
  slotTime,
  slotDate,
  date:Date.now()
 }

 const newAppointment = new appointmentModel(appointmentData)
 await newAppointment.save()

 await doctorModel.findByIdAndUpdate(docId,{slots_booked})
 res.json({success:true,message:'Appointment Booked'})
  } catch (error) {
    console.log(error)
     res.json({success:false,message:error.message})
  }

}

const listAppointment = async (req, res) => {
  try {
    const userId = req.user.id;

    const appointments = await appointmentModel
      .find({ userId })
      
    res.json({ success: true, appointments });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
}

const cancelAppointment = async (req, res) => {
  try {
     const userId = req.user.id;
    const {appointmentId}  = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId)

    if(appointmentData.userId !== userId){
      return res.json({success:false,message:'Unauthorized action'})
    }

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


const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const paymentRazorpay = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData || appointmentData.cancelled) {
      return res.json({ success: false, message: "Appointment Cancelled or not found" });
    }

    const options = {
      amount: appointmentData.amount * 100,
      currency: process.env.CURRENCY || 'INR',
      receipt: appointmentId.toString(), 
    };
    
    const order = await razorpayInstance.orders.create(options);
    res.json({ success: true, order });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};


const verifyRazorpay = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
  
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = hmac.digest('hex');
    
    if (generatedSignature === razorpay_signature) {
       try {
        const order = await razorpayInstance.orders.fetch(razorpay_order_id);
        const appointmentId = order.receipt; 
        await appointmentModel.findByIdAndUpdate(appointmentId, { payment: true });
        res.json({ success: true, message: 'Payment Successful' });
      } catch (orderError) {
        console.error('Error fetching order:', orderError);
        res.json({ success: false, message: 'Could not verify payment' });
      }
    } else {
      res.json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};



export { registerUser, loginUser, getProfile, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpay  }
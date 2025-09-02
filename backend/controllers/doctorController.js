import doctorModel from "../models/doctorModel.js";
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import appointmentModel from "../models/appointmentModel.js";

const changeAvailability = async (req, res) => {
  try {
    const { docId } = req.body;
   
    if (!docId) {
      return res.json({ success: false, message: "Doctor ID is required" });
    }
    
    const docData = await doctorModel.findById(docId);
    if (!docData) {
      return res.json({ success: false, message: "Doctor not found" });
    }
   
    docData.available = !docData.available;
    await docData.save();

    return res.json({
      success: true,
      message: `Doctor is now ${docData.available ? "Available" : "Unavailable"}`,
      doctor: docData,
    });
  } catch (error) {
    console.error("Error updating availability:", error);
    res.json({ success: false, message: "Error updating availability" });
  }
};

const doctorList = async(req, res) =>{
  try {
    const doctors = await doctorModel.find({}).select(['-password','-email']);
    res.json({success:true, doctors});
  } catch (error) {
    console.error( error);
    res.json({ success: false, message:error.message});
  }
}

const loginDoctor = async(req,res) =>{
  try {
    const {email,password} = req.body
    const doctor = await doctorModel.findOne({email})

    if(!doctor){
      return res.json({success:false,message:'Invaliod Credentials'})
    }
    const isMatch = await bcrypt.compare(password,doctor.password)

    if(isMatch){
      const token = jwt.sign({id:doctor._id},process.env.JWT_SECRET)

      res.json({success:true,token })
    }else{
      res.json({success:false,message:'Invalid Credentials'})
    }
  } catch (error) {
    console.log(error)
    res.json({success:false,message:error.message})
  }
}

const appointmentsDoctor = async(req, res) => {
  try{
    const docId = req.docId;
    const { status, date, cancelled } = req.query; 
    
    let query = { docId: docId };
    
    if (cancelled === 'true') {
      query.cancelled = true;
    } else if (cancelled === 'false') {
      query.cancelled = false;
    }
    
    if (status === 'completed') {
      query.isCompleted = true;
    } else if (status === 'scheduled') {
      query.isCompleted = false;
      query.cancelled = false;
    }
    
    
    if (date) {
      query.slotDate = date;
    }
    
    const appointments = await appointmentModel.find(query)
      .sort({ date: -1, slotDate: -1, slotTime: -1 });

    res.json({
      success: true, 
      appointments,
      count: appointments.length,
      filters: { status, date, cancelled }
    });
  }
  catch (error) { 
    console.log("Error in appointmentsDoctor:", error); 
    res.status(500).json({ 
      success: false, 
      message: "Error fetching appointments"
    }); 
  } 
}

const appointmentComplete = async(req,res) =>{
  try {
    const{appointmentId} = req.body
    const docId = req.docId;
    const appointmentsData = await appointmentModel.findById(appointmentId)

    if(appointmentsData && appointmentsData.docId === docId){
      await appointmentModel.findByIdAndUpdate(appointmentId,{isCompleted:true})
      return res.json({success:true,message:'Appointment Completed'})
    }else{
     return res.json({success:false,message:'Mark Failed'})
    }
  } catch (error) {
    console.log(error)
    res.json({success:false, message:error.message})
  }
}

const appointmentCancel = async(req,res) =>{
  try {
    const{appointmentId} = req.body
    const docId = req.docId;
    const appointmentsData = await appointmentModel.findById(appointmentId)

    if(appointmentsData && appointmentsData.docId === docId){
      await appointmentModel.findByIdAndUpdate(appointmentId,{cancelled:true})
      return res.json({success:true,message:'Appointment Cancelled'})
    }else{
     return res.json({success:false,message:'Cancellation Failed'})
    }
  } catch (error) {
    console.log(error)
    res.json({success:false, message:error.message})
  }
}

const doctorDashboard = async(req,res) =>{
  try {
    const docId = req.docId;
    const appointments = await appointmentModel.find({docId})

    let earnings = 0
    appointments.map((item) =>{
      if(item.isCompleted || item.payment){
        earnings += item.amount;
      }
    })

    let patients = []

    appointments.map((item) =>{
      if(!patients.includes(item.userId)){
        patients.push(item.userId)
      }
    })

  const dashData = {
    earnings,
    appointments:appointments.length,
    patients: patients.length,
    latestAppointments: appointments.reverse().slice(0,5)
  }
res.json({success:true,dashData})

  } catch (error) {
   console.log(error)
    res.json({success:false, message:error.message}) 
  }
}

const doctorProfile = async(req,res) =>{
  try {
    const docId = req.docId;
    const profileData = await doctorModel.findById(docId).select('-password')
   
    res.json({success:true,profileData})

  } catch (error) {
     console.log(error)
    res.json({success:false, message:error.message})
  }
}

const updateDoctorProfile = async(req,res) =>{
  try {
    const docId = req.docId;
    const { fees, address, available} = req.body
    await doctorModel.findByIdAndUpdate(docId,{fees,address,available})

    res.json({success:true,message:'Profile Updated'})
  } catch (error) {
    console.log(error)
    res.json({success:false, message:error.message})
  }
}

export { 
  changeAvailability, doctorList,
   loginDoctor, appointmentsDoctor ,
    appointmentComplete , appointmentCancel, 
    doctorDashboard , doctorProfile,
  updateDoctorProfile  
  };
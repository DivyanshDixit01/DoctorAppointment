import express from 'express';
import multer from 'multer';
import { bookAppointment, cancelAppointment,verifyRazorpay, getProfile, listAppointment, loginUser, paymentRazorpay, registerUser, updateProfile } from '../controllers/userController.js';
import authUser from '../middlewares/authUser.js';
//import { upload } from '../middlewares/multer.js';

const upload = multer({ dest: "uploads/" });

const userRouter = express.Router();
 
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.get('/get-profile', authUser, getProfile);
userRouter.post('/update-profile', authUser, upload.single('image'), updateProfile);
userRouter.post('/book-appointment', authUser, bookAppointment)
userRouter.get('/appointments',authUser,listAppointment)
userRouter.post('/cancel-appointment',authUser, cancelAppointment)
userRouter.post('/payment-razorpay',authUser, paymentRazorpay)
userRouter.post('/verifyRazorPay',authUser, verifyRazorpay)

export default userRouter;
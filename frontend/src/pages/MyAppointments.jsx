import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const MyAppointments = () => {
  const { backendUrl, token, getDoctorsData } = useContext(AppContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const slotDateFormat = (slotDate) => {
    if (!slotDate) return 'Date not specified';
    
    const dateArray = slotDate.split('_');
    if (dateArray.length < 3) return slotDate;
    
    return dateArray[0] + " " + months[Number(dateArray[1]) - 1] + " " + dateArray[2];
  };

  const convertMongoStringToObject = (str, fallback = {}) => {
    if (typeof str !== 'string') return str || fallback;
    if (str.trim() === '') return fallback;
    
    try {
      let convertedStr = str
        .replace(/new ObjectId\((["'])(.*?)\1\)/g, '"$2"')
        .replace(/ObjectId\((["'])(.*?)\1\)/g, '"$2"')
        .replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      
      return JSON.parse(convertedStr);
    } catch (error) {
      console.error('Failed to convert MongoDB string:', error);
      
      try {
        const nameMatch = str.match(/name\s*:\s*['"]([^'"]+)['"]/);
        const specialityMatch = str.match(/speciality\s*:\s*['"]([^'"]+)['"]/);
        const imageMatch = str.match(/image\s*:\s*['"]([^'"]+)['"]/);
        
        return {
          name: nameMatch ? nameMatch[1] : 'Unknown Doctor',
          speciality: specialityMatch ? specialityMatch[1] : 'General Practitioner',
          image: imageMatch ? imageMatch[1] : '',
          address: {}
        };
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError);
        return fallback;
      }
    }
  };

  const getUserAppointments = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${backendUrl}/api/user/appointments`, { 
        headers: { token } 
      });
      
      if (data.success) {
        const parsedAppointments = data.appointments.map(appointment => {
          try {
            return {
              ...appointment,
              docData: convertMongoStringToObject(appointment.docData, {})
            };
          } catch (error) {
            console.error('Error parsing appointment:', error);
            return {
              ...appointment,
              docData: { name: 'Unknown Doctor', speciality: 'General Practitioner' }
            };
          }
        });
        
        setAppointments(parsedAppointments.reverse());
      } else {
        toast.error(data.message || 'Failed to fetch appointments');
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/cancel-appointment`,
        { appointmentId },
        { headers: { token } }
      );
      
      if (data.success) {
        toast.success(data.message);
        getUserAppointments();
        getDoctorsData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message || 'Something went wrong');
    }
  };

  const initPay = (order) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'Appointment Payment',
      description: 'Appointment Payment',
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        console.log(response);

        try {
          const { data } = await axios.post(
            `${backendUrl}/api/user/verifyRazorpay`,
            {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            },
            { headers: { token } }
          );
          
          if (data.success) {
            toast.success('Payment successful!');
            getUserAppointments();
          } else {
            toast.error(data.message || 'Payment failed');
          }
        } catch (error) {
          console.log(error);
          toast.error(error.response?.data?.message || error.message); 
        }
      },
      theme: {
        color: '#3399cc'
      }
    };
    
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const appointmentRazorpay = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/payment-razorpay`,
        { appointmentId },
        { headers: { token } }
      );
      
      if (data.success) {
        initPay(data.order);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    if (token) {
      getUserAppointments();
    }
  }, [token]);

  if (loading) {
    return (
      <div>
        <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>My Appointments</p>
        <div className="flex justify-center items-center h-40">
          <p className="text-gray-500">Loading appointments...</p>
        </div>
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div>
        <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>My Appointments</p>
        <div className="flex justify-center items-center h-40">
          <p className="text-gray-500">No appointments found</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>My Appointments</p>
      <div>
        {appointments.slice(0, 10).map((item, index) => {
          const docData = item.docData || {};
          const address = docData.address || {};
          
          return (
            <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr_1fr] gap-4 py-4 border-b" key={item._id || index}>
              <div className="flex justify-center md:justify-start">
                <img 
                  className='w-32 h-32 object-cover bg-indigo-50 rounded' 
                  src={docData.image} 
                  alt={docData.name || 'Doctor'} 
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/128x128?text=No+Image';
                  }}
                />
              </div>
              <div className='flex-1 text-sm text-zinc-600'>
                <p className='text-neutral-800 font-semibold'>{docData.name || 'Unknown Doctor'}</p>
                <p>{docData.speciality || 'General Practitioner'}</p>
                <p className='text-zinc-800 font-medium mt-2'>Address:</p>
                <p className='text-xs'>{address.address1 || 'Address not specified'}</p>
                <p className='text-xs'>{address.address2 || ''}</p>
                <p className='text-xs mt-2'>
                  <span className='text-sm text-neutral-700 font-medium'>Date & Time: </span>
                  {slotDateFormat(item.slotDate)} | {item.slotTime || 'Time not specified'}
                </p>
              </div>
              <div className='flex flex-col gap-2 justify-center items-center md:items-end'>
                {!item.cancelled && item.payment && !item.isCompleted && (
                  <button className='w-full md:w-48 py-2 border rounded text-stone-500 bg-indigo-50' disabled>
                    Paid
                  </button>
                )}
                {!item.cancelled && !item.payment && !item.isCompleted && (
                  <button 
                    onClick={() => appointmentRazorpay(item._id)} 
                    className='w-full md:w-48 py-2 border rounded text-center text-white bg-blue-600 hover:bg-blue-700 transition-all duration-300'
                  >
                    Pay Online
                  </button>
                )}
                
                {!item.cancelled && !item.isCompleted && (
                  <button 
                    onClick={() => cancelAppointment(item._id)} 
                    className='w-full md:w-48 py-2 border border-red-500 rounded text-center text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300'
                  >
                    Cancel Appointment
                  </button>
                )}
                
                {item.cancelled && !item.isCompleted && (
                  <button className='w-full md:w-48 py-2 border border-red-500 rounded text-red-500' disabled>
                    Appointment Cancelled
                  </button>
                )}
                {item.isCompleted && (
                  <button className='w-full md:w-48 py-2 border border-green-500 rounded text-green-500' disabled>
                    Completed
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyAppointments;
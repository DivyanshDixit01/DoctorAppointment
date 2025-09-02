import { useState, useCallback, useRef } from "react";
import axios from "axios";
import { AdminContext } from "./AdminContext.jsx";
import { toast } from 'react-toastify';

export const AdminContextProvider = ({ children }) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [doctors, setDoctors] = useState([]);
  const [aToken, setAtoken] = useState(localStorage.getItem("aToken") || '');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const hasFetchedAppointments = useRef(false);
  const [dashData,setDashData] = useState(false)
  

  const getAllDoctors = useCallback(async () => {
    try {
      const { data } = await axios.post(backendUrl + '/api/admin/all-doctors', {}, {
        headers: { aToken }
      });
      if (data.success) {
        setDoctors(data.doctors);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }, [aToken, backendUrl]);

  
  const changeAvailability = async (docId) => {
    try {
      const { data } = await axios.post(backendUrl + '/api/admin/change-availability', { docId }, {
        headers: { aToken }
      });
      if (data.success) {
        toast.success(data.message);
        getAllDoctors();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getAllAppointments = useCallback(async (forceRefresh = false) => {
    if (!aToken || (hasFetchedAppointments.current && !forceRefresh)) return;
    
    setLoading(true);
    try {
      console.log(" Fetching appointments...");
      const { data } = await axios.get(backendUrl + '/api/admin/appointments', {
        headers: { aToken }
      });

      if (data.success) {
        setAppointments(data.appointments);
        hasFetchedAppointments.current = true;
        console.log(" Appointments fetched:", data.appointments.length);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(" Appointment fetch error:", error);
      if (error.response?.status !== 401) {
        toast.error(error.response?.data?.message || error.message);
      }
    } finally {
      setLoading(false);
    }
  }, [aToken, backendUrl]);

  const cancelAppointment = async(appointmentId) =>{

 try {
   
  const {data} = await axios.post(backendUrl+'/api/admin/cancel-appointment',{appointmentId},{headers:{aToken}})
  
  if(data.success){
  toast.success(data.message)
  getAllAppointments()
 }else{
  toast.error(data.message)
 }
 } catch (error) {
  toast.error(error.message)
 }

  }

 const getDashData = async() => {
  try {
    setLoading(true); 
    const {data} = await axios.get(backendUrl + '/api/admin/dashboard', {headers: {aToken}})
    if(data.success){
      setDashData(data.dashData);
      console.log('Dashboard data:', data.dashData);
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    console.error('Dashboard fetch error:', error);
    toast.error(error.response?.data?.message || error.message || 'Failed to fetch dashboard');
    
    setDashData({
      doctors: 0,
      appointments: 0,
      patients: 0,
      latestAppointments: []
    });
  } finally {
    setLoading(false); 
  }
}

  const value = { 
    aToken, 
    setAtoken,
    backendUrl,
    doctors,
    getAllDoctors,
    changeAvailability,
    appointments,
    setAppointments,
    getAllAppointments,
    loading,
    cancelAppointment,
    dashData,getDashData
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};

export default AdminContextProvider;

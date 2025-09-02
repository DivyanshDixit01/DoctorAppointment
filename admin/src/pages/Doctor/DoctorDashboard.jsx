import React, { useContext, useEffect, useState } from 'react';
import { DoctorContext } from '../../context/DoctorContext';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import { toast } from 'react-toastify';

const DoctorDashboard = () => {
  const { dToken, dashData, getDashData, cancelAppointment, completeAppointment } = useContext(DoctorContext);
  const { slotDateFormat, currency } = useContext(AppContext);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (dToken) {
      fetchDashboardData();
    }
  }, [dToken]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await getDashData();
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

 const extractDataManually = (str) => {
    if (typeof str !== 'string') return {};
    
    const data = {};
    
    const patterns = {
      name: /name[^}]*?['"]([^'"]+)['"]/,
      email: /email[^}]*?['"]([^'"]+)['"]/,
      image: /image[^}]*?['"]([^'"]+)['"]/,
      speciality: /speciality[^}]*?['"]([^'"]+)['"]/,
      degree: /degree[^}]*?['"]([^'"]+)['"]/,
      experience: /experience[^}]*?['"]([^'"]+)['"]/,
      about: /about[^}]*?['"]([^'"]+)['"]/,
      gender: /gender[^}]*?['"]([^'"]+)['"]/,
      phone: /phone[^}]*?['"]([^'"]+)['"]/,
      dob: /dob[^}]*?['"]([^'"]+)['"]/
    };

     Object.entries(patterns).forEach(([key, pattern]) => {
      const match = str.match(pattern);
      if (match && match[1]) {
        data[key] = match[1];
      }
    });

    if (data.image) {
      data.image = data.image
        .replace(/""/g, '"')
        .replace(/^"+|"+$/g, '') 
        .replace(/"https:/, 'https:') 
        .replace(/https":/, 'https:'); 
    }

    return data;
  };

  const parseAppointmentData = (appointment) => {
    try {
      let userData = {};
      
      if (typeof appointment.userData === 'string') {
        userData = extractDataManually(appointment.userData);
      } else {
        userData = appointment.userData || {};
      }
      
      return {
        ...appointment,
        userData
      };
    } catch (error) {
      console.error('Error parsing appointment data:', error);
      return {
        ...appointment,
        userData: { name: 'Unknown Patient' }
      };
    }
  };

  const formatAppointmentDate = (slotDate) => {
    if (!slotDate) return 'Date not specified';
    
  return slotDateFormat(slotDate);
  };

 const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await cancelAppointment(appointmentId);
        toast.success('Appointment cancelled successfully');
        await fetchDashboardData();
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        toast.error('Failed to cancel appointment');
      }
    }
  };

 const handleCompleteAppointment = async (appointmentId) => {
    try {
      await completeAppointment(appointmentId);
      toast.success('Appointment marked as completed');
      await fetchDashboardData();
    } catch (error) {
      console.error('Error completing appointment:', error);
      toast.error('Failed to complete appointment');
    }
  };

 const getLatestAppointments = () => {
    if (!dashData || !dashData.latestAppointments || !Array.isArray(dashData.latestAppointments)) {
      return [];
    }
    return dashData.latestAppointments.map(parseAppointmentData);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mb-3"></div>
          <div className="text-gray-500 text-sm">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  if (!dashData) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500 text-sm">No dashboard data available</div>
      </div>
    );
  }

  return (
    <div className='p-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6'>
        <div className='flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow transition-all'>
          <div className="p-2 bg-blue-50 rounded-lg">
            <img className='w-6 h-6' src={assets.earning_icon} alt="Earnings" />
          </div>
          <div>
            <p className='text-xl font-semibold text-gray-800'>{currency}{dashData.earnings || 0}</p>
            <p className='text-xs text-gray-500'>Earnings</p>
          </div>
        </div>

        <div className='flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow transition-all'>
          <div className="p-2 bg-green-50 rounded-lg">
            <img className='w-6 h-6' src={assets.appointments_icon} alt="Appointments" />
          </div>
          <div>
            <p className='text-xl font-semibold text-gray-800'>{dashData.appointments || 0}</p>
            <p className='text-xs text-gray-500'>Appointments</p>
          </div>
        </div>

        <div className='flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow transition-all'>
          <div className="p-2 bg-purple-50 rounded-lg">
            <img className='w-6 h-6' src={assets.patients_icon} alt="Patients" />
          </div>
          <div>
            <p className='text-xl font-semibold text-gray-800'>{dashData.patients || 0}</p>
            <p className='text-xs text-gray-500'>Patients</p>
          </div>
        </div>
      </div>

      
      <div className='bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm'>
        <div className='flex items-center gap-2 px-4 py-3 bg-gray-50 border-b'>
          <div className="p-1.5 bg-blue-100 rounded-lg">
            <img src={assets.list_icon} alt="List" className='w-4 h-4' />
          </div>
          <p className='font-semibold text-gray-800 text-sm'>Latest Bookings</p>
        </div>
        
        <div className='p-4'>
          {getLatestAppointments().length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
                <img src={assets.list_icon} alt="No appointments" className="w-6 h-6 opacity-50" />
              </div>
              <p className="text-sm">No recent appointments found</p>
            </div>
          ) : (
            <div className='space-y-3'>
              {getLatestAppointments().map((item, index) => {
               
                const patientName = item.userData?.name || 'Unknown Patient';
                const patientImage = item.userData?.image || '/default-avatar.png';
               
                const formattedDate = formatAppointmentDate(item.slotDate);

                return (
                  <div key={item._id || index} className='flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors'>
                    <div className='flex items-center gap-3 flex-1 min-w-0'>
                      <img 
                        src={patientImage} 
                        alt={patientName} 
                        className='w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm'
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div className='flex-1 min-w-0'>
                        <p className='font-medium text-gray-800 text-sm truncate'>{patientName}</p>
                        <p className='text-xs text-gray-500'>{formattedDate}</p>
                        <p className='text-xs text-gray-500'>{item.slotTime || 'Time not specified'}</p>
                      </div>
                    </div>
                    
                    <div className='flex items-center gap-2'>
                      {item.cancelled ? (
                        <span className='text-red-600 text-xs font-medium bg-red-50 px-2 py-1 rounded-md'>
                          Cancelled
                        </span>
                      ) : item.isCompleted ? (
                        <span className='text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded-md'>
                          Completed
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleCompleteAppointment(item._id)}
                            className='p-1.5 text-green-500 hover:bg-green-50 rounded-md transition-colors'
                            title='Complete appointment'
                          >
                            <img 
                              src={assets.check_icon} 
                              alt="Complete" 
                              className='w-4 h-4'
                            />
                          </button>
                          <button
                            onClick={() => handleCancelAppointment(item._id)}
                            className='p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors'
                            title='Cancel appointment'
                          >
                            <img 
                              src={assets.cancel_icon} 
                              alt="Cancel" 
                              className='w-4 h-4'
                            />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
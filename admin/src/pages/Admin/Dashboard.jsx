import { useContext, useEffect, useState } from 'react'; 
import { AdminContext } from '../../context/AdminContext'; 
import { assets } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';

const Dashboard = () => {
  const { aToken, getDashData, cancelAppointment, dashData } = useContext(AdminContext);
  const [loading, setLoading] = useState(false);
  const { slotDateFormat, currency } = useContext(AppContext);

  useEffect(() => {
    if (aToken) {
      fetchDashboardData();
    }
  }, [aToken]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await getDashData();
    } catch (error) {
      console.error('Error fetching dashboard:', error);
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
      let docData = {};
      
      if (typeof appointment.userData === 'string') {
        userData = extractDataManually(appointment.userData);
      } else {
        userData = appointment.userData || {};
      }
      
      if (typeof appointment.docData === 'string') {
        docData = extractDataManually(appointment.docData);
      } else {
        docData = appointment.docData || {};
      }
      
      return {
        ...appointment,
        userData,
        docData
      };
    } catch (error) {
      console.error('Error parsing appointment data:', error);
      return {
        ...appointment,
        userData: { name: 'Unknown Patient' },
        docData: { name: 'Unknown Doctor' }
      };
    }
  };

   const formatAppointmentDateTime = (slotDate, slotTime) => {
    if (!slotDate) return 'Date not specified';
    
    const formattedDate = slotDateFormat(slotDate);
    
     return `${formattedDate} ${slotTime || ''}`;
  };

   const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await cancelAppointment(appointmentId);
        await fetchDashboardData();
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        alert('Failed to cancel appointment. Please try again.');
      }
    }
  };

   const getLatestAppointments = () => {
    if (!dashData.latestAppointments || !Array.isArray(dashData.latestAppointments)) {
      return [];
    }
    return dashData.latestAppointments.map(parseAppointmentData);
  };

  if (loading) {
    return (
      <div className="m-5 flex justify-center items-center h-64">
        <div className="text-gray-500">Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div className='m-5'>
     
      <div className='flex flex-wrap gap-4'>
        <div className='flex items-center gap-3 bg-white p-5 min-w-60 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all'>
          <img className='w-12 h-12' src={assets.doctor_icon} alt="Doctors" />
          <div>
            <p className='text-2xl font-semibold text-gray-800'>{dashData.doctors || 0}</p>
            <p className='text-gray-500'>Doctors</p>
          </div>
        </div>

        <div className='flex items-center gap-3 bg-white p-5 min-w-60 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all'>
          <img className='w-12 h-12' src={assets.appointments_icon} alt="Appointments" />
          <div>
            <p className='text-2xl font-semibold text-gray-800'>{dashData.appointments || 0}</p>
            <p className='text-gray-500'>Appointments</p>
          </div>
        </div>

        <div className='flex items-center gap-3 bg-white p-5 min-w-60 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all'>
          <img className='w-12 h-12' src={assets.patients_icon} alt="Patients" />
          <div>
            <p className='text-2xl font-semibold text-gray-800'>{dashData.patients || 0}</p>
            <p className='text-gray-500'>Patients</p>
          </div>
        </div>
      </div>

     
      <div className='bg-white rounded-lg border border-gray-200 mt-8 overflow-hidden'>
        <div className='flex items-center gap-3 px-6 py-4 bg-gray-50 border-b'>
          <img src={assets.list_icon} alt="List" className='w-5 h-5' />
          <p className='font-semibold text-gray-800'>Latest Bookings</p>
        </div>
        
        <div className='p-6'>
          {getLatestAppointments().length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No recent appointments found</p>
            </div>
          ) : (
            <div className='space-y-4'>
              {getLatestAppointments().map((item, index) => {
                
                const doctorName = item.docData?.name || 'Unknown Doctor';
                const doctorImage = item.docData?.image || '/default-avatar.png';
                const patientName = item.userData?.name || 'Unknown Patient';
                
                
                const formattedDateTime = formatAppointmentDateTime(item.slotDate, item.slotTime);

                return (
                  <div key={item._id || index} className='flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors'>
                    <div className='flex items-center gap-4 flex-1'>
                      <img 
                        src={doctorImage} 
                        alt={doctorName} 
                        className='w-12 h-12 rounded-full object-cover border'
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div className='flex-1'>
                        <p className='font-medium text-gray-800'>{doctorName}</p>
                        <p className='text-sm text-gray-600'>{formattedDateTime}</p>
                        <p className='text-xs text-gray-500'>Patient: {patientName}</p>
                        <p className='text-xs text-gray-500'>Amount: {currency || '$'}{item.amount || 0}</p>
                        <p className='text-xs text-gray-500'>
                          Status: {item.cancelled ? 'Cancelled' : item.isCompleted ? 'Completed' : 'Active'}
                        </p>
                      </div>
                    </div>
                    
                    <div className='flex items-center gap-3'>
                      {item.cancelled ? (
                        <span className='text-red-600 text-sm font-medium bg-red-50 px-3 py-1 rounded-md'>
                          Cancelled
                        </span>
                      ) : item.isCompleted ? (
                        <span className='text-green-600 text-sm font-medium bg-green-50 px-3 py-1 rounded-md'>
                          Completed
                        </span>
                      ) : (
                        <button
                          onClick={() => handleCancelAppointment(item._id)}
                          className='p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors'
                          title='Cancel appointment'
                        >
                          <img 
                            src={assets.cancel_icon} 
                            alt="Cancel" 
                            className='w-5 h-5'
                          />
                        </button>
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

export default Dashboard;
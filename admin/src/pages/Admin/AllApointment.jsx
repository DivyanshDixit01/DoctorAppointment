import { useContext, useEffect, useState } from 'react';
import { AdminContext } from '../../context/AdminContext';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';

const AllAppointment = () => {
  const { aToken, appointments, getAllAppointments, loading, cancelAppointment } = useContext(AdminContext);
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext);
  const [localAppointments, setLocalAppointments] = useState([]);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (aToken) {
      getAllAppointments();
    }
  }, [aToken, getAllAppointments]);

  
  useEffect(() => {
    if (appointments && Array.isArray(appointments)) {
      setLocalAppointments(appointments);
    } else {
      setLocalAppointments([]);
    }
  }, [appointments]);

  const filteredAppointments = localAppointments.filter(app => {
    switch (filter) {
      case 'completed':
        return app.isCompleted;
      case 'cancelled':
        return app.cancelled;
      default:
        return true;
    }
  });

  
  const extractBasicInfoFromString = (str) => {
    if (typeof str !== 'string') {
      return { name: 'Unknown', email: '', image: '/default-avatar.png', dob: '' };
    }
    
    try {
    
      if (str.trim().startsWith('{') && str.trim().endsWith('}')) {
        try {
          const parsed = JSON.parse(str);
          return {
            name: parsed.name || 'Unknown',
            email: parsed.email || '',
            image: parsed.image || '/default-avatar.png',
            dob: parsed.dob || parsed.dateOfBirth || ''
          };
        } catch (e) {
          console.log(e)
            }
      }
      
      
      const extractField = (fieldName, alternatives = []) => {
        const allFieldNames = [fieldName, ...alternatives];
        
        for (const name of allFieldNames) {
          const patterns = [
            new RegExp(`${name}:\\s*'([^']+)'`),
            new RegExp(`"${name}":\\s*"([^"]+)"`),
            new RegExp(`${name}:\\s*([^,}\\s]+)`),
          ];
          
          for (const pattern of patterns) {
            const match = str.match(pattern);
            if (match && match[1]) {
              return match[1];
            }
          }
        }
        
        return null;
      };
      
      return {
        name: extractField('name', ['username', 'patientName']) || 'Unknown',
        email: extractField('email') || '',
        image: extractField('image', ['avatar', 'profilePicture']) || '/default-avatar.png',
        dob: extractField('dob', ['dateOfBirth', 'birthDate', 'birthdate']) || ''
      };
    } catch (e) {
      return { name: 'Unknown', email: '', image: '/default-avatar.png', dob: '' };
    }
  };

  const calculateAgeFromDOB = (dobString) => {
    if (!dobString) return 'N/A';
    
    try {
      const dob = new Date(dobString);
      if (isNaN(dob.getTime())) return 'N/A';
      return calculateAge(dob);
    } catch (e) {
      return e;
    }
  };

  const formatSlotDate = (slotDate, slotTime) => {
    if (!slotDate) return { date: 'N/A', time: 'N/A' };
    
    try {
      
      if (slotDateFormat) {
        const formatted = slotDateFormat(slotDate, slotTime);
        return { date: formatted, time: slotTime || 'N/A' };
      }
      
    
      const formattedDate = slotDate.replace(/_/g, '/');
      return {
        date: formattedDate,
        time: slotTime || 'N/A'
      };
    } catch (e) {
      return {
        date: slotDate.replace(/_/g, '/'),
        time: slotTime || 'N/A'
      };
    }
  };

   const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      setCancellingId(appointmentId);
      setError(null);
      
      try {
        await cancelAppointment(appointmentId);
        await getAllAppointments();
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        setError(`Failed to cancel appointment: ${error.message || 'Please check the API endpoint'}`);
      } finally {
        setCancellingId(null);
      }
    }
  };

  
  const getStatusText = (appointment) => {
    if (appointment.cancelled) return 'Cancelled';
    if (appointment.isCompleted) return 'Completed';
    return 'Scheduled';
  };

  if (loading) {
    return (
      <div className='w-full max-w-6xl mx-auto p-6'>
        <div className='flex items-center justify-between mb-6'>
          <h2 className='text-2xl font-semibold text-gray-800'>Appointment Management</h2>
        </div>
        <div className='bg-white border border-gray-200 rounded-lg h-72 flex items-center justify-center'>
        <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-400 mb-4"></div>
            <p className="text-gray-600">Loading appointments...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='w-full max-w-6xl mx-auto p-6'>
      
      <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6'>
        <div>
          <h2 className='text-2xl font-semibold text-gray-800'>Appointment Management</h2>
          <p className="text-gray-500 mt-1">Manage and track all patient appointments</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        </div>
      )}

      
      <div className="bg-white rounded-lg border border-gray-200 p-3 mb-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'completed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                filter === tab
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>
      
      
      <div className='bg-white border border-gray-200 rounded-lg overflow-hidden'>
        
        <div className='hidden lg:grid grid-cols-[50px_1.5fr_80px_1.5fr_1.5fr_120px_100px] items-center py-4 px-6 bg-gray-50 text-sm font-medium text-gray-600 uppercase tracking-wide border-b border-gray-200'>
          <p className="text-center">#</p>
          <p>Patient</p>
          <p className="text-center">Age</p>
          <p>Date & Time</p>
          <p>Doctor</p>
          <p className="text-center">Status</p>
          <p className="text-center">Action</p>
        </div>
        
        {filteredAppointments.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-gray-600">No {filter} appointments found</p>
          </div>
        ) : (
          filteredAppointments.map((item, index) => {
            const userData = typeof item.userData === 'string' 
              ? extractBasicInfoFromString(item.userData) 
              : item.userData || {};
              
            const docData = typeof item.docData === 'string'
              ? extractBasicInfoFromString(item.docData)
              : item.docData || {};
            
            const userImage = userData.image || '/default-avatar.png';
            const userName = userData.name || 'Unknown Patient';
            const userDob = userData.dob || '';
            const userAge = calculateAgeFromDOB(userDob);
            
            const doctorImage = docData.image || '/default-avatar.png';
            const doctorName = docData.name || 'Unknown Doctor';
            
            const { date, time } = formatSlotDate(item.slotDate, item.slotTime);
            
            return (
              <div 
                key={item._id || index} 
                className='flex flex-col lg:grid lg:grid-cols-[50px_1.5fr_80px_1.5fr_1.5fr_120px_100px] items-center py-4 px-6 border-b border-gray-100 hover:bg-gray-50 transition-colors'
              >
               
                <div className="text-center mb-3 lg:mb-0">
                  <span className="bg-gray-100 text-gray-600 font-medium rounded-full w-8 h-8 flex items-center justify-center mx-auto text-sm">
                    {index + 1}
                  </span>
                </div>
                
                <div className="flex items-center gap-3 mb-3 lg:mb-0">
                  <img 
                    src={userImage} 
                    alt={userName} 
                    className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    onError={(e) => {
                      e.target.src = '/default-avatar.png';
                    }}
                  />
                  <div>
                    <p className="font-medium text-gray-800">{userName}</p>
                    <p className="text-xs text-gray-500">{userData.email || ''}</p>
                  </div>
                </div>
                
                <div className="text-center mb-3 lg:mb-0">
                  <span className="text-gray-700 font-medium text-sm">
                    {userAge}
                  </span>
                </div>
                
                
                <div className="mb-3 lg:mb-0">
                  <p className="font-medium text-gray-800 text-sm">{date}</p>
                  {time && time !== 'N/A' && (
                    <p className="text-xs text-gray-600 mt-1">{time}</p>
                  )}
                </div>
                
                <div className="flex items-center gap-3 mb-3 lg:mb-0">
                  <img 
                    src={doctorImage} 
                    alt={doctorName} 
                    className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    onError={(e) => {
                      e.target.src = '/default-avatar.png';
                    }}
                  />
                  <p className="font-medium text-gray-800 text-sm">{doctorName}</p>
                </div>
                
             
                <div className="text-center mb-3 lg:mb-0">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${
                    item.cancelled ? 'border-red-200 bg-red-50 text-red-700' :
                    item.isCompleted ? 'border-green-200 bg-green-50 text-green-700' :
                    'border-blue-200 bg-blue-50 text-blue-700'
                  }`}>
                    {getStatusText(item)}
                  </span>
                </div>
                
                
                <div className="flex justify-center">
                  {item.cancelled || item.isCompleted ? (
                    <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-md">
                      {item.cancelled ? 'Cancelled' : 'Completed'}
                    </span>
                  ) : (
                    <button 
                      className="p-2 bg-gray-100 rounded-md transition-colors hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Cancel appointment"
                      onClick={() => handleCancelAppointment(item._id)}
                      disabled={cancellingId === item._id}
                    >
                      {cancellingId === item._id ? (
                        <div className="w-4 h-4 border-t-2 border-gray-600 border-solid rounded-full animate-spin"></div>
                      ) : (
                        <img 
                          src={assets.cancel_icon} 
                          alt="Cancel appointment" 
                          className="w-4 h-4 opacity-70"
                        />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AllAppointment;
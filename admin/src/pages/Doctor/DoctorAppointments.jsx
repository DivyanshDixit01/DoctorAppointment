import React, { useState, useEffect, useContext } from "react";
import { DoctorContext } from "../../context/DoctorContext";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import { toast } from "react-toastify";

const DoctorAppointments = () => {
  const { dToken, appointments, getAppointments, loading, cancelAppointment, completeAppointment } = useContext(DoctorContext);
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext);
  const [localAppointments, setLocalAppointments] = useState([]);
  const [cancellingId, setCancellingId] = useState(null);
  const [completingId, setCompletingId] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (dToken) {
      getAppointments();
    }
  }, [dToken, getAppointments]);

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
      case 'scheduled':
        return !app.isCompleted && !app.cancelled;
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
        } catch (error) {
          console.log(error);
          toast.error(error.message);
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
    } catch (error) {
      console.log(error);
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
      return 'N/A';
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
      console.log(e);
      return {
        date: slotDate.replace(/_/g, '/'),
        time: slotTime || 'N/A'
      };
    }
  };

   const handleCompleteAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to mark this appointment as completed?')) {
      setCompletingId(appointmentId);
      setError(null);
      
      try {
        await completeAppointment(appointmentId);
      } catch (error) {
        console.error('Error completing appointment:', error);
        setError(`Failed to complete appointment: ${error.message || 'Please try again'}`);
      } finally {
        setCompletingId(null);
      }
    }
  };

   const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      setCancellingId(appointmentId);
      setError(null);
      
      try {
        await cancelAppointment(appointmentId);
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        setError(`Failed to cancel appointment: ${error.message || 'Please try again'}`);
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

  if (loading && localAppointments.length === 0) {
    return (
      <div className='w-full max-w-6xl mx-auto p-3 sm:p-4 md:p-6'>
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-lg sm:text-xl md:text-2xl font-semibold text-gray-800'>My Appointments</h2>
        </div>
        <div className='bg-white border border-gray-200 rounded-lg h-64 flex items-center justify-center'>
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-400 mb-3"></div>
            <p className="text-gray-600">Loading appointments...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='w-full max-w-6xl mx-auto p-3 sm:p-4 md:p-6'>
      
      <div className='flex flex-col mb-4 md:flex-row md:items-center md:justify-between'>
        <div>
          <h2 className='text-lg sm:text-xl md:text-2xl font-semibold text-gray-800'>My Appointments</h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">Manage and track all your patient appointments</p>
        </div>
      </div>

     
      {error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-xs sm:text-sm">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        </div>
      )}

      
      <div className="bg-white rounded-lg border border-gray-200 p-2 mb-3 overflow-x-auto">
        <div className="flex space-x-2 min-w-max">
          {['all', 'scheduled', 'completed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                filter === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className='bg-white border border-gray-200 rounded-lg overflow-hidden'>
        
        <div className='hidden md:grid md:grid-cols-[50px_1.5fr_80px_100px_1.5fr_100px_120px] items-center py-3 px-4 bg-gray-50 text-xs font-medium text-gray-600 uppercase tracking-wide border-b border-gray-200'>
          <p className="text-center">#</p>
          <p>Patient</p>
          <p className="text-center">Age</p>
          <p className="text-center">Payment</p>
          <p>Date & Time</p>
          <p className="text-center">Fees</p>
          <p className="text-center">Action</p>
        </div>
        
       
        {filteredAppointments.length === 0 ? (
          <div className="py-8 text-center text-gray-500">
            <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-gray-600 text-sm">No {filter} appointments found</p>
          </div>
        ) : (
          filteredAppointments.map((item, index) => {
            const userData = typeof item.userData === 'string' 
              ? extractBasicInfoFromString(item.userData) 
              : item.userData || {};
              
            const userImage = userData.image || '/default-avatar.png';
            const userName = userData.name || 'Unknown Patient';
            const userDob = userData.dob || '';
            const userAge = calculateAgeFromDOB(userDob);
            
            const { date, time } = formatSlotDate(item.slotDate, item.slotTime);
            
            return (
              <div key={item._id || index}>
              
                <div className="md:hidden p-3 border-b border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center">
                      <span className="bg-gray-100 text-gray-600 font-medium rounded-full w-6 h-6 flex items-center justify-center text-xs mr-2">
                        {index + 1}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        item.cancelled ? 'bg-red-100 text-red-700' :
                        item.isCompleted ? 'bg-green-100 text-green-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {getStatusText(item)}
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      item.payment ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {item.payment ? 'Online' : 'Cash'}
                    </span>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <img 
                      src={userImage} 
                      alt={userName} 
                      className="w-10 h-10 rounded-full object-cover border border-gray-200 mr-3"
                      onError={(e) => {
                        e.target.src = '/default-avatar.png';
                      }}
                    />
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{userName}</p>
                      <p className="text-xs text-gray-500">{userData.email || ''}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <p className="text-xs text-gray-500">Age</p>
                      <p className="font-medium">{userAge}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Fees</p>
                      <p className="font-medium">{currency}{item.amount || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-xs text-gray-500">Date & Time</p>
                    <p className="font-medium text-sm">{date}</p>
                    {time && time !== 'N/A' && (
                      <p className="text-xs text-gray-600">{time}</p>
                    )}
                  </div>
                  
                  <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                    {item.cancelled ? (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
                        Cancelled
                      </span>
                    ) : item.isCompleted ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                        Completed
                      </span>
                    ) : (
                      <>
                        <button 
                          className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs transition-colors hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                          title="Complete appointment"
                          onClick={() => handleCompleteAppointment(item._id)}
                          disabled={completingId === item._id}
                        >
                          {completingId === item._id ? (
                            <div className="w-3 h-3 border-t-2 border-green-600 border-solid rounded-full animate-spin mr-1"></div>
                          ) : (
                            <img 
                              src={assets.tick_icon} 
                              alt="Complete" 
                              className="w-3 h-3 mr-1"
                            />
                          )}
                          Complete
                        </button>
                        <button 
                          className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs transition-colors hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                          title="Cancel appointment"
                          onClick={() => handleCancelAppointment(item._id)}
                          disabled={cancellingId === item._id}
                        >
                          {cancellingId === item._id ? (
                            <div className="w-3 h-3 border-t-2 border-red-600 border-solid rounded-full animate-spin mr-1"></div>
                          ) : (
                            <img 
                              src={assets.cancel_icon} 
                              alt="Cancel" 
                              className="w-3 h-3 mr-1"
                            />
                          )}
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

               
                <div className='hidden md:grid md:grid-cols-[50px_1.5fr_80px_100px_1.5fr_100px_120px] items-center py-3 px-4 border-b border-gray-100 hover:bg-gray-50 transition-colors'>
                 
                  <div className="text-center">
                    <span className="bg-gray-100 text-gray-600 font-medium rounded-full w-6 h-6 flex items-center justify-center mx-auto text-xs">
                      {index + 1}
                    </span>
                  </div>
                  
               
                  <div className="flex items-center gap-2">
                    <img 
                      src={userImage} 
                      alt={userName} 
                      className="w-8 h-8 rounded-full object-cover border border-gray-200"
                      onError={(e) => {
                        e.target.src = '/default-avatar.png';
                      }}
                    />
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{userName}</p>
                      <p className="text-xs text-gray-500">{userData.email || ''}</p>
                    </div>
                  </div>
           
                  <div className="text-center">
                    <span className="text-gray-700 font-medium text-sm">
                      {userAge}
                    </span>
                  </div>
                  
                
                  <div className="text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${
                      item.payment ? 'border-green-200 bg-green-50 text-green-700' : 'border-yellow-200 bg-yellow-50 text-yellow-700'
                    }`}>
                      {item.payment ? 'Online' : 'Cash'}
                    </span>
                  </div>
                  
            
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{date}</p>
                    {time && time !== 'N/A' && (
                      <p className="text-xs text-gray-600">{time}</p>
                    )}
                  </div>
              
                  <div className="text-center">
                    <span className="text-gray-700 font-medium text-sm">
                      {currency}{item.amount || 'N/A'}
                    </span>
                  </div>
         
                  <div className="flex justify-center gap-1">
                    {item.cancelled ? (
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs">
                        Cancelled
                      </span>
                    ) : item.isCompleted ? (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                        Completed
                      </span>
                    ) : (
                      <>
                        <button 
                          className="p-1.5 bg-green-100 rounded transition-colors hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Complete appointment"
                          onClick={() => handleCompleteAppointment(item._id)}
                          disabled={completingId === item._id}
                        >
                          {completingId === item._id ? (
                            <div className="w-3 h-3 border-t-2 border-green-600 border-solid rounded-full animate-spin"></div>
                          ) : (
                            <img 
                              src={assets.tick_icon} 
                              alt="Complete appointment" 
                              className="w-3 h-3"
                            />
                          )}
                        </button>
                        <button 
                          className="p-1.5 bg-red-100 rounded transition-colors hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Cancel appointment"
                          onClick={() => handleCancelAppointment(item._id)}
                          disabled={cancellingId === item._id}
                        >
                          {cancellingId === item._id ? (
                            <div className="w-3 h-3 border-t-2 border-red-600 border-solid rounded-full animate-spin"></div>
                          ) : (
                            <img 
                              src={assets.cancel_icon} 
                              alt="Cancel appointment" 
                              className="w-3 h-3"
                            />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DoctorAppointments;
import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom';

const RelatedDoctors = ({ docId, speciality }) => {
  const { doctors } = useContext(AppContext);
  const navigate = useNavigate();
  const [relDoc, setRelDoc] = useState([]);

  useEffect(() => {
    if (doctors.length > 0 && speciality) {
      const doctorsData = doctors.filter((doc) => doc.speciality === speciality && doc._id !== docId);
      setRelDoc(doctorsData);
    }
  }, [doctors, speciality, docId])

  return (
    <div className='flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10'>
      <h1 className='text-3xl font-medium'>Related Doctors</h1>
      <p className='sm:w-1/3 text-center text-sm'>
        Other doctors in the same specialty who are dedicated to providing the best care.
      </p>
      <div className='w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 pt-5 px-3 sm:px-0'>
        {relDoc.slice(0, 5).map((item, index) => (
          <div 
            onClick={() => {
              navigate(`/appointment/${item._id}`);
              window.scrollTo(0, 0);
            }}
            className='border border-blue-200 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-1'
            key={item._id || index}
          >
            <div className="h-48 bg-blue-50 overflow-hidden">
              <img 
                className='w-full h-full object-cover'
                src={item.image} 
                alt={item.name}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x300?text=Doctor+Image';
                  e.target.className = 'w-full h-full object-contain p-4';
                }}
              />
            </div>
            <div className='p-4'>
              <div className='flex items-center gap-2 mb-2'>
                <div className={`w-2 h-2 rounded-full ${item.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <p className={`text-xs ${item.available ? 'text-green-500' : 'text-red-500'}`}>
                  {item.available ? 'Available' : 'Not Available'}
                </p>
              </div>
              <p className='text-gray-900 text-lg font-medium truncate'>{item.name}</p>
              <p className='text-gray-600 text-sm truncate'>{item.speciality}</p>
            </div>
          </div>
        ))}
      </div>
      {relDoc.length > 5 && (
        <button 
          onClick={() => { 
            navigate('/doctors'); 
            window.scrollTo(0, 0); 
          }} 
          className='bg-blue-50 text-gray-600 px-12 py-3 rounded-full mt-10 hover:bg-blue-100 transition-colors'
        >
          More
        </button>
      )}
    </div>
  )
}

export default RelatedDoctors;
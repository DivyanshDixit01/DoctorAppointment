import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const TopDoctors = () => {
  const navigate = useNavigate();
  const { doctors } = useContext(AppContext);

  return (
    <div className='flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10'>
      <h1 className='text-3xl font-medium'>Top Doctors</h1>
      <p className='sm:w-1/3 text-center text-sm'>
        Meet our top-rated doctors who are dedicated to providing the best care.
      </p>
      <div className='w-full grid [grid-template-columns:repeat(auto-fill,minmax(200px,1fr))] gap-4 pt-5 gap-y-6 px-3 sm:px-0'>
        {doctors.slice(0, 10).map((item, index) => (
          <div 
            onClick={() => {
              navigate(`/appointment/${item._id}`); 
              window.scrollTo(0, 0);
            }}
            className='border border-blue-200 rounded-xl overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-2'
            key={item._id || index}
          >
            <img 
              className='w-full h-48 object-cover bg-blue-50' 
              src={item.image} 
              alt={item.name}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/200x200?text=Doctor+Image';
              }}
            />
            <div className='p-4'>
              <div className='flex items-center gap-2 text-sm text-center'>
                <p className={`w-2 h-2 ${item.available ? 'bg-green-500' : 'bg-red-500'} rounded-full`}></p>
                <p className={item.available ? 'text-green-500' : 'text-red-500'}>
                  {item.available ? 'Available' : 'Not Available'}
                </p>
              </div>
              <p className='text-gray-900 text-lg font-medium truncate'>{item.name}</p>
              <p className='text-gray-600 text-sm truncate'>{item.speciality}</p>
            </div>
          </div>
        ))}
      </div>
      <button 
        onClick={() => { 
          navigate('/doctors'); 
          window.scrollTo(0, 0); 
        }} 
        className='bg-blue-50 text-gray-600 px-12 py-3 rounded-full mt-10 hover:bg-blue-100 transition-colors'
      >
        More
      </button>
    </div>
  )
}

export default TopDoctors;
import { useContext, useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const Doctors = () => {
  const { speciality } = useParams();
  const [filterDoc, setFilterDoc] = useState([]);
  const [showFilter, setShowFilter] = useState(false);

  const { doctors } = useContext(AppContext);
  const navigate = useNavigate();

  const applyFilter = () => {
    if (speciality) {
      setFilterDoc(doctors.filter(doc => doc.speciality === speciality));
    } else {
      setFilterDoc(doctors);
    }
  }

  useEffect(() => {
    applyFilter();
  }, [speciality, doctors]);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-medium text-gray-800 mb-2">Our Doctors</h1>
      <p className="text-gray-600 mb-6">Browse through the doctors specialist</p>
      
      <div className="flex flex-col sm:flex-row items-start gap-5">
        <button 
          className={`py-2 px-4 border rounded text-sm transition-all sm:hidden ${showFilter ? 'bg-blue-600 text-white' : 'bg-white'}`} 
          onClick={() => setShowFilter(prev => !prev)}
        >
          {showFilter ? 'Hide Filters' : 'Show Filters'}
        </button>
        
        <div className={`flex flex-col gap-2 text-sm text-gray-600 w-full sm:w-64 ${showFilter ? 'flex' : 'hidden sm:flex'}`}>
          <p 
            onClick={() => speciality === 'General physician' ? navigate('/doctors') : navigate('/doctors/General physician')} 
            className={`w-full p-3 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "General physician" ? "bg-indigo-100 text-black font-medium" : "hover:bg-gray-50"}`}
          >
            General Physician
          </p>
          <p 
            onClick={() => speciality === 'Gynecologist' ? navigate('/doctors') : navigate('/doctors/Gynecologist')} 
            className={`w-full p-3 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Gynecologist" ? "bg-indigo-100 text-black font-medium" : "hover:bg-gray-50"}`}
          >
            Gynecologist
          </p>
          <p 
            onClick={() => speciality === 'Dermatologist' ? navigate('/doctors') : navigate('/doctors/Dermatologist')} 
            className={`w-full p-3 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Dermatologist" ? "bg-indigo-100 text-black font-medium" : "hover:bg-gray-50"}`}
          >
            Dermatologist
          </p>
          <p 
            onClick={() => speciality === 'Pediatricians' ? navigate('/doctors') : navigate('/doctors/Pediatricians')} 
            className={`w-full p-3 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Pediatricians" ? "bg-indigo-100 text-black font-medium" : "hover:bg-gray-50"}`}
          >
            Pediatricians
          </p>
          <p 
            onClick={() => speciality === 'Gastroenterologist' ? navigate('/doctors') : navigate('/doctors/Gastroenterologist')} 
            className={`w-full p-3 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Gastroenterologist" ? "bg-indigo-100 text-black font-medium" : "hover:bg-gray-50"}`}
          >
            Gastroenterologist
          </p>
          <p 
            onClick={() => speciality === 'Neurologist' ? navigate('/doctors') : navigate('/doctors/Neurologist')} 
            className={`w-full p-3 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Neurologist" ? "bg-indigo-100 text-black font-medium" : "hover:bg-gray-50"}`}
          >
            Neurologist
          </p>
        </div>
        
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filterDoc.map((item, index) => (
            <div 
              onClick={() => navigate(`/appointment/${item._id}`)}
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
                  <p className={`text-sm ${item.available ? 'text-green-500' : 'text-red-500'}`}>
                    {item.available ? 'Available' : 'Not Available'}
                  </p>
                </div>
                <p className='text-gray-900 text-lg font-medium truncate'>{item.name}</p>
                <p className='text-gray-600 text-sm truncate'>{item.speciality}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {filterDoc.length === 0 && (
        <div className="flex justify-center items-center h-40">
          <p className="text-gray-500">No doctors found in this category</p>
        </div>
      )}
    </div>
  )
}

export default Doctors;

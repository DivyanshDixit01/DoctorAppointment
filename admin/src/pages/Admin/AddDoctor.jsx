import React, { useContext, useState } from 'react'
import { assets } from '../../assets/assets';
import { AdminContext } from '../../context/AdminContext';
import { toast } from 'react-toastify';
import axios from 'axios';

export const AddDoctor = () => {
  const [docImg, setDocImg] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [experience, setExperience] = useState('1 Year');
  const [fees, setFees] = useState('');
  const [speciality, setSpeciality] = useState('General physician');
  const [degree, setDegree] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [about, setAbout] = useState('');
 
  const { backendUrl, aToken } = useContext(AdminContext);

  const onSubmitHandler = async(event) => {
    event.preventDefault();

    if (!backendUrl || !aToken) {
      toast.error("Configuration error: Missing API URL or token");
      return;
    }

    try {
      if (!docImg) {
        return toast.error("Please upload a doctor's image");
      }

      const formData = new FormData();
      formData.append("image", docImg);
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("experience", experience);
      formData.append("fees", Number(fees));
      formData.append("speciality", speciality);
      formData.append("degree", degree);
      formData.append("address", JSON.stringify({ address1, address2 }));
      formData.append("about", about);

      const { data } = await axios.post(
        `${backendUrl}/api/admin/add-doctor`, 
        formData,
        {
          headers: { 
            aToken,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      if (data.success) {
        toast.success(data.message);
        setDocImg(false);
        setName('');
        setEmail('');
        setPassword('');
        setExperience('1 Year');
        setFees('');
        setSpeciality('General physician');
        setDegree('');
        setAddress1('');
        setAddress2('');
        setAbout('');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  }


return (
    <form onSubmit={onSubmitHandler} className="m-6 w-full">
      <p className="mb-6 text-2xl font-semibold text-gray-700">Add Doctor</p>

      <div className="bg-white px-8 py-8 border rounded-2xl shadow-md w-full max-w-4xl max-h-[80vh] overflow-y-scroll space-y-6">
        
        
        <div className="flex flex-col items-center gap-3">
          <label htmlFor="doc-img" className="cursor-pointer">
            <img 
              src={docImg ? URL.createObjectURL(docImg) : assets.upload_area} 
              alt="Upload" 
              className="w-28 h-28 object-cover rounded-full border border-dashed border-gray-400 p-2 hover:border-blue-500 transition"
            />
          </label>
          <input onChange={(e) => setDocImg(e.target.files[0])} type="file" id="doc-img" hidden />
          <p className="text-gray-600 text-sm">Upload Doctor's Image</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600">Doctor Name</p>
            <input 
              onChange={(e) => setName(e.target.value)}
              value={name}
              type="text" 
              placeholder="Enter Doctor Name" 
              required 
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <p className="text-sm text-gray-600">Doctor Email</p>
            <input 
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email" 
              placeholder="Enter Doctor Email" 
              required 
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <p className="text-sm text-gray-600">Doctor Password</p>
            <input 
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              type="password" 
              placeholder="Enter Doctor Password" 
              required 
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <p className="text-sm text-gray-600">Experience</p>
            <select 
              onChange={(e) => setExperience(e.target.value)}
              value={experience}
              name="experience" 
              id="experience"
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({length: 10}, (_, i) => (
                <option key={i+1} value={i+1}>{i+1} {i+1 === 1 ? "Year" : "Years"}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-sm text-gray-600">Fees</p>
            <input 
              onChange={(e) => setFees(e.target.value)}
              value={fees}
              type="number" 
              placeholder="Enter Fees" 
              required 
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <p className="text-sm text-gray-600">Speciality</p>
            <select 
              onChange={(e) => setSpeciality(e.target.value)}
              value={speciality}
              name="speciality" 
              id="speciality"
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="General physician">General physician</option>
              <option value="Gynecologist">Gynecologist</option>
              <option value="Dermatologist">Dermatologist</option>
              <option value="Pediatricians">Pediatricians</option>
              <option value="Neurologist">Neurologist</option>
              <option value="Gastroenterologist">Gastroenterologist</option>
            </select>
          </div>

          <div>
            <p className="text-sm text-gray-600">Education</p>
            <input 
              onChange={(e) => setDegree(e.target.value)}
              value={degree}
              type="text" 
              placeholder="Enter Education" 
              required 
              className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-gray-600">Address</p>
            <input 
              onChange={(e) => setAddress1(e.target.value)}
              value={address1}
              type="text" 
              placeholder="Address Line 1" 
              required 
              className="w-full border rounded-lg px-3 py-2 mt-1 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input 
              onChange={(e) => setAddress2(e.target.value)}
              value={address2}
              type="text" 
              placeholder="Address Line 2" 
              required 
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

      
        <div>
          <p className="text-sm text-gray-600">About Doctor</p>
          <textarea 
            onChange={(e) => setAbout(e.target.value)}
            value={about}
            placeholder="Enter About Doctor" 
            rows={5} 
            required
            className="w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          ></textarea>
        </div>

       
        <div className="flex justify-center ">
          <button 
            type="submit" 
            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition shadow"
          >
            Add Doctor
          </button>
        </div>
      </div>
    </form>
  )
}

export default AddDoctor


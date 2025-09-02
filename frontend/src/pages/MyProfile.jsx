import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import axios from "axios";
import { assets } from "../assets/assets";

const MyProfile = () => {
  const { userData, setUserData, token, backendUrl, loadUserProfileData } = useContext(AppContext);
  const [isEdit, setIsEdit] = useState(false);
  const [image, setImage] = useState(false);

  const updateUserProfileData = async () => {
    try {
      const formData = new FormData();

      formData.append('name', userData.name);
      formData.append('gender', userData.gender);
      formData.append('phone', userData.phone);
      formData.append('address', JSON.stringify(userData.address));
      formData.append('dob', userData.dob);
      image && formData.append('image', image);

      const { data } = await axios.post(backendUrl + '/api/user/update-profile', formData, {
        headers: {
          token
        }
      });

      if (data.success) {
        toast.success(data.message);
        await loadUserProfileData();
        setIsEdit(false);
        setImage(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  return userData && (
    <div className="max-w-lg mx-auto p-6 border flex flex-col gap-6 text-sm">
      <div className="flex flex-col items-center mb-4">
        {isEdit ? (
          <label htmlFor="image" className="cursor-pointer">
            <div className="inline-block relative">
              <img 
                className='w-24 h-24 rounded-full object-cover mb-2 border-2 border-gray-300' 
                src={image ? URL.createObjectURL(image) : userData.image} 
                alt="Profile" 
              />
              <img 
                className='w-8 absolute bottom-2 right-2 bg-white p-1 rounded-full shadow-md' 
                src={assets.upload_icon} 
                alt="Upload" 
              />
            </div>
            <input 
              onChange={(e) => setImage(e.target.files[0])} 
              type="file" 
              id="image" 
              hidden 
              accept="image/*"
            />
          </label>
        ) : (
          <img 
            src={userData.image} 
            alt="Profile" 
            className="w-24 h-24 rounded-full object-cover mb-2 border-2 border-gray-300"
          />
        )}
        
        {isEdit ? (
          <input
            type="text"
            value={userData.name}
            onChange={(e) => setUserData((prev) => ({ ...prev, name: e.target.value }))}
            className="text-center font-semibold border rounded p-1 mt-2"
          />
        ) : (
          <p className="font-semibold text-lg mt-2">{userData.name}</p>
        )}
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Contact Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <p className="text-gray-600">Email id:</p>
          <p>{userData.email}</p>
          
          <p className="text-gray-600">Phone:</p>
          {isEdit ? (
            <input
              type="text"
              value={userData.phone}
              onChange={(e) => setUserData((prev) => ({ ...prev, phone: e.target.value }))}
              className="border rounded p-1"
            />
          ) : (
            <p>{userData.phone}</p>
          )}
          
          <p className="text-gray-600">Address:</p>
          {isEdit ? (
            <div className="flex flex-col gap-2">
              <input
                type="text"
                value={userData.address.line}
                onChange={(e) =>
                  setUserData((prev) => ({
                    ...prev,
                    address: { ...prev.address, line: e.target.value },
                  }))
                }
                className="border rounded p-1"
                placeholder="Address line 1"
              />
              <input
                type="text"
                value={userData.address.line2}
                onChange={(e) =>
                  setUserData((prev) => ({
                    ...prev,
                    address: { ...prev.address, line2: e.target.value },
                  }))
                }
                className="border rounded p-1"
                placeholder="Address line 2"
              />
            </div>
          ) : (
            <p>
              {userData.address.line}
              <br />
              {userData.address.line2}
            </p>
          )}
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Basic Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <p className="text-gray-600">Gender:</p>
          {isEdit ? (
            <select
              value={userData.gender}
              onChange={(e) => setUserData((prev) => ({ ...prev, gender: e.target.value }))}
              className="border rounded p-1"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          ) : (
            <p>{userData.gender}</p>
          )}
          
          <p className="text-gray-600">Birthday:</p>
          {isEdit ? (
            <input
              type="date"
              value={userData.dob}
              onChange={(e) => setUserData((prev) => ({ ...prev, dob: e.target.value }))}
              className="border rounded p-1"
            />
          ) : (
            <p>{userData.dob}</p>
          )}
        </div>
      </div>
      
      <div className="border-t pt-4 flex justify-center">
        {isEdit ? (
          <button 
            onClick={updateUserProfileData}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Save Changes
          </button>
        ) : (
          <button 
            onClick={() => setIsEdit(true)}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
          >
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
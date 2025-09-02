import React, { useContext, useEffect, useState } from 'react';
import { DoctorContext } from '../../context/DoctorContext';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import { toast } from 'react-toastify';
import axios from 'axios';

export const DoctorProfile = () => {
  const { dToken, profileData, getProfileData, setProfileData, backendUrl } = useContext(DoctorContext);
  const { currency } = useContext(AppContext);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (dToken) {
      getProfileData();
    }
  }, [dToken]);

  const updateProfile = async () => {
    setLoading(true);
    try {
      const updateData = {
        address: profileData.address,
        fees: profileData.fees,
        available: profileData.available,
        about: profileData.about
      };
      
      const { data } = await axios.post(backendUrl + '/api/doctor/update-profile', updateData, { 
        headers: { 
          dToken,  
        } 
      });
      
      if (data.success) {
        toast.success(data.message);
        setIsEdit(false);
        getProfileData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!profileData) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
       
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <img 
                src={profileData.image} 
                alt="Profile" 
                className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80';
                }}
              />
              <div className={`absolute bottom-2 right-2 w-5 h-5 rounded-full border-2 border-white ${profileData.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-2xl font-bold text-gray-800 mb-1">{profileData.name}</h1>
              <p className="text-blue-600 font-medium">{profileData.degree} - {profileData.speciality}</p>
              <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                  {profileData.experience} Experience
                </span>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  {currency} {profileData.fees} Fee
                </span>
              </div>
            </div>
            
            <div className="flex gap-3">
              {isEdit ? (
                <>
                  <button 
                    onClick={updateProfile}
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors disabled:bg-blue-300 flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving
                      </>
                    ) : 'Save Changes'}
                  </button>
                  <button 
                    onClick={() => {
                      setIsEdit(false);
                      getProfileData();
                    }}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setIsEdit(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                  Professional Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Degree</span>
                    <span className="font-medium">{profileData.degree}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Speciality</span>
                    <span className="font-medium">{profileData.speciality}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Experience</span>
                    <span className="font-medium">{profileData.experience}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Consultation Fee</span>
                    {isEdit ? (
                      <div className="flex items-center">
                        <span className="text-gray-600 mr-1">{currency}</span>
                        <input
                          type="number"
                          value={profileData.fees}
                          onChange={(e) => setProfileData((prev) => ({ ...prev, fees: e.target.value }))}
                          className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                        />
                      </div>
                    ) : (
                      <span className="font-medium">{currency} {profileData.fees}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  Contact Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Email</span>
                    <span className="font-medium text-sm">{profileData.email}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 block mb-2">Address</span>
                    {isEdit ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={profileData.address?.address1 || ''}
                          onChange={(e) =>
                            setProfileData((prev) => ({
                              ...prev,
                              address: { ...prev.address, address1: e.target.value },
                            }))
                          }
                          className="w-full border border-gray-300 rounded px-3 py-1 text-sm"
                          placeholder="Address line 1"
                        />
                        <input
                          type="text"
                          value={profileData.address?.address2 || ''}
                          onChange={(e) =>
                            setProfileData((prev) => ({
                              ...prev,
                              address: { ...prev.address, address2: e.target.value },
                            }))
                          }
                          className="w-full border border-gray-300 rounded px-3 py-1 text-sm"
                          placeholder="Address line 2"
                        />
                      </div>
                    ) : (
                      <p className="font-medium text-sm">
                        {profileData.address?.address1}
                        {profileData.address?.address2 && <>, {profileData.address.address2}</>}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  Availability
                </h3>
                {isEdit ? (
                  <label className="flex items-center cursor-pointer">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={profileData.available}
                        onChange={(e) => setProfileData((prev) => ({ ...prev, available: e.target.checked }))}
                        className="sr-only"
                      />
                      <div className={`w-12 h-6 rounded-full ${profileData.available ? 'bg-green-500' : 'bg-gray-300'} transition-colors`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${profileData.available ? 'transform translate-x-6' : ''}`}></div>
                    </div>
                    <span className="ml-3 text-sm font-medium text-gray-700">
                      {profileData.available ? 'Available for appointments' : 'Not available'}
                    </span>
                  </label>
                ) : (
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full ${profileData.available ? 'bg-green-500' : 'bg-red-500'} mr-2`}></div>
                    <span className="text-sm font-medium">
                      {profileData.available ? 'Available for appointments' : 'Not available for appointments'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                About
              </h3>
              {isEdit ? (
                <textarea
                  value={profileData.about}
                  onChange={(e) => setProfileData((prev) => ({ ...prev, about: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 h-40"
                  placeholder="Tell patients about your expertise, experience, and approach to care..."
                />
              ) : (
                <p className="text-gray-700 text-sm leading-relaxed">
                  {profileData.about || "No information provided yet."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
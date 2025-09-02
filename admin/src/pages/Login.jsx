import React, { useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AdminContext } from '../context/AdminContext.jsx';
import { DoctorContext } from '../context/DoctorContext.jsx';

const Login = () => {
    const [state, setState] = useState('Admin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { setAtoken, backendUrl } = useContext(AdminContext);
    const { setDToken } = useContext(DoctorContext);

    const onSubmitHandler = async (event) => {
        event.preventDefault();
        setIsLoading(true);
        
        try {
            if (state === 'Admin') {
                try {
                    const { data } = await axios.post(`${backendUrl}/api/admin/login`, {
                        email,
                        password
                    });

                    if (data.success) {
                        localStorage.setItem('aToken', data.token);
                        setAtoken(data.token);
                        toast.success('Admin login successful!');
                    }
                } catch (adminError) {
                   console.error('Admin login error:', adminError);
                    if (adminError.response && adminError.response.data) {
                        toast.error(adminError.response.data.message || 'Admin login failed');
                    } else {
                        toast.error('Admin login failed. Please try again.');
                    }
                }
            } else {
             
                try {
                    const { data } = await axios.post(`${backendUrl}/api/doctor/login`, {
                        email,
                        password
                    });

                    if (data.success) {
                        localStorage.setItem('dToken', data.token);
                        setDToken(data.token);
                        toast.success('Doctor login successful!');
                        console.log(data.token);
                    }
                } catch (doctorError) {
                    console.error('Doctor login error:', doctorError);
                    if (doctorError.response && doctorError.response.data) {
                        toast.error(doctorError.response.data.message || 'Doctor login failed');
                    } else {
                        toast.error('Doctor login failed. Please try again.');
                    }
                }
            }
        } catch (error) {
            console.error('Unexpected error:', error);
            toast.error('An unexpected error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={onSubmitHandler} className='min-h-[80vh] flex items-center'>
            <div className='flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-[#5E5E5E] text-sm shadow-lg'>
                <p className='text-2xl font-semibold m-auto'>
                    <span className='text-[#5F6FFF]'>{state}</span> Login
                </p>
                
                <div className='w-full'>
                    <p>Email</p> 
                    <input 
                        onChange={(e) => setEmail(e.target.value)} 
                        value={email} 
                        className='border border-[#DADADA] rounded w-full p-2 mt-1' 
                        type="email" 
                        required
                        disabled={isLoading}
                    />
                </div>
                
                <div className='w-full'>
                    <p>Password</p> 
                    <input 
                        onChange={(e) => setPassword(e.target.value)} 
                        value={password} 
                        className='border border-[#DADADA] rounded w-full p-2 mt-1' 
                        type="password" 
                        required
                        disabled={isLoading}
                    />
                </div>
                
                <button 
                    type="submit"
                    className='bg-[#5F6FFF] text-white rounded-md w-full py-2 text-base disabled:opacity-50'
                    disabled={isLoading}
                >
                    {isLoading ? 'Logging in...' : 'Login'}
                </button>
                
                {state === 'Admin' 
                    ? <p>Doctor Login? <span className='text-[#5F6FFF] underline cursor-pointer' onClick={() => setState('Doctor')}>Click here</span></p>
                    : <p>Admin Login? <span className='text-[#5F6FFF] underline cursor-pointer' onClick={() => setState('Admin')}>Click here</span></p>
                }
            </div>
        </form>
    );
};

export default Login;
import React from 'react'
import { assets } from '../assets/assets'

const About = () => {
  return (
    <div>
      
       <div className="text-center text-2xl pt-10 text-gray-500">
        <p>About <span className="text-gray-700 font-medium">Us</span></p>
       </div>

       <div className="my-10 flex flex-col md:flex-row gap-12">
        <img className="w-full md:max-w-[360px]" src={assets.about_image} alt="" />
       <div className="flex flex-col justify-center gap-6 md:w-2/4 text-sm text-gray-600 ">
        <p>Welcome to our healthcare platform, where we prioritize your well-being. we strive to connect you with the best medical professionals.</p>
        <p>We connect you with top medical professionals to ensure you receive the best care possible. </p>
        <b className="text-gray-800">Our Vision</b>
        <p>Our vision is to provide accessible and affordable healthcare for all.</p>
       </div>
       </div>

       <div className="text-xl my-4">
       <p>Why <span className="text-gray-700 font-semibold">Choose Us</span></p>
       </div>

       <div className="flex flex-col md:flex-row mb:20">
         <div className="border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-blue-600 hover:text-white transition-all duration-300 text-gray-600 cursor-pointer">
           <b>Efficiency</b>
           <p>We streamline the healthcare process, reducing wait times and improving access to care.</p>
         </div>
          
         <div className="border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-blue-600 hover:text-white transition-all duration-300 text-gray-600 cursor-pointer">
          <b>Convenience</b>
          <p>We offer a user-friendly platform that allows you to access healthcare services from the comfort of your home.</p>
        
         </div>
           
         <div className="border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-blue-600 hover:text-white transition-all duration-300 text-gray-600 cursor-pointer">
          <b>Personalization</b>
          <p>We tailor our services to meet your individual needs, ensuring you receive the most relevant care.</p>
         </div>


       </div>


    </div>
  )
}

export default About

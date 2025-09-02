import { useContext, useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { assets } from "../assets/assets"
import { AppContext } from '../context/AppContext';

const Navbar = () => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(true); 

  const { token, setToken, userData } = useContext(AppContext);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
    
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []);

  const logout = () => {
    setToken(false);
    localStorage.removeItem('token');
    setShowProfileMenu(false);
    navigate('/');
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-between text-sm py-4 mb-5 border-b border-b-gray-400">
        <img className="w-44" src={assets.logo} alt="Logo" />
        <div className="w-6"></div> 
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between text-sm py-4 mb-5 border-b border-b-gray-400">
    
      <img
        onClick={() => navigate('/')}
        className="w-44 cursor-pointer"
        src={assets.logo}
        alt="Logo"
      />

    
      <ul className="hidden md:flex items-start gap-5 font-medium">
        <NavLink to="/">
          <li className="py-1">Home</li>
        </NavLink>
        <NavLink to="/doctors">
          <li className="py-1">All Doctors</li>
        </NavLink>
        <NavLink to="/about">
          <li className="py-1">About</li>
        </NavLink>
        <NavLink to="/contact">
          <li className="py-1">Contact</li>
        </NavLink>
      </ul>

       <div className="flex items-center gap-4 relative">
        {token && userData ? (
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <img className="w-8 h-8 rounded-full object-cover" src={userData.image} alt="Profile" />
            <img className="w-2.5" src={assets.dropdown_icon} alt="Dropdown" />
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 text-white px-8 py-3 rounded-full font-light hidden md:block"
          >
            Create Account
          </button>
        )}

        {showProfileMenu && (
          <div className="absolute top-12 right-0 text-base font-medium text-gray-600 z-20">
            <div className="min-w-48 bg-white rounded-md flex flex-col gap-2 p-4 shadow-lg border border-gray-200">
              <p
                onClick={() => {
                  navigate('/my-profile');
                  setShowProfileMenu(false);
                }}
                className="hover:text-black cursor-pointer py-2 px-3 rounded-md hover:bg-gray-100"
              >
                My Profile
              </p>
              <p
                onClick={() => {
                  navigate('/my-appointments');
                  setShowProfileMenu(false);
                }}
                className="hover:text-black cursor-pointer py-2 px-3 rounded-md hover:bg-gray-100"
              >
                My Appointments
              </p>
              <p
                onClick={logout}
                className="hover:text-black cursor-pointer py-2 px-3 rounded-md hover:bg-gray-100"
              >
                Logout
              </p>
            </div>
          </div>
        )}

         <img
          onClick={() => setShowMenu(true)}
          className="w-6 md:hidden cursor-pointer"
          src={assets.menu_icon}
          alt="menu"
        />
      </div>

    
      <div
        className={`${
          showMenu ? 'fixed inset-0' : 'hidden'
        } md:hidden z-20 bg-white transition-all`}
      >
        <div className="flex items-center justify-between py-4 px-5">
          <img  className="w-36" src={assets.logo} alt="Logo" />
          <img
            className="w-7 cursor-pointer"
            onClick={() => setShowMenu(false)}
            src={assets.cross_icon}
            alt="close"
          />
        </div>
        <ul className="flex flex-col items-center gap-2 mt-5 px-5 text-lg font-medium">
          <NavLink onClick={() => setShowMenu(false)} to="/">
            <p className="px-4 py-2 rounded inline-block">Home</p>
          </NavLink>
          <NavLink onClick={() => setShowMenu(false)} to="/doctors">
            <p className="px-4 py-2 rounded inline-block">All Doctors</p>
          </NavLink>
          <NavLink onClick={() => setShowMenu(false)} to="/about">
            <p className="px-4 py-2 rounded inline-block">About</p>
          </NavLink>
          <NavLink onClick={() => setShowMenu(false)} to="/contact">
            <p className="px-4 py-2 rounded inline-block">Contact</p>
          </NavLink>
          
          {!token && (
            <button
              onClick={() => {
                setShowMenu(false);
                navigate('/login');
              }}
              className="bg-blue-600 text-white px-8 py-3 rounded-full font-light mt-4"
            >
              Create Account
            </button>
          )}
        </ul>
      </div>

       {showMenu && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden"
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
}

export default Navbar;


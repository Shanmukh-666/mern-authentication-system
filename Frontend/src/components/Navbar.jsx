import { useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { toast } from "react-toastify"
import axios from 'axios';

const Navbar = () => {
    const navigate = useNavigate();
    const { userData, backendUrl, setUserData, setIsLoggedIn } = useContext(AppContext);

    const sendVerificationOtp = async () => {
        try {
            const { data } = await axios.post(backendUrl + '/api/auth/send-verify-otp');
            if (data.success) {
                navigate('/email-verify');
                toast.success(data.message);
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    }

    const logout = async () => {
        try {
            const { data } = await axios.post(backendUrl + '/api/auth/logout');
            if (data.success) {
                toast.success(data.message);
                setIsLoggedIn(false);
                setUserData(false);
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    }

    return (
        <div className='w-full flex justify-between items-center p-4 sm:p-6 sm:px-24 absolute top-0'>
            <img src={assets.logo} alt="" className='w-28 sm:w-32'/>
            {userData ?
                <div className='w-8 h-8 flex justify-center items-center bg-black rounded-full text-white relative group'>
                    {userData.name[0].toUpperCase()}
                    <div className='absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-10'>
                        <ul className='list-none m-0 p-2 bg-white shadow-lg border border-black rounded-lg text-sm'>
                            {!userData.isAccountVerified && <li onClick={sendVerificationOtp} className='py-1 px-2 hover:bg-gray-200 cursor-pointer rounded-sm'>Verify Email</li> }
                            <li onClick={logout} className='py-1 px-2 hover:bg-gray-200 cursor-pointer text-red-500 pr-10 rounded-sm'>Logout</li>
                        </ul>
                    </div>
                </div> :
                <button onClick={() => navigate('/login')} className='flex items-center gap-2 border border-grey-500 rounded-full px-6 py-2 text-gray-800 hover:bg-gray-100 transition-all cursor-pointer'>Login <img src={assets.arrow_icon} alt="" className='' /></button>
            }
        </div>
    )
}

export default Navbar

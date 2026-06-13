import { useNavigate } from "react-router-dom"
import { assets } from "../assets/assets"
import { useState, useRef, useContext } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { toast } from 'react-toastify';


const ResetPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isEmailSent, setIsEmailSent] = useState('');
    const [otp, setOtp] = useState(0);
    const [isOtpSubmitted, setIsOtpSubmitted] = useState(false);
    const inputRefs = useRef([]);
    const { backendUrl } = useContext(AppContext);
    axios.defaults.withCredentials = true;



    const handleInput = (e, index) => {
        if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
            inputRefs.current[index + 1].focus();
        }
    }

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && e.target.value === '' && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    }

     const handlePaste = (e) => {
        const paste = e.clipboardData.getData('text');
        const pasteArray = paste.split('');
        pasteArray.forEach((char, index) => {
            if (inputRefs.current[index]) {
                inputRefs.current[index].value = char;
                inputRefs.current[index].focus();
            }
        });
    }

    const onSubmitEmail = async (e) => {
        try {
            e.preventDefault();
            const { data } = await axios.post(backendUrl + "/api/auth/send-reset-otp", { email });
            if (data.success) {
                toast.success(data.message);
                setIsEmailSent(true);
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    }

    const onSubmitOtp = async (e) => {
        try {
            e.preventDefault();
            const otpArray = inputRefs.current.map(e => e.value);
            const otp = otpArray.join('');
            setOtp(otp);
            setIsOtpSubmitted(true);
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    }

    const onSubmitNewPassword = async (e) => {
        try {
            e.preventDefault();
            const { data } = await axios.post(backendUrl + "/api/auth/reset-password", { email, otp, newPassword});
            data.success ? toast.success(data.message) : toast.error(data.message);
            data.success && navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-blue-200 to bg-purple-400">
            <img src={assets.logo} onClick={() => navigate("/")} alt="" className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer" />

            {
                !isEmailSent
                &&
                <form onSubmit = {(e) => onSubmitEmail(e)} className = 'bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
                    <h1 className="text-white text-2xl font-semibold text-center mb=4">Reset password</h1>
                    <p className="text-center mb-6 text-indigo-300">Enter your registered email address</p>
                    <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
                        <img src={assets.mail_icon} alt="" className="w-3 h-3"/>
                        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-transparent outline-none text-white" required/>
                    </div>
                    <button className="w-full py-2.5 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full cursor-pointer">Submit</button>
                 </form>
            }
            
            {
                isEmailSent && !isOtpSubmitted && 

                <form onSubmit={(e) => onSubmitOtp(e)} className = 'bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
                    <h1 className="text-white text-2xl font-semibold text-center mb=4">Reset password OTP</h1>
                    <p className="text-center mb-6 text-indigo-300">Enter the 6-digit code sent to your email id</p>
                    <div className="flex justify-between mb-8">
                        {Array(6).fill(0).map((_, index) => (
                            <input type="text" ref={(e) => inputRefs.current[index] = e} onKeyDown={(e) => handleKeyDown(e, index)} onInput={(e) => handleInput(e, index)} onPaste={(e) => handlePaste(e)} maxLength='1' key={index} required className="w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md"/>
                        ))};
                    </div>
                    <button className="w-full py-2.5 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full cursor-pointer">Submit</button>
                </form>
            }

            {
                isEmailSent && isOtpSubmitted && 
                <form onSubmit={(e) => onSubmitNewPassword(e)} className = 'bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
                    <h1 className="text-white text-2xl font-semibold text-center mb=4">New password</h1>
                    <p className="text-center mb-6 text-indigo-300">Enter the new password below</p>
                    <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
                        <img src={assets.lock_icon} alt="" className="w-3 h-3"/>
                        <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="bg-transparent outline-none text-white"/>
                    </div>
                    <button className="w-full py-2.5 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full cursor-pointer">Submit</button>
                </form>
            }

        </div>
    )
}

export default ResetPassword

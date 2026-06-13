import { assets } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { useContext, useEffect, useRef } from "react";
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import axios from "axios";

const EmailVerify = () => {
    const navigate = useNavigate();
    const inputRefs = useRef([]);
    const { backendUrl, isLoggedIn, userData, getUserData } = useContext(AppContext);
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
    
    const onSubmitHandler = async (e) => {
        try {
            e.preventDefault();
            const otpArray = inputRefs.current.map(e => e.value);
            const otp = otpArray.join('');
            const { data } = await axios.post(backendUrl + "/api/auth/verify-account", { otp });
            if (data.success) {
                toast.success(data.message);
                getUserData();
                navigate('/');
            } else {
                toast.error(data.message);
            }

        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    }

    useEffect(() => {
        if (isLoggedIn && userData.isAccountVerified) {
            navigate('/')
        }
    }, [isLoggedIn, userData, navigate]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-blue-200 to bg-purple-400">
            <img src={assets.logo} onClick={() => navigate("/")} alt="" className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer" />
            <form onSubmit={onSubmitHandler} className = 'bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'>
                <h1 className="text-white text-2xl font-semibold text-center mb=4">Email Verify OTP</h1>
                <p className="text-center mb-6 text-indigo-300">Enter the 6-digit code sent to your email id</p>
                <div className="flex justify-between mb-8">
                    {Array(6).fill(0).map((_, index) => (
                        <input type="text" ref={(e) => inputRefs.current[index] = e} onKeyDown={(e) => handleKeyDown(e, index)} onInput={(e) => handleInput(e, index)} onPaste={(e) => handlePaste(e)} maxLength='1' key={index} required className="w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md"/>
                    ))};
                </div>
                <button className="w-full py-3 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full cursor-pointer">Verify email</button>
            </form>
        </div>
    )
}

export default EmailVerify

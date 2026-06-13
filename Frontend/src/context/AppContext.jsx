import axios from "axios";
import { createContext, useEffect } from "react";
import { useState } from 'react';
import { toast } from 'react-toastify';

export const AppContext = createContext();

export const AppContextProvider = (props) => {
    const backendUrl = "http://localhost:3000";
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userData, setUserData] = useState(false);
    axios.defaults.withCredentials = true;

    const getUserData = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/user/data');
            if (data.success) {
                setUserData(data.userData);
                console.log(data);
            }
        } catch (err) {
            toast.error("Something went wrong. Please login again");
        }   
    }

    const getAuthState = async () => {
        try {
            const { data } = await axios.get(backendUrl + "/api/auth/is-auth");
            console.log(data);
            if (data.success) {
                setIsLoggedIn(true);
                getUserData();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    }

    useEffect(() => {
        getAuthState();
    }, []);

    const value = {
        backendUrl,
        isLoggedIn, 
        setIsLoggedIn,
        userData,
        setUserData,
        getUserData
    }
    
    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}
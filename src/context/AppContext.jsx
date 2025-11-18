import { createContext, use, useState } from "react";
import { useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const CurrencySymbol = "$";
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [doctors, setDoctors] = useState([]);
  const [token, setToken] = useState(
    localStorage.getItem("token") ? localStorage.getItem("token") : false
  );
  const [userData, setUserData] = useState(false);

  // Fetches the doctors data from the backend

  const getDoctorsData = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/doctor/list");
      if (data.success) {
        setDoctors(data.doctors);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // Fetches the user data from the backend
  const loadUserData = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/user/get-profile", {
        headers: { token },
      });
      if (data.success) {
        setUserData(data.userData);
      } else {
        toast.error("server error");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // Defines what data will be shared through the context
  const value = {
    doctors,
    getDoctorsData,
    CurrencySymbol,
    backendUrl,
    token,
    setToken,
    userData,
    setUserData,
    loadUserData,
    getDoctorsData,
  };

  // useEffect to fetch the doctors data when the component mounts
  useEffect(() => {
    getDoctorsData();
  }, []);

  // useEffect to load user data when the token changes
  useEffect(() => {
    if (token) {
      loadUserData();
    } else {
      setUserData(false);
    }
  }, [token]);

  // Returns the Provider component from the Context
  // The value prop determines what data is available to consuming components
  // props.children represents any components nested within this provider
  // This makes the doctors data available to all child components
  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};

export default AppContextProvider;

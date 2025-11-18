import React, { useState } from "react";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useEffect } from "react";
import { set } from "mongoose";

const Login = () => {
  const { backendUrl, token, setToken } = useContext(AppContext);

  const [state, setState] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [dateOfBirth, setdateOfBirth] = useState("");
  const [address, setAddress] = useState("");
  const [CNumber, setCNumber] = useState("");
  const [ECNumber, setECNumber] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (state === "login") {
        const { data } = await axios.post(backendUrl + "/api/user/login", {
          email,
          password,
        });
        console.log("this is login data :- " + data);
        if (data.success) {
          console.log("this is login in if condition :- " + data);
          localStorage.setItem("token", data.token);
          setToken(data.token);
          toast.success("Login successful!");

          // Clear the form fields after successful login
          setEmail("");
          setPassword("");
        } else {
          toast.error(data.message);
        }
      } else if (state === "Sign Up") {
        const { data } = await axios.post(backendUrl + "/api/user/register", {
          name,
          email,
          password,
        });

        if (data.success) {
          localStorage.setItem("token", data.token);
          setToken(data.token);
          toast.success("Registration successful!");

          // Clear the form fields after successful registration
          setName("");
          setEmail("");
          setPassword("");
          setGender("");
          setdateOfBirth("");
          setAddress("");
          setCNumber("");
          setECNumber("");
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      navigate("/");
    }
  }, [token]);

  return (
    <form onSubmit={handleSubmit} className="min-h-[80vh] flex items-center">
      <div className="flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-zinc-900 text-sm shadow-lg">
        <p className="text-2xl font-semibold">
          {state === "Sign Up" ? "Create Account" : "Login"}
        </p>
        <p>
          Please {state === "Sign Up" ? "Sign Up" : "Log In"} to Book
          Appointment
        </p>

        {state === "Sign Up" && (
          <>
            <div className="w-full">
              <p>Full Name :</p>
              <input
                className="border border-zinc-300 rounded w-full p-2 mt-1"
                type="text"
                onChange={(e) => setName(e.target.value)}
                value={name}
              />
            </div>
            <div className="w-full">
              <p>Gender :</p>
              <select
                className="border border-zinc-300 rounded w-full p-2 mt-1"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="w-full">
              <p>Date Of Birth :</p>
              <input
                className="border border-zinc-300 rounded w-full p-2 mt-1"
                type="date"
                onChange={(e) => setdateOfBirth(e.target.value)}
                value={dateOfBirth}
              />
            </div>

            <div className="w-full">
              <p>Address :</p>
              <input
                className="border border-zinc-300 rounded w-full p-2 mt-1"
                type="text"
                onChange={(e) => setAddress(e.target.value)}
                value={address}
              />
            </div>

            <div className="w-full">
              <p>Contact Number :</p>
              <input
                className="border border-zinc-300 rounded w-full p-2 mt-1"
                type="number"
                onChange={(e) => setCNumber(e.target.value)}
                value={CNumber}
              />
            </div>

            <div className="w-full">
              <p>Emergency Contact :</p>
              <input
                className="border border-zinc-300 rounded w-full p-2 mt-1"
                type="number"
                onChange={(e) => setECNumber(e.target.value)}
                value={ECNumber}
              />
            </div>
          </>
        )}

        <div className="w-full">
          <p>Email :</p>
          <input
            className="border border-zinc-300 rounded w-full p-2 mt-1"
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
          />
        </div>

        <div className="w-full">
          <p>Password :</p>
          <input
            className="border border-zinc-300 rounded w-full p-2 mt-1"
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />
        </div>

        <button
          type="submit"
          className="bg-primary text-white w-full py-2 rounded-md text-base"
        >
          {state === "Sign Up" ? "Create Account" : "Login"}
        </button>

        {state === "Sign Up" ? (
          <p className="text-sm text-center w-full">
            Already have an account?{" "}
            <span
              className="text-primary cursor-pointer underline"
              onClick={() => {
                setState("Login");
              }}
            >
              Login
            </span>
          </p>
        ) : (
          <p className="text-sm text-center w-full">
            Don't have an account?{" "}
            <span
              className="text-primary cursor-pointer underline"
              onClick={() => {
                setState("Sign Up");
              }}
            >
              Sign Up
            </span>
          </p>
        )}
      </div>
    </form>
  );
};

export default Login;

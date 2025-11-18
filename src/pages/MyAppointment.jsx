import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";

const MyAppointment = () => {
  const { backendUrl, token, getDoctorsData } = useContext(AppContext);
  const { state } = useLocation();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const month = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Function to format the slot date
  // Example: "2023-10-15" to "15 Oct 2023
  const slotDateFormate = (slotDate) => {
    const dateArray = slotDate.split("-");
    return `${dateArray[2]} ${month[parseInt(dateArray[1]) - 1]} ${
      dateArray[0]
    }`;
  };

  //API Call For To Get User Appointment
  const getUserAppointment = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/user/appoitments", {
        headers: { token },
      });

      if (data.success) {
        setAppointments(data.appointments.reverse()); // this reverse use for appointment show at the top
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      getUserAppointment();
    }
  }, [token]);

  const handleCancel = async (appointmentID) => {
    try {
      console.log("Cancelling appointment with ID:", appointmentID);

      const response = await axios.post(
        backendUrl + "/api/user/cancel-appointment",
        { appointmentID },
        { headers: { token } }
      );

      const data = response.data;

      if (data && data.success) {
        toast.success("Appointment cancelled successfully");
        getUserAppointment();
        getDoctorsData();
      } else {
        toast.error(data?.message || "Something went wrong");
      }
    } catch (error) {
      console.error("Cancel appointment error:", error);
      toast.error("Failed to cancel appointment");
    }
  };
 
  const handleAddNew = () => {
    navigate("/doctors"); // Adjust route as per your project
  };

  return (
    <div className="m-20">
      <p className="pb-4 font-medium text-zinc-700 border-b flex justify-between items-center text-2xl">
        My Appointments
        <button
          onClick={handleAddNew}
          className="text-sm bg-primary text-white px-4 py-2 rounded-full hover:bg-indigo-700"
        >
          + Add Another Appointment
        </button>
      </p>

      {appointments.length > 0 ? (
        appointments.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-4 border-b"
          >
            <div>
              <img
                className="w-32 h-32 object-cover bg-indigo-200 rounded-lg"
                src={item.docData.image}
                alt="Doctor"
              />
            </div>
            <div className="flex-1 text-sm text-zinc-600">
              <p className="text-neutral-800 font-semibold">
                {item.docData.name}
              </p>
              <p>{item.docData.speciality}</p>
              <p className="text-zinc-700 font-medium mt-1">Address:</p>
              <p className="text-xs">{item.docData.address?.line1}</p>
              <p className="text-xs">{item.docData.address?.line2}</p>
              <p className="text-xs mt-1">
                <span className="text-sm text-neutral-700 font-medium">
                  Date & Time:
                </span>{" "}
                {slotDateFormate(item.slotDate)} | {item.slotTime}
              </p>
            </div>
            <div className="flex flex-col gap-3 justify-end">
              {!item.cancelled && (
                <button className="text-sm text-stone-500 sm:min-w-48 py-2 border rounded-full hover:bg-primary hover:text-white transition-colors duration-200">
                  Pay Online
                </button>
              )}
              {!item.cancelled && (
                <button
                  onClick={() => handleCancel(item._id)}
                  className="text-sm text-stone-500 sm:min-w-48 py-2 border rounded-full hover:bg-red-900 hover:text-white transition-colors duration-200"
                >
                  Cancel Appointment
                </button>
              )}
              {item.cancelled && (
                <button className="sm:min-w-48 py-2 border border-red-500 text-red-500">
                  Appointment Cancelled
                </button>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="text-gray-600 mt-4">No appointments booked yet.</p>
      )}
    </div>
  );
};

export default MyAppointment;

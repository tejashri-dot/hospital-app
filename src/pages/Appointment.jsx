import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets_frontend/assets";
import RelatedDoctors from "../component/RelatedDoctors";
import { toast } from "react-toastify";
import axios from "axios";

const Appointment = () => {
  //this line for take id from  topDoctors List  from passing onclick function
  const { docId } = useParams();

  const navigate = useNavigate();

  // take all doctors data from the doctors file
  const { doctors, CurrencySymbol, backendUrl, token, getDoctorsData } =
    useContext(AppContext);

  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  // create state variable
  const [docInfo, setDocInfo] = useState(null);
  const [docSlots, setdocSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState("");

  // gate avilable slot
  const getAvilableSlots = () => {
    setdocSlots([]);

    //getting Current Date
    let today = new Date();

    for (let i = 0; i < 7; i++) {
      //getting Date With Index
      let CurrentDate = new Date(today);
      CurrentDate.setDate(today.getDate() + i);

      //setting end Time of the Date with Index
      let endTime = new Date();
      endTime.setDate(today.getDate() + i);
      //(Hours, Minutes, Seconds, Milliseconds)
      endTime.setHours(21, 0, 0, 0);

      //setting Hours
      if (today.getDate() === CurrentDate.getDate()) {
        CurrentDate.setHours(
          //hr jr 10 peksha mothe astil tr ahe tya hr made 1 hr vadhun dyayicha nsel tr 10AM set
          CurrentDate.getHours() > 10 ? CurrentDate.getHours() + 1 : 10
        );
        //same as minitus
        CurrentDate.setMinutes(CurrentDate.getMinutes() > 30 ? 30 : 0);
      } else {
        CurrentDate.setHours(10);
        CurrentDate.setMinutes(0);
      }

      let timeSlot = [];

      while (CurrentDate < endTime) {
        //time formate like  09:00 PM
        let formattedTime = CurrentDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        //if time is booked hide this time from patient
        let day = CurrentDate.getDate();
        let month = CurrentDate.getMonth() + 1; // Months are zero-based in JavaScript
        let year = CurrentDate.getFullYear();

        const slotDate = `${day}-${month}-${year}`;
        const slotTime = formattedTime;
        const isSlotAvailable =
          !docInfo?.slot_booked?.[slotDate]?.includes(slotTime);

        if (isSlotAvailable) {
          // add slot to array
          timeSlot.push({
            datetime: new Date(CurrentDate),
            time: formattedTime,
          });
        }

        //Increament Current Time By 30 Minutes
        CurrentDate.setMinutes(CurrentDate.getMinutes() + 30);
      }

      setdocSlots((prev) => [...prev, timeSlot]);
    }
  };

  // handle book appointment
  const bookAppointment = async () => {
    //check user login or not
    if (!token) {
      toast.warn("Please Login to Book Appointment");
      return navigate("/login");
    }

    try {
      const date = docSlots[slotIndex][0].datetime;

      let day = date.getDate();
      let month = date.getMonth() + 1; // Months are zero-based in JavaScript
      let year = date.getFullYear();

      const slotDate = `${day}-${month}-${year}`;

      const { data } = await axios.post(
        `${backendUrl}/api/user/book-appointment`,
        {
          docId,

          slotTime,
          slotDate,
        },
        {
          headers: { token },
        }
      );

      if (data.success) {
        toast.success("Appointment Booked Successfully");
        getDoctorsData(); // refresh doctors data
        navigate("/My-Appointment");
      } else {
        console.log(data);

        toast.error(data.message);
      }
    } catch (error) {
      console.error("Error booking appointment:", error);
      toast.error("Failed to book appointment. Please try again later.");
    }
  };

  useEffect(() => {
    const docinfo = doctors.find((doc) => doc._id === docId);
    if (docinfo && !docinfo.slot_booked) {
      docinfo.slot_booked = {};
    }
    setDocInfo(docinfo);
  }, [doctors, docId]);

  useEffect(() => {
    if (docInfo) {
      getAvilableSlots();
    }
  }, [docInfo]);
  // when changes happen in docInfo the call the getAvilableSlot Method

  useEffect(() => {
    console.log(docSlots);
  }, [docSlots]);

  return (
    // this condition for initial docInfo have null at that time error showing thats whay if data have then show info
    docInfo && (
      <div className="ml-8 mr-8">
        {/* ----------Doctors Details -------------- */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <img
              className="bg-primary w-full sm:max-w-72 rounded-lg"
              src={docInfo.image}
              alt=""
            />
          </div>

          <div className="flex-1 border border-gray-500 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0">
            {/* -----------Doc Info :- name, Degree, Experience  */}
            <p className="flex items-center gap-2 text-2xl font-medium text-gray-900">
              {docInfo.name}{" "}
              <img className="w-5" src={assets.verified_icon} alt="" />
            </p>
            <div className="flex items-center gap-3 text-sm mt-1 text-gray-700">
              <p>
                {docInfo.degree} - {docInfo.speciality}
              </p>
              <button className="py-0.5 px-2 border text-xs rounded-full">
                {docInfo.experience}
              </button>
            </div>
            {/* ---------Doctors About ---------------- */}
            <div>
              <p className="flex items-center gap-1 text-sm font-medium text-gray-900  mt-3 ">
                About <img src={assets.info_icon} alt="" />
              </p>
              <p className="text-gray-500 text-sm max-w-[700px] mt-2">
                {docInfo.about}
              </p>
            </div>
            <p className="text-gray-500 font-medium mt-4">
              Appointment Fee :
              <span className="text-gray-600">
                {CurrencySymbol}
                {docInfo.fees}
              </span>
            </p>
          </div>
        </div>

        {/* -------Booking Slot -------------------- */}
        <div className="sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700">
          <p>Booking Slot</p>
          <div className="flex gap-3 items-center w-full overflow-x-scroll mt-4">
            {docSlots.length &&
              docSlots.map((item, index) => (
                <div
                  onClick={() => setSlotIndex(index)}
                  className={`text-center py-6 min-w-16 rounded-full cursor-pointer ${
                    slotIndex === index
                      ? "bg-primary text-white"
                      : "border border-gray-300"
                  }`}
                  key={index}
                >
                  <p>{item[0] && daysOfWeek[item[0].datetime.getDay()]}</p>
                  <p>{item[0] && item[0].datetime.getDate()}</p>
                </div>
              ))}
          </div>
          <div className="flex gap-3 items-center w-full overflow-x-scroll mt-4">
            {docSlots.length &&
              docSlots[slotIndex].map((item, index) => (
                <p
                  onClick={() => setSlotTime(item.time)}
                  className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${
                    item.time === slotTime
                      ? "bg-primary text-white"
                      : "text-gray-400 border border-gray-300"
                  }`}
                  key={index}
                >
                  {item.time.toLowerCase()}
                </p>
              ))}
          </div>
          <button
            className="bg-primary text-white text-sm font-light px-14 py-3 rounded-full my-6"
            onClick={bookAppointment}
          >
            Book Appointment
          </button>
        </div>

        {/* Listing Related Doctors */}
        <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
      </div>
    )
  );
};

export default Appointment;

import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets_frontend/assets";
import axios from "axios";
import { toast } from "react-toastify";

const MyProfile = () => {
  const { userData, setUserData, token, backendUrl, loadUserData } =
    useContext(AppContext);

  console.log("userData form my profile = ", userData.address);

  const [isEdit, setIsEdit] = useState(true);

  const [image, setImage] = useState(false);

  const updateUserProfileData = async () => {
    try {
      const formData = new FormData();
      formData.append("name", userData.name);
      formData.append("email", userData.email);
      formData.append("phone", userData.phone);
      formData.append("address", JSON.stringify(userData.address));
      formData.append("gender", userData.gender);
      formData.append("dob", userData.dob);

      image && formData.append("image", image);

      const { data } = await axios.post(
        backendUrl + "/api/user/update-profile",
        formData,
        {
          headers: {
            token: token,
          },
        }
      );
      console.log("data from update profile = ", data);
      if (data.success) {
        toast.success(data.message);
        // Update userData in AppContext
        loadUserData();
        setIsEdit(false);
        setImage(false);
      } else {
        toast.error("profile update failed");
        console.log(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update profile. Please try again.");
    }
  };

  return (
    userData && (
      <div className="max-w-lg flex flex-col gap-2 text-sm md:text-base mx-auto mt-10 p-5 bg-stone-200 rounded-lg shadow-md">
        {isEdit ? (
          <label htmlFor="image">
            <div className=" inline-block relative cursor-pointer hover:opacity-90 transition-opacity duration-200 ">
              <img
                className="w-36 rounded-full object-cover opacity-75"
                src={image ? URL.createObjectURL(image) : userData.image}
                alt=""
              />

              {!image && (
                <img
                  className="w-10 absolute bottom-20 right-20 hover:opacity-100 opacity-0 transition-opacity duration-200"
                  src={assets.upload_icon}
                  alt="upload icon"
                />
              )}
            </div>
            <input
              onChange={(e) => setImage(e.target.files[0])}
              type="file"
              id="image"
              hidden
            />
          </label>
        ) : (
          <img className="w-36 rounded" src={userData.image} alt="" />
        )}

        {isEdit ? (
          <input
            className="bg-gray-300 text-3xl font-medium max-w-60 mt-4"
            type="text"
            value={userData.name}
            onChange={(e) =>
              setUserData((prev) => ({ ...prev, name: e.target.value }))
            }
          />
        ) : (
          <p className="font-medium text-3xl text-neutral-800 mt-4">
            {userData.name}
          </p>
        )}

        <hr className="bg-zinc-400 h-[2px] border-none" />
        <div>
          <p className="text-neutral-500 underline mt-3">
            CONTACT INFORMATION{" "}
          </p>
          <div className="grid grid-cols-[1fr_3fr] gap-y-2.5 mt-3 text-neutral-700">
            <p className="font-medium">Email Id : </p>
            <p className="text-blue-500">{userData.email}</p>
            <p className="font-medium">Phone : </p>
            {isEdit ? (
              <input
                type="text"
                className="bg-gray-100 max-w-52"
                value={userData?.phone || ""}
                onChange={(e) =>
                  setUserData((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            ) : (
              <p className="text-blue-400">{userData.phone}</p>
            )}

            <p className="font-medium">Address : </p>
            {isEdit ? (
              <div>
                <input
                  type="text"
                  className="bg-gray-100 max-w-52"
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      address: { ...prev.address, line1: e.target.value },
                    }))
                  }
                  value={userData?.address?.line1 || ""}
                />
                <br />
                <input
                  type="text"
                  className="bg-gray-100 max-w-52"
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      address: { ...prev.address, line2: e.target.value },
                    }))
                  }
                  value={userData?.address?.line2 || ""}
                />
              </div>
            ) : (
              <p className="text-gray-400">
                {userData?.address?.line1} <br /> {userData?.address?.line2}
              </p>
            )}
          </div>
        </div>
        <div>
          <p className="text-neutral-500 underline mt-3">BASIC INFORMATIONS </p>
          <div className="grid grid-cols-[1fr_3fr] gap-y-2.5 mt-3 text-neutral-700">
            <p className="font-medium">Gender : </p>
            {isEdit ? (
              <select
                className="max-w-52 bg-gray-100"
                onChange={(e) =>
                  setUserData((prev) => ({ ...prev, gender: e.target.value }))
                }
                value={userData?.gender || ""}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            ) : (
              <p className="text-gray-400">{userData.name}</p>
            )}

            <p className="font-medium">Birth Date : </p>
            {isEdit ? (
              <input
                className="max-w-52 bg-gray-100"
                type="date"
                onChange={(e) =>
                  setUserData((prev) => ({
                    ...prev,
                    birthdate: e.target.value,
                  }))
                }
                value={userData?.birthdate || ""}
              />
            ) : (
              <p className="text-gray-400">{userData.birthdate}</p>
            )}
          </div>
        </div>
        <div className="mt-10">
          {isEdit ? (
            <button
              className="border border-primary px-8 py-2 rounded-full  hover:bg-red-900 hover:text-white transition-colors duration-200"
              onClick={() => {
                updateUserProfileData();
              }}
            >
              Save Information
            </button>
          ) : (
            <button
              className="border border-primary px-8 py-2 rounded-full hover:bg-primary hover:text-white transition-colors duration-200"
              onClick={() => setIsEdit(true)}
            >
              Edit Information
            </button>
          )}
        </div>
      </div>
    )
  );
};

export default MyProfile;

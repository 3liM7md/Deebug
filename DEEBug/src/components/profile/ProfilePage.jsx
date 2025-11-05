import React, { useState, useEffect } from "react";
import Header from "../ui/Header";
import Footer from "../ui/Footer";

const ProfilePage = () => {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [profilePic, setProfilePic] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) setEmail(user.email);
  }, []);

  const handleUpdate = (e) => {
    e.preventDefault();
    console.log("UPDATE USER DATA", { email, newPassword, profilePic });
  };

  const handlePicUpload = (e) => {
    setProfilePic(e.target.files[0]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFC]">
      <Header />

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-3xl mx-auto py-10 px-6 font-[Manrope]">
        <h1 className="text-3xl font-bold text-[#0EA5E9] mb-8">Profile Settings</h1>

        <form onSubmit={handleUpdate} className="space-y-6">

          {/* Profile Picture */}
          <div className="flex items-center gap-6">
            <img
              src={profilePic ? URL.createObjectURL(profilePic) : "/default-user.png"}
              alt="Profile"
              className="h-20 w-20 rounded-full border border-[#CBD5E1] object-cover"
            />
            <label className="cursor-pointer text-[#0EA5E9] font-semibold">
              Change Photo
              <input type="file" accept="image/*" className="hidden" onChange={handlePicUpload} />
            </label>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-[#334155] mb-1">Email</label>
            <input
              type="email"
              className="w-full border border-[#E2E8F0] rounded px-3 py-2 focus:ring-2 focus:ring-[#0EA5E9]/60"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-[#334155] mb-1">New Password</label>
            <input
              type="password"
              className="w-full border border-[#E2E8F0] rounded px-3 py-2 focus:ring-2 focus:ring-[#0EA5E9]/60"
              placeholder="Enter new password…"
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          {/* Save */}
          <button
            type="submit"
            className="bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Save Changes
          </button>
        </form>
      </main>

      <Footer />
    </div>
  );
};

export default ProfilePage;
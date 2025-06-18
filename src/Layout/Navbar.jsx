import React, { useState } from "react";
import {
  FiMenu,
  FiSearch,
  FiBell,
  FiSettings,
  FiUser,
  FiChevronDown,
} from "react-icons/fi";
import { logoutUser } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const Navbar = ({ toggleSidebar }) => {
  return (
    <div className="flex justify-between items-center bg-white p-4 shadow-md">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Button */}
        <FiMenu
          className="text-gray-700 text-2xl cursor-pointer md:hidden"
          onClick={toggleSidebar}
        />

        {/* Search Bar */}
        <div className="relative"></div>
      </div>

      <div className="flex items-center gap-6">
        <UserDropdown />
      </div>
    </div>
  );
};

const UserDropdown = () => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const user = useSelector((state) => state.user);

  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();

    navigate("/login");
  };

  return (
    <div className="relative">
      <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
      >
        <FiUser className="text-gray-600 text-xl hover:text-primary" />
        <span className="text-gray-700 hidden sm:inline hover:text-primary">
          {user?.fullName}
        </span>
        <FiChevronDown />
      </div>

      {/* Profile Dropdown */}
      {profileDropdownOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md z-50">
          <ul className="py-2">
            <li
              className="px-4 py-2 hover:text-primary cursor-pointer"
              onClick={handleLogout}
            >
              Logout
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default Navbar;

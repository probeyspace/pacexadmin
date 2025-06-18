import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { MdDashboard, MdImage, MdWidgets } from "react-icons/md";
import { BsEyeglasses } from "react-icons/bs";
import { FaUsers, FaUserPlus, FaPlus } from "react-icons/fa";
import { BiCategory } from "react-icons/bi";
import { TbCategoryPlus } from "react-icons/tb";

const menuItems = [
  {
    text: "Banners",
    icon: <MdImage />,
    subItems: [
      { to: "/banners", icon: <MdImage />, text: "Banner List" },
      {
        to: "/banner/create",
        icon: <FaPlus className="text-sm" />,
        text: "Add Banner",
      },
    ],
  },
  {
    text: "Blogs",
    icon: <FaUsers />,
    subItems: [
      { to: "/blog/list", icon: <FaUserPlus />, text: "Blog List" },
      {
        to: "/blog/create",
        icon: <FaUserPlus />,
        text: "Create Blog",
      },
    ],
  },
  // {
  //   text: "Products",
  //   icon: <BsEyeglasses />,
  //   subItems: [
  //     { to: "/products", icon: <BsEyeglasses />, text: "Product List" },
  //     {
  //       to: "/product/create",
  //       icon: <FaPlus className="text-sm" />,
  //       text: "Add Product",
  //     },
  //   ],
  // },
  {
    text: "Testimonials",
    icon: <BsEyeglasses />,
    subItems: [
      { to: "/testimonials", icon: <BsEyeglasses />, text: "Testimonial List" },
      {
        to: "/testimonial/create",
        icon: <FaPlus className="text-sm" />,
        text: "Add Testimonial",
      },
    ],
  },
  {
    text: "Users",
    icon: <FaUsers />,
    subItems: [
      { to: "/users/list", icon: <FaUserPlus />, text: "User List" },
      { to: "/users/add", icon: <FaUserPlus />, text: "Add User" },
    ],
  },
  // {
  //   icon: <BiCategory />,
  //   text: "Category",
  //   subItems: [
  //     { to: "/category", icon: <BiCategory />, text: "Category List" },
  //     {
  //       to: "/category/create",
  //       icon: <TbCategoryPlus />,
  //       text: "Add Category",
  //     },
  //   ],
  // },

  { to: "/contact-list", icon: <MdDashboard />, text: "Contact List" },
];

const Sidebar = ({ mobileSidebarOpen, toggleSidebar }) => {
  const [dropdownsOpen, setDropdownsOpen] = useState({});

  const toggleDropdown = (text) => {
    setDropdownsOpen((prev) => {
      // Close all dropdowns except the one being toggled
      const newState = Object.keys(prev).reduce((acc, key) => {
        acc[key] = false; // Close all dropdowns
        return acc;
      }, {});
      newState[text] = !prev[text]; // Toggle the clicked dropdown
      return newState;
    });
  };

  return (
    <>
      {/* Overlay (Mobile only) */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-40 md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed scrollbar-hidden md:relative w-64 bg-[#1A2942] text-gray-400 text-md transition-all duration-300 z-50 
        h-screen overflow-y-auto ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="flex items-center justify-between p-4">
          <h1 className="text-lg font-bold">PACEX</h1>
          <FiMenu
            className="cursor-pointer text-xl md:hidden"
            onClick={toggleSidebar}
          />
        </div>

        <nav className="flex flex-col gap-4 p-4">
          {menuItems.map((item) =>
            item.subItems ? (
              <div key={item.text}>
                {/* Main Menu Item */}
                <div
                  className="flex items-center gap-3 p-2 hover:text-primary cursor-pointer rounded-md"
                  onClick={() => toggleDropdown(item.text)}
                >
                  {item.icon}
                  <span>{item.text}</span>
                  {dropdownsOpen[item.text] ? (
                    <FiChevronUp />
                  ) : (
                    <FiChevronDown />
                  )}
                </div>

                {/* Dropdown Menu */}
                <div
                  className={`ml-6 flex flex-col overflow-hidden transition-all text-sm duration-300 ease-in-out ${
                    dropdownsOpen[item.text]
                      ? "max-h-[500px] opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  {item.subItems.map((sub) => (
                    <NavItem
                      key={sub.to}
                      {...sub}
                      toggleSidebar={toggleSidebar}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <NavItem key={item.to} {...item} toggleSidebar={toggleSidebar} />
            )
          )}
        </nav>
      </div>
    </>
  );
};

const NavItem = ({ to, icon, text, toggleSidebar }) => (
  <Link
    to={to}
    onClick={toggleSidebar}
    className="flex items-center gap-3 p-2 hover:text-primary cursor-pointer rounded-md"
  >
    {icon}
    <span>{text}</span>
  </Link>
);

export default Sidebar;

import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  RiDashboardLine,
  RiArticleLine,
  RiFileListLine,
  RiContactsLine,
  RiBriefcaseLine,
  RiLogoutBoxLine,
  RiArrowDownSLine,
  RiArrowRightSLine,
  RiCloseLine,
  RiBarChartLine
} from "react-icons/ri";

const Sidebar = ({ mobileSidebarOpen, toggleSidebar }) => {
  const location = useLocation();
  const [openDropdowns, setOpenDropdowns] = useState({});

  const menuItems = [
    {
      type: "link",
      to: "/",
      icon: <RiDashboardLine />,
      text: "Dashboard",
      exact: true
    },
    {
      type: "dropdown",
      text: "Blogs",
      icon: <RiArticleLine />,
      subItems: [
        { to: "/blog/list", text: "Blog List" },
        { to: "/blog/create", text: "Create Blog" },
      ]
    },
    {
      type: "link",
      to: "/contact-list",
      icon: <RiContactsLine />,
      text: "Contacts"
    },
    {
      type: "link",
      to: "/assessment-list",
      icon: <RiBarChartLine />,
      text: "Assessments"
    },
    {
      type: "link",
      to: "/proposals-list",
      icon: <RiFileListLine />,
      text: "Proposals"
    },
    {
      type: "link",
      to: "/career-list",
      icon: <RiBriefcaseLine />,
      text: "Careers"
    },
    {
      type: "link",
      to: "/newsletter",
      icon: <RiBriefcaseLine />,
      text: "Newsletter"
    },
    {
      type: "link",
      to: "/faq/list",
      icon: <RiBriefcaseLine />,
      text: "FAQ Section"
    },
  ];

  const toggleDropdown = (text) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [text]: !prev[text]
    }));
  };

  const isActive = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed lg:sticky top-0 left-0 h-screen z-50
        flex flex-col w-72
        bg-gradient-to-b from-gray-900 to-gray-800
        border-r border-gray-700
        transition-transform duration-300 ease-in-out
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>

        {/* Logo Only - Big and Left Aligned */}
        <div className="px-6 py-5 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between">
            {/* Large Logo - Left Aligned */}
            <div className="w-full">
              <img
                src="/images/logo-1.png"
                alt="PaceX Sports Logo"
                className="h-16 w-auto max-w-[180px] object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                  // Fallback
                  const fallback = e.target.parentNode.querySelector('.logo-fallback');
                  if (fallback) {
                    fallback.style.display = 'block';
                  }
                }}
              />
              {/* Text Fallback if image doesn't load */}
              <div className="logo-fallback hidden">
                <div className="text-2xl font-bold text-white">PACEX SPORTS</div>
              </div>
            </div>

            {/* Close button for mobile */}
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <RiCloseLine className="text-gray-300 text-xl" />
            </button>
          </div>
        </div>

        {/* Navigation Menu - Scrollable area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
          <div className="space-y-1">
            {menuItems.map((item, index) => {
              if (item.type === "link") {
                const active = isActive(item.to, item.exact);
                return (
                  <Link
                    key={index}
                    to={item.to}
                    onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg
                      transition-all duration-150
                      hover:no-underline
                      ${active
                        ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border-l-3 border-blue-500'
                        : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                      }
                    `}
                  >
                    <div className={`text-xl ${active ? 'text-blue-400' : 'text-gray-400'}`}>
                      {item.icon}
                    </div>
                    <span className="font-medium text-sm">{item.text}</span>
                  </Link>
                );
              }

              if (item.type === "dropdown") {
                const isOpen = openDropdowns[item.text];
                const hasActiveChild = item.subItems?.some(sub => isActive(sub.to));

                return (
                  <div key={index} className="space-y-1">
                    <button
                      onClick={() => toggleDropdown(item.text)}
                      className={`
                        w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg
                        transition-all duration-150
                        hover:no-underline
                        ${hasActiveChild
                          ? 'bg-gray-700/50 text-white'
                          : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                        }
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`text-xl ${hasActiveChild ? 'text-purple-400' : 'text-gray-400'}`}>
                          {item.icon}
                        </div>
                        <span className="font-medium text-[16px]">{item.text}</span>
                      </div>
                      {isOpen ? (
                        <RiArrowDownSLine className="text-gray-400 transition-transform duration-200" />
                      ) : (
                        <RiArrowRightSLine className="text-gray-400 transition-transform duration-200" />
                      )}
                    </button>

                    {/* DROPDOWN CONTENT - NO SCROLLBAR */}
                    <div className={`
                      ml-8
                      transition-all duration-200 ease-in-out
                      ${isOpen ? 'opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}
                    `}>
                      <div className="space-y-1 pt-1">
                        {item.subItems?.map((subItem, subIndex) => {
                          const isSubActive = isActive(subItem.to);
                          return (
                            <Link
                              key={subIndex}
                              to={subItem.to}
                              onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                              className={`
                                flex items-center gap-3 px-3 py-2 rounded
                                transition-all duration-150
                                hover:no-underline
                                ${isSubActive
                                  ? 'text-blue-400 bg-blue-900/20'
                                  : 'text-gray-400 hover:text-gray-300 hover:bg-gray-700/30'
                                }
                              `}
                            >
                              <div className={`h-1.5 w-1.5 rounded-full ${isSubActive ? 'bg-blue-500' : 'bg-gray-600'}`}></div>
                              <span className="text-[14px]">{subItem.text}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* Logout Section - Fixed at bottom */}
        <div className="px-4 py-4 border-t border-gray-700 flex-shrink-0">
          <Link
            to="/login"
            onClick={() => {
              localStorage.removeItem('token');
              window.innerWidth < 1024 && toggleSidebar();
            }}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-900/30 hover:text-red-400 transition-all duration-150 hover:no-underline"
          >
            <RiLogoutBoxLine className="text-xl" />
            <span className="font-medium text-base">Logout</span>
          </Link>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
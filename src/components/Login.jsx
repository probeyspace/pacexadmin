// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { loginUser } from "../services/auth";
// import { useDispatch } from "react-redux";
// import { addUser } from "../store/slices/userSlice";

// const Login = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const handleLogin = async (e) => {
//     e.preventDefault();

//     // Simple Validation
//     if (!email || !password) {
//       setError("Please fill in all fields.");
//       return;
//     }

//     try {
//       const res = await loginUser({ email, password });

//       console.log(res);

//       if (res.user) {
//         dispatch(addUser(res.user));
//         navigate("/");
//       }
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   return (
//     <div className="flex h-screen items-center justify-center bg-gradient-to-br from-blue-100 to-purple-200 p-4">
//       <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-white shadow-lg md:flex-row">
//         {/* Left Side - Image */}
//         <div className="hidden w-full md:block md:w-1/2">
//           <img
//             src="/images/3094352.jpg"
//             alt="Modern House"
//             className="h-full w-full object-cover"
//           />
//         </div>

//         {/* Right Side - Form */}
//         <div className="w-full p-6 md:w-1/2 md:p-8">
//           {/* <h2 className="text-2xl font-semibold text-gray-700">
//             <img src="/images/logo.png" alt="" className="h-10" />
//           </h2> */}
//           <p className="mt-2 text-sm text-gray-500">
//             Sign in to access your account
//           </p>

//           {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

//           {/* Form */}
//           <form className="mt-6" onSubmit={handleLogin}>
//             <label className="block">
//               <span className="text-gray-700">Email Address</span>
//               <input
//                 type="email"
//                 className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring focus:ring-blue-200"
//                 placeholder="you@example.com"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//               />
//             </label>

//             <label className="mt-4 block">
//               <span className="text-gray-700">Password</span>
//               <input
//                 type="password"
//                 className="mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-400 focus:ring focus:ring-blue-200"
//                 placeholder="********"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//               />
//             </label>

//             <div className="mt-4 flex flex-col items-start justify-between md:flex-row">
//               {/* <a
//                 href="#"
//                 className="mt-2 text-sm text-blue-600 hover:underline md:mt-0"
//               >
//                 Forgot Password?
//               </a> */}
//             </div>

//             <button className="mt-6 w-full rounded-lg bg-blue-500 p-2 text-white hover:bg-blue-600">
//               Log In
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;


 import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/auth";
import { useDispatch } from "react-redux";
import { addUser } from "../store/slices/userSlice";
import { Sun, Moon } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Check for saved theme preference or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
    } else if (savedTheme === "light") {
      setDarkMode(false);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setDarkMode(prefersDark);
    }
  }, []);

  // Apply dark mode styles to body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark-mode");
      document.body.classList.remove("light-mode");
    } else {
      document.body.classList.add("light-mode");
      document.body.classList.remove("dark-mode");
    }
  }, [darkMode]);

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem("theme", newDarkMode ? "dark" : "light");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    // Simple Validation
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      const res = await loginUser({ email, password });

      console.log(res);

      if (res.user) {
        dispatch(addUser(res.user));
        navigate("/");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Custom CSS classes for dark mode
  const darkModeStyles = `
    .dark-mode {
      --bg-primary: #1f2937;
      --bg-secondary: #111827;
      --text-primary: #f9fafb;
      --text-secondary: #d1d5db;
      --border-color: #374151;
      --button-bg: #374151;
      --button-hover: #4b5563;
      --input-bg: #111827;
      --input-border: #4b5563;
    }
    
    .light-mode {
      --bg-primary: #f9fafb;
      --bg-secondary: #ffffff;
      --text-primary: #111827;
      --text-secondary: #6b7280;
      --border-color: #d1d5db;
      --button-bg: #111827;
      --button-hover: #000000;
      --input-bg: #ffffff;
      --input-border: #d1d5db;
    }
    
    .dark-mode .dark-bg-gray-800 {
      background-color: var(--bg-primary);
    }
    
    .dark-mode .dark-bg-gray-900 {
      background-color: var(--bg-secondary);
    }
    
    .dark-mode .dark-text-white {
      color: var(--text-primary);
    }
    
    .dark-mode .dark-text-gray-300 {
      color: var(--text-secondary);
    }
    
    .dark-mode .dark-border-gray-700 {
      border-color: var(--border-color);
    }
    
    .dark-mode .dark-border-gray-600 {
      border-color: var(--input-border);
    }
    
    .dark-mode .dark-bg-gray-700 {
      background-color: var(--button-bg);
    }
    
    .dark-mode .dark-hover\\:bg-gray-600:hover {
      background-color: var(--button-hover);
    }
    
    .dark-mode .dark-bg-gray-800 {
      background-color: var(--input-bg);
    }
    
    .dark-mode .dark-text-white {
      color: var(--text-primary);
    }
  `;

  return (
    <>
      <style>{darkModeStyles}</style>
      <div className={`min-h-screen flex ${darkMode ? 'dark-mode' : 'light-mode'}`}>
        {/* Left Side - Logo and Text */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-gray-900 to-black text-white flex-col justify-center p-12">
          <div className="max-w-md mx-auto">
            <div className="mb-8">
              {/* <h1 className="text-5xl font-bold tracking-wide">HOTLINE</h1> */}
              <img src="/images/logo-1.png" alt="HOTLINE Logo" className="h-22" />
              <div className="h-1 w-20 bg-white mt-2"></div>
            </div>
            
            <div className="mt-2">
              <h2 className="text-3xl font-semibold mb-4">
                Welcome to PaceX Admin Dashboard.
              </h2>
              <p className="text-gray-300 text-lg">
                Please sign in to continue.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center p-6 md:p-12 bg-gray-50 dark-bg-gray-800">
          {/* Dark/Light Mode Toggle */}
          <div className="absolute top-6 right-6">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-gray-200 dark-bg-gray-700 hover:bg-gray-300 dark-hover:bg-gray-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-900"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <Sun className="h-5 w-5 text-yellow-500" />
              ) : (
                <Moon className="h-5 w-5 text-gray-700" />
              )}
            </button>
          </div>

          <div className="max-w-md w-full mx-auto">
            {/* Mobile Logo */}
            <div className="mb-10 lg:hidden">
              <h1 className="text-4xl font-bold text-gray-900 dark-text-white">HOTLINE</h1>
              <div className="h-1 w-16 bg-gray-900 dark:bg-white mt-2"></div>
              <p className="text-gray-600 dark-text-gray-300 mt-4">
                Welcome to PaceX Admin Dashboard.
              </p>
            </div>

            <div className="bg-white dark-bg-gray-900 p-8">
              <h2 className="text-2xl font-semibold text-gray-800 dark-text-white mb-2">Sign In</h2>
              <p className="text-gray-600 dark-text-gray-300 mb-8">
                Enter your email and password to sign in!
              </p>

              {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div className="mb-6">
                  <label className="block text-gray-700 dark-text-gray-300 text-sm font-medium mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 border border-gray-300 dark-border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition dark-bg-gray-800 dark-text-white"
                    placeholder="info@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mb-8">
                  <label className="block text-gray-700 dark-text-gray-300 text-sm font-medium mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 border border-gray-300 dark-border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition dark-bg-gray-800 dark-text-white"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="cursor-pointer w-full bg-gray-900 dark-bg-gray-700 hover:bg-black dark-hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
                >
                  Sign In
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
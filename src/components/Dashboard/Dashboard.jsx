import React from "react";

const Dashboard = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-2xl w-full">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-6">
          Admin Dashboard
        </h1>
        <div className="space-y-4 text-center text-gray-600 text-lg">
          <p>Welcome to the Admin Dashboard</p>
          <p>Manage your content, users, and settings from here.</p>
          <p>Use the sidebar to navigate through different sections.</p>
          <p>Enjoy managing your application!</p>
          <p>Stay tuned for more features coming soon!</p>
          <p className="text-sm text-gray-400">
            Thank you for using our application.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React from "react";
import { LayoutDashboard, Users, Settings, FileText } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center p-6">
      <div className="bg-white/20 backdrop-blur-xl shadow-2xl rounded-3xl p-10 w-full max-w-4xl border border-white/30">
        
        {/* Logo Section */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center justify-center">
            <img 
              src="/images/logo.png" 
              alt="Logo" 
              className="h-18 w-auto object-contain rounded-xl"
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-5xl font-bold text-center text-white mb-4 drop-shadow-lg">
          Admin Dashboard
        </h1>
        <p className="text-center text-white/80 text-lg mb-10">
          Manage content, users, analytics, and settings easily.
        </p>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/30 transition-all duration-300 hover:scale-105">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-lg">
                {/* Overview 图标已添加 */}
                <LayoutDashboard className="text-white h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Overview</h3>
                <p className="text-white/70 mt-1 text-sm">
                  Track your system overview and analytics.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/30 transition-all duration-300 hover:scale-105">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <Users className="text-white h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Manage Users</h3>
                <p className="text-white/70 mt-1 text-sm">
                  Add, update, or remove platform users.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/30 transition-all duration-300 hover:scale-105">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <FileText className="text-white h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Content Control</h3>
                <p className="text-white/70 mt-1 text-sm">
                  Manage blogs, categories, products & more.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/30 transition-all duration-300 hover:scale-105">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <Settings className="text-white h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Settings</h3>
                <p className="text-white/70 mt-1 text-sm">
                  Update dashboard preferences and configuration.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/50 mt-10 text-sm">
          © {new Date().getFullYear()} PaceX • Admin Panel
        </p>
      </div>
    </div>
  );
}
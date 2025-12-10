import React, { useEffect, useState, useCallback } from "react";
import {
  RiDeleteBin3Line,
  RiSearchLine,
  RiDownloadLine,
  RiEyeLine,
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiFileLine,
  RiCalendarLine,
  RiBuildingLine,
  RiRefreshLine,
  RiBriefcaseLine,
  RiDownloadCloudLine
} from "react-icons/ri";
import { FaMars, FaVenus, FaTransgender } from "react-icons/fa";
import api from "../../Api/api";
import { toast } from "react-hot-toast";

function CareerList() {
  const [careers, setCareers] = useState([]);
  const [filteredCareers, setFilteredCareers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const itemsPerPage = 10;

  const normalizeCareer = (career) => {
    return {
      id: career.id,
      fullName: career.fullName || "N/A",
      email: career.email || "N/A",
      mobile: career.mobile || "N/A",
      dob: career.dob || null,
      gender: career.gender || "Not Specified",
      organization: career.organization || "Not Specified",
      position: career.position || "Not Specified",
      role: career.role || "Not Specified",
      message: career.message || "No Message",
      resumeUrl: career.resumeUrl || null,
      createdAt: career.createdAt,
      raw: career
    };
  };

  const fetchCareers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/careers");
      
      let careersData = [];
      
      if (Array.isArray(response.data)) {
        careersData = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        careersData = response.data.data;
      } else if (response.data?.careers && Array.isArray(response.data.careers)) {
        careersData = response.data.careers;
      }
      
      const normalizedCareers = careersData.map(normalizeCareer);
      setCareers(normalizedCareers);
      setFilteredCareers(normalizedCareers);
      
      toast.success(`Loaded ${normalizedCareers.length} career applications`);
    } catch (error) {
      console.error("Error fetching careers:", error);
      toast.error("Failed to load career applications");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCareers();
  }, [fetchCareers]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCareers(careers);
      setCurrentPage(1);
      return;
    }

    const timeoutId = setTimeout(() => {
      const searchLower = searchTerm.toLowerCase().trim();
      
      const filtered = careers.filter(
        (career) =>
          career.fullName?.toLowerCase().includes(searchLower) ||
          career.email?.toLowerCase().includes(searchLower) ||
          career.mobile?.toLowerCase().includes(searchLower) ||
          career.role?.toLowerCase().includes(searchLower) ||
          career.organization?.toLowerCase().includes(searchLower) ||
          career.position?.toLowerCase().includes(searchLower)
      );
      
      setFilteredCareers(filtered);
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, careers]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this career application?"))
      return;
    
    setIsDeleting(id);
    try {
      await api.delete(`/careers/${id}`);
      await fetchCareers();
      toast.success("Career application deleted successfully");
    } catch (error) {
      console.error("Error deleting career:", error);
      toast.error("Failed to delete career application");
    } finally {
      setIsDeleting(null);
    }
  };

  const openViewModal = (career) => {
    setSelectedCareer(career);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setSelectedCareer(null);
    setIsViewModalOpen(false);
  };

  const openResumeModal = (career) => {
    setSelectedCareer(career);
    setIsResumeModalOpen(true);
  };

  const closeResumeModal = () => {
    setSelectedCareer(null);
    setIsResumeModalOpen(false);
  };

  const downloadResume = async (resumeUrl, fileName) => {
    try {
      if (!resumeUrl) {
        toast.error("No resume available");
        return;
      }
      
      const response = await fetch(resumeUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Resume downloaded successfully");
    } catch (error) {
      console.error("Error downloading resume:", error);
      toast.error("Failed to download resume");
    }
  };

  const exportToCSV = () => {
    try {
      const headers = [
        "Full Name", 
        "Email", 
        "Phone", 
        "Date of Birth",
        "Gender", 
        "Organization", 
        "Position", 
        "Role Applied", 
        "Message", 
        "Resume URL",
        "Application Date"
      ];
      
      const csvData = filteredCareers.map((career) => [
        career.fullName,
        career.email,
        career.mobile,
        career.dob ? new Date(career.dob).toLocaleDateString() : "N/A",
        career.gender,
        career.organization,
        career.position,
        career.role,
        career.message ? `"${career.message.replace(/"/g, '""')}"` : "N/A",
        career.resumeUrl || "No Resume",
        career.createdAt
          ? new Date(career.createdAt).toLocaleString()
          : "N/A",
      ]);

      const csvContent = [
        headers.join(","),
        ...csvData.map((row) => row.join(",")),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `career_applications_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("CSV exported successfully");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export CSV");
    }
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCareers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCareers.length / itemsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const calculateAge = (dobString) => {
    if (!dobString) return "N/A";
    const dob = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return `${age} years`;
  };

  const getGenderIcon = (gender) => {
    const genderLower = gender?.toLowerCase();
    
    if (genderLower === 'male') {
      return (
        <div className="flex items-center gap-1">
          <FaMars className="text-blue-500 text-sm" />
          <span className="text-blue-600 text-sm">Male</span>
        </div>
      );
    } else if (genderLower === 'female') {
      return (
        <div className="flex items-center gap-1">
          <FaVenus className="text-pink-500 text-sm" />
          <span className="text-pink-600 text-sm">Female</span>
        </div>
      );
    } else if (genderLower === 'other' || genderLower === 'transgender') {
      return (
        <div className="flex items-center gap-1">
          <FaTransgender className="text-purple-500 text-sm" />
          <span className="text-purple-600 text-sm">{gender}</span>
        </div>
      );
    }
    
    return (
      <div className="flex items-center gap-1">
        <RiUserLine className="text-gray-500 text-sm" />
        <span className="text-gray-600 text-sm">{gender || 'Not specified'}</span>
      </div>
    );
  };

  const getRoleColor = (role) => {
    const roleLower = role?.toLowerCase() || '';
    
    if (roleLower.includes('manager') || roleLower.includes('head')) {
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    } else if (roleLower.includes('coach') || roleLower.includes('trainer')) {
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    } else if (roleLower.includes('intern')) {
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    } else if (roleLower.includes('executive')) {
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
    } else if (roleLower.includes('admin')) {
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    } else {
      return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Button Component
  const Button = ({ 
    children, 
    onClick, 
    icon, 
    variant = "primary", 
    disabled = false,
    className = "",
    size = "md",
    ...props 
  }) => {
    const baseClasses = "inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";
    
    const sizeClasses = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2.5 text-sm",
      lg: "px-6 py-3 text-base"
    };
    
    const variantClasses = {
      primary: "bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500",
      secondary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
      outline: "border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-gray-500",
      ghost: "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-500",
      danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
      success: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500"
    };
    
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        {...props}
      >
        {icon && <span className="mr-2">{icon}</span>}
        {children}
      </button>
    );
  };

  // Pagination Component
  const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    const pages = [];
    
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);
    
    if (currentPage <= 3) {
      endPage = Math.min(5, totalPages);
    }
    
    if (currentPage >= totalPages - 2) {
      startPage = Math.max(1, totalPages - 4);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          &laquo;
        </button>
        
        {startPage > 1 && (
          <>
            <button
              onClick={() => onPageChange(1)}
              className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              1
            </button>
            {startPage > 2 && <span className="px-2 text-gray-400">...</span>}
          </>
        )}
        
        {pages.map(page => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-4 py-2 rounded-lg ${currentPage === page 
              ? 'bg-purple-600 text-white' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {page}
          </button>
        ))}
        
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-2 text-gray-400">...</span>}
            <button
              onClick={() => onPageChange(totalPages)}
              className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {totalPages}
            </button>
          </>
        )}
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          &raquo;
        </button>
      </div>
    );
  };

  // Modal Component
  const Modal = ({ 
    isOpen, 
    onClose, 
    title, 
    children, 
    className = "",
    size = "md" 
  }) => {
    if (!isOpen) return null;
    
    const sizeClasses = {
      sm: "max-w-md",
      md: "max-w-2xl",
      lg: "max-w-4xl",
      xl: "max-w-6xl"
    };
    
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div 
            className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75" 
            onClick={onClose}
          />
          
          <div className={`inline-block align-bottom bg-white dark:bg-gray-800 rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle ${sizeClasses[size]} ${className} w-full`}>
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {title}
                </h3>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="mt-2">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Resume Preview Modal
  const ResumeModal = ({ career, isOpen, onClose }) => {
    if (!isOpen || !career) return null;

    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Resume - ${career.fullName}`}
        size="xl"
      >
        <div className="space-y-4">
          {career.resumeUrl ? (
            <div className="h-[600px]">
              <iframe
                src={`${career.resumeUrl}#view=fitH`}
                title="Resume Preview"
                className="w-full h-full border rounded-lg"
                frameBorder="0"
              />
              <div className="flex justify-end gap-3 mt-4 pt-4 border-t">
                <Button
                  onClick={() => downloadResume(career.resumeUrl, `${career.fullName}_Resume.pdf`)}
                  variant="primary"
                  icon={<RiDownloadCloudLine />}
                >
                  Download Resume
                </Button>
                <Button
                  onClick={onClose}
                  variant="outline"
                >
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <RiFileLine className="text-gray-400 text-5xl mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No resume uploaded</p>
            </div>
          )}
        </div>
      </Modal>
    );
  };

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col gap-2 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90 flex items-center gap-2">
            <RiBriefcaseLine className="text-purple-600 dark:text-purple-400" />
            Career Applications
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and review all career applications and resumes
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Applications</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                  {careers.length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-900/30">
                <RiBriefcaseLine className="text-purple-600 dark:text-purple-400 text-2xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">With Resumes</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                  {careers.filter(c => c.resumeUrl).length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/30">
                <RiFileLine className="text-blue-600 dark:text-blue-400 text-2xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">This Month</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                  {careers.filter(c => {
                    if (!c.createdAt) return false;
                    const date = new Date(c.createdAt);
                    const now = new Date();
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/30">
                <RiCalendarLine className="text-green-600 dark:text-green-400 text-2xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Companies</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                  {new Set(careers.filter(c => c.organization && c.organization !== "Not Specified").map(c => c.organization)).size}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-900/30">
                <RiBuildingLine className="text-orange-600 dark:text-orange-400 text-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            All Career Applications
          </h3>
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
            {filteredCareers.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <RiSearchLine className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name, email, phone, company, role..."
              className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={fetchCareers}
              disabled={isLoading}
              icon={<RiRefreshLine className={`text-lg ${isLoading ? 'animate-spin' : ''}`} />}
              variant="outline"
              size="md"
            >
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </Button>

            <Button
              onClick={exportToCSV}
              icon={<RiDownloadLine className="text-lg" />}
              variant="primary"
              size="md"
            >
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Applicant Details
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Professional Info
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Date & Resume
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading && !currentItems.length ? (
                <tr>
                  <td colSpan={4} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600 mb-4"></div>
                      <p className="text-gray-600 dark:text-gray-400">Loading applications...</p>
                    </div>
                  </td>
                </tr>
              ) : currentItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <RiBriefcaseLine className="text-gray-300 dark:text-gray-600 text-4xl mx-auto mb-4" />
                      <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-2">
                        {searchTerm ? "No matching applications found" : "No applications available"}
                      </p>
                      <p className="text-gray-400 dark:text-gray-500 text-sm">
                        {searchTerm ? "Try a different search term" : "Career applications will appear here"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentItems.map((career) => (
                  <tr
                    key={career.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30 flex items-center justify-center">
                            <span className="text-purple-700 dark:text-purple-400 font-bold text-lg">
                              {career.fullName?.charAt(0)?.toUpperCase() || 'A'}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 dark:text-white">
                              {career.fullName}
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {career.email}
                            </p>
                            <div className="flex items-center gap-3 mt-1">
                              {getGenderIcon(career.gender)}
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                {calculateAge(career.dob)}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <RiPhoneLine className="text-gray-400" />
                          {career.mobile || 'Not provided'}
                        </div>
                      </div>
                    </td>
                    
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <RiBuildingLine className="text-gray-400" />
                          <span className="text-gray-700 dark:text-gray-300">
                            {career.organization}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {career.position}
                        </div>
                        <div>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(career.role)}`}>
                            {career.role}
                          </span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="py-4 px-6">
                      <div className="space-y-3">
                        <div className="text-gray-800 dark:text-gray-200 font-medium">
                          {formatDate(career.createdAt)}
                        </div>
                        <div>
                          {career.resumeUrl ? (
                            <Button
                              onClick={() => openResumeModal(career)}
                              variant="outline"
                              size="sm"
                              icon={<RiEyeLine className="text-lg" />}
                            >
                              View Resume
                            </Button>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                              No Resume
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-2">
                        <Button
                          onClick={() => openViewModal(career)}
                          variant="ghost"
                          size="sm"
                          icon={<RiEyeLine className="text-lg" />}
                          className="w-full justify-start"
                        >
                          View Details
                        </Button>
                        
                        {career.resumeUrl && (
                          <Button
                            onClick={() => downloadResume(career.resumeUrl, `${career.fullName}_Resume.pdf`)}
                            variant="outline"
                            size="sm"
                            icon={<RiDownloadCloudLine className="text-lg" />}
                            className="w-full justify-start"
                          >
                            Download CV
                          </Button>
                        )}
                        
                        <Button
                          onClick={() => handleDelete(career.id)}
                          disabled={isDeleting === career.id}
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                          icon={
                            isDeleting === career.id ? (
                              <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <RiDeleteBin3Line className="text-lg" />
                            )
                          }
                        >
                          {isDeleting === career.id ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredCareers.length > itemsPerPage && (
          <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing <span className="font-semibold">{indexOfFirstItem + 1}</span> to{" "}
                <span className="font-semibold">
                  {Math.min(indexOfLastItem, filteredCareers.length)}
                </span>{" "}
                of <span className="font-semibold">{filteredCareers.length}</span> applications
              </div>
              
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </div>
        )}
      </div>

      {/* View Career Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={closeViewModal}
        title="Career Application Details"
        size="lg"
      >
        {selectedCareer && (
          <div className="space-y-6">
            {/* Personal Info Card */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <RiUserLine className="text-blue-600 dark:text-blue-400" />
                Personal Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Full Name
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium">
                    {selectedCareer.fullName}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Email Address
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium flex items-center gap-2">
                    <RiMailLine className="text-gray-400" />
                    {selectedCareer.email}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Phone Number
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium flex items-center gap-2">
                    <RiPhoneLine className="text-gray-400" />
                    {selectedCareer.mobile || 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Date of Birth
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium">
                    {selectedCareer.dob ? `${formatDate(selectedCareer.dob)} (${calculateAge(selectedCareer.dob)})` : 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Gender
                  </label>
                  <div className="flex items-center gap-2">
                    {getGenderIcon(selectedCareer.gender)}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Applied On
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium flex items-center gap-2">
                    <RiCalendarLine className="text-gray-400" />
                    {formatDateTime(selectedCareer.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Professional Info Card */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <RiBriefcaseLine className="text-green-600 dark:text-green-400" />
                Professional Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Current Organization
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium">
                    {selectedCareer.organization || 'Not specified'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Current Position
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium">
                    {selectedCareer.position || 'Not specified'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Role Applied For
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(selectedCareer.role)}`}>
                      {selectedCareer.role}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Resume
                  </label>
                  <div className="flex gap-2">
                    {selectedCareer.resumeUrl ? (
                      <>
                        <Button
                          onClick={() => openResumeModal(selectedCareer)}
                          variant="outline"
                          size="sm"
                          icon={<RiEyeLine />}
                        >
                          Preview
                        </Button>
                        <Button
                          onClick={() => downloadResume(selectedCareer.resumeUrl, `${selectedCareer.fullName}_Resume.pdf`)}
                          variant="primary"
                          size="sm"
                          icon={<RiDownloadCloudLine />}
                        >
                          Download
                        </Button>
                      </>
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400">No resume uploaded</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Message Card */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <RiFileLine className="text-purple-600 dark:text-purple-400" />
                Cover Letter / Message
              </h4>
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {selectedCareer.message || 'No message provided'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                onClick={closeViewModal}
                variant="outline"
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  const careerData = {
                    name: selectedCareer.fullName,
                    email: selectedCareer.email,
                    phone: selectedCareer.mobile,
                    dateOfBirth: selectedCareer.dob ? formatDate(selectedCareer.dob) : 'N/A',
                    gender: selectedCareer.gender,
                    organization: selectedCareer.organization,
                    position: selectedCareer.position,
                    role: selectedCareer.role,
                    message: selectedCareer.message,
                    appliedDate: formatDateTime(selectedCareer.createdAt),
                    resumeUrl: selectedCareer.resumeUrl
                  };
                  navigator.clipboard.writeText(JSON.stringify(careerData, null, 2));
                  toast.success("Application details copied to clipboard");
                }}
                variant="primary"
              >
                Copy Details
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Resume Preview Modal */}
      <ResumeModal
        career={selectedCareer}
        isOpen={isResumeModalOpen}
        onClose={closeResumeModal}
      />
    </div>
  );
}

export default CareerList;
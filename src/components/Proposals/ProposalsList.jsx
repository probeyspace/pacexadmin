// components/admin/ProposalsList.js
import React, { useEffect, useState, useCallback } from "react";
import {
  RiDeleteBin3Line,
  RiSearchLine,
  RiDownloadLine,
  RiEyeLine,
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiMessageLine,
  RiCalendarLine,
  RiBuildingLine,
  RiRefreshLine,
  RiFileListLine,
  RiCheckboxCircleLine
} from "react-icons/ri";
import api from "../../Api/api";
import { toast } from "react-hot-toast";

function ProposalsList() {
  const [proposals, setProposals] = useState([]);
  const [filteredProposals, setFilteredProposals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const itemsPerPage = 10;

  const normalizeProposal = (proposal) => {
    return {
      id: proposal.id,
      name: proposal.name || "N/A",
      email: proposal.email || "N/A",
      phone: proposal.phone || "N/A",
      organization: proposal.organization || "Not Specified",
      service: proposal.service || "Not Specified",
      message: proposal.message || "No Message",
      countryCode: proposal.countryCode || "+91",
      createdAt: proposal.createdAt,
      raw: proposal
    };
  };

  const fetchProposals = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/proposals");
      
      let proposalsData = [];
      
      if (Array.isArray(res.data)) {
        proposalsData = res.data;
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        proposalsData = res.data.data;
      } else if (res.data?.proposals && Array.isArray(res.data.proposals)) {
        proposalsData = res.data.proposals;
      }
      
      const normalizedProposals = proposalsData.map(normalizeProposal);
      setProposals(normalizedProposals);
      setFilteredProposals(normalizedProposals);
      
      toast.success(`Loaded ${normalizedProposals.length} proposals`);
    } catch (error) {
      console.error("Error fetching proposals", error);
      toast.error("Failed to load proposals");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredProposals(proposals);
      setCurrentPage(1);
      return;
    }

    const timeoutId = setTimeout(() => {
      const searchLower = searchTerm.toLowerCase().trim();
      
      const filtered = proposals.filter(
        (proposal) =>
          proposal.name?.toLowerCase().includes(searchLower) ||
          proposal.email?.toLowerCase().includes(searchLower) ||
          proposal.phone?.toLowerCase().includes(searchLower) ||
          proposal.organization?.toLowerCase().includes(searchLower) ||
          proposal.service?.toLowerCase().includes(searchLower)
      );
      
      setFilteredProposals(filtered);
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, proposals]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this proposal?"))
      return;
    
    setIsDeleting(id);
    try {
      await api.delete(`/proposals/${id}`);
      await fetchProposals();
      toast.success("Proposal deleted successfully");
    } catch (error) {
      console.error("Error deleting proposal:", error);
      toast.error("Failed to delete proposal");
    } finally {
      setIsDeleting(null);
    }
  };

  const openViewModal = (proposal) => {
    setSelectedProposal(proposal);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setSelectedProposal(null);
    setIsViewModalOpen(false);
  };

  const exportToCSV = () => {
    try {
      const headers = [
        "Name", 
        "Email", 
        "Phone", 
        "Country Code",
        "Organization", 
        "Service", 
        "Message", 
        "Date"
      ];
      
      const csvData = filteredProposals.map((proposal) => [
        proposal.name,
        proposal.email,
        proposal.phone,
        proposal.countryCode,
        proposal.organization,
        proposal.service,
        proposal.message ? `"${proposal.message.replace(/"/g, '""')}"` : "N/A",
        proposal.createdAt
          ? new Date(proposal.createdAt).toLocaleString()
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
      link.download = `proposals_${new Date().toISOString().split('T')[0]}.csv`;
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
  const currentItems = filteredProposals.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProposals.length / itemsPerPage);

  const formatDate = (dateString) => {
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

  const getServiceColor = (service) => {
    const colors = {
      'In School Program': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'After School Program': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'Sports and Corporate Events': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'Sports Certification and Courses': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'Equipment and Apparel': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      'default': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return colors[service] || colors.default;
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
      primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
      outline: "border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-gray-500",
      ghost: "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-500",
      danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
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
              ? 'bg-blue-600 text-white' 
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

  return (
    <div className="p-4 sm:p-6">
      {/* Header with Stats */}
      <div className="mb-8">
        <div className="flex flex-col gap-2 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90 flex items-center gap-2">
            <RiFileListLine className="text-green-600 dark:text-green-400" />
            Proposal Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and review all proposal form submissions
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Proposals</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {proposals.length}
                </p>
              </div>
              <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
                <RiFileListLine className="text-green-600 dark:text-green-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Filtered</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {filteredProposals.length}
                </p>
              </div>
              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <RiSearchLine className="text-blue-600 dark:text-blue-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">This Month</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {proposals.filter(p => {
                    const date = new Date(p.createdAt);
                    const now = new Date();
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                <RiCalendarLine className="text-purple-600 dark:text-purple-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Organizations</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {new Set(proposals.filter(p => p.organization !== "Not Specified").map(p => p.organization)).size}
                </p>
              </div>
              <div className="p-2 bg-orange-50 dark:bg-orange-900/30 rounded-lg">
                <RiBuildingLine className="text-orange-600 dark:text-orange-400 text-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Proposal Submissions
          </h3>
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            {filteredProposals.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <RiSearchLine className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name, email, phone, organization, service..."
              className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={fetchProposals}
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
                  Contact Info
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Organization & Service
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Date & Status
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
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-green-600 mb-4"></div>
                      <p className="text-gray-600 dark:text-gray-400">Loading proposals...</p>
                    </div>
                  </td>
                </tr>
              ) : currentItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <RiFileListLine className="text-gray-300 dark:text-gray-600 text-4xl mx-auto mb-4" />
                      <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-2">
                        {searchTerm ? "No matching proposals found" : "No proposals available"}
                      </p>
                      <p className="text-gray-400 dark:text-gray-500 text-sm">
                        {searchTerm ? "Try a different search term" : "Proposal submissions will appear here"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentItems.map((proposal) => (
                  <tr
                    key={proposal.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/30 dark:to-green-800/30 flex items-center justify-center">
                            <span className="text-green-700 dark:text-green-400 font-bold">
                              {proposal.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 dark:text-white">
                              {proposal.name}
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {proposal.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <RiPhoneLine />
                          {proposal.countryCode} {proposal.phone}
                        </div>
                      </div>
                    </td>
                    
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <RiBuildingLine className="text-gray-400" />
                          <span className="text-gray-700 dark:text-gray-300">
                            {proposal.organization}
                          </span>
                        </div>
                        <div>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getServiceColor(proposal.service)}`}>
                            <RiCheckboxCircleLine className="mr-1" />
                            {proposal.service}
                          </span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className="text-gray-800 dark:text-gray-200 font-medium">
                          {formatDate(proposal.createdAt)}
                        </div>
                        <div>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                            Proposal
                          </span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <Button
                          onClick={() => openViewModal(proposal)}
                          variant="ghost"
                          size="sm"
                          icon={<RiEyeLine className="text-lg" />}
                        >
                          View
                        </Button>
                        
                        <Button
                          onClick={() => handleDelete(proposal.id)}
                          disabled={isDeleting === proposal.id}
                          variant="ghost"
                          size="sm"
                          icon={
                            isDeleting === proposal.id ? (
                              <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <RiDeleteBin3Line className="text-lg" />
                            )
                          }
                        >
                          {isDeleting === proposal.id ? "Deleting..." : "Delete"}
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
        {filteredProposals.length > itemsPerPage && (
          <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing <span className="font-semibold">{indexOfFirstItem + 1}</span> to{" "}
                <span className="font-semibold">
                  {Math.min(indexOfLastItem, filteredProposals.length)}
                </span>{" "}
                of <span className="font-semibold">{filteredProposals.length}</span> proposals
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

      {/* View Proposal Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={closeViewModal}
        title="Proposal Details"
        size="lg"
      >
        {selectedProposal && (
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
                    {selectedProposal.name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Email Address
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium flex items-center gap-2">
                    <RiMailLine className="text-gray-400" />
                    {selectedProposal.email}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Phone Number
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium flex items-center gap-2">
                    <RiPhoneLine className="text-gray-400" />
                    {selectedProposal.countryCode} {selectedProposal.phone}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Submitted On
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium flex items-center gap-2">
                    <RiCalendarLine className="text-gray-400" />
                    {formatDate(selectedProposal.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Company & Service Info */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <RiBuildingLine className="text-green-600 dark:text-green-400" />
                Company & Service Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Organization
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium">
                    {selectedProposal.organization}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Service Interested
                  </label>
                  <p className="text-gray-800 dark:text-white font-medium">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getServiceColor(selectedProposal.service)}`}>
                      {selectedProposal.service}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Message Details */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <RiMessageLine className="text-purple-600 dark:text-purple-400" />
                Inquiry Details
              </h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Message
                  </label>
                  <div className="mt-2 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {selectedProposal.message}
                    </p>
                  </div>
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
                  const proposalData = {
                    name: selectedProposal.name,
                    email: selectedProposal.email,
                    phone: `${selectedProposal.countryCode} ${selectedProposal.phone}`,
                    organization: selectedProposal.organization,
                    service: selectedProposal.service,
                    message: selectedProposal.message,
                    date: formatDate(selectedProposal.createdAt)
                  };
                  navigator.clipboard.writeText(JSON.stringify(proposalData, null, 2));
                  toast.success("Proposal details copied to clipboard");
                }}
                variant="primary"
              >
                Copy Details
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ProposalsList;
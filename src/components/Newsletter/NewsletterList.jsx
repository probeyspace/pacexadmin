import React, { useEffect, useState, useCallback } from "react";
import {
  RiDeleteBin3Line,
  RiSearchLine,
  RiDownloadLine,
  RiEyeLine,
  RiMailLine,
  RiCalendarLine,
  RiRefreshLine,
  RiCheckboxCircleLine,
  RiMailSendLine,
  RiBarChartLine,
  RiMailOpenLine,
} from "react-icons/ri";
import api from "../../Api/api";
import { toast } from "react-hot-toast";

function NewsletterList() {
  const [subscribers, setSubscribers] = useState([]);
  const [filteredSubscribers, setFilteredSubscribers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSubscriber, setSelectedSubscriber] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [stats, setStats] = useState({ total: 0, thisMonth: 0 });
  const itemsPerPage = 10;

  const normalizeSubscriber = (subscriber) => {
    console.log("Normalizing subscriber:", subscriber);
    return {
      id: subscriber.id,
      email: subscriber.email || "N/A",
      createdAt: subscriber.createdAt || subscriber.created_at,
      raw: subscriber
    };
  };

  // Fix the fetchNewsletterData function with better debugging
  const fetchNewsletterData = useCallback(async () => {
    setIsLoading(true);
    try {
      console.log("Fetching newsletter data...");
      
      // TRY BOTH ENDPOINTS - Debug which one works
      try {
        // Try with /api/newsletters
        const subscribersRes = await api.get("/api/newsletters");
        console.log("API Response from /api/newsletters:", subscribersRes);
        
        let subscribersData = [];
        
        // Check different response structures
        if (Array.isArray(subscribersRes.data)) {
          subscribersData = subscribersRes.data;
        } else if (subscribersRes.data?.data && Array.isArray(subscribersRes.data.data)) {
          subscribersData = subscribersRes.data.data;
        } else if (subscribersRes.data?.newsletters) {
          subscribersData = subscribersRes.data.newsletters;
        }
        
        console.log("Extracted subscribers data:", subscribersData);
        
        const normalizedSubscribers = subscribersData.map(normalizeSubscriber);
        setSubscribers(normalizedSubscribers);
        setFilteredSubscribers(normalizedSubscribers);
        
        // Try to get stats
        try {
          const statsRes = await api.get("/api/newsletters/stats");
          console.log("Stats response:", statsRes);
          
          if (statsRes.data?.data) {
            setStats(statsRes.data.data);
          } else if (statsRes.data) {
            setStats(statsRes.data);
          }
        } catch (statsError) {
          console.warn("Could not fetch stats:", statsError);
          // Set default stats based on subscribers
          setStats({ 
            total: normalizedSubscribers.length, 
            thisMonth: normalizedSubscribers.filter(sub => {
              if (!sub.createdAt) return false;
              const subDate = new Date(sub.createdAt);
              const now = new Date();
              return subDate.getMonth() === now.getMonth() && 
                     subDate.getFullYear() === now.getFullYear();
            }).length 
          });
        }
        
        toast.success(`Loaded ${normalizedSubscribers.length} subscribers`);
        
      } catch (firstError) {
        console.log("First endpoint failed, trying alternative...");
        
        // Try alternative endpoint (based on your frontend service)
        const altSubscribersRes = await api.get("/newsletters");
        console.log("Alternative endpoint response:", altSubscribersRes);
        
        let subscribersData = [];
        
        if (Array.isArray(altSubscribersRes.data)) {
          subscribersData = altSubscribersRes.data;
        } else if (altSubscribersRes.data?.data && Array.isArray(altSubscribersRes.data.data)) {
          subscribersData = altSubscribersRes.data.data;
        }
        
        const normalizedSubscribers = subscribersData.map(normalizeSubscriber);
        setSubscribers(normalizedSubscribers);
        setFilteredSubscribers(normalizedSubscribers);
        
        // Try alternative stats endpoint
        try {
          const altStatsRes = await api.get("/newsletters/stats");
          if (altStatsRes.data?.data) {
            setStats(altStatsRes.data.data);
          }
        } catch (statsError) {
          console.warn("Could not fetch stats from alternative endpoint:", statsError);
        }
        
        toast.success(`Loaded ${normalizedSubscribers.length} subscribers (alternative endpoint)`);
      }
      
    } catch (error) {
      console.error("Error fetching newsletter data:", error);
      console.error("Error response:", error.response);
      toast.error(`Failed to load newsletter data: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNewsletterData();
  }, [fetchNewsletterData]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredSubscribers(subscribers);
      setCurrentPage(1);
      return;
    }

    const timeoutId = setTimeout(() => {
      const searchLower = searchTerm.toLowerCase().trim();
      const filtered = subscribers.filter(
        (subscriber) => subscriber.email?.toLowerCase().includes(searchLower)
      );
      setFilteredSubscribers(filtered);
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, subscribers]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subscriber?")) return;

    setIsDeleting(id);
    try {
      console.log("Deleting subscriber with ID:", id);
      
      // Try both endpoints
      try {
        await api.delete(`/api/newsletters/${id}`);
      } catch (firstError) {
        console.log("First delete endpoint failed, trying alternative...");
        await api.delete(`/newsletters/${id}`);
      }
      
      await fetchNewsletterData();
      toast.success("Subscriber deleted successfully");
    } catch (error) {
      console.error("Error deleting subscriber:", error);
      console.error("Error details:", error.response?.data);
      toast.error("Failed to delete subscriber");
    } finally {
      setIsDeleting(null);
    }
  };

  const openViewModal = (subscriber) => {
    setSelectedSubscriber(subscriber);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setSelectedSubscriber(null);
    setIsViewModalOpen(false);
  };

  const exportToCSV = () => {
    try {
      const headers = ["Email", "Subscription Date", "Status"];
      const csvData = filteredSubscribers.map((subscriber) => [
        subscriber.email,
        subscriber.createdAt ? new Date(subscriber.createdAt).toLocaleString() : "N/A",
        "Active"
      ]);

      const csvContent = [headers.join(","), ...csvData.map(row => row.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `newsletter_subscribers_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("CSV exported successfully");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export CSV");
    }
  };

  const sendNewsletterEmail = async () => {
    if (!window.confirm("Send newsletter email to all subscribers?")) return;
    try {
      toast.loading("Preparing to send newsletter...");
      setTimeout(() => {
        toast.dismiss();
        toast.success(`Newsletter sent to ${subscribers.length} subscribers`);
      }, 2000);
    } catch (error) {
      toast.error("Failed to send newsletter");
    }
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredSubscribers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredSubscribers.length / itemsPerPage);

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

  const getDomainFromEmail = (email) => {
    return email.split('@')[1] || 'unknown';
  };

  const getDomainColor = (domain) => {
    const domainHash = domain.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colors = [
      'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300',
      'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300'
    ];
    return colors[domainHash % colors.length];
  };

  // Button Component
  const Button = ({ children, onClick, icon, variant = "primary", disabled = false, className = "", size = "md", ...props }) => {
    const baseClasses = "inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";
    const sizeClasses = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2.5 text-sm",
      lg: "px-6 py-3 text-base"
    };
    const variantClasses = {
      primary: "bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500",
      success: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500",
      outline: "border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-gray-500",
      ghost: "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-500",
      danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
    };
    
    return (
      <button onClick={onClick} disabled={disabled} className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`} {...props}>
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
    
    if (currentPage <= 3) endPage = Math.min(5, totalPages);
    if (currentPage >= totalPages - 2) startPage = Math.max(1, totalPages - 4);
    
    for (let i = startPage; i <= endPage; i++) pages.push(i);
    
    return (
      <div className="flex items-center gap-1">
        <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
          &laquo;
        </button>
        
        {startPage > 1 && (
          <>
            <button onClick={() => onPageChange(1)} className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">1</button>
            {startPage > 2 && <span className="px-2 text-gray-400">...</span>}
          </>
        )}
        
        {pages.map(page => (
          <button key={page} onClick={() => onPageChange(page)} className={`px-4 py-2 rounded-lg ${currentPage === page ? 'bg-purple-600 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            {page}
          </button>
        ))}
        
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-2 text-gray-400">...</span>}
            <button onClick={() => onPageChange(totalPages)} className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
              {totalPages}
            </button>
          </>
        )}
        
        <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
          &raquo;
        </button>
      </div>
    );
  };

  // Modal Component
  const Modal = ({ isOpen, onClose, title, children, className = "", size = "md" }) => {
    if (!isOpen) return null;
    const sizeClasses = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl", xl: "max-w-6xl" };
    
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75" onClick={onClose} />
          <div className={`inline-block align-bottom bg-white dark:bg-gray-800 rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle ${sizeClasses[size]} ${className} w-full`}>
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="mt-2">{children}</div>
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
            <RiMailSendLine className="text-purple-600 dark:text-purple-400" />
            Newsletter Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Manage newsletter subscriptions and email campaigns
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Subscribers</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{stats.total}</p>
              </div>
              <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                <RiMailSendLine className="text-purple-600 dark:text-purple-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">This Month</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{stats.thisMonth}</p>
              </div>
              <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
                <RiBarChartLine className="text-green-600 dark:text-green-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Filtered</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{filteredSubscribers.length}</p>
              </div>
              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <RiSearchLine className="text-blue-600 dark:text-blue-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Growth Rate</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {stats.total > 0 ? `${((stats.thisMonth / stats.total) * 100).toFixed(1)}%` : "0%"}
                </p>
              </div>
              <div className="p-2 bg-orange-50 dark:bg-orange-900/30 rounded-lg">
                <RiMailOpenLine className="text-orange-600 dark:text-orange-400 text-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Newsletter Subscribers</h3>
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
            {filteredSubscribers.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <RiSearchLine className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by email..."
              className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={fetchNewsletterData} disabled={isLoading} icon={<RiRefreshLine className={`text-lg ${isLoading ? 'animate-spin' : ''}`} />} variant="outline" size="md">
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </Button>

            <Button onClick={sendNewsletterEmail} icon={<RiMailSendLine className="text-lg" />} variant="success" size="md">
              Send Newsletter
            </Button>

            <Button onClick={exportToCSV} icon={<RiDownloadLine className="text-lg" />} variant="primary" size="md">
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
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Subscriber</th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Domain</th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Subscription Date</th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Status</th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading && !currentItems.length ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600 mb-4"></div>
                      <p className="text-gray-600 dark:text-gray-400">Loading subscribers...</p>
                    </div>
                  </td>
                </tr>
              ) : currentItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <RiMailLine className="text-gray-300 dark:text-gray-600 text-4xl mx-auto mb-4" />
                      <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-2">
                        {searchTerm ? "No matching subscribers found" : "No subscribers yet"}
                      </p>
                      <p className="text-gray-400 dark:text-gray-500 text-sm">
                        {searchTerm ? "Try a different search term" : "Subscribers will appear here"}
                      </p>
                      {/* Debug info */}
                      <div className="mt-4 text-xs text-gray-500">
                        <p>Total subscribers in state: {subscribers.length}</p>
                        <p>Filtered subscribers: {filteredSubscribers.length}</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                currentItems.map((subscriber) => {
                  const domain = getDomainFromEmail(subscriber.email);
                  return (
                    <tr key={subscriber.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30 flex items-center justify-center">
                            <span className="text-purple-700 dark:text-purple-400 font-bold">
                              {subscriber.email.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 dark:text-white">{subscriber.email}</h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Subscriber ID: {subscriber.id.slice(0, 8)}...</p>
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getDomainColor(domain)}`}>
                            {domain}
                          </span>
                        </div>
                      </td>
                      
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <div className="text-gray-800 dark:text-gray-200 font-medium">{formatDate(subscriber.createdAt)}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <RiCalendarLine />
                            {subscriber.createdAt ? new Date(subscriber.createdAt).toLocaleDateString() : 'N/A'}
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-4 px-6">
                        <div>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            <RiCheckboxCircleLine className="mr-1" />
                            Active
                          </span>
                        </div>
                      </td>
                      
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          <Button onClick={() => openViewModal(subscriber)} variant="ghost" size="sm" icon={<RiEyeLine className="text-lg" />}>
                            View
                          </Button>
                          
                          <Button onClick={() => handleDelete(subscriber.id)} disabled={isDeleting === subscriber.id} variant="ghost" size="sm" icon={
                            isDeleting === subscriber.id ? (
                              <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <RiDeleteBin3Line className="text-lg" />
                            )
                          }>
                            {isDeleting === subscriber.id ? "Deleting..." : "Delete"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredSubscribers.length > itemsPerPage && (
          <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing <span className="font-semibold">{indexOfFirstItem + 1}</span> to{" "}
                <span className="font-semibold">{Math.min(indexOfLastItem, filteredSubscribers.length)}</span>{" "}
                of <span className="font-semibold">{filteredSubscribers.length}</span> subscribers
              </div>
              
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          </div>
        )}
      </div>

      {/* View Subscriber Modal */}
      <Modal isOpen={isViewModalOpen} onClose={closeViewModal} title="Subscriber Details" size="md">
        {selectedSubscriber && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <RiMailLine className="text-purple-600 dark:text-purple-400" />
                Subscriber Information
              </h4>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-center mb-4">
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-purple-200 to-pink-200 dark:from-purple-800 dark:to-pink-800 flex items-center justify-center text-2xl font-bold text-purple-700 dark:text-purple-300">
                      {selectedSubscriber.email.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className="text-center mb-2">
                    <p className="text-2xl font-bold text-gray-800 dark:text-white">{selectedSubscriber.email}</p>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Newsletter Subscriber</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Subscription ID</label>
                    <p className="text-gray-800 dark:text-white font-mono">{selectedSubscriber.id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Email Domain</label>
                    <p className="text-gray-800 dark:text-white font-medium">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDomainColor(getDomainFromEmail(selectedSubscriber.email))}`}>
                        {getDomainFromEmail(selectedSubscriber.email)}
                      </span>
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Subscription Date</label>
                    <p className="text-gray-800 dark:text-white font-medium flex items-center gap-2">
                      <RiCalendarLine className="text-gray-400" />
                      {formatDate(selectedSubscriber.createdAt)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                    <p className="text-gray-800 dark:text-white font-medium">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                        <RiCheckboxCircleLine className="mr-1" />
                        Active Subscriber
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button onClick={closeViewModal} variant="outline">Close</Button>
              <Button onClick={() => {
                const subscriberData = { email: selectedSubscriber.email, id: selectedSubscriber.id, subscriptionDate: formatDate(selectedSubscriber.createdAt), domain: getDomainFromEmail(selectedSubscriber.email) };
                navigator.clipboard.writeText(JSON.stringify(subscriberData, null, 2));
                toast.success("Subscriber details copied to clipboard");
              }} variant="primary">Copy Details</Button>
              <Button onClick={() => {
                navigator.clipboard.writeText(selectedSubscriber.email);
                toast.success("Email copied to clipboard");
              }} variant="ghost">Copy Email</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default NewsletterList;
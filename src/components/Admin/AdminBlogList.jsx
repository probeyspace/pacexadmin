import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FiEdit,
  FiTrash2,
  FiPlus,
  FiEye,
  FiCalendar,
  FiUser,
  FiTag,
  FiFileText,
  FiRefreshCw
} from "react-icons/fi";
import { toast } from "react-hot-toast";

const AdminBlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();
  const itemsPerPage = 10;

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/blogs`, {
        params: { include: 'categories' }
      });

      const blogsData = response.data?.data || [];
      setBlogs(blogsData);
      setFilteredBlogs(blogsData);

      if (toast) {
        toast.success(`Loaded ${blogsData.length} blog posts`);
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
      if (toast) {
        toast.error("Failed to load blog posts");
      }
    } finally {
      setLoading(false);
    }
  };

  // Search filter
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredBlogs(blogs);
      return;
    }

    const searchLower = searchTerm.toLowerCase().trim();
    const filtered = blogs.filter(blog =>
      blog.title?.toLowerCase().includes(searchLower) ||
      blog.author?.toLowerCase().includes(searchLower) ||
      blog.content?.toLowerCase().includes(searchLower) ||
      blog.categories?.some(c =>
        c.category?.name?.toLowerCase().includes(searchLower)
      )
    );
    setFilteredBlogs(filtered);
    setCurrentPage(1);
  }, [searchTerm, blogs]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    setIsDeleting(id);
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/blogs/${id}`, {
        withCredentials: true,
      });

      await fetchBlogs();
      if (toast) {
        toast.success("Blog deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting blog:", error);
      if (toast) {
        toast.error("Failed to delete blog");
      }
    } finally {
      setIsDeleting(null);
    }
  };

  const handleEdit = (id) => {
    navigate(`/blogs/edit/${id}`);
  };

  const handleView = (id) => {
    navigate(`/blog/${id}`);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredBlogs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBlogs.length / itemsPerPage);

  // Custom Button Component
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

    if (currentPage <= 3) endPage = Math.min(5, totalPages);
    if (currentPage >= totalPages - 2) startPage = Math.max(1, totalPages - 4);

    for (let i = startPage; i <= endPage; i++) pages.push(i);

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
            <button onClick={() => onPageChange(1)} className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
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

  return (
    <div className="p-4 sm:p-6">
      {/* Header with Stats */}
      <div className="mb-8">
        <div className="flex flex-col gap-2 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90">
            Blog Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and publish blog posts
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Posts</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {blogs.length}
                </p>
              </div>
              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <FiFileText className="text-blue-600 dark:text-blue-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">This Month</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {blogs.filter(blog => {
                    const date = new Date(blog.createdAt);
                    const now = new Date();
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                <FiCalendar className="text-purple-600 dark:text-purple-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Unique Authors</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {[...new Set(blogs.map(blog => blog.author))].length}
                </p>
              </div>
              <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
                <FiUser className="text-green-600 dark:text-green-400 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Categories</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                  {[...new Set(blogs.flatMap(blog =>
                    blog.categories?.map(c => c.category?.name) || []
                  ))].length}
                </p>
              </div>
              <div className="p-2 bg-orange-50 dark:bg-orange-900/30 rounded-lg">
                <FiTag className="text-orange-600 dark:text-orange-400 text-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Blog Posts
          </h3>
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            {filteredBlogs.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiEye className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by title, author, category..."
              className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={fetchBlogs}
              disabled={loading}
              icon={<FiRefreshCw className={`text-lg ${loading ? 'animate-spin' : ''}`} />}
              variant="outline"
              size="md"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>

            <Button
              onClick={() => navigate("/blog/create")}
              icon={<FiPlus className="text-lg" />}
              variant="primary"
              size="md"
            >
              Create New
            </Button>
          </div>
        </div>
      </div>

      {/* Table Container - REMOVED overflow-x-auto */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <table className="w-full">
          <thead className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
            <tr>
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                Blog Post
              </th>
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                Author & Categories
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
            {loading && !currentItems.length ? (
              <tr>
                <td colSpan={4} className="text-center py-12">
                  <div className="flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading blog posts...</p>
                  </div>
                </td>
              </tr>
            ) : currentItems.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-12">
                  <div className="flex flex-col items-center justify-center">
                    <FiFileText className="text-gray-300 dark:text-gray-600 text-4xl mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-2">
                      {searchTerm ? "No matching posts found" : "No blog posts available"}
                    </p>
                    <p className="text-gray-400 dark:text-gray-500 text-sm">
                      {searchTerm ? "Try a different search term" : "Create your first blog post"}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              currentItems.map((blog) => (
                <tr
                  key={blog.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-800/30 flex items-center justify-center">
                          <span className="text-purple-700 dark:text-purple-400 font-bold text-sm">
                            {blog.title.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800 dark:text-white">
                            {blog.title}
                          </h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {blog.excerpt || blog.content?.substring(0, 100) || "No content"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <FiUser className="text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300">
                          {blog.author}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {blog.categories?.slice(0, 3).map((cat, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                          >
                            <FiTag className="mr-1" size={10} />
                            {cat.category?.name}
                          </span>
                        ))}
                        {blog.categories?.length > 3 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                            +{blog.categories.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    <div className="space-y-2">
                      <div className="text-gray-800 dark:text-gray-200 font-medium flex items-center gap-2">
                        <FiCalendar className="text-gray-400" />
                        {formatDate(blog.createdAt)}
                      </div>
                      <div>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${blog.published
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                          }`}>
                          {blog.published ? "Published" : "Draft"}
                        </span>
                      </div>
                    </div>
                  </td>


                  <td className="py-4 px-6">
                    <div className="flex gap-2">

                      <Button
                        onClick={() => handleEdit(blog.id)}
                        variant="ghost"
                        size="sm"
                        icon={<FiEdit className="text-lg" />}
                      >
                        Edit
                      </Button>

                      <Button
                        onClick={() => handleDelete(blog.id, blog.title)}
                        disabled={isDeleting === blog.id}
                        variant="ghost"
                        size="sm"
                        icon={
                          isDeleting === blog.id ? (
                            <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <FiTrash2 className="text-lg" />
                          )
                        }
                      >
                        {isDeleting === blog.id ? "Deleting..." : "Delete"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {filteredBlogs.length > itemsPerPage && (
          <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing <span className="font-semibold">{indexOfFirstItem + 1}</span> to{" "}
                <span className="font-semibold">
                  {Math.min(indexOfLastItem, filteredBlogs.length)}
                </span>{" "}
                of <span className="font-semibold">{filteredBlogs.length}</span> posts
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
    </div>
  );
};

export default AdminBlogList;
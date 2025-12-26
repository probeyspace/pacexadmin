// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import {
//   FiEdit,
//   FiTrash2,
//   FiPlus,
//   FiEye,
//   FiCalendar,
//   FiUser,
//   FiTag,
//   FiFileText,
//   FiRefreshCw,
//   FiSearch,
//   FiChevronLeft,
//   FiChevronRight,
//   FiChevronsLeft,
//   FiChevronsRight
// } from "react-icons/fi";
// import { toast } from "react-hot-toast";

// const AdminBlogList = () => {
//   const [blogs, setBlogs] = useState([]);
//   const [allBlogs, setAllBlogs] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [isDeleting, setIsDeleting] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalItems, setTotalItems] = useState(0);
//   const [error, setError] = useState("");
//   const navigate = useNavigate();
//   const itemsPerPage = 10;

//   /* ================= FETCH ALL BLOGS ================= */
//   useEffect(() => {
//     fetchAllBlogs();
//   }, []);
  
//   const fetchAllBlogs = async () => {
//     try {
//       setLoading(true);
//       setError("");
      
//       // Saare blogs fetch karte hain
//       const response = await axios.get(`${import.meta.env.VITE_API_URL}/blogs`, {
//         params: {
//           page: 1,
//           limit: 1000
//         },
//         withCredentials: true
//       });

//       console.log("All Blogs API Response:", response.data);

//       let blogsData = [];
      
//       if (response.data?.success) {
//         if (response.data.data?.blogs) {
//           blogsData = response.data.data.blogs || [];
//         } else if (Array.isArray(response.data.data)) {
//           blogsData = response.data.data;
//         } else if (response.data.data) {
//           blogsData = [response.data.data];
//         } else if (Array.isArray(response.data)) {
//           blogsData = response.data;
//         }
//       } else if (Array.isArray(response.data)) {
//         blogsData = response.data;
//       }

//       // Ensure array
//       blogsData = Array.isArray(blogsData) ? blogsData : [];

//       // Sort by date (newest first)
//       blogsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
//       setAllBlogs(blogsData);
//       setTotalItems(blogsData.length);
//       setTotalPages(Math.ceil(blogsData.length / itemsPerPage));

//       // Current page ke items set karo
//       updateCurrentPageItems(blogsData, 1);

//       if (toast && blogsData.length > 0) {
//         toast.success(`Loaded ${blogsData.length} blog posts`);
//       }
//     } catch (error) {
//       console.error("Error fetching all blogs:", error);
//       setError("Failed to load blog posts. Please try again.");
//       toast.error("Failed to load blog posts");
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* ================= UPDATE CURRENT PAGE ITEMS ================= */
//   const updateCurrentPageItems = (allData, page) => {
//     const startIndex = (page - 1) * itemsPerPage;
//     const endIndex = startIndex + itemsPerPage;
//     const pageItems = allData.slice(startIndex, endIndex);
//     setBlogs(pageItems);
//   };

//   /* ================= SEARCH FILTER ================= */
//   useEffect(() => {
//     if (!searchTerm.trim()) {
//       // Reset to normal pagination
//       setTotalPages(Math.ceil(allBlogs.length / itemsPerPage));
//       updateCurrentPageItems(allBlogs, currentPage);
//       return;
//     }

//     const searchLower = searchTerm.toLowerCase().trim();
//     const filtered = allBlogs.filter(blog => {
//       if (!blog) return false;
      
//       const titleMatch = blog.title?.toLowerCase().includes(searchLower) || false;
//       const authorMatch = blog.author?.toLowerCase().includes(searchLower) || false;
//       const contentMatch = blog.content?.toLowerCase().includes(searchLower) || false;
//       const hashtagsMatch = blog.seoHashtags?.toLowerCase().includes(searchLower) || false;
//       const keywordsMatch = blog.focusKeywords?.toLowerCase().includes(searchLower) || false;
//       const categoriesMatch = blog.categories?.some(c => 
//         c.category?.name?.toLowerCase().includes(searchLower) || 
//         c.name?.toLowerCase().includes(searchLower)
//       ) || false;

//       return titleMatch || authorMatch || contentMatch || hashtagsMatch || keywordsMatch || categoriesMatch;
//     });
    
//     setBlogs(filtered);
//     setTotalPages(1);
//     setTotalItems(filtered.length);
//   }, [searchTerm, allBlogs, currentPage]);

//   /* ================= HANDLE PAGE CHANGE ================= */
//   const handlePageChange = (page) => {
//     setCurrentPage(page);
//     updateCurrentPageItems(allBlogs, page);
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   /* ================= DELETE BLOG ================= */
//   const handleDelete = async (id, title) => {
//     if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

//     setIsDeleting(id);
//     try {
//       await axios.delete(`${import.meta.env.VITE_API_URL}/blogs/${id}`, {
//         withCredentials: true,
//       });

//       const updatedBlogs = allBlogs.filter(blog => blog.id !== id);
//       setAllBlogs(updatedBlogs);
//       setTotalItems(updatedBlogs.length);
//       setTotalPages(Math.ceil(updatedBlogs.length / itemsPerPage));
//       updateCurrentPageItems(updatedBlogs, currentPage);

//       if (blogs.length === 1 && currentPage > 1) {
//         const newPage = currentPage - 1;
//         setCurrentPage(newPage);
//         updateCurrentPageItems(updatedBlogs, newPage);
//       }

//       toast.success("Blog deleted successfully");
//     } catch (error) {
//       console.error("Error deleting blog:", error);
//       toast.error("Failed to delete blog");
//     } finally {
//       setIsDeleting(null);
//     }
//   };

//   /* ================= EDIT & VIEW BLOG ================= */
//   const handleEdit = (id) => navigate(`/blogs/edit/${id}`);
//   const handleView = (id) => navigate(`/blog/${id}`);

//   /* ================= FORMAT DATE ================= */
//   const formatDate = (dateString) => {
//     if (!dateString) return "N/A";
//     try {
//       const date = new Date(dateString);
//       return new Intl.DateTimeFormat('en-US', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit'
//       }).format(date);
//     } catch (error) {
//       return "Invalid Date";
//     }
//   };

//   /* ================= THIS MONTH COUNT ================= */
//   const getThisMonthCount = () => {
//     const now = new Date();
//     const currentMonth = now.getMonth();
//     const currentYear = now.getFullYear();
    
//     return allBlogs.filter(blog => {
//       const date = new Date(blog.createdAt);
//       return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
//     }).length;
//   };

//   /* ================= CATEGORIES COUNT ================= */
//   const getCategoriesCount = () => {
//     const allCategories = allBlogs.flatMap(blog => 
//       blog.categories?.map(c => c.category?.name || c.name) || []
//     );
//     return [...new Set(allCategories)].length;
//   };

//   /* ================= BUTTON COMPONENT ================= */
//   const Button = ({
//     children,
//     onClick,
//     icon,
//     variant = "primary",
//     disabled = false,
//     className = "",
//     size = "md",
//     ...props
//   }) => {
//     const baseClasses = "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";

//     const sizeClasses = {
//       sm: "px-3 py-1.5 text-sm gap-1.5",
//       md: "px-4 py-2.5 text-sm gap-2",
//       lg: "px-6 py-3 text-base gap-3"
//     };

//     const variantClasses = {
//       primary: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 focus:ring-blue-500 shadow-sm hover:shadow",
//       outline: "border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-slate-500",
//       ghost: "text-slate-700 hover:bg-slate-100 focus:ring-slate-500",
//       danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm hover:shadow",
//       success: "bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 focus:ring-emerald-500 shadow-sm hover:shadow"
//     };

//     return (
//       <button
//         onClick={onClick}
//         disabled={disabled}
//         className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
//         {...props}
//       >
//         {icon && <span className="flex items-center">{icon}</span>}
//         {children}
//       </button>
//     );
//   };

//   /* ================= CLEAN PAGINATION COMPONENT ================= */
//   const Pagination = () => {
//     if (totalPages <= 1 || searchTerm.trim()) return null;

//     const maxVisiblePages = 5;
//     const halfVisible = Math.floor(maxVisiblePages / 2);
    
//     let startPage = Math.max(1, currentPage - halfVisible);
//     let endPage = Math.min(totalPages, currentPage + halfVisible);

//     if (currentPage <= halfVisible) {
//       endPage = Math.min(maxVisiblePages, totalPages);
//     }
//     if (currentPage >= totalPages - halfVisible) {
//       startPage = Math.max(1, totalPages - maxVisiblePages + 1);
//     }

//     const pages = [];
//     for (let i = startPage; i <= endPage; i++) {
//       pages.push(i);
//     }

//     return (
//       <div className="flex flex-col items-center gap-4">
//         {/* Simple page info */}
//         <div className="text-sm text-slate-600">
//           Page {currentPage} of {totalPages}
//         </div>
        
//         {/* Page numbers with navigation */}
//         <div className="flex items-center gap-1">
//           <button
//             onClick={() => handlePageChange(1)}
//             disabled={currentPage === 1}
//             className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === 1 ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
//             title="First Page"
//           >
//             <FiChevronsLeft className="w-4 h-4" />
//           </button>
          
//           <button
//             onClick={() => handlePageChange(currentPage - 1)}
//             disabled={currentPage === 1}
//             className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === 1 ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
//             title="Previous Page"
//           >
//             <FiChevronLeft className="w-4 h-4" />
//           </button>
          
//           {startPage > 1 && (
//             <>
//               <button
//                 onClick={() => handlePageChange(1)}
//                 className="flex items-center justify-center w-10 h-10 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-all"
//               >
//                 1
//               </button>
//               {startPage > 2 && (
//                 <span className="w-10 h-10 flex items-center justify-center text-slate-400">...</span>
//               )}
//             </>
//           )}
          
//           {pages.map(page => (
//             <button
//               key={page}
//               onClick={() => handlePageChange(page)}
//               className={`flex items-center justify-center w-10 h-10 rounded-lg font-medium transition-all ${currentPage === page 
//                 ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm' 
//                 : 'border border-slate-300 text-slate-700 hover:bg-slate-50'}`}
//             >
//               {page}
//             </button>
//           ))}
          
//           {endPage < totalPages && (
//             <>
//               {endPage < totalPages - 1 && (
//                 <span className="w-10 h-10 flex items-center justify-center text-slate-400">...</span>
//               )}
//               <button
//                 onClick={() => handlePageChange(totalPages)}
//                 className="flex items-center justify-center w-10 h-10 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-all"
//               >
//                 {totalPages}
//               </button>
//             </>
//           )}
          
//           <button
//             onClick={() => handlePageChange(currentPage + 1)}
//             disabled={currentPage === totalPages}
//             className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === totalPages ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
//             title="Next Page"
//           >
//             <FiChevronRight className="w-4 h-4" />
//           </button>
          
//           <button
//             onClick={() => handlePageChange(totalPages)}
//             disabled={currentPage === totalPages}
//             className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === totalPages ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
//             title="Last Page"
//           >
//             <FiChevronsRight className="w-4 h-4" />
//           </button>
//         </div>
        
//         {/* Simple count info */}
//         <div className="text-xs text-slate-500">
//           Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)} - {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} posts
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-4 md:p-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="mb-8">
//           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
//             <div>
//               <div className="flex items-center gap-3 mb-2">
//                 <button
//                   onClick={() => navigate(-1)}
//                   className="flex items-center gap-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 px-3 py-2 rounded-xl transition-all"
//                 >
//                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
//                   </svg>
//                   <span className="font-medium">Back</span>
//                 </button>
//                 <div className="w-px h-6 bg-slate-300"></div>
//                 <span className="text-sm font-medium text-slate-500">Blog Management</span>
//               </div>
//               <h1 className="text-3xl md:text-4xl font-bold text-slate-800">Blog Posts</h1>
//               <p className="text-slate-600 mt-2">Manage all your blog posts from here</p>
//             </div>
//             <div className="flex flex-col sm:flex-row gap-3">
//               <Button
//                 onClick={fetchAllBlogs}
//                 disabled={loading}
//                 icon={<FiRefreshCw className={`text-lg ${loading ? 'animate-spin' : ''}`} />}
//                 variant="outline"
//                 size="md"
//               >
//                 {loading ? 'Refreshing...' : 'Refresh'}
//               </Button>
//               <Button
//                 onClick={() => navigate("/blog/create")}
//                 icon={<FiPlus className="text-lg" />}
//                 variant="primary"
//                 size="md"
//               >
//                 Create New Blog
//               </Button>
//             </div>
//           </div>

//           {/* Stats Cards - REQUESTED CHANGES */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-slate-500">Total Posts</p>
//                   <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
//                     {totalItems}
//                   </p>
//                 </div>
//                 <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
//                   <FiFileText className="text-blue-600 text-xl" />
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-slate-500">This Month</p>
//                   <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
//                     {getThisMonthCount()}
//                   </p>
//                 </div>
//                 <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
//                   <FiCalendar className="text-purple-600 text-xl" />
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-slate-500">Unique Authors</p>
//                   <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
//                     {[...new Set(allBlogs.map(blog => blog.author))].length}
//                   </p>
//                 </div>
//                 <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
//                   <FiUser className="text-green-600 text-xl" />
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-slate-500">Categories Used</p>
//                   <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
//                     {getCategoriesCount()}
//                   </p>
//                 </div>
//                 <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
//                   <FiTag className="text-orange-600 text-xl" />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Search Bar */}
//           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
//             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//               <div className="flex-1">
//                 <div className="relative">
//                   <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
//                   <input
//                     type="text"
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     placeholder="Search blogs by title, author, content, hashtags, keywords or categories..."
//                     className="w-full pl-12 pr-4 py-3.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
//                   />
//                   {searchTerm && (
//                     <button
//                       onClick={() => setSearchTerm("")}
//                       className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
//                     >
//                       ✕
//                     </button>
//                   )}
//                 </div>
//               </div>
//               <div className="text-sm text-slate-500">
//                 {searchTerm ? (
//                   <span>Found {totalItems} results</span>
//                 ) : (
//                   <span>Total: {totalItems} posts</span>
//                 )}
//               </div>
//             </div>
//           </div>

//           {error && (
//             <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl mb-6">
//               <div className="flex items-center gap-3">
//                 <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
//                   <span className="text-red-600 font-bold">!</span>
//                 </div>
//                 <div>
//                   <p className="font-medium">Error</p>
//                   <p className="text-sm">{error}</p>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Blog List Table */}
//         <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-slate-50 border-b border-slate-200">
//                 <tr>
//                   <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Blog Post</th>
//                   <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Author & Categories</th>
//                   <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Date & Status</th>
//                   <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-200">
//                 {loading && blogs.length === 0 ? (
//                   <tr>
//                     <td colSpan={4} className="text-center py-12">
//                       <div className="flex flex-col items-center justify-center">
//                         <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//                         <p className="text-slate-600 font-medium">Loading all blog posts...</p>
//                         <p className="text-slate-400 text-sm mt-2">Please wait while we fetch all blogs</p>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : blogs.length === 0 ? (
//                   <tr>
//                     <td colSpan={4} className="text-center py-12">
//                       <div className="flex flex-col items-center justify-center">
//                         <FiFileText className="text-slate-300 text-4xl mx-auto mb-4" />
//                         <p className="text-slate-500 text-lg font-medium mb-2">
//                           {searchTerm ? "No matching posts found" : "No blog posts available"}
//                         </p>
//                         <p className="text-slate-400 text-sm">
//                           {searchTerm ? "Try a different search term" : "Create your first blog post"}
//                         </p>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : (
//                   blogs.map((blog) => (
//                     <tr
//                       key={blog.id}
//                       className="hover:bg-slate-50 transition-colors"
//                     >
//                       <td className="py-4 px-6">
//                         <div className="flex items-center gap-4">
//                           <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0">
//                             <span className="text-blue-700 font-bold text-lg">
//                               {blog.title?.charAt(0).toUpperCase() || 'B'}
//                             </span>
//                           </div>
//                           <div>
//                             <h4 className="font-semibold text-slate-800 text-base mb-1">
//                               {blog.title || 'Untitled'}
//                             </h4>
//                             <p className="text-slate-500 text-sm line-clamp-2">
//                               {blog.metaDescription || blog.content?.replace(/<[^>]+>/g, '').substring(0, 80) || 'No description'}
//                             </p>
//                           </div>
//                         </div>
//                       </td>

//                       <td className="py-4 px-6">
//                         <div className="space-y-3">
//                           <div className="flex items-center gap-2">
//                             <FiUser className="text-slate-400" />
//                             <span className="text-slate-700 font-medium">
//                               {blog.author || 'Unknown Author'}
//                             </span>
//                           </div>
//                           <div className="flex flex-wrap gap-2">
//                             {blog.categories?.slice(0, 3).map((cat, index) => (
//                               <span
//                                 key={index}
//                                 className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
//                               >
//                                 <FiTag className="mr-1.5" size={12} />
//                                 {cat.category?.name || cat.name || 'Category'}
//                               </span>
//                             ))}
//                             {blog.categories?.length > 3 && (
//                               <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
//                                 +{blog.categories.length - 3} more
//                               </span>
//                             )}
//                             {(!blog.categories || blog.categories.length === 0) && (
//                               <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
//                                 No categories
//                               </span>
//                             )}
//                           </div>
//                         </div>
//                       </td>

//                       <td className="py-4 px-6">
//                         <div className="space-y-2">
//                           <div className="flex items-center gap-2 text-slate-700">
//                             <FiCalendar className="text-slate-400" />
//                             <span className="font-medium">
//                               {formatDate(blog.createdAt)}
//                             </span>
//                           </div>
//                           <div>
//                             <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
//                               Published
//                             </span>
//                           </div>
//                         </div>
//                       </td>

//                       <td className="py-4 px-6">
//                         <div className="flex gap-2">
//                           <Button
//                             onClick={() => handleView(blog.id)}
//                             variant="success"
//                             size="sm"
//                             icon={<FiEye />}
//                           >
//                             View
//                           </Button>
//                           <Button
//                             onClick={() => handleEdit(blog.id)}
//                             variant="outline"
//                             size="sm"
//                             icon={<FiEdit />}
//                           >
//                             Edit
//                           </Button>
//                           <Button
//                             onClick={() => handleDelete(blog.id, blog.title)}
//                             disabled={isDeleting === blog.id}
//                             variant="danger"
//                             size="sm"
//                             icon={
//                               isDeleting === blog.id ? (
//                                 <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                               ) : (
//                                 <FiTrash2 />
//                               )
//                             }
//                           >
//                             {isDeleting === blog.id ? "Deleting..." : "Delete"}
//                           </Button>
//                         </div>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* Clean Pagination Section - CENTERED AND SIMPLE */}
//           {!searchTerm && totalPages > 1 && (
//             <div className="border-t border-slate-200 px-6 py-6">
//               <div className="flex flex-col items-center justify-center gap-6">
//                 {/* Pagination Component */}
//                 <Pagination />
                
//                 {/* Simple Page Size Info */}
//                 {/* <div className="text-xs text-slate-500">
//                   {itemsPerPage} posts per page
//                 </div> */}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminBlogList;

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
  FiRefreshCw,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight
} from "react-icons/fi";
import { toast } from "react-hot-toast";

const AdminBlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [allBlogs, setAllBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const itemsPerPage = 10;

  /* ================= FETCH ALL BLOGS ================= */
  useEffect(() => {
    fetchAllBlogs();
  }, []);
  
  const fetchAllBlogs = async () => {
    try {
      setLoading(true);
      setError("");
      
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/blogs`, {
        params: {
          page: 1,
          limit: 1000
        },
        withCredentials: true
      });

      console.log("All Blogs API Response:", response.data);

      let blogsData = [];
      
      if (response.data?.success) {
        if (response.data.data?.blogs) {
          blogsData = response.data.data.blogs || [];
        } else if (Array.isArray(response.data.data)) {
          blogsData = response.data.data;
        } else if (response.data.data) {
          blogsData = [response.data.data];
        } else if (Array.isArray(response.data)) {
          blogsData = response.data;
        }
      } else if (Array.isArray(response.data)) {
        blogsData = response.data;
      }

      blogsData = Array.isArray(blogsData) ? blogsData : [];
      blogsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setAllBlogs(blogsData);
      setTotalItems(blogsData.length);
      setTotalPages(Math.ceil(blogsData.length / itemsPerPage));
      updateCurrentPageItems(blogsData, 1);

      if (toast && blogsData.length > 0) {
        toast.success(`Loaded ${blogsData.length} blog posts`);
      }
    } catch (error) {
      console.error("Error fetching all blogs:", error);
      setError("Failed to load blog posts. Please try again.");
      toast.error("Failed to load blog posts");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UPDATE CURRENT PAGE ITEMS ================= */
  const updateCurrentPageItems = (allData, page) => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageItems = allData.slice(startIndex, endIndex);
    setBlogs(pageItems);
  };

  /* ================= SEARCH FILTER ================= */
  useEffect(() => {
    if (!searchTerm.trim()) {
      setTotalPages(Math.ceil(allBlogs.length / itemsPerPage));
      updateCurrentPageItems(allBlogs, currentPage);
      return;
    }

    const searchLower = searchTerm.toLowerCase().trim();
    const filtered = allBlogs.filter(blog => {
      if (!blog) return false;
      
      const titleMatch = blog.title?.toLowerCase().includes(searchLower) || false;
      const authorMatch = blog.author?.toLowerCase().includes(searchLower) || false;
      const contentMatch = blog.content?.toLowerCase().includes(searchLower) || false;
      const hashtagsMatch = blog.seoHashtags?.toLowerCase().includes(searchLower) || false;
      const keywordsMatch = blog.focusKeywords?.toLowerCase().includes(searchLower) || false;
      const categoriesMatch = blog.categories?.some(c => 
        c.category?.name?.toLowerCase().includes(searchLower) || 
        c.name?.toLowerCase().includes(searchLower)
      ) || false;

      return titleMatch || authorMatch || contentMatch || hashtagsMatch || keywordsMatch || categoriesMatch;
    });
    
    setBlogs(filtered);
    setTotalPages(1);
    setTotalItems(filtered.length);
  }, [searchTerm, allBlogs, currentPage]);

  /* ================= HANDLE PAGE CHANGE ================= */
  const handlePageChange = (page) => {
    setCurrentPage(page);
    updateCurrentPageItems(allBlogs, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ================= DELETE BLOG ================= */
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    setIsDeleting(id);
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/blogs/${id}`, {
        withCredentials: true,
      });

      const updatedBlogs = allBlogs.filter(blog => blog.id !== id);
      setAllBlogs(updatedBlogs);
      setTotalItems(updatedBlogs.length);
      setTotalPages(Math.ceil(updatedBlogs.length / itemsPerPage));
      updateCurrentPageItems(updatedBlogs, currentPage);

      if (blogs.length === 1 && currentPage > 1) {
        const newPage = currentPage - 1;
        setCurrentPage(newPage);
        updateCurrentPageItems(updatedBlogs, newPage);
      }

      toast.success("Blog deleted successfully");
    } catch (error) {
      console.error("Error deleting blog:", error);
      toast.error("Failed to delete blog");
    } finally {
      setIsDeleting(null);
    }
  };

  /* ================= EDIT & VIEW BLOG ================= */
  const handleEdit = (id) => navigate(`/blogs/edit/${id}`);
  const handleView = (id) => navigate(`/blog/${id}`);

  /* ================= FORMAT DATE ================= */
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (error) {
      return "Invalid Date";
    }
  };

  /* ================= THIS MONTH COUNT ================= */
  const getThisMonthCount = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return allBlogs.filter(blog => {
      const date = new Date(blog.createdAt);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).length;
  };

  /* ================= CATEGORIES COUNT ================= */
  const getCategoriesCount = () => {
    const allCategories = allBlogs.flatMap(blog => 
      blog.categories?.map(c => c.category?.name || c.name) || []
    );
    return [...new Set(allCategories)].length;
  };

  /* ================= BUTTON COMPONENT ================= */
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
    const baseClasses = "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";

    const sizeClasses = {
      sm: "px-3 py-1.5 text-sm gap-1.5",
      md: "px-4 py-2.5 text-sm gap-2",
      lg: "px-6 py-3 text-base gap-3"
    };

    const variantClasses = {
      primary: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 focus:ring-blue-500 shadow-sm hover:shadow",
      outline: "border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-slate-500",
      ghost: "text-slate-700 hover:bg-slate-100 focus:ring-slate-500",
      danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm hover:shadow",
      success: "bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 focus:ring-emerald-500 shadow-sm hover:shadow"
    };

    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
        {...props}
      >
        {icon && <span className="flex items-center">{icon}</span>}
        {children}
      </button>
    );
  };

  /* ================= CLEAN PAGINATION COMPONENT ================= */
  const Pagination = () => {
    if (totalPages <= 1 || searchTerm.trim()) return null;

    const maxVisiblePages = 5;
    const halfVisible = Math.floor(maxVisiblePages / 2);
    
    let startPage = Math.max(1, currentPage - halfVisible);
    let endPage = Math.min(totalPages, currentPage + halfVisible);

    if (currentPage <= halfVisible) {
      endPage = Math.min(maxVisiblePages, totalPages);
    }
    if (currentPage >= totalPages - halfVisible) {
      startPage = Math.max(1, totalPages - maxVisiblePages + 1);
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div className="flex flex-col items-center gap-4">
        <div className="text-sm text-slate-600">
          Page {currentPage} of {totalPages}
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === 1 ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
            title="First Page"
          >
            <FiChevronsLeft className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === 1 ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
            title="Previous Page"
          >
            <FiChevronLeft className="w-4 h-4" />
          </button>
          
          {startPage > 1 && (
            <>
              <button
                onClick={() => handlePageChange(1)}
                className="flex items-center justify-center w-10 h-10 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-all"
              >
                1
              </button>
              {startPage > 2 && (
                <span className="w-10 h-10 flex items-center justify-center text-slate-400">...</span>
              )}
            </>
          )}
          
          {pages.map(page => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`flex items-center justify-center w-10 h-10 rounded-lg font-medium transition-all ${currentPage === page 
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm' 
                : 'border border-slate-300 text-slate-700 hover:bg-slate-50'}`}
            >
              {page}
            </button>
          ))}
          
          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && (
                <span className="w-10 h-10 flex items-center justify-center text-slate-400">...</span>
              )}
              <button
                onClick={() => handlePageChange(totalPages)}
                className="flex items-center justify-center w-10 h-10 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-all"
              >
                {totalPages}
              </button>
            </>
          )}
          
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === totalPages ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
            title="Next Page"
          >
            <FiChevronRight className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
            className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-all ${currentPage === totalPages ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400'}`}
            title="Last Page"
          >
            <FiChevronsRight className="w-4 h-4" />
          </button>
        </div>
        
        <div className="text-xs text-slate-500">
          Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)} - {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} posts
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center gap-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 px-3 py-2 rounded-xl transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  <span className="font-medium">Back</span>
                </button>
                <div className="w-px h-6 bg-slate-300"></div>
                <span className="text-sm font-medium text-slate-500">Blog Management</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800">Blog Posts</h1>
              <p className="text-slate-600 mt-2">Manage all your blog posts from here</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={fetchAllBlogs}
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
                Create New Blog
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Posts</p>
                  <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
                    {totalItems}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FiFileText className="text-blue-600 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">This Month</p>
                  <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
                    {getThisMonthCount()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <FiCalendar className="text-purple-600 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Unique Authors</p>
                  <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
                    {[...new Set(allBlogs.map(blog => blog.author))].length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <FiUser className="text-green-600 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Categories Used</p>
                  <p className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">
                    {getCategoriesCount()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <FiTag className="text-orange-600 text-xl" />
                </div>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="relative">
                  <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search blogs by title, author, content, hashtags, keywords or categories..."
                    className="w-full pl-12 pr-4 py-3.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
              <div className="text-sm text-slate-500">
                {searchTerm ? (
                  <span>Found {totalItems} results</span>
                ) : (
                  <span>Total: {totalItems} posts</span>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-red-600 font-bold">!</span>
                </div>
                <div>
                  <p className="font-medium">Error</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Blog List Table - ORIGINAL DESIGN */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Blog Post</th>
                  <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Author & Categories</th>
                  <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Date & Status</th>
                  <th className="py-4 px-6 text-left text-sm font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading && blogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-slate-600 font-medium">Loading all blog posts...</p>
                        <p className="text-slate-400 text-sm mt-2">Please wait while we fetch all blogs</p>
                      </div>
                    </td>
                  </tr>
                ) : blogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center">
                        <FiFileText className="text-slate-300 text-4xl mx-auto mb-4" />
                        <p className="text-slate-500 text-lg font-medium mb-2">
                          {searchTerm ? "No matching posts found" : "No blog posts available"}
                        </p>
                        <p className="text-slate-400 text-sm">
                          {searchTerm ? "Try a different search term" : "Create your first blog post"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  blogs.map((blog) => (
                    <tr
                      key={blog.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-700 font-bold text-lg">
                              {blog.title?.charAt(0).toUpperCase() || 'B'}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-800 text-base mb-1">
                              {blog.title || 'Untitled'}
                            </h4>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <FiUser className="text-slate-400" />
                            <span className="text-slate-700 font-medium">
                              {blog.author || 'Unknown Author'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {blog.categories?.slice(0, 3).map((cat, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                              >
                                <FiTag className="mr-1.5" size={12} />
                                {cat.category?.name || cat.name || 'Category'}
                              </span>
                            ))}
                            {blog.categories?.length > 3 && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                +{blog.categories.length - 3} more
                              </span>
                            )}
                            {(!blog.categories || blog.categories.length === 0) && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                No categories
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-slate-700">
                            <FiCalendar className="text-slate-400" />
                            <span className="font-medium">
                              {formatDate(blog.createdAt)}
                            </span>
                          </div>
                          <div>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Published
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleView(blog.id)}
                            variant="success"
                            size="sm"
                            icon={<FiEye />}
                          >
                            View
                          </Button>
                          <Button
                            onClick={() => handleEdit(blog.id)}
                            variant="outline"
                            size="sm"
                            icon={<FiEdit />}
                          >
                            Edit
                          </Button>
                          <Button
                            onClick={() => handleDelete(blog.id, blog.title)}
                            disabled={isDeleting === blog.id}
                            variant="danger"
                            size="sm"
                            icon={
                              isDeleting === blog.id ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <FiTrash2 />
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
          </div>

          {/* Clean Pagination Section */}
          {!searchTerm && totalPages > 1 && (
            <div className="border-t border-slate-200 px-6 py-6">
              <div className="flex flex-col items-center justify-center gap-6">
                <Pagination />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBlogList;
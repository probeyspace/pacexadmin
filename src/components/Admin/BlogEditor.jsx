// import axios from "axios";
// import React, { useState, useMemo, useEffect, useRef } from "react";
// import ReactQuill from "react-quill";
// import "react-quill/dist/quill.snow.css";
// import { useParams, useNavigate } from "react-router-dom";
// import { FiTrash2 } from "react-icons/fi";

// // Helper function for slug generation
// const generateSlug = (text) => {
//   if (!text) return '';
//   return text
//     .toLowerCase()
//     .replace(/[^\w\s]/gi, '')
//     .replace(/\s+/g, '-')
//     .substring(0, 60);
// };

// // Highlight colors for interlinking
// const HIGHLIGHT_COLORS = [
//   { label: "Yellow", value: "#FFEB3B", class: "highlight-yellow" },
//   { label: "Green", value: "#4CAF50", class: "highlight-green" },
//   { label: "Blue", value: "#2196F3", class: "highlight-blue" },
//   { label: "Pink", value: "#E91E63", class: "highlight-pink" },
//   { label: "Orange", value: "#FF9800", class: "highlight-orange" },
//   { label: "Purple", value: "#9C27B0", class: "highlight-purple" },
// ];

// const BlogEditor = ({ editMode = false }) => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const quillRef = useRef(null);

//   /* ================= BLOG STATES ================= */
//   const [title, setTitle] = useState("");
//   const [slug, setSlug] = useState("");
//   const [author, setAuthor] = useState("");
//   const [content, setContent] = useState("");
//   const [metaTitle, setMetaTitle] = useState("");
//   const [metaDescription, setMetaDescription] = useState("");
//   const [seoHashtags, setSeoHashtags] = useState("");
//   const [focusKeywords, setFocusKeywords] = useState("");
//   const [imageAlt, setImageAlt] = useState("");
//   const [imageSeoText, setImageSeoText] = useState("");
//   const [hiddenImageDetails, setHiddenImageDetails] = useState("");
//   const [image, setImage] = useState(null);
//   const [imagePreview, setImagePreview] = useState("");
//   const [existingImageUrl, setExistingImageUrl] = useState("");

//   /* ================= CONTENT IMAGE STATES ================= */
//   const [contentImageDescriptions, setContentImageDescriptions] = useState({});
//   const [activeImageId, setActiveImageId] = useState(null);
//   const [showImageModal, setShowImageModal] = useState(false);
//   const [contentImageToRemove, setContentImageToRemove] = useState(null);

//   /* ================= CATEGORY STATES ================= */
//   const [categories, setCategories] = useState([]);
//   const [selectedCategories, setSelectedCategories] = useState([]);
//   const [newCategoryName, setNewCategoryName] = useState("");
//   const [newCategoryImage, setNewCategoryImage] = useState(null);
//   const [newCategoryPreview, setNewCategoryPreview] = useState("");
//   const [addingCategory, setAddingCategory] = useState(false);

//   /* ================= UI STATES ================= */
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [showSEOSection, setShowSEOSection] = useState(false);
//   const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

//   /* ================= FETCH CATEGORIES ================= */
//   useEffect(() => {
//     axios
//       .get(`${import.meta.env.VITE_API_URL}/categories`)
//       .then((res) => {
//         if (res.data.success) {
//           setCategories(res.data.data);
//         }
//       })
//       .catch(() => setError("Failed to load categories"));
//   }, []);

//   /* ================= FETCH BLOG (EDIT MODE) ================= */
//   useEffect(() => {
//     if (!editMode || !id) return;

//     setLoading(true);
//     axios
//       .get(`${import.meta.env.VITE_API_URL}/blogs/${id}`)
//       .then((res) => {
//         if (res.data.success) {
//           const blog = res.data.data;
          
//           setTitle(blog.title || "");
//           setSlug(blog.slug || "");
//           setAuthor(blog.author || "");
//           setContent(blog.content || "");
//           setMetaTitle(blog.metaTitle || "");
//           setMetaDescription(blog.metaDescription || "");
//           setSeoHashtags(blog.seoHashtags || "");
//           setFocusKeywords(blog.focusKeywords || "");
//           setImageAlt(blog.imageAlt || "");
//           setImageSeoText(blog.imageSeoText || "");
//           setHiddenImageDetails(blog.hiddenImageDetails || "");
          
//           if (blog.imageUrl) {
//             setExistingImageUrl(blog.imageUrl);
//             setImagePreview(blog.imageUrl);
//           }
          
//           if (blog.categories && Array.isArray(blog.categories)) {
//             const categoryIds = blog.categories.map(cat => 
//               cat.category ? cat.category.id : cat.id
//             );
//             setSelectedCategories(categoryIds);
//           }
          
//           setSlugManuallyEdited(!!blog.slug);
          
//           // ✅ Load content image descriptions
//           if (blog.contentImageDescriptions) {
//             setContentImageDescriptions(blog.contentImageDescriptions);
//           }
//         }
//       })
//       .catch((err) => {
//         console.error("Error fetching blog:", err);
//         setError("Failed to load blog");
//       })
//       .finally(() => setLoading(false));
//   }, [editMode, id]);

//   /* ================= CONTENT IMAGE HANDLING ================= */
//   useEffect(() => {
//     if (quillRef.current) {
//       const quill = quillRef.current.getEditor();
      
//       // Handle image clicks
//       quill.root.addEventListener('click', (e) => {
//         if (e.target.tagName === 'IMG') {
//           const img = e.target;
//           const imgId = img.getAttribute('data-id') || Date.now().toString();
          
//           // If Ctrl/Cmd + Click, show remove option
//           if (e.ctrlKey || e.metaKey) {
//             setContentImageToRemove(img);
//           } else {
//             // Normal click - show description modal
//             if (!img.getAttribute('data-id')) {
//               img.setAttribute('data-id', imgId);
//             }
//             setActiveImageId(img.getAttribute('data-id'));
//             setShowImageModal(true);
//           }
//         }
//       });
//     }
//   }, []);

//   const handleContentImageDescription = (description) => {
//     if (activeImageId) {
//       setContentImageDescriptions(prev => ({
//         ...prev,
//         [activeImageId]: description
//       }));
//     }
//   };

//   const saveContentImageDescriptions = () => {
//     if (activeImageId && contentImageDescriptions[activeImageId]) {
//       if (quillRef.current) {
//         const quill = quillRef.current.getEditor();
//         const img = quill.root.querySelector(`img[data-id="${activeImageId}"]`);
//         if (img) {
//           img.setAttribute('alt', contentImageDescriptions[activeImageId]);
//           img.setAttribute('title', contentImageDescriptions[activeImageId]);
//         }
//       }
//     }
//     setShowImageModal(false);
//   };

//   const removeContentImage = () => {
//     if (contentImageToRemove && quillRef.current) {
//       const quill = quillRef.current.getEditor();
//       const imgId = contentImageToRemove.getAttribute('data-id');
      
//       // Remove from editor
//       contentImageToRemove.remove();
      
//       // Remove from descriptions state
//       if (imgId) {
//         setContentImageDescriptions(prev => {
//           const newDescriptions = { ...prev };
//           delete newDescriptions[imgId];
//           return newDescriptions;
//         });
//       }
//     }
//     setContentImageToRemove(null);
//   };

//   /* ================= HANDLERS ================= */
//   const toggleCategory = (categoryId) => {
//     setSelectedCategories((prev) =>
//       prev.includes(categoryId)
//         ? prev.filter((id) => id !== categoryId)
//         : [...prev, categoryId]
//     );
//   };

//   const handleTitleChange = (e) => {
//     const newTitle = e.target.value;
//     setTitle(newTitle);

//     if (!slugManuallyEdited || !slug) {
//       const generatedSlug = generateSlug(newTitle);
//       setSlug(generatedSlug);
//     }
//   };

//   const handleSlugChange = (e) => {
//     const newSlug = e.target.value;
//     setSlug(newSlug);
//     setSlugManuallyEdited(true);
//   };

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     setImage(file);
//     setExistingImageUrl("");

//     const reader = new FileReader();
//     reader.onloadend = () => setImagePreview(reader.result);
//     reader.readAsDataURL(file);
//   };

//   const handleNewCategoryImage = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     setNewCategoryImage(file);

//     const reader = new FileReader();
//     reader.onloadend = () => setNewCategoryPreview(reader.result);
//     reader.readAsDataURL(file);
//   };

//   const handleAddCategory = async () => {
//     if (!newCategoryName.trim()) {
//       alert("Category name is required");
//       return;
//     }

//     try {
//       setAddingCategory(true);
//       const formData = new FormData();
//       formData.append("name", newCategoryName);
//       if (newCategoryImage) {
//         formData.append("image", newCategoryImage);
//       }

//       const res = await axios.post(
//         `${import.meta.env.VITE_API_URL}/categories`,
//         formData,
//         {
//           withCredentials: true,
//           headers: { "Content-Type": "multipart/form-data" },
//         }
//       );

//       if (res.data.success) {
//         setCategories((prev) => [...prev, res.data.data]);
//         setSelectedCategories((prev) => [...prev, res.data.data.id]);
//         setNewCategoryName("");
//         setNewCategoryImage(null);
//         setNewCategoryPreview("");
//       }
//     } catch (err) {
//       alert(err.response?.data?.message || "Failed to create category");
//     } finally {
//       setAddingCategory(false);
//     }
//   };

//   const handleDeleteCategory = async (categoryId) => {
//     if (!window.confirm("Are you sure you want to delete this category?")) return;

//     try {
//       await axios.delete(
//         `${import.meta.env.VITE_API_URL}/categories/${categoryId}`,
//         { withCredentials: true }
//       );

//       setCategories((prev) => prev.filter((c) => c.id !== categoryId));
//       setSelectedCategories((prev) => prev.filter((id) => id !== categoryId));
//     } catch (err) {
//       alert(err.response?.data?.message || "Failed to delete category");
//     }
//   };

//   // Custom image handler for ReactQuill
//   const imageHandler = () => {
//     const input = document.createElement('input');
//     input.setAttribute('type', 'file');
//     input.setAttribute('accept', 'image/*');
//     input.click();

//     input.onchange = async () => {
//       const file = input.files[0];
//       if (!file) return;

//       const imgId = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         const base64Image = e.target.result;
        
//         const quill = quillRef.current.getEditor();
//         const range = quill.getSelection();
        
//         quill.insertEmbed(range.index, 'image', base64Image);
//         quill.setSelection(range.index + 1);
        
//         setTimeout(() => {
//           const img = quill.root.querySelector(`img[src="${base64Image}"]`);
//           if (img) {
//             img.setAttribute('data-id', imgId);
//             img.setAttribute('style', 'max-width: 100%; height: auto; margin: 10px 0; cursor: pointer; border: 2px solid transparent;');
//             img.setAttribute('title', 'Click to add SEO description | Ctrl+Click to remove');
            
//             // Set active image and show modal for description
//             setActiveImageId(imgId);
//             setShowImageModal(true);
//           }
//         }, 100);
//       };
//       reader.readAsDataURL(file);
//     };
//   };

//   // Custom highlight module for ReactQuill with FIXED SCROLL
//   const modules = useMemo(
//     () => ({
//       toolbar: {
//         container: [
//           [{ header: [1, 2, 3, 4, false] }],
//           ["bold", "italic", "underline", "strike"],
//           [{ list: "ordered" }, { list: "bullet" }],
//           [{ indent: "-1" }, { indent: "+1" }],
//           [{ align: [] }],
//           ["link", "image", "video"],
//           ["code-block", "blockquote"],
//           [{ 'color': [] }, { 'background': [] }],
//           [{
//             'highlight': {
//               options: HIGHLIGHT_COLORS.map(color => ({
//                 label: color.label,
//                 value: color.value,
//                 class: color.class
//               }))
//             }
//           }],
//           ["clean"],
//         ],
//         handlers: {
//           highlight: function (value) {
//             const quill = this.quill;
//             const range = quill.getSelection();
//             if (range) {
//               if (range.length > 0) {
//                 quill.format('background', value);
//               }
//             }
//           },
//           image: imageHandler
//         }
//       },
//       clipboard: {
//         matchVisual: false,
//       }
//     }),
//     []
//   );

//   /* ================= SUBMIT ================= */
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     if (!slug.trim()) {
//       setError("URL Slug is required");
//       setLoading(false);
//       return;
//     }

//     // Process images in content to add alt tags
//     if (quillRef.current) {
//       const quill = quillRef.current.getEditor();
//       const images = quill.root.querySelectorAll('img');
      
//       images.forEach(img => {
//         const imgId = img.getAttribute('data-id');
//         if (imgId && contentImageDescriptions[imgId]) {
//           img.setAttribute('alt', contentImageDescriptions[imgId]);
//         } else if (!img.getAttribute('alt')) {
//           img.setAttribute('alt', `Image related to ${title}`);
//         }
//       });
      
//       // Update content with new image attributes
//       setContent(quill.root.innerHTML);
//     }

//     const formData = new FormData();
//     formData.append("title", title);
//     formData.append("slug", slug.trim());
//     formData.append("author", author);
//     formData.append("content", content);
//     formData.append("metaTitle", metaTitle);
//     formData.append("metaDescription", metaDescription);
//     formData.append("seoHashtags", seoHashtags); // ✅ Hashtags
//     formData.append("focusKeywords", focusKeywords); // ✅ Focus Keywords
//     formData.append("imageAlt", imageAlt);
//     formData.append("imageSeoText", imageSeoText);
//     formData.append("hiddenImageDetails", hiddenImageDetails);
    
//     // ✅ Send content image descriptions as JSON
//     formData.append("contentImageDescriptions", JSON.stringify(contentImageDescriptions));

//     if (image) formData.append("imageUrl", image);
    
//     if (selectedCategories.length > 0) {
//       formData.append("categories", selectedCategories.join(","));
//     }

//     try {
//       const config = {
//         headers: { "Content-Type": "multipart/form-data" },
//         withCredentials: true,
//       };

//       let response;
//       if (editMode) {
//         response = await axios.put(
//           `${import.meta.env.VITE_API_URL}/blogs/${id}`,
//           formData,
//           config
//         );
//       } else {
//         response = await axios.post(
//           `${import.meta.env.VITE_API_URL}/blogs`,
//           formData,
//           config
//         );
//       }

//       if (response.data.success) {
//         navigate("/blog/list");
//       } else {
//         setError(response.data.message || "Something went wrong");
//       }
//     } catch (err) {
//       console.error("Submit error:", err);
      
//       const errorMessage = err.response?.data?.message || 
//                           err.response?.data?.error || 
//                           "Something went wrong";
      
//       if (errorMessage.toLowerCase().includes("slug")) {
//         setError("This URL slug already exists. Please choose a different one.");
//       } else {
//         setError(errorMessage);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Add CSS for highlight colors and FIXED SCROLL
//   const highlightStyles = `
//     .highlight-yellow { background-color: #FFEB3B; }
//     .highlight-green { background-color: #4CAF50; color: white; }
//     .highlight-blue { background-color: #2196F3; color: white; }
//     .highlight-pink { background-color: #E91E63; color: white; }
//     .highlight-orange { background-color: #FF9800; color: white; }
//     .highlight-purple { background-color: #9C27B0; color: white; }
    
//     /* Fix editor scroll */
//     .ql-container {
//       height: auto !important;
//       max-height: 500px !important;
//       overflow-y: auto !important;
//       border-bottom-left-radius: 0.75rem;
//       border-bottom-right-radius: 0.75rem;
//     }
    
//     .ql-editor {
//       min-height: 400px;
//       max-height: 450px;
//       overflow-y: visible !important;
//       font-size: 16px;
//       line-height: 1.6;
//       padding: 20px;
//     }
    
//     /* Content images styling */
//     .ql-editor img {
//       max-width: 100%;
//       height: auto;
//       margin: 15px 0;
//       border-radius: 8px;
//       border: 2px solid #e2e8f0;
//       cursor: pointer;
//       transition: all 0.3s ease;
//     }
    
//     .ql-editor img:hover {
//       border-color: #3b82f6;
//       box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
//     }
    
//     /* H4 styling */
//     .ql-editor h4 {
//       font-size: 1.25rem;
//       font-weight: 600;
//       margin-top: 1.5em;
//       margin-bottom: 0.75em;
//       color: #334155;
//     }
    
//     /* Toolbar styling */
//     .ql-toolbar.ql-snow {
//       border-top-left-radius: 0.75rem;
//       border-top-right-radius: 0.75rem;
//       border-bottom: none;
//       background-color: #f8fafc;
//     }
    
//     /* Custom scrollbar for editor */
//     .ql-container ::-webkit-scrollbar {
//       width: 8px;
//     }
    
//     .ql-container ::-webkit-scrollbar-track {
//       background: #f1f5f9;
//       border-radius: 4px;
//     }
    
//     .ql-container ::-webkit-scrollbar-thumb {
//       background: #cbd5e1;
//       border-radius: 4px;
//     }
    
//     .ql-container ::-webkit-scrollbar-thumb:hover {
//       background: #94a3b8;
//     }
//   `;

//   if (loading && editMode) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-slate-600 font-medium">Loading blog post...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-4 md:p-8">
//       <style>{highlightStyles}</style>
      
//       {/* Content Image Description Modal */}
//       {showImageModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-bold text-slate-800">Image SEO Description</h3>
//               <button
//                 onClick={() => setShowImageModal(false)}
//                 className="text-slate-400 hover:text-slate-600"
//               >
//                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                 </svg>
//               </button>
//             </div>
//             <p className="text-slate-600 text-sm mb-4">
//               Add SEO description for this image. This will be used as alt text.
//               <br />
//               <span className="text-blue-500 font-medium">Tip:</span> Press Ctrl+Click on image to remove it.
//             </p>
//             <textarea
//               value={contentImageDescriptions[activeImageId] || ''}
//               onChange={(e) => handleContentImageDescription(e.target.value)}
//               rows="4"
//               className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
//               placeholder="Example: A team working on digital marketing strategy with charts and graphs..."
//               autoFocus
//             />
//             <div className="flex justify-between mt-2 mb-6">
//               <span className="text-xs text-slate-500">For better SEO ranking</span>
//               <span className={`text-xs font-medium ${contentImageDescriptions[activeImageId]?.length > 125 ? 'text-red-500' : 'text-green-500'}`}>
//                 {contentImageDescriptions[activeImageId]?.length || 0}/125
//               </span>
//             </div>
//             <div className="flex gap-3">
//               <button
//                 onClick={() => setShowImageModal(false)}
//                 className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
//               >
//                 Skip
//               </button>
//               <button
//                 onClick={saveContentImageDescriptions}
//                 className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
//               >
//                 Save Description
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Content Image Remove Confirmation Modal */}
//       {contentImageToRemove && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-bold text-red-600">Remove Image</h3>
//               <button
//                 onClick={() => setContentImageToRemove(null)}
//                 className="text-slate-400 hover:text-slate-600"
//               >
//                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                 </svg>
//               </button>
//             </div>
//             <p className="text-slate-600 mb-6">
//               Are you sure you want to remove this image from your content?
//               <br />
//               <span className="text-sm text-slate-500">This action cannot be undone.</span>
//             </p>
//             <div className="flex gap-3">
//               <button
//                 onClick={() => setContentImageToRemove(null)}
//                 className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={removeContentImage}
//                 className="flex-1 px-4 py-3 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors"
//               >
//                 Remove Image
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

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
//                 <span className="text-sm font-medium text-slate-500">Blog Editor</span>
//               </div>
//               <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
//                 {editMode ? "Edit Blog Post" : "Create New Post"}
//               </h1>
//               <p className="text-slate-600 mt-2">
//                 {editMode
//                   ? "Make changes to your existing blog post"
//                   : "Craft an amazing blog post for your audience"}
//               </p>
//             </div>

//             <div className="flex items-center gap-4">
//               <button
//                 onClick={() => setShowSEOSection(!showSEOSection)}
//                 className={`px-4 py-2 rounded-xl font-medium transition-all ${showSEOSection
//                   ? "bg-blue-100 text-blue-700 border border-blue-200"
//                   : "bg-slate-100 text-slate-700 hover:bg-slate-200"
//                   }`}
//               >
//                 {showSEOSection ? "Hide SEO" : "Show SEO"}
//               </button>

//               <button
//                 type="submit"
//                 form="blog-form"
//                 disabled={loading}
//                 className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-sm hover:shadow transition-all duration-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
//               >
//                 {loading ? (
//                   <>
//                     <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                     </svg>
//                     Saving...
//                   </>
//                 ) : editMode ? (
//                   <>
//                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
//                     </svg>
//                     Update Post
//                   </>
//                 ) : (
//                   <>
//                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//                     </svg>
//                     Publish Post
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>

//           {error && (
//             <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl mb-6 flex items-center gap-3">
//               <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
//                 <span className="text-red-600">!</span>
//               </div>
//               <div>
//                 <p className="font-medium">Error</p>
//                 <p className="text-sm">{error}</p>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Main Content Grid */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* Left Column - Main Content */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Title Card */}
//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-800 mb-2">
//                     Blog Title <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={title}
//                     onChange={handleTitleChange}
//                     required
//                     className="w-full px-4 py-3 text-lg border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
//                     placeholder="Write an attention-grabbing title..."
//                   />
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <div className="flex items-center justify-between mb-2">
//                       <label className="block text-sm font-semibold text-slate-800">
//                         URL Slug <span className="text-red-500">*</span>
//                       </label>
//                       <button
//                         type="button"
//                         onClick={() => {
//                           const generated = generateSlug(title);
//                           setSlug(generated);
//                           setSlugManuallyEdited(false);
//                         }}
//                         className="text-xs text-blue-600 hover:text-blue-800 font-medium"
//                         title="Generate from title"
//                       >
//                         Auto-generate
//                       </button>
//                     </div>
//                     <input
//                       type="text"
//                       value={slug}
//                       onChange={handleSlugChange}
//                       className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
//                       placeholder="your-blog-post-url"
//                     />
//                     <div className="mt-2">
//                       <p className="text-xs text-slate-500">
//                         Full URL: {window.location.origin}/blog/{slug || 'your-slug'}
//                       </p>
//                       {slugManuallyEdited && (
//                         <p className="text-xs text-blue-500 mt-1">
//                           ✓ Slug manually edited. Auto-generation disabled.
//                         </p>
//                       )}
//                     </div>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-semibold text-slate-800 mb-2">
//                       Author <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       value={author}
//                       onChange={(e) => setAuthor(e.target.value)}
//                       required
//                       className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
//                       placeholder="Author name"
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Content Editor - WITH FIXED SCROLL */}
//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="mb-6">
//                 <h2 className="text-xl font-bold text-slate-800 mb-2">Content</h2>
//                 <p className="text-slate-600 text-sm">
//                   Write your blog post content here. Use the highlight option for interlinking text.
//                   <br />
//                   <span className="text-blue-500 font-medium">Image Tips:</span> 
//                   <span className="text-slate-500"> Click on images to add SEO description | </span>
//                   <span className="text-red-500 font-medium">Ctrl+Click to remove images</span>
//                 </p>
//               </div>

//               <div className="border border-slate-300 rounded-xl overflow-hidden">
//                 <ReactQuill
//                   ref={quillRef}
//                   value={content}
//                   onChange={setContent}
//                   modules={modules}
//                   theme="snow"
//                   placeholder="Start writing your amazing content here..."
//                 />
//               </div>

//               <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
//                 <p className="text-sm font-medium text-slate-700 mb-2">Tips:</p>
//                 <ul className="text-sm text-slate-600 space-y-1">
//                   <li>• Select text and choose highlight color for interlinking</li>
//                   <li>• Click on images in content to add SEO descriptions</li>
//                   <li>• Press <strong>Ctrl+Click</strong> on any image to remove it</li>
//                   <li>• Use H4 headings for sub-sections within H3 sections</li>
//                   <li>• Different highlight colors for different types of links</li>
//                   <li>• Content area has scroll - write as much as you want!</li>
//                 </ul>
//               </div>
//             </div>

//             {/* Featured Image with Hidden SEO Field */}
//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="mb-6">
//                 <h2 className="text-xl font-bold text-slate-800 mb-2">Featured Image</h2>
//                 <p className="text-slate-600 text-sm">Add a beautiful featured image for your blog post.</p>
//               </div>

//               <div className="space-y-6">
//                 <div className="border-3 border-dashed border-slate-300 rounded-2xl p-10 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
//                   <input
//                     type="file"
//                     onChange={handleImageChange}
//                     accept="image/*"
//                     className="hidden"
//                     id="featured-image"
//                   />
//                   <label htmlFor="featured-image" className="cursor-pointer">
//                     <div className="max-w-md mx-auto">
//                       <div className="w-20 h-20 bg-white border-2 border-slate-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
//                         <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
//                         </svg>
//                       </div>
//                       <p className="text-lg font-medium text-slate-700 mb-2">Upload Featured Image</p>
//                       <p className="text-slate-500 text-sm">Drag & drop or click to browse</p>
//                       <p className="text-xs text-slate-400 mt-2">Supports JPG, PNG, WebP up to 5MB</p>
//                     </div>
//                   </label>
//                 </div>

//                 {imagePreview && (
//                   <div className="space-y-4">
//                     <div className="relative rounded-2xl overflow-hidden">
//                       <img
//                         src={imagePreview}
//                         alt="Featured preview"
//                         className="w-full h-64 md:h-80 object-cover"
//                       />
//                       <div className="absolute top-4 right-4 flex gap-2">
//                         <button
//                           type="button"
//                           onClick={() => {
//                             setImage(null);
//                             setImagePreview("");
//                           }}
//                           className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-full shadow-lg transition-colors"
//                         >
//                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                           </svg>
//                         </button>
//                       </div>
//                     </div>

//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-semibold text-slate-800 mb-2">
//                           Image Alt Text *
//                         </label>
//                         <input
//                           type="text"
//                           value={imageAlt}
//                           onChange={(e) => setImageAlt(e.target.value)}
//                           className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
//                           placeholder="Describe the image for accessibility"
//                           required
//                         />
//                         <p className="text-xs text-slate-500 mt-1">
//                           Visible to users and search engines
//                         </p>
//                       </div>
//                       <div>
//                         <label className="block text-sm font-semibold text-slate-800 mb-2">
//                           Image SEO Text
//                         </label>
//                         <textarea
//                           value={imageSeoText}
//                           onChange={(e) => setImageSeoText(e.target.value)}
//                           rows="3"
//                           className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
//                           placeholder="SEO description for the image"
//                         />
//                         <p className="text-xs text-slate-500 mt-1">
//                           For search engine optimization
//                         </p>
//                       </div>
//                     </div>

//                     {/* Hidden Image Details Field (SEO Only) */}
//                     <div className="mt-4 border-t pt-4">
//                       <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
//                         <h4 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                           </svg>
//                           Hidden Image SEO Details
//                         </h4>
//                         <p className="text-xs text-blue-600 mb-3">
//                           This content is hidden from users but visible to search engines for better ranking.
//                         </p>

//                         <div>
//                           <label className="block text-xs font-medium text-blue-700 mb-1">
//                             Image Context & Details (For SEO Only)
//                           </label>
//                           <textarea
//                             rows="3"
//                             className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white resize-none"
//                             placeholder="Example: Professional blog header image about [topic]. Shows [elements] with [style]. Relevant for [audience] interested in [keywords]. High-quality photography suitable for [purpose]."
//                             value={hiddenImageDetails}
//                             onChange={(e) => setHiddenImageDetails(e.target.value)}
//                           />
//                           <p className="text-xs text-blue-500 mt-1">
//                             Add detailed context for search engines. This won't show on your website.
//                           </p>
//                         </div>
//                       </div>

//                       <div className="mt-3 flex justify-end">
//                         <button
//                           type="button"
//                           onClick={() => {
//                             const suggestedText = `Professional blog header image for "${title}". ${imageAlt}. Relevant for readers interested in ${title.toLowerCase().split(' ').slice(0, 3).join(', ')}. High-quality image optimized for SEO.`;
//                             setHiddenImageDetails(suggestedText);
//                           }}
//                           className="text-xs text-blue-600 hover:text-blue-800 font-medium"
//                         >
//                           Auto-generate SEO text
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* SEO Section (Collapsible) */}
//             {showSEOSection && (
//               <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl shadow-sm border border-blue-100 p-6">
//                 <div className="mb-6">
//                   <div className="flex items-center justify-between mb-2">
//                     <h2 className="text-xl font-bold text-slate-800">SEO Settings</h2>
//                     <span className="text-xs font-medium bg-blue-100 text-blue-700 px-3 py-1 rounded-full">Advanced</span>
//                   </div>
//                   <p className="text-slate-600 text-sm">Optimize your blog post for search engines.</p>
//                 </div>

//                 <div className="space-y-5">
//                   <div>
//                     <label className="block text-sm font-semibold text-slate-800 mb-2">
//                       Meta Title
//                     </label>
//                     <input
//                       type="text"
//                       value={metaTitle}
//                       onChange={(e) => setMetaTitle(e.target.value)}
//                       className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
//                       placeholder="SEO-friendly title (50-60 characters)"
//                     />
//                     <div className="flex justify-between mt-2">
//                       <span className="text-xs text-slate-500">Search engine title</span>
//                       <span className={`text-xs font-medium ${metaTitle.length > 60 ? 'text-red-500' : 'text-green-500'}`}>
//                         {metaTitle.length}/60
//                       </span>
//                     </div>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-semibold text-slate-800 mb-2">
//                       Meta Description
//                     </label>
//                     <textarea
//                       value={metaDescription}
//                       onChange={(e) => setMetaDescription(e.target.value)}
//                       rows="3"
//                       className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-white"
//                       placeholder="Brief description for search results (150-160 characters)"
//                     />
//                     <div className="flex justify-between mt-2">
//                       <span className="text-xs text-slate-500">Search result snippet</span>
//                       <span className={`text-xs font-medium ${metaDescription.length > 160 ? 'text-red-500' : 'text-green-500'}`}>
//                         {metaDescription.length}/160
//                       </span>
//                     </div>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-semibold text-slate-800 mb-2">
//                       SEO Hashtags
//                     </label>
//                     <textarea
//                       value={seoHashtags}
//                       onChange={(e) => setSeoHashtags(e.target.value)}
//                       rows="3"
//                       className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-white"
//                       placeholder="Add relevant SEO hashtags separated by commas"
//                     />
//                     <p className="text-xs text-slate-500 mt-2">
//                       Example: #DigitalMarketing, #SEO, #ContentStrategy, #BloggingTips
//                     </p>
//                   </div>

//                   {/* Focus Keywords Section */}
//                   <div>
//                     <label className="block text-sm font-semibold text-slate-800 mb-2">
//                       Focus Keywords
//                     </label>
//                     <textarea
//                       value={focusKeywords}
//                       onChange={(e) => setFocusKeywords(e.target.value)}
//                       rows="3"
//                       className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-white"
//                       placeholder="Primary keywords for this post (comma separated)"
//                     />
//                     <div className="flex justify-between mt-2">
//                       <span className="text-xs text-slate-500">
//                         Main keywords for SEO ranking
//                       </span>
//                       <span className={`text-xs font-medium ${focusKeywords.length > 200 ? 'text-red-500' : 'text-green-500'}`}>
//                         {focusKeywords.length}/200
//                       </span>
//                     </div>
//                     <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
//                       <p className="text-xs font-medium text-blue-700 mb-1">Keyword Suggestions:</p>
//                       <p className="text-xs text-blue-600">
//                         Based on your title: {title.toLowerCase().split(' ').slice(0, 5).join(', ')}...
//                       </p>
//                       <button
//                         type="button"
//                         onClick={() => {
//                           const suggestedKeywords = title.toLowerCase()
//                             .replace(/[^\w\s]/gi, '')
//                             .split(' ')
//                             .filter(word => word.length > 3)
//                             .slice(0, 5)
//                             .join(', ');
//                           setFocusKeywords(suggestedKeywords);
//                         }}
//                         className="text-xs text-blue-600 hover:text-blue-800 font-medium mt-1"
//                       >
//                         Auto-generate from title
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Right Column - Categories & Actions */}
//           <div className="space-y-6">
//             {/* Categories Section */}
//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <div className="mb-6">
//                 <h2 className="text-xl font-bold text-slate-800 mb-2">Categories</h2>
//                 <p className="text-slate-600 text-sm">Select relevant categories for your post.</p>
//                 <div className="mt-3">
//                   <span className="inline-block bg-blue-100 text-blue-700 text-sm font-medium px-3 py-1 rounded-full">
//                     {selectedCategories.length} selected
//                   </span>
//                 </div>
//               </div>

//               <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
//                 {categories.map((cat) => (
//                   <div
//                     key={cat.id}
//                     onClick={() => toggleCategory(cat.id)}
//                     className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${selectedCategories.includes(cat.id)
//                       ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
//                       : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
//                       }`}
//                   >
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-3">
//                         <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${selectedCategories.includes(cat.id)
//                           ? 'bg-blue-600 border-blue-600'
//                           : 'border-slate-300'
//                           }`}>
//                           {selectedCategories.includes(cat.id) && (
//                             <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
//                             </svg>
//                           )}
//                         </div>
//                         <span className="font-medium text-slate-800">{cat.name}</span>
//                       </div>
//                       {cat.imageUrl && (
//                         <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200">
//                           <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
//                         </div>
//                       )}
//                       <button
//                         type="button"
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           handleDeleteCategory(cat.id);
//                         }}
//                         className="text-red-500 hover:text-red-700 cursor-pointer"
//                       >
//                         <FiTrash2 />
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               {/* Add New Category */}
//               <div className="mt-8 pt-6 border-t border-slate-200">
//                 <h3 className="font-semibold text-slate-800 mb-4">Add New Category</h3>
//                 <div className="space-y-4">
//                   <div>
//                     <input
//                       type="text"
//                       value={newCategoryName}
//                       onChange={(e) => setNewCategoryName(e.target.value)}
//                       placeholder="Category name"
//                       className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
//                     />
//                   </div>

//                   <div className="space-y-2">
//                     <label className="block text-sm font-medium text-slate-700">
//                       Category Image (Optional)
//                     </label>
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={handleNewCategoryImage}
//                       className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
//                     />
//                   </div>

//                   {newCategoryPreview && (
//                     <div className="mt-3">
//                       <p className="text-sm font-medium text-slate-700 mb-2">Preview:</p>
//                       <img
//                         src={newCategoryPreview}
//                         alt="Category preview"
//                         className="w-full h-40 object-cover rounded-xl border border-slate-300"
//                       />
//                     </div>
//                   )}

//                   <button
//                     type="button"
//                     onClick={handleAddCategory}
//                     disabled={addingCategory}
//                     className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
//                   >
//                     {addingCategory ? (
//                       <span className="flex items-center justify-center gap-2">
//                         <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
//                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                         </svg>
//                         Adding...
//                       </span>
//                     ) : (
//                       "Add New Category"
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </div>

//             {/* Quick Actions */}
//             <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl shadow-sm border border-slate-200 p-6">
//               <h3 className="font-bold text-slate-800 mb-4">Quick Actions</h3>
//               <div className="space-y-3">
//                 <button
//                   type="button"
//                   onClick={() => navigate(-1)}
//                   className="w-full px-4 py-3 border border-slate-300 rounded-xl text-slate-700 hover:bg-white hover:border-slate-400 transition-colors text-left"
//                 >
//                   <div className="flex items-center gap-3">
//                     <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
//                       <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                       </svg>
//                     </div>
//                     <div>
//                       <p className="font-medium">Cancel & Discard</p>
//                       <p className="text-xs text-slate-500">Go back without saving</p>
//                     </div>
//                   </div>
//                 </button>

//                 <button
//                   type="submit"
//                   form="blog-form"
//                   className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl text-white font-semibold transition-all duration-200 shadow-sm hover:shadow"
//                 >
//                   {editMode ? "Update Changes" : "Publish Now"}
//                 </button>

//                 <div className="pt-4 border-t border-slate-300">
//                   <p className="text-sm font-medium text-slate-700 mb-2">Status</p>
//                   <div className="flex items-center justify-between">
//                     <span className="text-slate-600 text-sm">Last saved</span>
//                     <span className="text-sm font-medium text-green-600">Just now</span>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Word Count & Stats */}
//             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
//               <h3 className="font-bold text-slate-800 mb-4">Content Stats</h3>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="bg-blue-50 p-4 rounded-xl">
//                   <p className="text-2xl font-bold text-blue-700">
//                     {content.replace(/(<([^>]+)>)/gi, '').replace(/&nbsp;|\s+/g, ' ').trim().length}
//                   </p>
//                   <p className="text-sm text-blue-600 font-medium">Characters</p>
//                 </div>
//                 <div className="bg-emerald-50 p-4 rounded-xl">
//                   <p className="text-2xl font-bold text-emerald-700">
//                     {content.replace(/(<([^>]+)>)/gi, '').replace(/&nbsp;|\s+/g, ' ').trim().split(' ').filter(word => word.length > 0).length}
//                   </p>
//                   <p className="text-sm text-emerald-600 font-medium">Words</p>
//                 </div>
//                 <div className="bg-purple-50 p-4 rounded-xl">
//                   <p className="text-2xl font-bold text-purple-700">
//                     {title.replace(/\s+/g, ' ').trim().length}
//                   </p>
//                   <p className="text-sm text-purple-600 font-medium">Title Length</p>
//                 </div>
//                 <div className="bg-amber-50 p-4 rounded-xl">
//                   <p className="text-2xl font-bold text-amber-700">{selectedCategories.length}</p>
//                   <p className="text-sm text-amber-600 font-medium">Categories</p>
//                 </div>
//               </div>

//               {/* Content Images Count */}
//               <div className="mt-4 pt-4 border-t border-slate-200">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm font-medium text-slate-700">Content Images</p>
//                     <p className="text-xs text-slate-500">With SEO descriptions</p>
//                   </div>
//                   <div className="text-right">
//                     <p className="text-xl font-bold text-indigo-700">
//                       {Object.keys(contentImageDescriptions).length}
//                     </p>
//                     <p className="text-xs text-indigo-600">Optimized</p>
//                   </div>
//                 </div>
//                 <div className="mt-2 text-xs text-slate-500">
//                   <p>• Click images to add SEO description</p>
//                   <p>• Ctrl+Click to remove images</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Hidden Form for Submission */}
//         <form id="blog-form" onSubmit={handleSubmit} className="hidden"></form>
//       </div>
//     </div>
//   );
// };

// export default BlogEditor;

import axios from "axios";
import React, { useState, useMemo, useEffect, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useParams, useNavigate } from "react-router-dom";
import { FiTrash2, FiEye } from "react-icons/fi";

// Helper function for slug generation
const generateSlug = (text) => {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^\w\s]/gi, '')
    .replace(/\s+/g, '-')
    .substring(0, 60);
};

// Highlight colors for interlinking
const HIGHLIGHT_COLORS = [
  { label: "Yellow", value: "#FFEB3B", class: "highlight-yellow" },
  { label: "Green", value: "#4CAF50", class: "highlight-green" },
  { label: "Blue", value: "#2196F3", class: "highlight-blue" },
  { label: "Pink", value: "#E91E63", class: "highlight-pink" },
  { label: "Orange", value: "#FF9800", class: "highlight-orange" },
  { label: "Purple", value: "#9C27B0", class: "highlight-purple" },
];

const BlogEditor = ({ editMode = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const quillRef = useRef(null);

  /* ================= BLOG STATES ================= */
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [seoHashtags, setSeoHashtags] = useState("");
  const [focusKeywords, setFocusKeywords] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageSeoText, setImageSeoText] = useState("");
  const [hiddenImageDetails, setHiddenImageDetails] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState("");

  /* ================= CONTENT IMAGE STATES ================= */
  const [contentImageDescriptions, setContentImageDescriptions] = useState({});
  const [activeImageId, setActiveImageId] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [contentImageToRemove, setContentImageToRemove] = useState(null);

  /* ================= CATEGORY STATES ================= */
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryImage, setNewCategoryImage] = useState(null);
  const [newCategoryPreview, setNewCategoryPreview] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);

  /* ================= UI STATES ================= */
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSEOSection, setShowSEOSection] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  /* ================= FETCH CATEGORIES ================= */
  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/categories`)
      .then((res) => {
        if (res.data.success) {
          setCategories(res.data.data);
        }
      })
      .catch(() => setError("Failed to load categories"));
  }, []);

  /* ================= FETCH BLOG (EDIT MODE) ================= */
  useEffect(() => {
    if (!editMode || !id) return;

    setLoading(true);
    axios
      .get(`${import.meta.env.VITE_API_URL}/blogs/${id}`)
      .then((res) => {
        if (res.data.success) {
          const blog = res.data.data;
          
          setTitle(blog.title || "");
          setSlug(blog.slug || "");
          setAuthor(blog.author || "");
          setContent(blog.content || "");
          setMetaTitle(blog.metaTitle || "");
          setMetaDescription(blog.metaDescription || "");
          setSeoHashtags(blog.seoHashtags || "");
          setFocusKeywords(blog.focusKeywords || "");
          setImageAlt(blog.imageAlt || "");
          setImageSeoText(blog.imageSeoText || "");
          setHiddenImageDetails(blog.hiddenImageDetails || "");
          
          if (blog.imageUrl) {
            setExistingImageUrl(blog.imageUrl);
            setImagePreview(blog.imageUrl);
          }
          
          if (blog.categories && Array.isArray(blog.categories)) {
            const categoryIds = blog.categories.map(cat => 
              cat.category ? cat.category.id : cat.id
            );
            setSelectedCategories(categoryIds);
          }
          
          setSlugManuallyEdited(!!blog.slug);
          
          if (blog.contentImageDescriptions) {
            setContentImageDescriptions(blog.contentImageDescriptions);
          }
        }
      })
      .catch((err) => {
        console.error("Error fetching blog:", err);
        setError("Failed to load blog");
      })
      .finally(() => setLoading(false));
  }, [editMode, id]);

  /* ================= CONTENT IMAGE HANDLING ================= */
  useEffect(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      
      quill.root.addEventListener('click', (e) => {
        if (e.target.tagName === 'IMG') {
          const img = e.target;
          const imgId = img.getAttribute('data-id') || Date.now().toString();
          
          if (e.ctrlKey || e.metaKey) {
            setContentImageToRemove(img);
          } else {
            if (!img.getAttribute('data-id')) {
              img.setAttribute('data-id', imgId);
            }
            setActiveImageId(img.getAttribute('data-id'));
            setShowImageModal(true);
          }
        }
      });
    }
  }, []);

  /* ================= PREVIEW FUNCTION ================= */
  const handlePreview = () => {
    let processedContent = content;
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      const images = quill.root.querySelectorAll('img');
      
      images.forEach(img => {
        const imgId = img.getAttribute('data-id');
        if (imgId && contentImageDescriptions[imgId]) {
          img.setAttribute('alt', contentImageDescriptions[imgId]);
        } else if (!img.getAttribute('alt')) {
          img.setAttribute('alt', `Image related to ${title}`);
        }
      });
      
      processedContent = quill.root.innerHTML;
    }

    const selectedCategoryNames = categories
      .filter(cat => selectedCategories.includes(cat.id))
      .map(cat => cat.name);

    const previewData = {
      title,
      slug,
      author,
      content: processedContent,
      metaTitle,
      metaDescription,
      seoHashtags,
      focusKeywords,
      imageAlt,
      imageSeoText,
      hiddenImageDetails,
      featuredImage: imagePreview || existingImageUrl,
      categories: selectedCategoryNames,
      createdAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      readTime: Math.ceil(
        processedContent.replace(/(<([^>]+)>)/gi, '').split(/\s+/).length / 200
      ),
      wordCount: processedContent.replace(/(<([^>]+)>)/gi, '').split(/\s+/).length
    };

    setPreviewData(previewData);
    setShowPreview(true);
  };

  const handleContentImageDescription = (description) => {
    if (activeImageId) {
      setContentImageDescriptions(prev => ({
        ...prev,
        [activeImageId]: description
      }));
    }
  };

  const saveContentImageDescriptions = () => {
    if (activeImageId && contentImageDescriptions[activeImageId]) {
      if (quillRef.current) {
        const quill = quillRef.current.getEditor();
        const img = quill.root.querySelector(`img[data-id="${activeImageId}"]`);
        if (img) {
          img.setAttribute('alt', contentImageDescriptions[activeImageId]);
          img.setAttribute('title', contentImageDescriptions[activeImageId]);
        }
      }
    }
    setShowImageModal(false);
  };

  const removeContentImage = () => {
    if (contentImageToRemove && quillRef.current) {
      const quill = quillRef.current.getEditor();
      const imgId = contentImageToRemove.getAttribute('data-id');
      
      contentImageToRemove.remove();
      
      if (imgId) {
        setContentImageDescriptions(prev => {
          const newDescriptions = { ...prev };
          delete newDescriptions[imgId];
          return newDescriptions;
        });
      }
    }
    setContentImageToRemove(null);
  };

  /* ================= PREVIEW MODAL COMPONENT ================= */
  const PreviewModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Blog Preview</h2>
            <p className="text-slate-600 text-sm">How your blog will look to readers</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-xl">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700">Live Preview</span>
            </div>
            <button
              onClick={() => setShowPreview(false)}
              className="p-2.5 hover:bg-white rounded-xl transition-colors text-slate-600 hover:text-slate-800"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8 pt-8">
              <div className="inline-flex items-center gap-2 mb-4">
                {previewData.categories.map((cat, index) => (
                  <span 
                    key={index}
                    className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-medium rounded-full"
                  >
                    {cat}
                  </span>
                ))}
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                {previewData.title || "Blog Title"}
              </h1>
              
              <div className="flex items-center justify-center gap-4 text-slate-600 mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
                  <span className="font-medium">{previewData.author || "Author"}</span>
                </div>
                <span>•</span>
                <span>{previewData.createdAt}</span>
                <span>•</span>
                <span>{previewData.readTime || 5} min read</span>
              </div>
            </div>

            {previewData.featuredImage && (
              <div className="mb-10 rounded-2xl overflow-hidden shadow-lg">
                <img 
                  src={previewData.featuredImage} 
                  alt={previewData.imageAlt || "Featured image"}
                  className="w-full h-[400px] object-cover"
                />
                {previewData.imageAlt && (
                  <div className="bg-slate-100 p-4 text-center">
                    <p className="text-sm text-slate-600 italic">{previewData.imageAlt}</p>
                  </div>
                )}
              </div>
            )}

            <div className="prose prose-lg max-w-none mb-10">
              <div 
                className="blog-content"
                dangerouslySetInnerHTML={{ __html: previewData.content || "<p>Content will appear here...</p>" }}
              />
            </div>

            <div className="mt-12 pt-8 border-t border-slate-200">
              <h3 className="text-xl font-bold text-slate-800 mb-4">SEO Information</h3>
              <div className="bg-slate-50 rounded-xl p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">Meta Title</h4>
                    <p className="text-slate-600 bg-white p-3 rounded-lg border">
                      {previewData.metaTitle || previewData.title}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">Meta Description</h4>
                    <p className="text-slate-600 bg-white p-3 rounded-lg border">
                      {previewData.metaDescription || "No description set"}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">Focus Keywords</h4>
                    <div className="flex flex-wrap gap-2">
                      {previewData.focusKeywords?.split(',').map((keyword, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-sm font-medium rounded-full"
                        >
                          {keyword.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">SEO Hashtags</h4>
                    <div className="flex flex-wrap gap-2">
                      {previewData.seoHashtags?.split(',').map((hashtag, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-medium rounded-full"
                        >
                          {hashtag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{previewData.wordCount || 0}</div>
                <div className="text-sm text-slate-600">Words</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-emerald-600">{previewData.readTime || 5}</div>
                <div className="text-sm text-slate-600">Min Read</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{previewData.categories.length}</div>
                <div className="text-sm text-slate-600">Categories</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {Object.keys(contentImageDescriptions).length}
                </div>
                <div className="text-sm text-slate-600">Images</div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 p-6 bg-slate-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">This is a preview. Changes are not saved yet.</p>
              <p className="text-xs text-slate-500">URL: /blog/{previewData.slug || 'your-slug'}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowPreview(false)}
                className="px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-white transition-colors"
              >
                Back to Editor
              </button>
              <button
                onClick={() => {
                  setShowPreview(false);
                  document.getElementById('blog-form').dispatchEvent(new Event('submit'));
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                {editMode ? "Update Now" : "Publish Now"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* ================= HANDLERS ================= */
  const toggleCategory = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    setTitle(newTitle);

    if (!slugManuallyEdited || !slug) {
      const generatedSlug = generateSlug(newTitle);
      setSlug(generatedSlug);
    }
  };

  const handleSlugChange = (e) => {
    const newSlug = e.target.value;
    setSlug(newSlug);
    setSlugManuallyEdited(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImage(file);
    setExistingImageUrl("");

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleNewCategoryImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setNewCategoryImage(file);

    const reader = new FileReader();
    reader.onloadend = () => setNewCategoryPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      alert("Category name is required");
      return;
    }

    try {
      setAddingCategory(true);
      const formData = new FormData();
      formData.append("name", newCategoryName);
      if (newCategoryImage) {
        formData.append("image", newCategoryImage);
      }

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/categories`,
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (res.data.success) {
        setCategories((prev) => [...prev, res.data.data]);
        setSelectedCategories((prev) => [...prev, res.data.data.id]);
        setNewCategoryName("");
        setNewCategoryImage(null);
        setNewCategoryPreview("");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create category");
    } finally {
      setAddingCategory(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/categories/${categoryId}`,
        { withCredentials: true }
      );

      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      setSelectedCategories((prev) => prev.filter((id) => id !== categoryId));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete category");
    }
  };

  // Custom image handler for ReactQuill
  const imageHandler = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;

      const imgId = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Image = e.target.result;
        
        const quill = quillRef.current.getEditor();
        const range = quill.getSelection();
        
        quill.insertEmbed(range.index, 'image', base64Image);
        quill.setSelection(range.index + 1);
        
        setTimeout(() => {
          const img = quill.root.querySelector(`img[src="${base64Image}"]`);
          if (img) {
            img.setAttribute('data-id', imgId);
            img.setAttribute('style', 'max-width: 100%; height: auto; margin: 10px 0; cursor: pointer; border: 2px solid transparent;');
            img.setAttribute('title', 'Click to add SEO description | Ctrl+Click to remove');
            
            setActiveImageId(imgId);
            setShowImageModal(true);
          }
        }, 100);
      };
      reader.readAsDataURL(file);
    };
  };

  // Custom highlight module for ReactQuill with FIXED SCROLL
  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, 4, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ indent: "-1" }, { indent: "+1" }],
          [{ align: [] }],
          ["link", "image", "video"],
          ["code-block", "blockquote"],
          [{ 'color': [] }, { 'background': [] }],
          [{
            'highlight': {
              options: HIGHLIGHT_COLORS.map(color => ({
                label: color.label,
                value: color.value,
                class: color.class
              }))
            }
          }],
          ["clean"],
        ],
        handlers: {
          highlight: function (value) {
            const quill = this.quill;
            const range = quill.getSelection();
            if (range) {
              if (range.length > 0) {
                quill.format('background', value);
              }
            }
          },
          image: imageHandler
        }
      },
      clipboard: {
        matchVisual: false,
      }
    }),
    []
  );

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!slug.trim()) {
      setError("URL Slug is required");
      setLoading(false);
      return;
    }

    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      const images = quill.root.querySelectorAll('img');
      
      images.forEach(img => {
        const imgId = img.getAttribute('data-id');
        if (imgId && contentImageDescriptions[imgId]) {
          img.setAttribute('alt', contentImageDescriptions[imgId]);
        } else if (!img.getAttribute('alt')) {
          img.setAttribute('alt', `Image related to ${title}`);
        }
      });
      
      setContent(quill.root.innerHTML);
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("slug", slug.trim());
    formData.append("author", author);
    formData.append("content", content);
    formData.append("metaTitle", metaTitle);
    formData.append("metaDescription", metaDescription);
    formData.append("seoHashtags", seoHashtags);
    formData.append("focusKeywords", focusKeywords);
    formData.append("imageAlt", imageAlt);
    formData.append("imageSeoText", imageSeoText);
    formData.append("hiddenImageDetails", hiddenImageDetails);
    
    formData.append("contentImageDescriptions", JSON.stringify(contentImageDescriptions));

    if (image) formData.append("imageUrl", image);
    
    if (selectedCategories.length > 0) {
      formData.append("categories", selectedCategories.join(","));
    }

    try {
      const config = {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      };

      let response;
      if (editMode) {
        response = await axios.put(
          `${import.meta.env.VITE_API_URL}/blogs/${id}`,
          formData,
          config
        );
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_API_URL}/blogs`,
          formData,
          config
        );
      }

      if (response.data.success) {
        navigate("/blog/list");
      } else {
        setError(response.data.message || "Something went wrong");
      }
    } catch (err) {
      console.error("Submit error:", err);
      
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          "Something went wrong";
      
      if (errorMessage.toLowerCase().includes("slug")) {
        setError("This URL slug already exists. Please choose a different one.");
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // Add CSS for highlight colors and FIXED SCROLL
  const highlightStyles = `
    .highlight-yellow { background-color: #FFEB3B; }
    .highlight-green { background-color: #4CAF50; color: white; }
    .highlight-blue { background-color: #2196F3; color: white; }
    .highlight-pink { background-color: #E91E63; color: white; }
    .highlight-orange { background-color: #FF9800; color: white; }
    .highlight-purple { background-color: #9C27B0; color: white; }
    
    /* Fix editor scroll */
    .ql-container {
      height: auto !important;
      max-height: 500px !important;
      overflow-y: auto !important;
      border-bottom-left-radius: 0.75rem;
      border-bottom-right-radius: 0.75rem;
    }
    
    .ql-editor {
      min-height: 400px;
      max-height: 450px;
      overflow-y: visible !important;
      font-size: 16px;
      line-height: 1.6;
      padding: 20px;
    }
    
    /* Content images styling */
    .ql-editor img {
      max-width: 100%;
      height: auto;
      margin: 15px 0;
      border-radius: 8px;
      border: 2px solid #e2e8f0;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .ql-editor img:hover {
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
    }
    
    /* H4 styling */
    .ql-editor h4 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-top: 1.5em;
      margin-bottom: 0.75em;
      color: #334155;
    }
    
    /* Toolbar styling */
    .ql-toolbar.ql-snow {
      border-top-left-radius: 0.75rem;
      border-top-right-radius: 0.75rem;
      border-bottom: none;
      background-color: #f8fafc;
    }
    
    /* Custom scrollbar for editor */
    .ql-container ::-webkit-scrollbar {
      width: 8px;
    }
    
    .ql-container ::-webkit-scrollbar-track {
      background: #f1f5f9;
      border-radius: 4px;
    }
    
    .ql-container ::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 4px;
    }
    
    .ql-container ::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }
    
    /* Preview styles */
    .blog-content {
      font-size: 1.125rem;
      line-height: 1.8;
      color: #334155;
    }
    
    .blog-content h1 {
      font-size: 2.5rem;
      font-weight: bold;
      margin-top: 2rem;
      margin-bottom: 1.5rem;
      color: #1e293b;
    }
    
    .blog-content h2 {
      font-size: 2rem;
      font-weight: bold;
      margin-top: 1.75rem;
      margin-bottom: 1rem;
      color: #1e293b;
    }
    
    .blog-content h3 {
      font-size: 1.5rem;
      font-weight: 600;
      margin-top: 1.5rem;
      margin-bottom: 0.75rem;
      color: #334155;
    }
    
    .blog-content h4 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-top: 1.25rem;
      margin-bottom: 0.5rem;
      color: #475569;
    }
    
    .blog-content p {
      margin-bottom: 1.5rem;
    }
    
    .blog-content img {
      border-radius: 0.75rem;
      margin: 2rem auto;
      display: block;
      max-width: 100%;
      height: auto;
    }
    
    .blog-content ul, .blog-content ol {
      margin-bottom: 1.5rem;
      padding-left: 1.5rem;
    }
    
    .blog-content li {
      margin-bottom: 0.5rem;
    }
    
    .blog-content blockquote {
      border-left: 4px solid #3b82f6;
      padding-left: 1.5rem;
      margin: 2rem 0;
      font-style: italic;
      color: #475569;
    }
    
    .blog-content code {
      background-color: #f1f5f9;
      padding: 0.25rem 0.5rem;
      border-radius: 0.375rem;
      font-family: 'Courier New', monospace;
      font-size: 0.875rem;
    }
    
    .blog-content pre {
      background-color: #1e293b;
      color: #e2e8f0;
      padding: 1rem;
      border-radius: 0.5rem;
      overflow-x: auto;
      margin: 2rem 0;
    }
    
    .blog-content a {
      color: #3b82f6;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    
    .blog-content a:hover {
      color: #2563eb;
    }
    
    /* Highlight colors for preview */
    .blog-content .highlight-yellow { background-color: #FFEB3B; padding: 2px 4px; border-radius: 3px; }
    .blog-content .highlight-green { background-color: #4CAF50; color: white; padding: 2px 4px; border-radius: 3px; }
    .blog-content .highlight-blue { background-color: #2196F3; color: white; padding: 2px 4px; border-radius: 3px; }
    .blog-content .highlight-pink { background-color: #E91E63; color: white; padding: 2px 4px; border-radius: 3px; }
    .blog-content .highlight-orange { background-color: #FF9800; color: white; padding: 2px 4px; border-radius: 3px; }
    .blog-content .highlight-purple { background-color: #9C27B0; color: white; padding: 2px 4px; border-radius: 3px; }
    
    /* Preview modal styles */
    .preview-modal-backdrop {
      backdrop-filter: blur(4px);
    }
    
    .prose {
      color: #374151;
    }
    
    .prose-lg {
      font-size: 1.125rem;
      line-height: 1.7777778;
    }
    
    .prose :where(p):not(:where([class~="not-prose"] *)) {
      margin-top: 1.3333333em;
      margin-bottom: 1.3333333em;
    }
  `;

  if (loading && editMode) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading blog post...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-4 md:p-8">
      <style>{highlightStyles}</style>
      
      {/* PREVIEW MODAL */}
      {showPreview && previewData && <PreviewModal />}
      
      {/* Content Image Description Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">Image SEO Description</h3>
              <button
                onClick={() => setShowImageModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-slate-600 text-sm mb-4">
              Add SEO description for this image. This will be used as alt text.
              <br />
              <span className="text-blue-500 font-medium">Tip:</span> Press Ctrl+Click on image to remove it.
            </p>
            <textarea
              value={contentImageDescriptions[activeImageId] || ''}
              onChange={(e) => handleContentImageDescription(e.target.value)}
              rows="4"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              placeholder="Example: A team working on digital marketing strategy with charts and graphs..."
              autoFocus
            />
            <div className="flex justify-between mt-2 mb-6">
              <span className="text-xs text-slate-500">For better SEO ranking</span>
              <span className={`text-xs font-medium ${contentImageDescriptions[activeImageId]?.length > 125 ? 'text-red-500' : 'text-green-500'}`}>
                {contentImageDescriptions[activeImageId]?.length || 0}/125
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowImageModal(false)}
                className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
              >
                Skip
              </button>
              <button
                onClick={saveContentImageDescriptions}
                className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
              >
                Save Description
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Image Remove Confirmation Modal */}
      {contentImageToRemove && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-red-600">Remove Image</h3>
              <button
                onClick={() => setContentImageToRemove(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-slate-600 mb-6">
              Are you sure you want to remove this image from your content?
              <br />
              <span className="text-sm text-slate-500">This action cannot be undone.</span>
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setContentImageToRemove(null)}
                className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={removeContentImage}
                className="flex-1 px-4 py-3 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors"
              >
                Remove Image
              </button>
            </div>
          </div>
        </div>
      )}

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
                <span className="text-sm font-medium text-slate-500">Blog Editor</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                {editMode ? "Edit Blog Post" : "Create New Post"}
              </h1>
              <p className="text-slate-600 mt-2">
                {editMode
                  ? "Make changes to your existing blog post"
                  : "Craft an amazing blog post for your audience"}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handlePreview}
                disabled={!title || !content}
                className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 ${
                  !title || !content
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-200"
                }`}
                title={!title || !content ? "Add title and content to preview" : "Preview blog post"}
              >
                <FiEye className="w-5 h-5" />
                Preview
              </button>

              <button
                onClick={() => setShowSEOSection(!showSEOSection)}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  showSEOSection
                    ? "bg-blue-100 text-blue-700 border border-blue-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {showSEOSection ? "Hide SEO" : "Show SEO"}
              </button>

              <button
                type="submit"
                form="blog-form"
                disabled={loading}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-sm hover:shadow transition-all duration-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Saving...
                  </>
                ) : editMode ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Update Post
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    Publish Post
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl mb-6 flex items-center gap-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-red-600">!</span>
              </div>
              <div>
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Blog Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={handleTitleChange}
                    required
                    className="w-full px-4 py-3 text-lg border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="Write an attention-grabbing title..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-slate-800">
                        URL Slug <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const generated = generateSlug(title);
                          setSlug(generated);
                          setSlugManuallyEdited(false);
                        }}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        title="Generate from title"
                      >
                        Auto-generate
                      </button>
                    </div>
                    <input
                      type="text"
                      value={slug}
                      onChange={handleSlugChange}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder="your-blog-post-url"
                    />
                    <div className="mt-2">
                      <p className="text-xs text-slate-500">
                        Full URL: {window.location.origin}/blog/{slug || 'your-slug'}
                      </p>
                      {slugManuallyEdited && (
                        <p className="text-xs text-blue-500 mt-1">
                          ✓ Slug manually edited. Auto-generation disabled.
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Author <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      required
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder="Author name"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Content Editor - WITH FIXED SCROLL */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800 mb-2">Content</h2>
                <p className="text-slate-600 text-sm">
                  Write your blog post content here. Use the highlight option for interlinking text.
                  <br />
                  <span className="text-blue-500 font-medium">Image Tips:</span> 
                  <span className="text-slate-500"> Click on images to add SEO description | </span>
                  <span className="text-red-500 font-medium">Ctrl+Click to remove images</span>
                </p>
              </div>

              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <ReactQuill
                  ref={quillRef}
                  value={content}
                  onChange={setContent}
                  modules={modules}
                  theme="snow"
                  placeholder="Start writing your amazing content here..."
                />
              </div>

              <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-sm font-medium text-slate-700 mb-2">Tips:</p>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• Select text and choose highlight color for interlinking</li>
                  <li>• Click on images in content to add SEO descriptions</li>
                  <li>• Press <strong>Ctrl+Click</strong> on any image to remove it</li>
                  <li>• Use H4 headings for sub-sections within H3 sections</li>
                  <li>• Different highlight colors for different types of links</li>
                  <li>• Content area has scroll - write as much as you want!</li>
                </ul>
              </div>
            </div>

            {/* Featured Image with Hidden SEO Field */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800 mb-2">Featured Image</h2>
                <p className="text-slate-600 text-sm">Add a beautiful featured image for your blog post.</p>
              </div>

              <div className="space-y-6">
                <div className="border-3 border-dashed border-slate-300 rounded-2xl p-10 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                  <input
                    type="file"
                    onChange={handleImageChange}
                    accept="image/*"
                    className="hidden"
                    id="featured-image"
                  />
                  <label htmlFor="featured-image" className="cursor-pointer">
                    <div className="max-w-md mx-auto">
                      <div className="w-20 h-20 bg-white border-2 border-slate-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium text-slate-700 mb-2">Upload Featured Image</p>
                      <p className="text-slate-500 text-sm">Drag & drop or click to browse</p>
                      <p className="text-xs text-slate-400 mt-2">Supports JPG, PNG, WebP up to 5MB</p>
                    </div>
                  </label>
                </div>

                {imagePreview && (
                  <div className="space-y-4">
                    <div className="relative rounded-2xl overflow-hidden">
                      <img
                        src={imagePreview}
                        alt="Featured preview"
                        className="w-full h-64 md:h-80 object-cover"
                      />
                      <div className="absolute top-4 right-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setImage(null);
                            setImagePreview("");
                          }}
                          className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-full shadow-lg transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-800 mb-2">
                          Image Alt Text *
                        </label>
                        <input
                          type="text"
                          value={imageAlt}
                          onChange={(e) => setImageAlt(e.target.value)}
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          placeholder="Describe the image for accessibility"
                          required
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          Visible to users and search engines
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-800 mb-2">
                          Image SEO Text
                        </label>
                        <textarea
                          value={imageSeoText}
                          onChange={(e) => setImageSeoText(e.target.value)}
                          rows="3"
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                          placeholder="SEO description for the image"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          For search engine optimization
                        </p>
                      </div>
                    </div>

                    {/* Hidden Image Details Field (SEO Only) */}
                    <div className="mt-4 border-t pt-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <h4 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Hidden Image SEO Details
                        </h4>
                        <p className="text-xs text-blue-600 mb-3">
                          This content is hidden from users but visible to search engines for better ranking.
                        </p>

                        <div>
                          <label className="block text-xs font-medium text-blue-700 mb-1">
                            Image Context & Details (For SEO Only)
                          </label>
                          <textarea
                            rows="3"
                            className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white resize-none"
                            placeholder="Example: Professional blog header image about [topic]. Shows [elements] with [style]. Relevant for [audience] interested in [keywords]. High-quality photography suitable for [purpose]."
                            value={hiddenImageDetails}
                            onChange={(e) => setHiddenImageDetails(e.target.value)}
                          />
                          <p className="text-xs text-blue-500 mt-1">
                            Add detailed context for search engines. This won't show on your website.
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const suggestedText = `Professional blog header image for "${title}". ${imageAlt}. Relevant for readers interested in ${title.toLowerCase().split(' ').slice(0, 3).join(', ')}. High-quality image optimized for SEO.`;
                            setHiddenImageDetails(suggestedText);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Auto-generate SEO text
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* SEO Section (Collapsible) */}
            {showSEOSection && (
              <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl shadow-sm border border-blue-100 p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-bold text-slate-800">SEO Settings</h2>
                    <span className="text-xs font-medium bg-blue-100 text-blue-700 px-3 py-1 rounded-full">Advanced</span>
                  </div>
                  <p className="text-slate-600 text-sm">Optimize your blog post for search engines.</p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                      placeholder="SEO-friendly title (50-60 characters)"
                    />
                    <div className="flex justify-between mt-2">
                      <span className="text-xs text-slate-500">Search engine title</span>
                      <span className={`text-xs font-medium ${metaTitle.length > 60 ? 'text-red-500' : 'text-green-500'}`}>
                        {metaTitle.length}/60
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Meta Description
                    </label>
                    <textarea
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      rows="3"
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-white"
                      placeholder="Brief description for search results (150-160 characters)"
                    />
                    <div className="flex justify-between mt-2">
                      <span className="text-xs text-slate-500">Search result snippet</span>
                      <span className={`text-xs font-medium ${metaDescription.length > 160 ? 'text-red-500' : 'text-green-500'}`}>
                        {metaDescription.length}/160
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      SEO Hashtags
                    </label>
                    <textarea
                      value={seoHashtags}
                      onChange={(e) => setSeoHashtags(e.target.value)}
                      rows="3"
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-white"
                      placeholder="Add relevant SEO hashtags separated by commas"
                    />
                    <p className="text-xs text-slate-500 mt-2">
                      Example: #DigitalMarketing, #SEO, #ContentStrategy, #BloggingTips
                    </p>
                  </div>

                  {/* Focus Keywords Section */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Focus Keywords
                    </label>
                    <textarea
                      value={focusKeywords}
                      onChange={(e) => setFocusKeywords(e.target.value)}
                      rows="3"
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-white"
                      placeholder="Primary keywords for this post (comma separated)"
                    />
                    <div className="flex justify-between mt-2">
                      <span className="text-xs text-slate-500">
                        Main keywords for SEO ranking
                      </span>
                      <span className={`text-xs font-medium ${focusKeywords.length > 200 ? 'text-red-500' : 'text-green-500'}`}>
                        {focusKeywords.length}/200
                      </span>
                    </div>
                    <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-xs font-medium text-blue-700 mb-1">Keyword Suggestions:</p>
                      <p className="text-xs text-blue-600">
                        Based on your title: {title.toLowerCase().split(' ').slice(0, 5).join(', ')}...
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const suggestedKeywords = title.toLowerCase()
                            .replace(/[^\w\s]/gi, '')
                            .split(' ')
                            .filter(word => word.length > 3)
                            .slice(0, 5)
                            .join(', ');
                          setFocusKeywords(suggestedKeywords);
                        }}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium mt-1"
                      >
                        Auto-generate from title
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Categories & Actions */}
          <div className="space-y-6">
            {/* Categories Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800 mb-2">Categories</h2>
                <p className="text-slate-600 text-sm">Select relevant categories for your post.</p>
                <div className="mt-3">
                  <span className="inline-block bg-blue-100 text-blue-700 text-sm font-medium px-3 py-1 rounded-full">
                    {selectedCategories.length} selected
                  </span>
                </div>
              </div>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${selectedCategories.includes(cat.id)
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${selectedCategories.includes(cat.id)
                          ? 'bg-blue-600 border-blue-600'
                          : 'border-slate-300'
                          }`}>
                          {selectedCategories.includes(cat.id) && (
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className="font-medium text-slate-800">{cat.name}</span>
                      </div>
                      {cat.imageUrl && (
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200">
                          <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCategory(cat.id);
                        }}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Category */}
              <div className="mt-8 pt-6 border-t border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-4">Add New Category</h3>
                <div className="space-y-4">
                  <div>
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Category name"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Category Image (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleNewCategoryImage}
                      className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                    />
                  </div>

                  {newCategoryPreview && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-slate-700 mb-2">Preview:</p>
                      <img
                        src={newCategoryPreview}
                        alt="Category preview"
                        className="w-full h-40 object-cover rounded-xl border border-slate-300"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleAddCategory}
                    disabled={addingCategory}
                    className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {addingCategory ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Adding...
                      </span>
                    ) : (
                      "Add New Category"
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-slate-700 hover:bg-white hover:border-slate-400 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium">Cancel & Discard</p>
                      <p className="text-xs text-slate-500">Go back without saving</p>
                    </div>
                  </div>
                </button>

                <button
                  type="submit"
                  form="blog-form"
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl text-white font-semibold transition-all duration-200 shadow-sm hover:shadow"
                >
                  {editMode ? "Update Changes" : "Publish Now"}
                </button>

                <div className="pt-4 border-t border-slate-300">
                  <p className="text-sm font-medium text-slate-700 mb-2">Status</p>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 text-sm">Last saved</span>
                    <span className="text-sm font-medium text-green-600">Just now</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Word Count & Stats */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-4">Content Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <p className="text-2xl font-bold text-blue-700">
                    {content.replace(/(<([^>]+)>)/gi, '').replace(/&nbsp;|\s+/g, ' ').trim().length}
                  </p>
                  <p className="text-sm text-blue-600 font-medium">Characters</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl">
                  <p className="text-2xl font-bold text-emerald-700">
                    {content.replace(/(<([^>]+)>)/gi, '').replace(/&nbsp;|\s+/g, ' ').trim().split(' ').filter(word => word.length > 0).length}
                  </p>
                  <p className="text-sm text-emerald-600 font-medium">Words</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-xl">
                  <p className="text-2xl font-bold text-purple-700">
                    {title.replace(/\s+/g, ' ').trim().length}
                  </p>
                  <p className="text-sm text-purple-600 font-medium">Title Length</p>
                </div>
                <div className="bg-amber-50 p-4 rounded-xl">
                  <p className="text-2xl font-bold text-amber-700">{selectedCategories.length}</p>
                  <p className="text-sm text-amber-600 font-medium">Categories</p>
                </div>
              </div>

              {/* Content Images Count */}
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Content Images</p>
                    <p className="text-xs text-slate-500">With SEO descriptions</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-indigo-700">
                      {Object.keys(contentImageDescriptions).length}
                    </p>
                    <p className="text-xs text-indigo-600">Optimized</p>
                  </div>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  <p>• Click images to add SEO description</p>
                  <p>• Ctrl+Click to remove images</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hidden Form for Submission */}
        <form id="blog-form" onSubmit={handleSubmit} className="hidden"></form>
      </div>
    </div>
  );
};

export default BlogEditor;
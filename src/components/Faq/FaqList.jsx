import axios from "axios";
import React, { useState, useEffect, useMemo, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { FiEdit, FiTrash2, FiPlus, FiX, FiSave, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const PAGE_KEYS = ["home", "our story", "our team", "sports offered", "blog", "career", "contact us", "In-School Programs", "After School Programs",  "Sports and Corporate Events", "Sports Certification and Courses", "Equipment and Apparel", "Sports Infrastructure Mapping & Development", "Talent Hunt and Management", "Child Grooming", "Services Plans", "Award and Recogination", "Camp Program", "Gallery"];

const initialForm = {
  id: null,
  pageKey: "",
  question: "",
  answer: "",
  isActive: true,
  slug: "",
  metaTitle: "",
  metaDescription: "",
};

const FaqList = () => {
  const [faqs, setFaqs] = useState([]);
  const [pageKeyFilter, setPageKeyFilter] = useState("all");
  const [form, setForm] = useState(initialForm);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [selectedPageIndex, setSelectedPageIndex] = useState(0);
  const quillRef = useRef(null);
  const pageKeysContainerRef = useRef(null);

  /* ================= FETCH FAQ ================= */
  const fetchFaqs = async () => {
    try {
      setFormLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/faqs`,
        { withCredentials: true }
      );
      setFaqs(res.data.data);
    } catch (error) {
      console.error("Error fetching FAQs:", error);
    } finally {
      setFormLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  /* ================= GENERATE SLUG ================= */
  const generateSlug = (text) => {
    if (!text) return '';
    return text
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, '-')
      .substring(0, 60);
  };

  /* ================= SAVE (CREATE / UPDATE) ================= */
  const handleSave = async () => {
    if (!form.pageKey || !form.question.trim()) {
      alert("Page selection and question are required");
      return;
    }

    setLoading(true);

    try {
      const dataToSend = {
        pageKey: form.pageKey,
        question: form.question.trim(),
        answer: form.answer.trim(),
        isActive: form.isActive,
        slug: form.slug.trim() || null,
        metaTitle: form.metaTitle.trim() || null,
        metaDescription: form.metaDescription.trim() || null,
      };

      console.log("Sending data to backend:", dataToSend);

      if (form.id) {
        await axios.put(
          `${import.meta.env.VITE_API_URL}/faqs/${form.id}`,
          dataToSend,
          { withCredentials: true }
        );
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/faqs`,
          dataToSend,
          { withCredentials: true }
        );
      }

      await fetchFaqs();
      closeModal();
    } catch (error) {
      console.error("Save error:", error.response?.data || error);
      alert(error.response?.data?.message || "Failed to save FAQ");
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return;

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/faqs/${id}`,
        { withCredentials: true }
      );
      setFaqs((prev) => prev.filter((f) => f.id !== id));
    } catch (error) {
      alert("Failed to delete FAQ");
    }
  };

  /* ================= PAGE KEYS CAROUSEL ================= */
  const scrollPageKeys = (direction) => {
    if (pageKeysContainerRef.current) {
      const container = pageKeysContainerRef.current;
      const buttons = container.querySelectorAll('button');
      const visibleWidth = container.clientWidth;
      const buttonWidth = buttons[0]?.offsetWidth || 150;
      const scrollAmount = buttonWidth * 2; // Scroll 2 buttons at a time

      if (direction === 'left') {
        container.scrollLeft -= scrollAmount;
        setSelectedPageIndex(prev => Math.max(0, prev - 1));
      } else {
        container.scrollLeft += scrollAmount;
        setSelectedPageIndex(prev => Math.min(PAGE_KEYS.length - 1, prev + 1));
      }
    }
  };

  const handlePageSelect = (index) => {
    setSelectedPageIndex(index);
    setForm({ ...form, pageKey: PAGE_KEYS[index] });
  };

  /* ================= HELPERS ================= */
  const openAddModal = () => {
    setForm(initialForm);
    setSelectedPageIndex(0);
    setShowModal(true);
  };

  const openEditModal = (faq) => {
    const pageIndex = PAGE_KEYS.findIndex(key => key === faq.pageKey);
    setSelectedPageIndex(pageIndex >= 0 ? pageIndex : 0);

    setForm({
      id: faq.id,
      pageKey: faq.pageKey,
      question: faq.question || faq.metaTitle || "",
      answer: faq.answer || "",
      isActive: faq.isActive,
      slug: faq.slug || "",
      metaTitle: faq.metaTitle || faq.question || "",
      metaDescription: faq.metaDescription || "",
      content: faq.answer || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setForm(initialForm);
    setSelectedPageIndex(0);
  };

  /* ================= IMAGE DELETE HANDLER ================= */
  useEffect(() => {
    if (quillRef.current && showModal) {
      const quill = quillRef.current.getEditor();

      // Handle image clicks for delete
      const handleImageClick = (e) => {
        if (e.target.tagName === 'IMG') {
          const img = e.target;

          // Remove existing delete button if any
          const existingBtn = img.parentElement.querySelector('.image-delete-btn');
          if (existingBtn) existingBtn.remove();

          // Create delete button
          const deleteBtn = document.createElement('button');
          deleteBtn.innerHTML = '×';
          deleteBtn.className = 'image-delete-btn';
          deleteBtn.style.cssText = `
            position: absolute;
            top: 5px;
            right: 5px;
            background: #ef4444;
            color: white;
            border: none;
            border-radius: 50%;
            width: 24px;
            height: 24px;
            font-size: 18px;
            font-weight: bold;
            cursor: pointer;
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          `;

          deleteBtn.onclick = (e) => {
            e.stopPropagation();
            img.remove();
            deleteBtn.remove();
          };

          // Position relative for image container
          const parent = img.parentElement;
          if (parent.style.position !== 'relative') {
            parent.style.position = 'relative';
          }

          parent.appendChild(deleteBtn);

          // Remove delete button when clicking elsewhere
          setTimeout(() => {
            const removeDeleteBtn = (event) => {
              if (!parent.contains(event.target)) {
                deleteBtn.remove();
              }
            };
            document.addEventListener('click', removeDeleteBtn);

            // Remove listener after 5 seconds
            setTimeout(() => {
              document.removeEventListener('click', removeDeleteBtn);
            }, 5000);
          }, 100);
        }
      };

      quill.root.addEventListener('click', handleImageClick);

      return () => {
        quill.root.removeEventListener('click', handleImageClick);
      };
    }
  }, [showModal]);

  // ReactQuill modules configuration
  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, 4, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ indent: "-1" }, { indent: "+1" }],
          [{ align: [] }],
          ["link", "image"],
          ["code-block", "blockquote"],
          [{ 'color': [] }, { 'background': [] }],
          ["clean"],
        ],
        handlers: {
          image: function () {
            const input = document.createElement('input');
            input.setAttribute('type', 'file');
            input.setAttribute('accept', 'image/*');
            input.click();

            input.onchange = () => {
              const file = input.files[0];
              const reader = new FileReader();

              reader.onload = (e) => {
                const quill = quillRef.current.getEditor();
                const range = quill.getSelection();
                quill.insertEmbed(range.index, 'image', e.target.result);
              };

              reader.readAsDataURL(file);
            };
          }
        }
      },
      clipboard: {
        matchVisual: false,
      }
    }),
    []
  );

  // Add CSS for proper editor scroll and carousel
  const editorStyles = `
    /* Fix FAQ Editor Scroll */
    .faq-editor-container .ql-container {
      height: auto !important;
      min-height: 300px !important;
      max-height: 400px !important;
      overflow-y: auto !important;
      border-bottom-left-radius: 0.5rem;
      border-bottom-right-radius: 0.5rem;
    }
    
    .faq-editor-container .ql-editor {
      min-height: 300px !important;
      height: auto !important;
      font-size: 16px;
      line-height: 1.6;
      padding: 16px;
      overflow: visible !important;
    }
    
    /* Image styling with delete button */
    .faq-editor-container .ql-editor img {
      max-width: 100% !important;
      height: auto !important;
      margin: 10px 0;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
    }
    
    .faq-editor-container .ql-editor img:hover {
      box-shadow: 0 0 0 2px #3b82f6;
    }
    
    /* Custom scrollbar */
    .faq-editor-container .ql-container::-webkit-scrollbar {
      width: 6px;
    }
    
    .faq-editor-container .ql-container::-webkit-scrollbar-track {
      background: #f1f5f9;
      border-radius: 3px;
    }
    
    .faq-editor-container .ql-container::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 3px;
    }
    
    .faq-editor-container .ql-container::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }
    
    /* Toolbar styling */
    .faq-editor-container .ql-toolbar.ql-snow {
      border-top-left-radius: 0.5rem;
      border-top-right-radius: 0.5rem;
      border-bottom: none;
      background-color: #f8fafc;
    }
    
    /* Headings in editor */
    .faq-editor-container .ql-editor h1 { font-size: 1.5em; margin: 0.67em 0; }
    .faq-editor-container .ql-editor h2 { font-size: 1.25em; margin: 0.75em 0; }
    .faq-editor-container .ql-editor h3 { font-size: 1.1em; margin: 0.83em 0; }
    .faq-editor-container .ql-editor h4 { font-size: 1em; margin: 1.12em 0; }
    
    /* Page Keys Carousel */
    .page-keys-carousel-container {
      position: relative;
      padding: 0 40px;
    }
    
    .page-keys-scroll-container {
      display: flex;
      overflow-x: auto;
      scroll-behavior: smooth;
      gap: 12px;
      padding: 8px 0;
      scrollbar-width: none; /* Firefox */
      -ms-overflow-style: none; /* IE and Edge */
    }
    
    .page-keys-scroll-container::-webkit-scrollbar {
      display: none; /* Chrome, Safari, Opera */
    }
    
    .carousel-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 50%;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      z-index: 10;
      transition: all 0.2s ease;
    }
    
    .carousel-btn:hover {
      background: #f1f5f9;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      border-color: #cbd5e1;
    }
    
    .carousel-btn.left {
      left: 0;
    }
    
    .carousel-btn.right {
      right: 0;
    }
    
    .carousel-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    
    .page-key-btn {
      flex-shrink: 0;
      padding: 12px 20px;
      border-radius: 10px;
      border: 2px solid transparent;
      font-weight: 500;
      transition: all 0.2s ease;
      white-space: nowrap;
      background: white;
      color: #475569;
      border-color: #e2e8f0;
    }
    
    .page-key-btn:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
    }
    
    .page-key-btn.selected {
      background: #3b82f6;
      color: white;
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
    }
    
    /* Modal blur effect */
    .modal-blur-backdrop {
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      background-color: rgba(0, 0, 0, 0.5);
    }
  `;

  const filteredFaqs =
    pageKeyFilter === "all"
      ? faqs
      : faqs.filter((f) => f.pageKey === pageKeyFilter);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-4 md:p-8">
      <style>{editorStyles}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                FAQ Manager
              </h1>
              <p className="text-slate-600">
                Manage frequently asked questions for different pages
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-sm hover:shadow transition-all duration-200 flex items-center gap-2"
            >
              <FiPlus className="w-5 h-5" /> Add New FAQ
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-500 mb-1">Total FAQs</p>
              <p className="text-2xl font-bold text-slate-800">{faqs.length}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-500 mb-1">Active</p>
              <p className="text-2xl font-bold text-green-600">
                {faqs.filter(f => f.isActive).length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-500 mb-1">Pages</p>
              <p className="text-2xl font-bold text-blue-600">
                {[...new Set(faqs.map(f => f.pageKey))].length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-500 mb-1">Inactive</p>
              <p className="text-2xl font-bold text-amber-600">
                {faqs.filter(f => !f.isActive).length}
              </p>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Filter by Page:</span>
            <select
              value={pageKeyFilter}
              onChange={(e) => setPageKeyFilter(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              <option value="all">All Pages</option>
              {PAGE_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </option>
              ))}
            </select>
            {pageKeyFilter !== "all" && (
              <button
                onClick={() => setPageKeyFilter("all")}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Clear filter
              </button>
            )}
          </div>
        </div>

        {/* FAQ List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-4 text-left font-semibold text-slate-700">Page</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Meta Title</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Status</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Last Updated</th>
                  <th className="p-4 text-left font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {formLoading ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-slate-600">Loading FAQs...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredFaqs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">No FAQs Found</h3>
                        <p className="text-slate-500 mb-4">
                          {pageKeyFilter === "all"
                            ? "Start by adding your first FAQ"
                            : `No FAQs found for ${pageKeyFilter} page`}
                        </p>
                        {pageKeyFilter !== "all" && (
                          <button
                            onClick={() => setPageKeyFilter("all")}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            View all FAQs
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredFaqs.map((faq) => (
                    <tr key={faq.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {faq.pageKey}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div>
                          <p className="font-medium text-slate-800 mb-1">
                            {faq.metaTitle || faq.question || "No title"}
                          </p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${faq.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                          }`}>
                          {faq.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-slate-600">
                        {faq.updatedAt ? new Date(faq.updatedAt).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(faq)}
                            className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <FiEdit className="w-4 h-4" />
                            <span className="text-sm font-medium">Edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(faq.id)}
                            className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <FiTrash2 className="w-4 h-4" />
                            <span className="text-sm font-medium">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 modal-blur-backdrop flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    title="Close"
                  >
                    <FiChevronLeft className="w-5 h-5 text-slate-600" />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      {form.id ? "Edit FAQ" : "Create New FAQ"}
                    </h2>
                    <p className="text-slate-600 text-sm">
                      {form.id ? "Update the FAQ details" : "Add FAQ content for selected page"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Close"
                >
                  <FiX className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </div>

            {/* Modal Body with Scroll */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Page Selection - CAROUSEL STYLE (ONLY FOR CREATE MODE) */}
                {!form.id && (
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-5">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      Select Page (Required)
                    </h3>

                    <div className="page-keys-carousel-container">
                      {/* Left Scroll Button */}
                      <button
                        className="carousel-btn left"
                        onClick={() => scrollPageKeys('left')}
                        aria-label="Scroll left"
                        disabled={selectedPageIndex === 0}
                      >
                        <FiChevronLeft className="w-4 h-4 text-slate-600" />
                      </button>

                      {/* Page Keys Container */}
                      <div
                        ref={pageKeysContainerRef}
                        className="page-keys-scroll-container"
                      >
                        {PAGE_KEYS.map((key, index) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handlePageSelect(index)}
                            className={`page-key-btn ${selectedPageIndex === index ? 'selected' : ''}`}
                          >
                            <span className="font-medium">
                              {key.charAt(0).toUpperCase() + key.slice(1)}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Right Scroll Button */}
                      <button
                        className="carousel-btn right"
                        onClick={() => scrollPageKeys('right')}
                        aria-label="Scroll right"
                        disabled={selectedPageIndex === PAGE_KEYS.length - 1}
                      >
                        <FiChevronRight className="w-4 h-4 text-slate-600" />
                      </button>
                    </div>

                    {form.pageKey && (
                      <div className="mt-4 p-3 bg-blue-100 border border-blue-200 rounded-lg">
                        <p className="text-sm font-medium text-blue-800">
                          Selected: <span className="font-bold">{form.pageKey.toUpperCase()}</span> Page
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Question (Required Field) */}
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Question <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.question}
                    onChange={(e) => setForm({ ...form, question: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="Enter the FAQ question"
                    required
                  />
                </div>

                {/* Meta Information (Optional) */}
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Meta Title (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.metaTitle}
                        onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        placeholder="SEO-friendly title"
                      />
                      <div className="flex justify-between mt-2">
                        <span className="text-xs text-slate-500">For search engines</span>
                        <span className={`text-xs font-medium ${form.metaTitle.length > 60 ? 'text-red-500' : 'text-green-500'}`}>
                          {form.metaTitle.length}/60
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-semibold text-slate-800">
                          URL Slug (Optional)
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const generatedSlug = generateSlug(form.question || form.metaTitle);
                            setForm({ ...form, slug: generatedSlug });
                          }}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Generate
                        </button>
                      </div>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        placeholder="faq-slug"
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        URL: {window.location.origin}/faq/{form.slug || 'your-slug'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Meta Description (Optional)
                    </label>
                    <textarea
                      value={form.metaDescription}
                      onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                      rows="3"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                      placeholder="Brief description for search results"
                    />
                    <div className="flex justify-between mt-2">
                      <span className="text-xs text-slate-500">Search result snippet</span>
                      <span className={`text-xs font-medium ${form.metaDescription.length > 160 ? 'text-red-500' : 'text-green-500'}`}>
                        {form.metaDescription.length}/160
                      </span>
                    </div>
                  </div>
                </div>

                {/* Answer/Content Editor (Required Field) */}
                <div className="border-t pt-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">
                      Answer <span className="text-red-500">*</span>
                    </h3>
                    <p className="text-slate-600 text-sm">
                      Write your detailed answer here. You can format text, add links, images, and more.
                      <br />
                      <span className="text-red-500 font-medium">Tip:</span> Click on any image to show delete button (×)
                    </p>
                  </div>

                  {/* Editor */}
                  <div className="faq-editor-container border border-slate-300 rounded-xl overflow-hidden">
                    <ReactQuill
                      ref={quillRef}
                      value={form.answer || form.content || ""}
                      onChange={(value) => setForm({ ...form, answer: value, content: value })}
                      modules={modules}
                      style={{
                        height: 'auto',
                        minHeight: '300px',
                        border: 'none'
                      }}
                      className="rounded-xl h-auto"
                      placeholder="Write your detailed answer here..."
                    />
                  </div>
                </div>

                {/* Active Status */}
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border border-slate-200">
                  <div>
                    <p className="font-medium text-slate-800">Active Status</p>
                    <p className="text-sm text-slate-600">Show this FAQ on the website</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-700">Answer length:</span>{" "}
                    {(form.answer || "").replace(/(<([^>]+)>)/gi, '').replace(/&nbsp;|\s+/g, ' ').trim().length} characters
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={closeModal}
                    className="px-5 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={loading || !form.pageKey || !form.question.trim()}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <FiSave className="w-5 h-5" />
                        {form.id ? "Update FAQ" : "Create FAQ"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FaqList;
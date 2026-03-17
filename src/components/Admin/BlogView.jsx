import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FiArrowLeft, FiEdit, FiEye } from "react-icons/fi";

const BlogView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ===============================
     FETCH BLOG
  =============================== */
  const fetchBlog = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/blogs/${id}`
      );
      setBlog(res.data?.data);
    } catch (err) {
      console.error("Error fetching blog:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     INITIAL LOAD
  =============================== */
  useEffect(() => {
    fetchBlog();
  }, [id]);

  /* ===============================
     CONTENT CLEANING FUNCTION
  =============================== */
  const cleanContent = (html) => {
    if (!html) return "";

    let cleanedHtml = html;

    // Hidden SEO text patterns remove karein
    const hiddenImagePatterns = [
      /<p[^>]*>Professional blog header image for[^<]*<\/p>/gi,
      /<p[^>]*>Relevant for readers interested in[^<]*<\/p>/gi,
      /<p[^>]*>High-quality image optimized for SEO[^<]*<\/p>/gi,
      /<p[^>]*>Illustrative image depicting[^<]*<\/p>/gi,
      /<p[^>]*>Featured image representing[^<]*<\/p>/gi,
      /<p[^>]*>professional blog header image for[^<]*<\/p>/gi,
      /<p[^>]*>relevant for readers interested in[^<]*<\/p>/gi,
    ];

    hiddenImagePatterns.forEach(pattern => {
      cleanedHtml = cleanedHtml.replace(pattern, '');
    });

    // Additional hidden text remove karein
    if (blog?.hiddenImageDetails) {
      const escapedText = blog.hiddenImageDetails.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const hiddenRegex = new RegExp(`<p[^>]*>${escapedText}[^<]*<\\/p>`, 'gi');
      cleanedHtml = cleanedHtml.replace(hiddenRegex, '');
    }

    return cleanedHtml;
  };

  /* ===============================
     LOADING STATE
  =============================== */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading blog post...</p>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 bg-white rounded-xl shadow-sm max-w-md">
          <div className="text-4xl mb-4">📝</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Blog Not Found</h2>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mt-4"
          >
            <FiArrowLeft /> Go Back
          </button>
        </div>
      </div>
    );
  }

  // Clean the content
  const cleanedContent = cleanContent(blog.content);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Actions */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors"
            >
              <FiArrowLeft /> Back to Blog List
            </button>

            <div className="flex gap-3">
              <button
                onClick={() => navigate(`/blogs/edit/${blog.id}`)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FiEdit /> Edit
              </button>
              <button
                onClick={() => window.open(`/blog/${blog.id}`, '_blank')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <FiEye /> View Live
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Blog Content */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:px-4 min-h-screen mt-4 lg:mt-2">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT CONTENT - EXACTLY LIKE FRONTEND */}
          <div className="flex-1 lg:mt-14">
            <article className="bg-white rounded-xl p-6 md:p-8">
              <div
                onClick={() => navigate(-1)}
                className="cursor-pointer text-gray-500 hover:underline mb-4 inline-flex items-center gap-1"
              >
                <FiArrowLeft size={16} />
                Go Back
              </div>

              {/* TITLE - Big and Bold */}
              <h1 className="text-3xl lg:text-4xl font-bold mb-3 text-gray-900">
                {blog.title}
              </h1>

              {/* AUTHOR + DATE - Small text like frontend */}
              <div className="text-sm text-gray-500 mb-6">
                {blog.author && (
                  <>
                    By {blog.author}
                    {blog.createdAt && " • "}
                  </>
                )}
                {blog.createdAt && (
                  <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                )}
              </div>

              {/* FEATURED IMAGE */}
              {blog.imageUrl && (
                <div className="mb-8">
                  <img
                    src={blog.imageUrl}
                    alt={blog.imageAlt || blog.title}
                    className="w-full h-auto rounded-lg shadow-sm"
                  />
                  {blog.imageAlt && (
                    <p className="text-sm text-gray-500 italic mt-2 text-center">
                      {blog.imageAlt}
                    </p>
                  )}
                </div>
              )}

              {/* BLOG CONTENT */}
              <div className="prose prose-lg max-w-none">
                {cleanedContent ? (
                  <div dangerouslySetInnerHTML={{ __html: cleanedContent }} />
                ) : blog.content ? (
                  <div dangerouslySetInnerHTML={{ __html: blog.content }} />
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No content available</p>
                  </div>
                )}
              </div>
            </article>
          </div>

          {/* RIGHT SIDEBAR - REMOVED (as per your request) */}
        </div>
      </div>
    </div>
  );
};

export default BlogView;
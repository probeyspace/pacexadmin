import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FiCalendar, FiUser, FiTag, FiArrowLeft } from "react-icons/fi";

const BlogView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/blogs/${id}`
      );
      setBlog(res.data?.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Function to clean up content - ONLY remove specific hidden SEO text
  const cleanContent = (html) => {
    if (!html) return "";

    let cleanedHtml = html;

    const hiddenImagePatterns = [
      /<p[^>]*>Professional blog header image for[^<]*<\/p>/gi,
      /<p[^>]*>Relevant for readers interested in[^<]*<\/p>/gi,
      /<p[^>]*>High-quality image optimized for SEO[^<]*<\/p>/gi,
      /<p[^>]*>Illustrative image depicting[^<]*<\/p>/gi,
      /<p[^>]*>Featured image representing[^<]*<\/p>/gi,
    ];

    hiddenImagePatterns.forEach(pattern => {
      cleanedHtml = cleanedHtml.replace(pattern, '');
    });

    // Also check for the specific hiddenImageDetails text
    if (blog?.hiddenImageDetails) {
      // Escape special regex characters in the hiddenImageDetails
      const escapedText = blog.hiddenImageDetails.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const hiddenRegex = new RegExp(`<p[^>]*>${escapedText}[^<]*<\\/p>`, 'gi');
      cleanedHtml = cleanedHtml.replace(hiddenRegex, '');
    }

    return cleanedHtml;
  };

  if (loading) return (
    <div className="p-6 text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
      <p className="text-gray-600 dark:text-gray-400">Loading...</p>
    </div>
  );

  if (!blog) return (
    <div className="p-6 text-center">
      <div className="text-4xl mb-4">📝</div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Blog Not Found</h2>
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mt-4"
      >
        <FiArrowLeft /> Go Back
      </button>
    </div>
  );

  // Clean the content before displaying
  const cleanedContent = cleanContent(blog.content);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-8"
        >
          <FiArrowLeft /> Back to Blogs
        </button>

        {/* Categories */}
        {blog.categories?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {blog.categories.map((cat, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 text-sm"
              >
                <FiTag size={14} />
                {cat.category?.name}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
          {blog.title}
        </h1>

        {/* Meta Information */}
        <div className="flex flex-wrap items-center gap-4 text-gray-600 dark:text-gray-400 mb-8 pb-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <FiUser />
            <span className="font-medium">{blog.author}</span>
          </div>

          <div className="flex items-center gap-2">
            <FiCalendar />
            <span>
              {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Featured Image */}
        {blog.imageUrl && (
          <div className="mb-8">
            <img
              src={blog.imageUrl}
              alt={blog.imageAlt || blog.title}
              className="w-full h-auto rounded-lg"
            />
            {blog.imageAlt && (
              <p className="text-sm text-gray-500 dark:text-gray-400 italic mt-2">
                {blog.imageAlt}
              </p>
            )}
          </div>
        )}

        {cleanedContent ? (
          <div
            className="prose prose-lg max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: cleanedContent }}
          />
        ) : blog.content ? (
          // Fallback: Show original content if cleaned is empty
          <div
            className="prose prose-lg max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
              No Content Available
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              This blog post doesn't have any content yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogView;
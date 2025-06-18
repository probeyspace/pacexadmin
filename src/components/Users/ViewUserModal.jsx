import React from "react";
import {
  FaTimes,
  FaCheck,
  FaBan,
  FaUser,
  FaBriefcase,
  FaGraduationCap,
} from "react-icons/fa";
import api from "../../Api/api";
import { useDispatch } from "react-redux";
import { verifyUser } from "../../store/slices/usersSlice";

const ViewUserModal = ({ isOpen, onClose, user }) => {
  if (!isOpen || !user) return null;

  const dispatch = useDispatch();

  // Format date to readable format
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Handle verify user
  const handleVerify = async () => {
    try {
      // Call API to verify user
      const response = await api.post(`/users/verify-user/${user.id}`);

      if (!response) {
        throw new Error("Failed to verify user");
      }

      dispatch(verifyUser(user));

      // Close modal or show success message
      onClose();
    } catch (error) {
      console.error("Error verifying user:", error);
      // Show error message to user
    }
  };

  // Handle restrict user
  const handleRestrict = async () => {
    try {
      // Call API to restrict user
      const response = await api.post(`/users/restrict-user/${user.id}`);

      if (!response) {
        throw new Error("Failed to restrict user");
      }

      // Close modal or show success message
      onClose();
    } catch (error) {
      console.error("Error restricting user:", error);
      // Show error message to user
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-xs flex items-center justify-center z-50 p-4 shadow-2xl">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b p-4 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold">User Details</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 cursor-pointer"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* User Header */}
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
              {user.profileUrl ? (
                <img
                  src={user.profileUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <FaUser size={24} className="text-gray-500" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold">{user.fullName}</h1>
              <div className="flex items-center space-x-2">
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    user.profile?.isVerified
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {user.profile?.isVerified ? "Verified" : "Not Verified"}
                </span>
                <span className="text-sm text-gray-600">{user.role}</span>
              </div>
            </div>
          </div>

          {/* Admin Actions */}
          <div className="flex space-x-4 border-b pb-4">
            {!user.profile?.isVerified && (
              <button
                onClick={handleVerify}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 cursor-pointer"
              >
                <FaCheck className="mr-2" /> Verify User
              </button>
            )}
            <button
              onClick={handleRestrict}
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 cursor-pointer"
            >
              <FaBan className="mr-2" />{" "}
              {user.isRestricted ? "Unrestrict" : "Restrict"} User
            </button>
          </div>

          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg border-b pb-2">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{user.phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Account Created</p>
                <p className="font-medium">{formatDate(user.createdAt)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p className="font-medium">{formatDate(user.updatedAt)}</p>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          {user.profile && (
            <div className="space-y-4">
              <h3 className="font-medium text-lg border-b pb-2">
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Age</p>
                  <p className="font-medium">
                    {user.profile.age || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Gender</p>
                  <p className="font-medium">
                    {user.profile.gender || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="font-medium">
                    {user.profile.location || "Not specified"}
                  </p>
                </div>
                {user.profile.skills?.length > 0 && (
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">Skills</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {user.profile.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Experience */}
          {user.profile?.experiences?.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium text-lg border-b pb-2 flex items-center">
                <FaBriefcase className="mr-2" /> Experience
              </h3>
              <div className="space-y-4">
                {user.profile.experiences.map((exp, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-blue-500 pl-4 py-2"
                  >
                    <h3 className="font-medium">{exp.role}</h3>
                    <p className="text-gray-600">{exp.company}</p>
                    <p className="text-sm text-gray-500">
                      {formatDate(exp.startDate)} -{" "}
                      {exp.endDate ? formatDate(exp.endDate) : "Present"}
                    </p>
                    {exp.description && (
                      <p className="mt-2 text-gray-700">{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {user.profile?.educations?.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium text-lg border-b pb-2 flex items-center">
                <FaGraduationCap className="mr-2" /> Education
              </h3>
              <div className="space-y-4">
                {user.profile.educations.map((edu, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-blue-500 pl-4 py-2"
                  >
                    <h3 className="font-medium">{edu.degree}</h3>
                    <p className="text-gray-600">{edu.institution}</p>
                    {edu.fieldOfStudy && (
                      <p className="text-gray-600">Field: {edu.fieldOfStudy}</p>
                    )}
                    <p className="text-sm text-gray-500">
                      {formatDate(edu.startDate)} -{" "}
                      {edu.endDate ? formatDate(edu.endDate) : "Present"}
                    </p>
                    {edu.description && (
                      <p className="mt-2 text-gray-700">{edu.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end space-x-3 p-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewUserModal;

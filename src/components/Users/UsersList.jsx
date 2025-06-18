import { useState } from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import useUsers from "../../Hooks/useUsers";
import ViewUserModal from "./ViewUserModal";
import api from "../../Api/api";
import { removeUser } from "../../store/slices/usersSlice";
import { toast } from "react-toastify";

function UsersList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [selectedRole, setSelectedRole] = useState("all");
  const [verificationStatus, setVerificationStatus] = useState("all"); // New state for verification filter

  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const dispatch = useDispatch();

  useUsers();

  const users = useSelector((store) => store.users);

  const handleEdit = (user) => {
    // Implement edit functionality here
  };

  const handleView = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await api.delete(`/users/user/${id}`);
        dispatch(removeUser(id));
        toast.success("User deleted successfully!");
      } catch (error) {
        console.error("Error deleting user:", error);
      }
    }
  };

  // Filter users based on search, role, and verification status
  const filteredUsers = users?.filter((user) => {
    const matchesSearch = user?.fullName
      ?.toLowerCase()
      .includes(searchTerm?.toLowerCase());
    const matchesRole = selectedRole === "all" || user.role === selectedRole;
    const matchesVerification =
      verificationStatus === "all" ||
      (verificationStatus === "verified" && user?.profile?.isVerified) ||
      (verificationStatus === "notVerified" && !user?.profile?.isVerified);

    return matchesSearch && matchesRole && matchesVerification;
  });

  // Get unique roles for filter dropdown
  const uniqueRoles = [...new Set(users?.map((user) => user.role))];

  // Pagination Logic
  const totalPages = Math.ceil(filteredUsers?.length / perPage);
  const paginatedUsers = filteredUsers?.slice(
    (page - 1) * perPage,
    page * perPage
  );

  return (
    <div className="max-w-6xl mx-auto p-4 bg-white shadow-md rounded-lg">
      {/* Search and Filter Inputs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <input
            type="text"
            className="border border-gray-400 p-2 rounded-lg w-full md:w-64"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {/* Role Filter Dropdown */}
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="border border-gray-400 p-2 rounded-lg w-full md:w-48"
          >
            <option value="all">All Roles</option>
            {uniqueRoles?.map((role) => (
              <option key={role} value={role}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>

          {/* Verification Status Filter Dropdown */}
          <select
            value={verificationStatus}
            onChange={(e) => setVerificationStatus(e.target.value)}
            className="border border-gray-400 p-2 rounded-lg w-full md:w-48"
          >
            <option value="all">All Statuses</option>
            <option value="verified">Verified</option>
            <option value="notVerified">Not Verified</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="w-full rounded-lg shadow-md">
          <thead className="bg-gray-200 text-slate-600">
            <tr className="text-left">
              <th className="p-3 ">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3 ">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedUsers?.map((user, index) => (
              <tr key={user.id} className="hover:bg-gray-100 text-gray-500">
                <td className="p-3">{index + 1 + (page - 1) * perPage}</td>
                <td className="p-3 ">{user.fullName}</td>
                <td className="p-3 ">{user.email}</td>
                <td className="p-3 lowercase">{user.role}</td>
                <td className="p-3 ">
                  {user?.profile?.isVerified ? (
                    <span className="bg-green-500 text-xs text-gray-100 p-1 rounded-md">
                      Verified
                    </span>
                  ) : (
                    <span className="bg-red-500 text-xs text-gray-100 p-1 rounded-md">
                      Not Verified
                    </span>
                  )}
                </td>
                <td className="p-3 flex space-x-3">
                  <button
                    onClick={() => handleView(user)}
                    className="text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    <FaEye size={18} />
                  </button>
                  <button
                    onClick={() => handleEdit(user.id)}
                    className="text-green-600 hover:text-green-800 cursor-pointer"
                  >
                    <FaEdit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="text-red-600 hover:text-red-800 cursor-pointer"
                  >
                    <FaTrash size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center mt-4">
        <div>
          <label className="text-gray-600 font-medium mr-2">Display:</label>
          <select
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
            className="border border-gray-400 text-gray-600 px-2 py-1 rounded-sm"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
        <div className="flex items-center">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 mx-1 text-lg hover:bg-gray-200 disabled:opacity-50"
          >
            &lt;
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 mx-1 transition rounded-full ${
                page === i + 1
                  ? "bg-[#3BC0C3] text-white"
                  : "text-gray-700 hover:bg-gray-200"
              }`}
            >
              {i + 1}
            </button>
          )).slice(0, 5)}
          {totalPages > 5 && <span className="px-2">...</span>}
          {totalPages > 5 && (
            <button
              onClick={() => setPage(totalPages)}
              className="px-3 py-1 mx-1 border rounded-lg text-gray-700 hover:bg-gray-200"
            >
              {totalPages}
            </button>
          )}
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 mx-1 text-lg hover:bg-gray-200 disabled:opacity-50"
          >
            &gt;
          </button>
        </div>
      </div>

      {/* View User Modal */}
      <ViewUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={selectedUser}
      />
    </div>
  );
}

export default UsersList;

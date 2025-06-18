import { useState } from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { useSelector } from "react-redux";
import ViewBannerModal from "./ViewBannerModal";
import { useBanner } from "../../Hooks/useBanner";
import EditBannerModal from "./EditBannerModal";
import api from "../../Api/api";
function BannerList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdiModalOpen, setIsEditModalOpen] = useState(false);
  const { banners } = useBanner();

  const handleEdit = (banner) => {
    setSelectedBanner(banner);
    setIsEditModalOpen(true);
  };

  const handleView = (banner) => {
    setSelectedBanner(banner);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
  if (window.confirm("Are you sure you want to delete this banner?")) {
    try {
      await api.delete(`/banners/${id}`);
      alert("Banner deleted");
      fetchBanner(); // refresh
    } catch (err) {
      console.error("Error deleting:", err);
      alert("Failed to delete");
    }
  }
};

  // Filter banners based on search, date range, and status
  const filteredBanners = banners?.filter((banner) => {
    const matchesSearch = banner?.title
      ?.toLowerCase()
      .includes(searchTerm?.toLowerCase());
    const matchesStatus = statusFilter
      ? banner.isActive === (statusFilter === "ACTIVE")
      : true;
    const matchesDateRange =
      (!startDate || new Date(banner.createdAt) >= new Date(startDate)) &&
      (!endDate || new Date(banner.createdAt) <= new Date(endDate));

    return matchesSearch && matchesStatus && matchesDateRange;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredBanners?.length / perPage);
  const paginatedBanners = filteredBanners?.slice(
    (page - 1) * perPage,
    page * perPage
  );

  return (
    <div className="max-w-6xl mx-auto p-4 bg-white shadow-md rounded-lg">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        {/* Search by Title */}
        <input
          type="text"
          className="border border-gray-400 p-2 rounded-lg w-full md:w-64"
          placeholder="Search by Title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* Filter by Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-400 p-2 rounded-lg w-full md:w-64"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        {/* Filter by Date Range */}
        <div className="flex gap-2 w-full md:w-auto">
          <input
            type="date"
            className="border border-gray-400 p-2 rounded-lg w-full md:w-48"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <input
            type="date"
            className="border border-gray-400 p-2 rounded-lg w-full md:w-48"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {/* Banners Table */}
      <div className="overflow-x-auto">
        <table className="w-full rounded-lg shadow-md">
          <thead className="bg-gray-200 text-slate-600">
            <tr className="text-left">
              <th className="p-3 ">ID</th>
              <th className="p-3">Title</th>
              <th className="p-3">Description</th>
              <th className="p-3">Offer</th>
              <th className="p-3">Status</th>
              <th className="p-3 ">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedBanners?.map((banner, index) => (
              <tr key={banner.id} className="hover:bg-gray-100 text-gray-500">
                <td className="p-3">{index + 1 + (page - 1) * perPage}</td>
                <td className="p-3 ">{banner.title}</td>
                <td className="p-3 ">{banner.description}</td>
                <td className="p-3 ">{banner.offer}</td>

                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-sm ${
                      banner.isActive
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {banner.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="p-3 flex space-x-3">
                  <button
                    onClick={() => handleView(banner)}
                    className="text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    <FaEye size={18} />
                  </button>
                  <button
                    onClick={() => handleEdit(banner)}
                    className="text-green-600 hover:text-green-800 cursor-pointer"
                  >
                    <FaEdit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(banner.id)}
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

      {/* View Banner Modal */}
      <ViewBannerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        banner={selectedBanner}
      />

      {/* Edit Banner Modal */}
      <EditBannerModal
        isOpen={isEdiModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        bannerData={selectedBanner}
        
      />
    </div>
  );
}

export default BannerList;

import { useState, useEffect } from "react";
import { FaUsers, FaUserTie, FaSearch, FaFilter } from "react-icons/fa";
import FounderSelector from "./FounderSelector";
import ApplicantList from "./ApplicantList";
import MatchingControls from "./MatchingControls";
import PreferenceFilter from "./PreferenceFilter";
import api from "../../Api/api";

const MatchingDashboard = () => {
  const [founders, setFounders] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [selectedFounder, setSelectedFounder] = useState(null);
  const [selectedApplicants, setSelectedApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    preferences: "all", // 'all', 'matched', 'unmatched'
  });

  console.log(founders);

  // Fetch verified founders and applicants
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [foundersRes, applicantsRes] = await Promise.all([
          api.get("/users/founders"),
          api.get("/users/applicants"),
        ]);

        if (!foundersRes || !applicantsRes) {
          throw new Error("Failed to fetch data");
        }

        const foundersData = await foundersRes.data.data;
        const applicantsData = await applicantsRes.data.data;

        setFounders(foundersData);
        setApplicants(applicantsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter applicants based on search and preferences
  const filteredApplicants = applicants.filter((applicant) => {
    const matchesSearch =
      applicant.fullName.toLowerCase().includes(filters.search.toLowerCase()) ||
      applicant.email.toLowerCase().includes(filters.search.toLowerCase());

    const matchesPreferences =
      filters.preferences === "all" ||
      (filters.preferences === "matched" &&
        selectedFounder?.applicantMatches?.some(
          (match) => match.applicantId === applicant.id
        )) ||
      (filters.preferences === "unmatched" &&
        !selectedFounder?.applicantMatches?.some(
          (match) => match.applicantId === applicant.id
        ));

    return matchesSearch && matchesPreferences;
  });

  // Handle applicant selection
  const handleApplicantSelect = (applicantId) => {
    setSelectedApplicants((prev) =>
      prev.includes(applicantId)
        ? prev.filter((id) => id !== applicantId)
        : [...prev, applicantId]
    );
  };

  // Create bulk matches
  const handleCreateMatches = async () => {
    if (!selectedFounder || selectedApplicants.length === 0) return;

    try {
      const response = await api.post("/matchings/bulk", {
        founderId: selectedFounder.id,
        applicantIds: selectedApplicants,
      });

      if (!response) {
        throw new Error("Failed to create matches");
      }

      const data = await response.data.data;
      alert(`Successfully created ${data.totalApplicants} matches`);
      setSelectedApplicants([]);
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (error)
    return <div className="text-center py-8 text-red-500">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6 flex items-center">
        <FaUsers className="mr-2" /> Admin Matching Dashboard
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Founder Selection Panel */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <FaUserTie className="mr-2" /> Select Founder
          </h2>
          <FounderSelector
            founders={founders}
            selectedFounder={selectedFounder}
            onSelect={setSelectedFounder}
          />
        </div>

        {/* Applicant List Panel */}
        <div className="lg:col-span-3 bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold flex items-center">
              <FaUsers className="mr-2" /> Applicants
            </h2>

            <div className="flex space-x-4">
              {/* Search Input */}
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search applicants..."
                  className="pl-10 pr-4 py-2 border rounded-lg"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                  }
                />
              </div>

              {/* Preference Filter */}
              <PreferenceFilter
                value={filters.preferences}
                onChange={(value) =>
                  setFilters({ ...filters, preferences: value })
                }
              />
            </div>
          </div>

          <ApplicantList
            applicants={filteredApplicants}
            selectedApplicants={selectedApplicants}
            onSelect={handleApplicantSelect}
            matchedApplicants={
              selectedFounder?.applicantMatches?.map((m) => m.applicantId) || []
            }
          />

          {/* Matching Controls */}
          {selectedFounder && (
            <MatchingControls
              selectedCount={selectedApplicants.length}
              onCreateMatches={handleCreateMatches}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchingDashboard;

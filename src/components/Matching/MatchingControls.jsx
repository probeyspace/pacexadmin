import { FaUsers, FaLink } from "react-icons/fa";

const MatchingControls = ({ selectedCount, onCreateMatches }) => {
  return (
    <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-medium flex items-center">
            <FaUsers className="mr-2" />
            {selectedCount} applicant{selectedCount !== 1 ? "s" : ""} selected
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Click "Create Matches" to connect them with the selected founder
          </p>
        </div>
        <button
          onClick={onCreateMatches}
          disabled={selectedCount === 0}
          className={`flex items-center px-4 py-2 rounded-lg ${
            selectedCount > 0
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          <FaLink className="mr-2" /> Create Matches
        </button>
      </div>
    </div>
  );
};

export default MatchingControls;

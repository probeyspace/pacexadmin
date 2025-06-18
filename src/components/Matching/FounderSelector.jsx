import { FaUserTie, FaCheck } from "react-icons/fa";

const FounderSelector = ({ founders, selectedFounder, onSelect }) => {
  return (
    <div className="space-y-3">
      {founders.map((founder) => (
        <div
          key={founder.id}
          onClick={() => onSelect(founder)}
          className={`p-3 border rounded-lg cursor-pointer transition ${
            selectedFounder?.id === founder.id
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:bg-gray-50"
          }`}
        >
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-medium">{founder.fullName}</h3>
              <p className="text-sm text-gray-600">{founder.email}</p>
              <p className="text-xs text-gray-500 mt-1">
                Matches: {founder.applicantMatches?.length || 0}
              </p>
            </div>
            {selectedFounder?.id === founder.id && (
              <FaCheck className="text-blue-500" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FounderSelector;

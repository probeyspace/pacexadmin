import { FaUser, FaCheck } from "react-icons/fa";

const ApplicantList = ({
  applicants,
  selectedApplicants,
  onSelect,
  matchedApplicants,
}) => {
  if (applicants.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No applicants found matching your criteria
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[500px] overflow-y-auto">
      {applicants.map((applicant) => {
        const isSelected = selectedApplicants.includes(applicant.id);
        const isMatched = matchedApplicants.includes(applicant.id);

        return (
          <div
            key={applicant.id}
            onClick={() => onSelect(applicant.id)}
            className={`p-3 border rounded-lg cursor-pointer transition ${
              isSelected
                ? "border-green-500 bg-green-50"
                : "border-gray-200 hover:bg-gray-50"
            } ${isMatched ? "bg-blue-50 border-blue-200" : ""}`}
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium flex items-center">
                  {applicant.fullName}
                  {isMatched && (
                    <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      Matched
                    </span>
                  )}
                </h3>
                <p className="text-sm text-gray-600">{applicant.email}</p>
                {applicant.profile?.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {applicant.profile.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {(isSelected || isMatched) && (
                <FaCheck
                  className={isSelected ? "text-green-500" : "text-blue-500"}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ApplicantList;

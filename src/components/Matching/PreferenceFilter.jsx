const PreferenceFilter = ({ value, onChange }) => {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-600">Show:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border rounded-lg px-3 py-2"
      >
        <option value="all">All Applicants</option>
        <option value="matched">Already Matched</option>
        <option value="unmatched">Not Yet Matched</option>
      </select>
    </div>
  );
};

export default PreferenceFilter;

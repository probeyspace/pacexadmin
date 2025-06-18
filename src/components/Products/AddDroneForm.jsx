import React, { useState } from "react";
import api from "../../Api/api";
import { useSelector } from "react-redux";

const AddDroneForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
    type: "",
    websiteUrl: "",
    colors: "",
  });

  const categories = useSelector((store) => store.category);

  const [features, setFeatures] = useState([{ key: "", value: "" }]);
  const [images, setImages] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFeatureChange = (index, field, value) => {
    const updated = [...features];
    updated[index][field] = value;
    setFeatures(updated);
  };

  const addFeature = () => {
    setFeatures([...features, { key: "", value: "" }]);
  };

  const removeFeature = (index) => {
    const updated = [...features];
    updated.splice(index, 1);
    setFeatures(updated);
  };

  const handleFileChange = (e) => {
    setImages([...e.target.files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const featureObject = {};
    features.forEach(({ key, value }) => {
      if (key && value) featureObject[key] = value;
    });

    const form = new FormData();
    Object.entries(formData).forEach(([k, v]) => form.append(k, v));
    form.append("features", JSON.stringify(featureObject));
    images.forEach((file) => form.append("images", file));

    try {
      const response = await api.post("/products", form);

      alert("Drone added successfully!");
      console.log(response.data);
    } catch (err) {
      console.error(err);
      alert("Something went wrong!");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto p-6 bg-white shadow-lg rounded-xl space-y-6"
    >
      <h2 className="text-2xl font-bold mb-4">Add New Drone</h2>

      {/* Basic Fields */}
      {[
        "name",
        "description",
        "categoryId",
        "type",
        "websiteUrl",
        "colors",
      ].map((field) => (
        <div key={field}>
          <label className="block text-gray-700 capitalize">{field}</label>
          {field === "categoryId" ? (
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className="w-full p-2 border rounded bg-white"
              required
            >
              <option value="">Select Category</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          ) : field === "description" ? (
            <textarea
              name={field}
              className="w-full p-2 border rounded"
              rows={3}
              onChange={handleChange}
              required
            />
          ) : (
            <input
              type="text"
              name={field}
              className="w-full p-2 border rounded"
              onChange={handleChange}
              required
            />
          )}
        </div>
      ))}

      {/* Feature Fields */}
      <div>
        <label className="block text-gray-700 mb-2">Features</label>
        {features.map((feature, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              placeholder="Key"
              value={feature.key}
              onChange={(e) =>
                handleFeatureChange(index, "key", e.target.value)
              }
              className="p-2 border rounded w-1/2"
            />
            <input
              type="text"
              placeholder="Value"
              value={feature.value}
              onChange={(e) =>
                handleFeatureChange(index, "value", e.target.value)
              }
              className="p-2 border rounded w-1/2"
            />
            {features.length > 1 && (
              <button
                type="button"
                onClick={() => removeFeature(index)}
                className="text-red-500 hover:text-red-700 font-bold"
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addFeature}
          className="mt-2 text-sm text-blue-600 hover:text-blue-800"
        >
          + Add Feature
        </button>
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-gray-700">Upload Images</label>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="w-full p-2 border rounded"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
      >
        Submit
      </button>
    </form>
  );
};

export default AddDroneForm;

import { useState, useEffect } from "react";
import axios from "../services/api";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const EditPlant = () => {
  const { plantId } = useParams();
  const navigate = useNavigate();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState(null);
  
  const [formData, setFormData] = useState({
    plantName: "",
    description: "",
    price: "",
    specialPrice: "0",
    quantity: "",
    categoryId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // 1. Fetch Categories first
      const catRes = await axios.get("/public/categories");
      setCategories(catRes.data);

      // 2. Fetch Plant Details
      const plantRes = await axios.get(`/public/plants/${plantId}`);
      const plant = plantRes.data;

      // --- CRITICAL FIX: FIND THE ID ---
      let foundCategoryId = "";

      // Check #1: Is it directly on the object? (e.g. plant.categoryId)
      if (plant.categoryId) {
        foundCategoryId = plant.categoryId;
      } 
      // Check #2: Is it nested? (e.g. plant.category.categoryId)
      else if (plant.category && plant.category.categoryId) {
        foundCategoryId = plant.category.categoryId;
      }

      console.log("Original Plant Data:", plant); // Check console to see structure
      console.log("Extracted Category ID:", foundCategoryId);

      setFormData({
        plantName: plant.plantName,
        description: plant.description,
        price: plant.price,
        specialPrice: plant.specialPrice,
        quantity: plant.quantity,
        // Convert to String to ensure Dropdown matches it (e.g. 5 vs "5")
        categoryId: String(foundCategoryId), 
      });

      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error("Error loading details");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // VALIDATION: Backend requires this, so we must ensure it exists.
    if (!formData.categoryId || formData.categoryId === "undefined" || formData.categoryId === "") {
        toast.error("Error: Category is missing. Please re-select the category.");
        return;
    }

    const data = new FormData();
    data.append("plantName", formData.plantName);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("specialPrice", formData.specialPrice);
    data.append("quantity", formData.quantity);
    data.append("categoryId", formData.categoryId); // Now guaranteed to exist
    
    if (image) {
      data.append("image", image);
    }

    try {
      await axios.put(`/admin/plants/${plantId}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Plant updated successfully!");
      navigate("/seller/dashboard");
    } catch (err) {
      console.error("Update Error:", err.response?.data);
      toast.error(err.response?.data?.message || "Failed to update plant.");
    }
  };

  if (loading) return <div className="text-center mt-20">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-xl">
      <h2 className="text-2xl font-bold mb-6 text-[var(--primary)]">Edit Plant</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600">Plant Name</label>
            <input type="text" name="plantName" value={formData.plantName} onChange={handleChange} className="w-full p-2 border rounded" required />
        </div>
        
        <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600">Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} className="w-full p-2 border rounded h-24" required />
        </div>
        
        <div className="flex gap-4">
          <div className="w-1/2">
             <label className="text-sm font-semibold text-gray-600">Price</label>
             <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full p-2 border rounded" required />
          </div>
          <div className="w-1/2">
             <label className="text-sm font-semibold text-gray-600">Special Price</label>
             <input type="number" name="specialPrice" value={formData.specialPrice} onChange={handleChange} className="w-full p-2 border rounded" />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="w-1/2">
             <label className="text-sm font-semibold text-gray-600">Stock</label>
             <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} className="w-full p-2 border rounded" required />
          </div>
          
          <div className="w-1/2">
             <label className="text-sm font-semibold text-gray-600">Category</label>
             <select 
                name="categoryId" 
                value={formData.categoryId} 
                onChange={handleChange} 
                className="w-full p-2 border rounded bg-gray-50"
                required
             >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.categoryId} value={String(cat.categoryId)}>
                      {cat.categoryName}
                  </option>
                ))}
             </select>
          </div>
        </div>

        <div>
            <label className="text-sm font-semibold text-gray-600">Change Image (Optional)</label>
            <input type="file" onChange={(e) => setImage(e.target.files[0])} className="w-full p-2 border rounded bg-gray-50" />
        </div>

        <button type="submit" className="w-full bg-[var(--primary)] text-white py-2 rounded font-bold hover:bg-green-800 transition">
          Update Plant
        </button>
      </form>
    </div>
  );
};

export default EditPlant;
import { useState, useEffect } from "react";
import axios from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
// Import icons for the UI
import { Plus, X, Check } from "lucide-react"; 

const AddPlant = () => {
  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // State for adding new category
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [catLoading, setCatLoading] = useState(false);

  const [formData, setFormData] = useState({
    plantName: "",
    description: "",
    price: "",
    specialPrice: "0",
    quantity: "",
    categoryId: "", 
  });

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get("/public/categories");
      setCategories(res.data);
      // Set default category only if not already selected
      if (res.data.length > 0 && !formData.categoryId) {
        setFormData((prev) => ({ ...prev, categoryId: res.data[0].categoryId }));
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      toast.error("Could not load categories.");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- NEW FUNCTION TO CREATE CATEGORY ---
  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
        toast.warning("Enter a category name");
        return;
    }
    setCatLoading(true);
    try {
        const res = await axios.post("/public/categories", { categoryName: newCategoryName });
        const newCat = res.data;
        
        // 1. Add to list
        const updatedList = [...categories, newCat];
        setCategories(updatedList);
        
        // 2. Select it automatically
        setFormData({ ...formData, categoryId: newCat.categoryId });
        
        // 3. Reset UI
        setNewCategoryName("");
        setIsAddingCategory(false);
        toast.success(`Category "${newCat.categoryName}" created!`);
    } catch (err) {
        console.error(err);
        toast.error("Failed to create category");
    } finally {
        setCatLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.categoryId) {
      toast.error("Please select a valid category.");
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append("plantName", formData.plantName);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("specialPrice", formData.specialPrice);
    data.append("quantity", formData.quantity);
    data.append("categoryId", formData.categoryId);
    data.append("image", image);

    try {
      await axios.post("/admin/plants", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Plant added successfully!");
      navigate("/seller/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Failed to add plant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-xl">
      <h2 className="text-2xl font-bold mb-6 text-[var(--primary)] text-center">Add New Plant</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Plant Name */}
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-600">Plant Name</label>
          <input type="text" name="plantName" placeholder="e.g. Money Plant" onChange={handleChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-green-500 outline-none" required />
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-600">Description</label>
          <textarea name="description" placeholder="Describe the plant care and features..." onChange={handleChange} className="w-full p-2 border rounded h-24 focus:ring-2 focus:ring-green-500 outline-none" required />
        </div>

        {/* Prices */}
        <div className="flex gap-4">
          <div className="w-1/2 space-y-1">
            <label className="text-sm font-semibold text-gray-600">Price (₹)</label>
            <input type="number" name="price" placeholder="299" onChange={handleChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-green-500 outline-none" required />
          </div>
          <div className="w-1/2 space-y-1">
            <label className="text-sm font-semibold text-gray-600">Special Price (₹)</label>
            <input type="number" name="specialPrice" placeholder="199" onChange={handleChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-green-500 outline-none" />
          </div>
        </div>

        {/* Stock and Category */}
        <div className="flex gap-4 items-start">
          <div className="w-1/2 space-y-1">
            <label className="text-sm font-semibold text-gray-600">Stock Quantity</label>
            <input type="number" name="quantity" placeholder="10" onChange={handleChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-green-500 outline-none" required />
          </div>

          {/* --- MODIFIED CATEGORY SECTION --- */}
          <div className="w-1/2 space-y-1">
            <label className="text-sm font-semibold text-gray-600 flex justify-between items-center">
                Category
                {!isAddingCategory && (
                    <button 
                        type="button" 
                        onClick={() => setIsAddingCategory(true)}
                        className="text-[var(--primary)] text-xs flex items-center gap-1 hover:underline"
                    >
                        <Plus size={12} /> Add New
                    </button>
                )}
            </label>

            {isAddingCategory ? (
                // INPUT MODE (Add New)
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="New Category Name" 
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-green-500 outline-none"
                    />
                    <button 
                        type="button" 
                        onClick={handleCreateCategory} 
                        disabled={catLoading}
                        className="bg-green-600 text-white p-2 rounded hover:bg-green-700"
                        title="Save"
                    >
                        <Check size={18} />
                    </button>
                    <button 
                        type="button" 
                        onClick={() => setIsAddingCategory(false)} 
                        className="bg-gray-200 text-gray-600 p-2 rounded hover:bg-gray-300"
                        title="Cancel"
                    >
                        <X size={18} />
                    </button>
                </div>
            ) : (
                // SELECT MODE (Default)
                <select 
                    name="categoryId" 
                    value={formData.categoryId} 
                    onChange={handleChange} 
                    className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none"
                    required
                >
                    {categories.length === 0 ? (
                        <option value="">No Categories Found</option>
                    ) : (
                        categories.map(cat => (
                            <option key={cat.categoryId} value={cat.categoryId}>
                                {cat.categoryName}
                            </option>
                        ))
                    )}
                </select>
            )}
          </div>
        </div>

        {/* Image Upload */}
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-600">Plant Image</label>
          <input type="file" onChange={(e) => setImage(e.target.files[0])} className="w-full p-2 border rounded bg-gray-50 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:bg-green-100 file:text-green-700 hover:file:bg-green-200" required />
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={loading}
          className={`w-full py-3 rounded-lg font-bold text-white transition ${loading ? 'bg-gray-400' : 'bg-[var(--primary)] hover:bg-green-800'}`}
        >
          {loading ? "Uploading..." : "Publish Plant"}
        </button>
      </form>
    </div>
  );
};

export default AddPlant;
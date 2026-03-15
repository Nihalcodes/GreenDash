import { useEffect, useState } from "react";
import PlantCard from "../components/PlantCard";
import axios from "../services/api";
import { FaSearch, FaFilter } from "react-icons/fa";

const Shop = () => {
  const [plants, setPlants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    loadPlants();
    loadCategories();
  }, []);

  const loadPlants = async () => {
    try {
      const res = await axios.get("/public/plants"); 
      setPlants(res.data.content || res.data);
      setLoading(false);
    } catch (err) { console.error(err); }
  };

  const loadCategories = async () => {
    try {
      const res = await axios.get("/public/categories");
      setCategories(res.data);
    } catch (err) { console.error(err); }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if(!keyword) return loadPlants();
    try {
      // Use the dedicated search endpoint
      const res = await axios.get(`/public/plants/search?keyword=${keyword}`);
      setPlants(res.data);
    } catch (err) { console.error(err); }
  };

  const handleCategoryFilter = async (e) => {
    const catId = e.target.value;
    setSelectedCategory(catId);
    
    // If "All Categories" is selected, load everything
    if(!catId) {
        return loadPlants();
    }

    try {
       // FIX: Use the backend endpoint we created
       const res = await axios.get(`/public/plants/category/${catId}`);
       setPlants(res.data);
    } catch(err) { 
        console.error(err); 
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between items-center bg-white p-4 rounded-xl shadow-sm border">
        <form onSubmit={handleSearch} className="relative w-full md:w-1/2">
          <input 
            type="text" 
            placeholder="Search plants..." 
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </form>

        <div className="flex items-center gap-2 w-full md:w-1/4">
           <FaFilter className="text-gray-500" />
           <select 
             className="w-full p-2 border rounded-lg focus:outline-none"
             value={selectedCategory}
             onChange={handleCategoryFilter}
           >
             <option value="">All Categories</option>
             {categories.map(cat => (
               <option key={cat.categoryId} value={cat.categoryId}>{cat.categoryName}</option>
             ))}
           </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? <p className="text-center">Loading plants...</p> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {plants.length > 0 ? (
             plants.map((plant) => <PlantCard key={plant.plantId} plant={plant} />)
          ) : (
             <div className="col-span-full text-center text-gray-500 py-10">No plants found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Shop;
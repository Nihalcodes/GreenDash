import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../redux/cartSlice";
import { ShoppingCart, Check } from "lucide-react"; 
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const PlantCard = ({ plant }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate(); 
  
  const { user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const isSeller = user?.roles?.includes("ROLE_SELLER");
  const isAdmin = user?.roles?.includes("ROLE_ADMIN");

  const isInCart = cart?.products?.some((item) => {
      if (item.plantId == plant.plantId) return true;
      if (item.plant?.plantId == plant.plantId) return true;
      if (item.productId == plant.plantId) return true;
      return false;
  });

  const handleAddToCart = async (e) => {
    e.stopPropagation(); 

    if (isSeller || isAdmin) {
      toast.error("Sellers/Admins cannot buy items.");
      return;
    }

    if (isInCart) return; 

    try {
        await dispatch(addToCart({ plantId: plant.plantId, quantity: 1 }));
        toast.success(`${plant.plantName} added to cart!`);
    } catch (error) {
        toast.error("Failed to add to cart");
    }
  };

  const imageUrl = plant.image?.startsWith("http") 
    ? plant.image 
    : `http://localhost:8080/api/public/plants/image/${plant.image}`;

  // FIXED PRICING LOGIC
  const hasDiscount = plant.specialPrice > 0 && plant.specialPrice < plant.price;

  return (
    <div 
      onClick={() => navigate(`/plant/${plant.plantId}`)}
      className="cursor-pointer bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition duration-300 border border-gray-100 flex flex-col h-full"
    >
      <div className="relative h-64 overflow-hidden bg-gray-100 group">
        <img
          src={imageUrl} 
          alt={plant.plantName}
          className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
          onError={(e) => { e.target.src = "https://via.placeholder.com/300?text=No+Image"; }}
        />
        {/* Sale Badge */}
        {hasDiscount && (
            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm">
                Sale
            </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
            <div>
                <h3 className="text-lg font-bold text-gray-800 line-clamp-1" title={plant.plantName}>
                    {plant.plantName}
                </h3>
                <p className="text-sm text-gray-500 capitalize">{plant.categoryName || "Plant"}</p>
            </div>
            {/* PRICING DISPLAY */}
            <div className="text-right">
                {hasDiscount ? (
                    <>
                        <p className="text-lg font-bold text-green-700">₹{plant.specialPrice}</p>
                        <p className="text-xs text-gray-400 line-through">₹{plant.price}</p>
                    </>
                ) : (
                    <p className="text-lg font-bold text-green-700">₹{plant.price}</p>
                )}
            </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">
          {plant.description}
        </p>

        {!isAdmin && !isSeller ? (
             plant.quantity > 0 ? (
                isInCart ? (
                  <div className="flex w-full gap-2">
                    <span 
                      onClick={(e) => e.stopPropagation()} 
                      className="flex-1 py-2 rounded-lg flex items-center justify-center gap-1 font-bold bg-green-50 text-green-700 border border-green-200 text-sm cursor-default"
                    >
                      <Check size={16} /> Added
                    </span>
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        navigate("/cart"); 
                      }}
                      className="flex-1 py-2 rounded-lg flex items-center justify-center font-bold bg-green-600 hover:bg-green-700 text-white transition-colors shadow-sm text-sm"
                    >
                      Go to Cart
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleAddToCart}
                    className="w-full py-2 rounded-lg flex items-center justify-center gap-2 font-bold transition-colors duration-200 shadow-sm bg-[var(--primary)] text-white hover:bg-green-800"
                  >
                    <ShoppingCart size={18} /> Add to Cart
                  </button>
                )
             ) : (
                <button 
                  onClick={(e) => e.stopPropagation()} 
                  disabled 
                  className="w-full bg-gray-200 text-gray-400 py-2 rounded-lg cursor-not-allowed font-bold"
                >
                  Out of Stock
                </button>
             )
        ) : (
            <div className="w-full text-center py-2 text-sm text-gray-400 font-medium bg-gray-50 rounded-lg border border-gray-200 select-none">
                {isAdmin ? "Admin View" : "Seller View"}
            </div>
        )}
      </div>
    </div>
  );
};

export default PlantCard;
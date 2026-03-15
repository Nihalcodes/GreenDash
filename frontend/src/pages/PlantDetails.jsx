import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../redux/cartSlice";
import { 
  ShoppingCart, 
  Check, 
  Star, 
  ShieldCheck, 
  Truck, 
  Leaf,
  ChevronRight,
  ArrowRight,
  Sparkles
} from "lucide-react";


const PlantDetails = () => {
  const { plantId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [plant, setPlant] = useState(null);
  const [reviews, setReviews] = useState([]);
  
  // Rating Form States
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(0); // Set default to 0 to require user click
  const [hoverRating, setHoverRating] = useState(0); // State for dynamic star hovering

  const { user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const isSeller = user?.roles?.includes("ROLE_SELLER");
  const isAdmin = user?.roles?.includes("ROLE_ADMIN");

  const token = localStorage.getItem("token"); 
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const isInCart = cart?.products?.some((item) => {
      if (item.plantId == plantId) return true;
      if (item.plant?.plantId == plantId) return true;
      if (item.productId == plantId) return true;
      return false;
  });

  useEffect(() => {
    axios.get(`http://localhost:8080/api/public/plants/${plantId}`, authHeaders)
      .then(res => setPlant(res.data))
      .catch(err => console.error(err));

    axios.get(`http://localhost:8080/api/reviews/plant/${plantId}`, authHeaders)
      .then(res => setReviews(res.data))
      .catch(err => console.error(err));
  }, [plantId]);

  const handleAddToCart = async () => {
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

  const handleAddReview = (e) => {
    e.preventDefault();
    if (newRating === 0) {
      toast.error("Please select a star rating!");
      return;
    }

    axios.post(`http://localhost:8080/api/reviews/add/${plantId}`, {
      rating: newRating,
      comment: newComment
    }, authHeaders)
      .then(res => {
        setReviews([res.data, ...reviews]);
        setNewComment("");
        setNewRating(0); // Reset after submitting
        toast.success("Review published!");
      })
      .catch(err => toast.error("Error adding review"));
  };

  if (!plant) return (
    <div className="flex justify-center items-center h-screen bg-gray-50">
      <div className="relative flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-600"></div>
        <Leaf className="absolute text-green-600 animate-pulse" size={24} />
      </div>
    </div>
  );

  const imageUrl = plant.image?.startsWith("http") 
    ? plant.image 
    : `http://localhost:8080/api/public/plants/image/${plant.image}`;

  const hasDiscount = plant.specialPrice > 0 && plant.specialPrice < plant.price;
  const currentPrice = hasDiscount ? plant.specialPrice : plant.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((plant.price - plant.specialPrice) / plant.price) * 100) 
    : 0;

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-16 pt-6 font-sans">
      <div className="container mx-auto px-4 max-w-7xl">
        
        <nav className="flex items-center text-sm text-gray-500 mb-8 font-medium">
          <Link to="/" className="hover:text-green-600 transition-colors">Home</Link>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <Link to="/shop" className="hover:text-green-600 transition-colors">Shop</Link>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-900 capitalize px-2 py-1 bg-white rounded-md shadow-sm border border-gray-100">
            {plant.categoryName || "Category"}
          </span>
        </nav>

        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden flex flex-col lg:flex-row mb-12">
          
          <div className="lg:w-1/2 p-8 lg:p-12 bg-gradient-to-br from-green-50/50 to-emerald-50/50 flex items-center justify-center relative">
            <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
               {hasDiscount && (
                 <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-red-500/30 tracking-wide">
                   {discountPercentage}% OFF
                 </span>
               )}
            </div>
            <div className="relative w-full max-w-lg aspect-square rounded-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
              <img 
                 src={imageUrl} 
                 alt={plant.plantName} 
                 className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                 onError={(e) => { e.target.src = "https://via.placeholder.com/600?text=No+Image"; }}
              />
            </div>
          </div>

          <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
            <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
              {plant.plantName}
            </h1>
            
            <div className="flex items-center gap-4 mb-6">
               <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-100">
                 {plant.categoryName || "Plant"}
               </span>
               <div className="flex items-center gap-1.5 text-sm font-medium text-gray-500">
                 By <span className="text-gray-900 border-b border-gray-300 hover:border-gray-900 transition-colors cursor-pointer">{plant.sellerName || "GreenDash"}</span>
               </div>
            </div>

            <div className="flex items-center gap-3 mb-8">
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(star => (
                  <Star key={star} size={20} fill={star <= Math.round(avgRating) ? "#FBBF24" : "none"} className={star <= Math.round(avgRating) ? "text-yellow-400" : "text-gray-200"} />
                ))}
              </div>
              <span className="text-gray-400">|</span>
              <span className="text-gray-600 font-medium hover:text-emerald-600 transition-colors cursor-pointer">
                {reviews.length} Customer Reviews
              </span>
            </div>

            <div className="mb-8 p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="flex items-end gap-4">
                <span className="text-5xl font-black text-gray-900 tracking-tight">₹{currentPrice}</span>
                {hasDiscount && (
                  <span className="text-xl text-gray-400 line-through font-medium mb-1.5">₹{plant.price}</span>
                )}
              </div>
              <p className="text-sm font-medium text-green-600 mt-2 flex items-center gap-1.5">
                <ShieldCheck size={16} /> Inclusive of all taxes & verified quality
              </p>
            </div>

            <p className="text-gray-600 text-lg leading-relaxed mb-8">
              {plant.description}
            </p>

            <div className="mt-auto">
              <div className="mb-5 flex items-center justify-between">
                <span className={`flex items-center gap-2 font-bold ${plant.quantity > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  <div className={`w-2.5 h-2.5 rounded-full ${plant.quantity > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                  {plant.quantity > 0 ? 'In Stock Ready to Ship' : 'Out of Stock'}
                </span>
                {plant.quantity > 0 && plant.quantity < 5 && (
                  <span className="text-sm font-bold text-orange-500 bg-orange-50 px-3 py-1 rounded-full">Only {plant.quantity} left!</span>
                )}
              </div>

              {!isAdmin && !isSeller ? (
                  plant.quantity > 0 ? (
                      isInCart ? (
                          <div className="flex flex-col sm:flex-row w-full gap-4">
                              <button className="flex-1 py-4 rounded-xl flex items-center justify-center gap-2 font-bold bg-emerald-50 text-emerald-700 border-2 border-emerald-200 cursor-default transition-all">
                                  <Check size={22} /> Added to Cart
                              </button>
                              <button 
                                  onClick={() => navigate("/cart")}
                                  className="flex-1 py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-white bg-green-600 hover:bg-green-700 shadow-lg shadow-green-600/30 transform transition-all duration-300 active:scale-[0.98]"
                              >
                                  Go to Cart <ArrowRight size={20} />
                              </button>
                          </div>
                      ) : (
                          <button
                              onClick={handleAddToCart}
                              className="w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-white bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 shadow-lg shadow-emerald-500/30 transform transition-all duration-300 active:scale-[0.98] hover:-translate-y-0.5"
                          >
                              <ShoppingCart size={22} /> Add to Cart
                          </button>
                      )
                  ) : (
                      <button disabled className="w-full bg-gray-100 text-gray-400 py-4 rounded-xl cursor-not-allowed font-bold text-lg border border-gray-200">
                          Currently Unavailable
                      </button>
                  )
              ) : (
                  <div className="w-full text-center py-4 text-gray-500 font-medium bg-gray-50 rounded-xl border border-dashed border-gray-300 select-none">
                      {isAdmin ? "Admin account cannot purchase" : "Seller account cannot purchase"}
                  </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-gray-100">
              <div className="group flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer">
                <div className="text-emerald-600 transform group-hover:scale-110 group-hover:-translate-y-1 transition-all duration-300"><Leaf size={28} /></div>
                <span className="text-xs font-bold text-gray-600 text-center">Fresh Plant</span>
              </div>
              <div className="group flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer">
                <div className="text-blue-600 transform group-hover:scale-110 group-hover:-translate-y-1 transition-all duration-300"><Truck size={28} /></div>
                <span className="text-xs font-bold text-gray-600 text-center">Fast Delivery</span>
              </div>
              <div className="group flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-purple-50 transition-colors cursor-pointer">
                <div className="text-purple-600 transform group-hover:scale-110 group-hover:-translate-y-1 transition-all duration-300"><ShieldCheck size={28} /></div>
                <span className="text-xs font-bold text-gray-600 text-center">Secure Pay</span>
              </div>
            </div>

          </div>
        </div>

        <div className="bg-white p-8 lg:p-12 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          <div className="flex flex-col lg:flex-row gap-16">
            
            <div className="lg:w-1/3">
              <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Customer Reviews</h2>
              <p className="text-gray-500 mb-8 font-medium">{reviews.length} verified ratings</p>

              {!isAdmin && (
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Write a Review</h3>
                  
                  {/* INTERACTIVE STAR RATING FORM */}
                  <form onSubmit={handleAddReview}>
                    <div className="mb-6">
                      <label className="block text-gray-700 text-sm font-bold mb-3">Overall Rating</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={32}
                            onClick={() => setNewRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            fill={star <= (hoverRating || newRating) ? "#FBBF24" : "none"}
                            className={`cursor-pointer transition-all duration-150 transform hover:scale-110 
                              ${star <= (hoverRating || newRating) ? "text-yellow-400" : "text-gray-300"}`}
                          />
                        ))}
                        <span className="ml-3 text-sm font-bold text-gray-500">
                          {hoverRating || newRating ? (
                             ['', 'Terrible', 'Poor', 'Average', 'Good', 'Excellent'][hoverRating || newRating]
                          ) : 'Select a rating'}
                        </span>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-gray-700 text-sm font-bold mb-2">Your Experience</label>
                      <textarea 
                         required
                         value={newComment} 
                         onChange={(e) => setNewComment(e.target.value)}
                         placeholder="How is the plant growing? Was the packaging good?"
                         className="w-full border border-gray-200 p-4 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow outline-none shadow-sm resize-none"
                         rows="4"
                      />
                    </div>
                    <button type="submit" className="w-full bg-gray-900 hover:bg-gray-800 text-white shadow-lg shadow-gray-900/20 py-3.5 rounded-xl font-bold transition-all duration-300 active:scale-[0.98]">
                      Publish Review
                    </button>
                  </form>
                </div>
              )}
            </div>

            <div className="lg:w-2/3">
               <h3 className="text-2xl font-bold text-gray-900 mb-8">Recent Comments</h3>
               
               <div className="space-y-6">
                {reviews.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                    <Star className="mx-auto text-gray-300 mb-3" size={40} />
                    <p className="text-gray-500 font-medium">No reviews yet. Be the first to share!</p>
                  </div>
                ) : (
                  reviews.map(review => (
                    <div key={review.reviewId} className="group p-6 rounded-2xl border border-gray-100 hover:border-emerald-100 hover:shadow-md hover:shadow-emerald-500/5 transition-all duration-300 bg-white">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-green-200 text-emerald-800 rounded-full flex items-center justify-center font-bold text-xl shadow-inner">
                            {review.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 block">{review.username}</span>
                            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 mt-0.5">
                              <ShieldCheck size={12} /> Verified Buyer
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                          <Star size={14} fill="#FBBF24" className="text-yellow-400" />
                          <span className="font-bold text-gray-700 text-sm">{review.rating}.0</span>
                        </div>
                      </div>
                      <p className="text-gray-600 text-base leading-relaxed pl-16">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
      {/* --- FLOATING ASK GENIE BUTTON --- */}
        <button
          onClick={() => navigate(`/plant/${plantId}/ask-genie`, { state: { plant } })}
          className="fixed bottom-8 right-8 z-50 group flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white px-5 py-4 rounded-full shadow-2xl shadow-emerald-500/40 hover:scale-105 hover:shadow-emerald-500/60 transform transition-all duration-300 active:scale-95 border-2 border-white/20"
        >
          <Sparkles className="animate-pulse" size={24} />
          <span className="font-bold tracking-wide whitespace-nowrap overflow-hidden transition-all duration-300 w-0 group-hover:w-24 group-hover:ml-1 opacity-0 group-hover:opacity-100">
            Ask Genie
          </span>
        </button>
    </div>
  );
};

export default PlantDetails;
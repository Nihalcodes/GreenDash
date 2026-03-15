import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getCart, removeFromCart, addToCart } from "../redux/cartSlice";
import { Link, useNavigate } from "react-router-dom";
// --- LUCIDE IMPORTS ---
import { Trash2, ArrowLeft, Plus, Minus, AlertCircle } from "lucide-react";
import { toast } from "react-toastify";
import axios from "../services/api";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, isLoading, isError, message } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(getCart());
  }, [dispatch]);

  const handleRemove = (plantId) => {
    if (window.confirm("Are you sure you want to remove this item?")) {
      dispatch(removeFromCart(plantId));
    }
  };

  const handleQuantityChange = (plantId, change) => {
    dispatch(addToCart({ plantId, quantity: change }));
  };

  const handleCheckout = async () => {
    try {
      const response = await axios.post("/order/create/RAZORPAY");
      const order = response.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.totalAmount * 100,
        currency: "INR",
        name: "GreenDash",
        description: "Plant Purchase",
        image: "https://cdn-icons-png.flaticon.com/512/628/628324.png",
        order_id: order.razorpayOrderId,
        handler: async function (response) {
           try {
             await axios.post("/order/payment/success", {
                orderId: order.orderId,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature
             });
             toast.success("Payment Successful! Order Placed. 🎉");
             dispatch(getCart());
             navigate("/");
           } catch (err) {
             toast.error("Payment Verification Failed");
             console.error(err);
           }
        },
        prefill: {
            name: "GreenDash User",
            email: "user@example.com",
            contact: "9999999999"
        },
        theme: {
            color: "#2d6a4f"
        }
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on("payment.failed", function (response){
         toast.error(response.error.description);
      });
      rzp1.open();

    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Checkout Failed");
    }
  };

  if (isLoading && !cart) return <div className="text-center mt-20 text-xl">Loading Cart...</div>;
  if (isError) return <div className="text-center mt-20 text-red-500">Error: {message}</div>;

  if (!cart || !cart.products || cart.products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <h2 className="text-3xl font-bold text-gray-700 mb-4">Your Cart is Empty</h2>
        <Link to="/shop" className="bg-[var(--primary)] text-white px-6 py-3 rounded-lg font-bold hover:bg-green-800 transition">
          Go Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 max-w-6xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8 text-[var(--primary)]">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* LEFT COLUMN: Cart Items */}
        <div className="flex-1 bg-white rounded-xl shadow-md p-6">
          {cart.products.map((item) => {
            // Logic Variables
            const availableStock = item.plant.quantity;
            const currentQty = item.quantity;
            const isMaxReached = currentQty >= availableStock;
            const isMinReached = currentQty <= 1;

            return (
              <div key={item.cartItemId} className="flex flex-col sm:flex-row items-center justify-between border-b py-6 last:border-b-0 gap-4">
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <img 
                    src={`http://localhost:8080/api/public/plants/image/${item.plant.image}`} 
                    alt={item.plant.plantName} 
                    className="w-20 h-20 object-cover rounded-lg border"
                    onError={(e) => { e.target.src = "https://via.placeholder.com/150?text=No+Image"; }}
                  />
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{item.plant.plantName}</h3>
                    <p className="text-gray-500 text-sm">Unit: ₹{item.plantPrice}</p>
                    
                    {/* STOCK INDICATOR */}
                    <div className="flex items-center gap-1 mt-1 text-xs">
                      {isMaxReached ? (
                        <span className="text-red-500 font-bold flex items-center gap-1">
                          <AlertCircle size={12} /> Max Stock Reached ({availableStock})
                        </span>
                      ) : (
                        <span className="text-green-600 font-medium">
                          In Stock: {availableStock}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* QUANTITY CONTROLS */}
                <div className="flex items-center border rounded-lg">
                  <button 
                    disabled={isMinReached} // Disable if Qty is 1
                    onClick={() => handleQuantityChange(item.plant.plantId, -1)}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-l-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus size={14} />
                  </button>
                  
                  <span className="px-4 font-bold min-w-[30px] text-center">{item.quantity}</span>
                  
                  <button 
                    disabled={isMaxReached} // Disable if Qty >= Stock
                    onClick={() => handleQuantityChange(item.plant.plantId, 1)}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-r-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                  <p className="text-lg font-bold text-[var(--primary)]">₹{item.subTotal}</p>
                  <button onClick={() => handleRemove(item.plant.plantId)} className="text-red-400 hover:text-red-600 p-2">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            );
          })}
          <Link to="/shop" className="inline-flex items-center gap-2 text-[var(--primary)] mt-6 hover:underline">
            <ArrowLeft size={20} /> Continue Shopping
          </Link>
        </div>

        {/* RIGHT COLUMN: Order Summary */}
        <div className="w-full lg:w-80 h-fit bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-6 border-b pb-2">Order Summary</h2>
          <div className="flex justify-between mb-4 text-gray-600">
            <span>Subtotal</span>
            <span>₹{cart.totalPrice}</span>
          </div>
          <div className="flex justify-between mb-6 text-gray-600">
            <span>Shipping</span>
            <span className="text-green-600">Free</span>
          </div>
          <div className="flex justify-between text-xl font-bold border-t pt-4 mb-6">
            <span>Total</span>
            <span>₹{cart.totalPrice}</span>
          </div>
          
          <button 
            onClick={handleCheckout} 
            className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition"
          >
            Checkout with Razorpay
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
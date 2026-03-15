import { useEffect, useState } from "react";
import axios from "../services/api"; // Keeps using your configured axios
import { Link } from "react-router-dom";
import { FaBoxOpen, FaClock, FaRupeeSign, FaFilePdf } from "react-icons/fa";
import { toast } from "react-toastify"; // Import toast for error handling

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get("/order/my-orders");
        setOrders(response.data);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // --- REPLACED FUNCTION START ---
  const handleDownloadInvoice = async (orderId) => {
    try {
      const response = await axios.get(`/invoice/download/${orderId}`, {
        responseType: 'blob', // IMPORTANT: Tells Axios to handle binary PDF data
      });

      // Create a temporary link to trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `GreenDash_Invoice_${orderId}.pdf`); // Set Filename
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Could not download invoice. Please try again.");
    }
  };
  // --- REPLACED FUNCTION END ---

  if (loading) return <div className="text-center mt-20">Loading your orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <FaBoxOpen size={64} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700">No Orders Yet</h2>
        <Link to="/shop" className="text-[var(--primary)] mt-2 hover:underline">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4">
      <h1 className="text-3xl font-bold text-[var(--primary)] mb-6">My Orders</h1>
      
      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.orderId} className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition">
            
            <div className="flex justify-between items-start mb-4 border-b pb-4">
              <div>
                <p className="text-sm text-gray-500">Order ID</p>
                <p className="font-bold text-gray-800">#{order.orderId}</p>
                {order.razorpayOrderId && (
                   <span className="text-xs text-gray-400">Txn: {order.razorpayOrderId}</span>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 flex items-center justify-end gap-1">
                  <FaClock className="text-xs" /> Date
                </p>
                <p className="font-medium">{order.orderDate}</p>
              </div>
            </div>

            <div className="flex justify-between items-center mb-4">
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  order.orderStatus === 'DELIVERED' ? 'bg-green-100 text-green-700' : 
                  order.orderStatus === 'SHIPPED' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {order.orderStatus || "Processing"}
                </span>
                <span className="ml-3 text-sm text-gray-600">
                   Method: <b>{order.paymentMethod}</b>
                </span>
              </div>
              
              <div className="text-xl font-bold text-[var(--primary)] flex items-center gap-1">
                <FaRupeeSign size={16} /> {order.totalAmount}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-50">
              <button 
                onClick={() => handleDownloadInvoice(order.orderId)}
                className="flex items-center gap-2 text-sm bg-gray-800 text-white px-4 py-2 rounded hover:bg-black transition cursor-pointer"
              >
                <FaFilePdf /> Download Invoice
              </button>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
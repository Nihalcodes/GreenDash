import { useEffect, useState } from "react";
import axios from "../services/api";
import { Link } from "react-router-dom";
// --- LUCIDE IMPORTS ---
import { Plus, Trash2, PackageOpen, Leaf, Edit } from "lucide-react";
import { toast } from "react-toastify";

const SellerDashboard = () => {
  const [activeTab, setActiveTab] = useState("inventory"); // "inventory" or "orders"
  const [plants, setPlants] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    loadInventory();
    loadOrders();
  }, []);

  const loadInventory = () => {
    axios.get("/public/plants").then(res => {
        setPlants(res.data.content || res.data); 
    });
  };

  const loadOrders = () => {
    axios.get("/order/seller/orders")
      .then(res => {
        setOrders(res.data);
      })
      .catch(err => {
        console.error("Failed to load orders", err);
      });
  };

  const handleDelete = async (id) => {
      if(!window.confirm("Delete this plant?")) return;
      try {
          await axios.delete(`/admin/plants/${id}`);
          toast.success("Plant deleted");
          setPlants(plants.filter(p => p.plantId !== id));
      } catch(err) { 
        toast.error("Delete failed"); 
      }
  };

  return (
    <div className="max-w-6xl mx-auto mt-10 px-4">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Seller Dashboard</h1>
          <Link to="/add-plant" className="bg-[var(--primary)] text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-800 transition shadow-sm">
             <Plus size={20} /> Add New Plant
          </Link>
      </div>

      {/* Tabs Navigation */}
      <div className="flex gap-6 mb-6 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab("inventory")}
          className={`pb-2 px-2 font-bold flex items-center gap-2 transition ${
            activeTab === "inventory" 
              ? "border-b-4 border-[var(--primary)] text-[var(--primary)]" 
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Leaf size={20} /> Inventory
        </button>
        <button 
          onClick={() => setActiveTab("orders")}
          className={`pb-2 px-2 font-bold flex items-center gap-2 transition ${
            activeTab === "orders" 
              ? "border-b-4 border-[var(--primary)] text-[var(--primary)]" 
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <PackageOpen size={20} /> Received Orders
        </button>
      </div>

      {/* TAB 1: INVENTORY CONTENT */}
      {activeTab === "inventory" && (
        <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-700 uppercase text-sm">
              <tr>
                <th className="p-4">Image</th>
                <th className="p-4">Name</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {plants.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    No plants added yet. Start selling today!
                  </td>
                </tr>
              ) : (
                plants.map(plant => (
                  <tr key={plant.plantId} className="border-b last:border-0 hover:bg-gray-50 transition">
                    <td className="p-4">
                        <img 
                          src={`http://localhost:8080/api/public/plants/image/${plant.image}`} 
                          alt={plant.plantName}
                          className="w-12 h-12 object-cover rounded shadow-sm border"
                          onError={(e) => { e.target.src = "https://via.placeholder.com/150?text=No+Image"; }}
                        />
                    </td>
                    <td className="p-4 font-bold text-gray-800">{plant.plantName}</td>
                    <td className="p-4 text-green-700 font-medium">₹{plant.specialPrice > 0 ? plant.specialPrice : plant.price}</td>
                    <td className="p-4">
                      {plant.quantity > 0 ? (
                        <span className="text-gray-700">{plant.quantity} in stock</span>
                      ) : (
                        <span className="text-red-500 font-bold text-xs">OUT OF STOCK</span>
                      )}
                    </td>
                    <td className="p-4 flex gap-2">
                      <Link 
                        to={`/edit-plant/${plant.plantId}`} 
                        className="text-blue-500 hover:text-blue-700 p-2 rounded hover:bg-blue-50 transition"
                        title="Edit Plant"
                      >
                          <Edit size={18} />
                      </Link>
                      <button 
                        onClick={() => handleDelete(plant.plantId)} 
                        className="text-red-400 hover:text-red-600 p-2 rounded hover:bg-red-50 transition"
                        title="Delete Plant"
                      >
                          <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: ORDERS CONTENT */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-lg shadow border border-dashed border-gray-300">
              <PackageOpen className="mx-auto text-4xl text-gray-300 mb-2" />
              <p className="text-gray-500">No orders received yet.</p>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.orderId} className="bg-white p-6 rounded-lg shadow-md border border-gray-100 hover:shadow-lg transition">
                {/* Order Header */}
                <div className="flex justify-between items-start mb-4 border-b pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-lg text-gray-800">Order #{order.orderId}</h3>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        order.orderStatus === 'DELIVERED' ? 'bg-green-100 text-green-700' : 
                        order.orderStatus === 'SHIPPED' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{order.orderDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 uppercase">Total Revenue</p>
                    <p className="text-xl font-bold text-[var(--primary)]">₹{order.totalAmount}</p>
                  </div>
                </div>

                {/* Order Items List */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-3">Items to Ship</p>
                  <div className="space-y-3">
                    {order.orderItems.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white p-2 rounded border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3">
                           {/* Item Image */}
                           <img 
                              src={`http://localhost:8080/api/public/plants/image/${item.image}`} 
                              alt={item.plantName}
                              className="w-10 h-10 rounded object-cover border"
                              onError={(e) => { e.target.src = "https://via.placeholder.com/50?text=No+Image"; }}
                           />
                           <div>
                             <p className="font-medium text-gray-800 text-sm">{item.plantName}</p>
                             <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                           </div>
                        </div>
                        <span className="font-bold text-gray-700 text-sm">
                          ₹{item.orderedProductPrice * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
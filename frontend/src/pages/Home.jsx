import { Link } from "react-router-dom";
import PlantCard from "../components/PlantCard";
import { ArrowRight, Leaf, ShieldCheck, Truck } from "lucide-react";

const Home = () => {
  
  // --- TEST DATA (Simulating Local System Images) ---
  const featuredPlants = [
    {
      plantId: 101,
      plantName: "Monstera Deliciosa",
      categoryName: "Indoor",
      description: "The famous Swiss Cheese Plant. Adds a tropical feel to any room.",
      price: 1200,
      specialPrice: 999,
      image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=600",
      quantity: 10
    },
    {
      plantId: 102,
      plantName: "Fiddle Leaf Fig",
      categoryName: "Indoor",
      description: "Known for its large, violin-shaped leaves. A true statement piece.",
      price: 2500,
      specialPrice: 0,
      image: "https://images.unsplash.com/photo-1597055181300-e30ba15f02b9?auto=format&fit=crop&q=80&w=600",
      quantity: 5
    },
    {
      plantId: 103,
      plantName: "Snake Plant",
      categoryName: "Succulent",
      description: "Indestructible and air-purifying. Perfect for beginners.",
      price: 450,
      specialPrice: 399,
      image: "https://images.unsplash.com/photo-1599598425947-d352b6183908?auto=format&fit=crop&q=80&w=600",
      quantity: 15
    },
    {
      plantId: 104,
      plantName: "Peace Lily",
      categoryName: "Flowering",
      description: "Elegant white flowers and lush green leaves. Loves shade.",
      price: 600,
      specialPrice: 550,
      image: "https://images.unsplash.com/photo-1593696954577-ab3d39317b97?auto=format&fit=crop&q=80&w=600",
      quantity: 8
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* 1. HERO BANNER */}
      <div className="relative bg-[var(--primary)] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-32 relative z-10 flex flex-col md:flex-row items-center justify-between">
            
            {/* Left Content */}
            <div className="md:w-1/2 space-y-6 text-center md:text-left">
                <div className="inline-block bg-green-800 bg-opacity-30 px-4 py-1 rounded-full text-sm font-semibold mb-2">
                   🌱 The #1 Online Nursery
                </div>
                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                    Bring Nature <br/> Inside Your Home
                </h1>
                <p className="text-lg text-green-100 max-w-lg mx-auto md:mx-0">
                    Discover our handpicked selection of air-purifying plants, succulents, and indoor greens. Fresh from the nursery to your doorstep.
                </p>
                <div className="flex gap-4 justify-center md:justify-start pt-4">
                    <Link to="/shop" className="bg-white text-green-800 px-8 py-3.5 rounded-full font-bold hover:bg-green-50 transition shadow-lg flex items-center gap-2">
                        Shop Now <ArrowRight size={20}/>
                    </Link>
                    <Link to="/register" className="border-2 border-white text-white px-8 py-3.5 rounded-full font-bold hover:bg-white hover:text-green-800 transition">
                        Join Us
                    </Link>
                </div>
            </div>

            {/* Right Image (Hero) */}
            <div className="md:w-1/2 mt-12 md:mt-0 relative">
                <div className="relative z-10 bg-white p-2 rounded-2xl shadow-2xl rotate-3 hover:rotate-0 transition duration-500">
                    <img 
                        src="https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&q=80&w=800" 
                        alt="Hero Plant" 
                        className="rounded-xl w-full max-w-md object-cover"
                    />
                </div>
                {/* Decorative Blob */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-green-400 opacity-20 blur-3xl rounded-full -z-10"></div>
            </div>
        </div>
      </div>

      {/* 2. FEATURES STRIP */}
      <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
              <div className="flex items-center gap-4 justify-center md:justify-start">
                  <div className="bg-green-100 p-3 rounded-full text-green-700"><Truck size={24}/></div>
                  <div>
                      <h4 className="font-bold text-gray-800">Fast Delivery</h4>
                      <p className="text-sm text-gray-500">Shipping within 24 hours</p>
                  </div>
              </div>
              <div className="flex items-center gap-4 justify-center md:justify-start">
                  <div className="bg-green-100 p-3 rounded-full text-green-700"><Leaf size={24}/></div>
                  <div>
                      <h4 className="font-bold text-gray-800">Fresh Plants</h4>
                      <p className="text-sm text-gray-500">Directly from the nursery</p>
                  </div>
              </div>
              <div className="flex items-center gap-4 justify-center md:justify-start">
                  <div className="bg-green-100 p-3 rounded-full text-green-700"><ShieldCheck size={24}/></div>
                  <div>
                      <h4 className="font-bold text-gray-800">Secure Payment</h4>
                      <p className="text-sm text-gray-500">100% Secure Checkout</p>
                  </div>
              </div>
          </div>
      </div>

      {/* 3. FEATURED PRODUCTS SECTION */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
            <span className="text-[var(--primary)] font-bold tracking-wider uppercase text-sm">Best Sellers</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-2">Featured Plants</h2>
            <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
                Explore our most popular plants, loved by thousands of happy customers. 
                Perfect for brightening up your living space.
            </p>
        </div>

        {/* The Grid - Using existing PlantCard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredPlants.map((plant) => (
                <PlantCard key={plant.plantId} plant={plant} />
            ))}
        </div>
        
        <div className="text-center mt-12">
            <Link to="/shop" className="inline-flex items-center gap-2 text-[var(--primary)] font-bold hover:underline text-lg transition">
                View All Plants <ArrowRight size={20}/>
            </Link>
        </div>
      </div>

    </div>
  );
};

export default Home;
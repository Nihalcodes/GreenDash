import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { ArrowLeft, Send, Sparkles, Bot, User } from "lucide-react";

const PlantChat = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { plantId } = useParams();
  const chatEndRef = useRef(null);

  // Retrieve the plant data passed from the details page
  const plant = state?.plant;

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "genie",
      text: `Hello! I am Genie 🧞‍♂️. I see you're looking at the **${plant?.plantName || "plant"}**. Do you have any questions about its care, watering schedule, or benefits?`,
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // If someone navigates here directly without a plant in state, send them back
  useEffect(() => {
    if (!plant) {
      navigate(`/plant/${plantId}`);
    }
  }, [plant, navigate, plantId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInput("");
    setIsTyping(true);

    try {
      // 1. Initialize Gemini API
      const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
      
      // We use gemini-1.5-flash as it is fast and perfect for chatbots
      const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

      // 2. Build the RAG Context + Conversation History
      // We implicitly pass the plant info as a system instruction/context for the model
      const systemContext = `
        You are "Genie", an expert plant care assistant for an e-commerce store called GreenDash.
        The user is currently viewing this specific plant:
        - Name: ${plant.plantName}
        - Category: ${plant.categoryName}
        - Description: ${plant.description}
        
        Answer the user's questions specifically about this plant. Keep answers friendly, concise, and helpful. Use emojis occasionally.
        Do not make up fake prices or inventory, rely only on general botanical knowledge and the description provided.
      `;

      // Combine previous messages for context
      const chatHistory = messages
        .map((m) => `${m.sender === "user" ? "User" : "Genie"}: ${m.text}`)
        .join("\n");

      const prompt = `${systemContext}\n\nChat History:\n${chatHistory}\nUser: ${userMessage}\nGenie:`;

      // 3. Call the API
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      setMessages((prev) => [...prev, { sender: "genie", text: responseText }]);
    } catch (error) {
      console.error("Gemini API Error:", error);
      setMessages((prev) => [
        ...prev,
        { sender: "genie", text: "Oops! My magic connection faded. Please try asking again." },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!plant) return null;

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-600"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="text-emerald-500" size={20} /> Ask Genie
            </h1>
            <p className="text-sm text-gray-500">About {plant.plantName}</p>
          </div>
        </div>
        
        {/* Plant Thumbnail Mini-preview */}
        <div className="hidden sm:flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
            <img 
               src={plant.image?.startsWith("http") ? plant.image : `http://localhost:8080/api/public/plants/image/${plant.image}`} 
               alt={plant.plantName} 
               className="w-10 h-10 object-cover rounded-md"
            />
            <span className="text-sm font-semibold text-gray-700">{plant.plantName}</span>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          {messages.map((msg, index) => (
            <div 
              key={index} 
              className={`flex gap-4 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : ""}`}
            >
              {/* Avatar */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${msg.sender === "user" ? "bg-gray-900 text-white" : "bg-gradient-to-br from-emerald-400 to-green-600 text-white"}`}>
                {msg.sender === "user" ? <User size={20} /> : <Bot size={20} />}
              </div>
              
              {/* Message Bubble */}
              <div className={`p-4 rounded-2xl ${
                msg.sender === "user" 
                  ? "bg-gray-900 text-white rounded-tr-none" 
                  : "bg-white text-gray-800 border border-gray-100 shadow-sm rounded-tl-none"
              }`}>
                {/* Simple markdown parsing for bold text generated by Gemini */}
                <p className="leading-relaxed whitespace-pre-wrap text-[15px]" 
                   dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} 
                />
              </div>
            </div>
          ))}

          {isTyping && (
             <div className="flex gap-4 max-w-[85%]">
               <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 text-white flex items-center justify-center shadow-sm">
                 <Bot size={20} />
               </div>
               <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-none p-5 flex items-center gap-1.5 w-24">
                 <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                 <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                 <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
               </div>
             </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t border-gray-200 p-4">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSendMessage} className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${plant.plantName}...`}
              className="w-full bg-gray-50 border border-gray-300 rounded-full py-4 pl-6 pr-16 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow shadow-sm"
              disabled={isTyping}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isTyping}
              className="absolute right-2 p-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-full transition-colors"
            >
              <Send size={20} className="ml-0.5" />
            </button>
          </form>
          <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
            <Sparkles size={12}/> Genie can make mistakes. Check important plant care facts.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PlantChat;
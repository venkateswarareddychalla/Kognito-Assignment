


import React, { useState, useEffect, useRef } from "react";
import moment from "moment";
import Header from "../components/Header";

const Home = ({ handleLogout }) => {
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    const scrollToBottom = () => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    };
    scrollToBottom();

    // Also scroll when images or layout changes cause reflow
    const observer = new MutationObserver(scrollToBottom);
    if (containerRef.current) {
      observer.observe(containerRef.current, { childList: true, subtree: true });
    }
    return () => observer.disconnect();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const url = "http://localhost:3000/messages";
      const options = {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      };
      const response = await fetch(url, options);
      const data = await response.json();
      const { success, messages } = data;
      if (success) setMessages(messages);
      else console.error("Failed to fetch messages");
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (!prompt.trim()) return;
      const url = "http://localhost:3000/messages";
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ message: prompt }),
      };
      const response = await fetch(url, options);
      await response.json();
      setPrompt("");
      await fetchMessages();
    } catch (error) {
      console.error("Error posting message:", error);
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen flex flex-col">
      <Header handleLogout={handleLogout} />

      <div
      ref={containerRef}
        className="flex-1 overflow-y-auto my-24 p-5 scroll-smooth h-full"
      >
        <div  className="flex flex-col space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-4">
              <h1 className="text-3xl sm:text-4xl flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 text-white bg-blue-500 font-bold rounded-md">
                {msg.name[0].toUpperCase()}
              </h1>
              <div className="bg-gray-800 p-3 rounded-lg w-full max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-semibold capitalize">{msg.name}</h1>
                  <span className="text-gray-500 text-sm">
                    {moment(msg.timestamp).fromNow()}
                  </span>
                </div>
                <p className="text-gray-300 break-words capitalize">
                  {msg.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 left-0 w-full p-4 bg-gray-800 flex gap-2 items-center"
      >
        <input
          onChange={(e) => setPrompt(e.target.value)}
          value={prompt}
          type="text"
          placeholder="Type your message..."
          className="bg-amber-50 flex-1 rounded-md px-3 py-2 text-black text-sm sm:text-base focus:outline-none"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-white text-sm sm:text-base font-medium"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default Home;

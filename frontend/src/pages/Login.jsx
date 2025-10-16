import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login({ handleLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isLogin ? "/login" : "/register";
      const res = await fetch(`http://localhost:3000${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (data.success) {
        const { token } = data;
        localStorage.setItem("token", token);
        handleLogin(token);
        navigate("/");
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="max-w-sm  w-full bg-white p-5 rounded shadow">
        <h2 className="text-center text-xl font-bold mb-3">
          {isLogin ? "Login" : "Register"}
        </h2>
        <form className="flex flex-col space-y-2" onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="border-b-2 w-full p-2 outline-none"
            />
          )}
          <br />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="border-b-2 w-full p-2 outline-none"
          />
          <br />
          {showPassword ? (
            <input
              type="text"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-b-2 w-full p-2 outline-none"
            />
          ) : (
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-b-2 w-full p-2 outline-none"
            />
          )}
          <div className="flex items-center space-x-1 mt-1">
            <input
              onChange={(e) => setShowPassword(prev => !prev)}
              type="checkbox"
              className=""
              id="showPassword"
            />
            <label htmlFor="showPassword" className="">
              Show Password
            </label>
          </div>
          <button
            className="bg-gray-700 h-9 outline-none rounded text-white my-4 cursor-pointer"
            type="submit"
          >
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <p>
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            className="cursor-pointer text-blue-500 underline outline-none"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}

import React from 'react'

const Header = ({handleLogout}) => {
  return (
    <div className=" w-full p-5 flex justify-between items-center border-b border-gray-700 fixed top-0 bg-gray-900 z-10">
        <h1 className="font-bold text-xl text-center">
          Marketing team Collaboration chat
        </h1>
        <button onClick={handleLogout} className="cursor-pointer bg-blue-500 py-1 px-3 rounded-md mr-4">
          Logout
        </button>
      </div>
  )
}

export default Header
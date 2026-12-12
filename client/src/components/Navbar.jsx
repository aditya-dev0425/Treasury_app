
import React from 'react';
import searchIcon from "../assets/search.svg";

const Navbar = () => {
  return (
    <nav className="bg-white shadow-md px-8 py-4">

      <div className="max-w-7xl mx-auto flex justify-between items-center">

        {/* Logo */}
        <a href="/" className="text-2xl font-bold text-purple-700">
          Treasury
        </a>

        {/* search bar */}
       <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-purple-700">
  <label htmlFor="item">
    <img src={searchIcon} alt="search" className="w-5 h-5" />
  </label>
  <input
    type="text"
    id="item"
    name="item"
    placeholder="Search items..."
    className="outline-none"
  />
</div>

        {/* Navigation Links */}
        <div className="flex items-center gap-8">

          <a href="/" className=" text-purple-700 hover:text-blue-600">
            Home
          </a>

          <a href="" className=" text-purple-700 hover:text-blue-600">
            Login
          </a>

          <a
            href="/register"
            className="bg-purple-700 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Register
          </a>

        </div>

      </div>

    </nav>
  );
};

export default Navbar;

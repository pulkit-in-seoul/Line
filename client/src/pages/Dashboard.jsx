import React, { useEffect, useState } from 'react'
import LeftSidebar from '../components/LeftSidebar'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { FaPlus } from "react-icons/fa";
import { FaRegHeart } from "react-icons/fa";
import { CgHome } from "react-icons/cg";
import { IoSearch } from 'react-icons/io5';
import { FiSend } from "react-icons/fi";
import { useSelector } from 'react-redux';
const Dashboard = () => {
  const { user } = useSelector(state => state.user);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    if (!window.visualViewport) return;

    const initialHeight = window.visualViewport.height;

    const handleResize = () => {
      const currentHeight = window.visualViewport.height;
      setIsKeyboardOpen(initialHeight - currentHeight > 150);
    };

    window.visualViewport.addEventListener('resize', handleResize);
    return () => window.visualViewport.removeEventListener('resize', handleResize);
  }, []);
  return (
    <div className='dashboard-container'>
      <div className="container">
        <div className="dashboard-inner-container">
          <div className="top-header">
            <Link to="/create-post">
              <FaPlus />
            </Link>
            <Link to="/" className='logo'>line</Link>
            <Link to="notifications">
              <FaRegHeart />
            </Link>
          </div>
          <LeftSidebar />
          <Outlet />
          {
            !isKeyboardOpen && (
              <div className="bottom-header">
                <Link to="/">
                  <CgHome />
                </Link>
                <Link to="/search">
                  <IoSearch />
                </Link>
                <Link to="/messages">
                  <FiSend />
                </Link>
                <Link className='profile-btn' to={(`/profile/${user._id}`)}>
                  <img src={user?.profileImage} alt="profile" />
                </Link>
              </div>
            )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard

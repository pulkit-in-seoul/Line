import React, { useState } from 'react';
import { serverUrl } from '../App';
import { AiFillHome } from "react-icons/ai";
import { BsSendFill } from "react-icons/bs";
import { IoSearch } from "react-icons/io5";
import { FaCross, FaHeart, FaUserCircle } from "react-icons/fa";
import { FaPlus } from "react-icons/fa6";
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { } from 'react-router-dom';
import { MdLogout } from "react-icons/md";
import axios from 'axios';
import toast from 'react-hot-toast';
import { RxCross2 } from 'react-icons/rx';
import useGetUser from '../hooks/useGetUser';
import Notifications from './Notifications';
const Sidebar = () => {
  const { user } = useSelector(state => state.user);
  const [show, setshow] = useState(false);
  const [search, setSearch] = useState('');
  const [notificationShow, setNotificationShow] = useState(false)
  const [searchData, setSearchData] = useState([])
  const navigate = useNavigate();

  const list = [
    {
      path: "/",
      text: "Home",
      img: <AiFillHome />
    },
    {
      path: "#",
      text: "Serach",
      img: <IoSearch />
    },
    {
      path: "/messages",
      text: "Messages",
      img: <BsSendFill />
    },

    {
      path: "#",
      text: "Notification",
      img: <FaHeart />
    },
    {
      path: '/create-post',
      text: "Create",
      img: <FaPlus />
    }
  ]

  const handleLogout = async () => {
    try {
      const { data } = await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true });
      toast.success(data.message);
      navigate('/login')
    } catch (error) {
      console.log(error.response);
    }
  }
  const handleClick = (text) => {
    if(text == "Search")
        handleShow();
    else if(text == "Notification")
      handleNotficationShow();
   }
  const handleShow = () => {
    setshow(!show)
  }
  const handleNotficationShow = () => {
    setNotificationShow(!notificationShow)
  }
  const handleSearch = async (e) => {
    try {
      let value = e.target.value;
      setSearch(value);
      const { data } = await axios.get(`${serverUrl}/api/user/search?search=${value}`, { withCredentials: true });
      setSearchData(data.users);
    } catch (error) {
      console.log(error.response);

    }
  }

  return (
    <div className='sidebar'>
      <div className="logo">line</div>
      <ul className="list">
        {
          list.map((li, idx) => (
            <Link to={li.path} key={idx} onClick={
              () => handleClick(li.text)} >
              <li>
                <div className='image'>
                  {li.img}
                </div>
                <p>{li.text}</p>
              </li>
            </Link>
          ))
        }
        <button className='profile-btn' onClick={() => navigate(`/profile/${user._id}`)}>
          <img src={user?.profileImage} alt="profile" />
          <span>Profile</span>
        </button>
        <button onClick={handleLogout}>
          <MdLogout />
          <span>Logout</span></button>
      </ul>
      {
        show &&
        <div className="search-wrapper">
          <button className='cross' onClick={handleShow}>
            <RxCross2 />
          </button>
          <h1>Search</h1>
          <div className="search-input-wrapper">
            <input type="text" placeholder='Search' onChange={handleSearch} value={search} />
            <IoSearch />
          </div>
          <div className="search-data">
            {
              searchData.length === 0 ?
                <div className='empty'>No {search ? search : "Search"}</div>
                :
                <div className='search-users'>
                  {
                    search && searchData.map((user) => (
                      <Link key={user._id} className='profile' to={`/profile/${user._id}`}>
                        <div className="image">
                          <img src={user.profileImage} alt="profile image" />
                        </div>
                        <h2>{user.username}</h2>
                      </Link>
                    ))
                  }
                </div>
            }
          </div>
        </div>
      }
      {
        notificationShow &&
        <Notifications handleShow={handleNotficationShow} />
      }
    </div>
  )
}

export default Sidebar
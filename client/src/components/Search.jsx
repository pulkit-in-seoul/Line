import React, { useState } from 'react'
import { serverUrl } from '../App';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { IoSearch } from 'react-icons/io5';
import { RxCross2 } from 'react-icons/rx';
import { Link } from 'react-router-dom';

const Search = ({ handleShow }) => {
  const [search, setSearch] = useState('');
  const [searchData, setSearchData] = useState([])

  const { user } = useSelector(state => state.user);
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
    <div className="search-wrapper">
      <button className='cross' onClick={handleShow}>
        <RxCross2 />
      </button>
      <h1>Search</h1>
      <div className="search-input-wrapper">
        <input type="text" placeholder='Search' onChange={handleSearch} value={search} />
        <IoSearch/>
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
  )
}

export default Search
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { serverUrl } from "../App";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const FollowingModal = ({ data = [], onClose }) => {
  const [search, setSearch] = useState("");
  const { user } = useSelector(state => state.user)
  const filteredData = data.filter((user) =>
    user.username.toLowerCase().includes(search.toLowerCase())
  );
  const navigate = useNavigate();
  const followAndUnFollow = async (id) => {
    try {
      const { data } = await axios.post(`${serverUrl}/api/user/follow-or-unfollow/${id}`, {}, { withCredentials: true });
      if (data?.success)
        toast.success(data?.message);
    } catch (error) {
      console.log(error.response);
      toast.error(error?.response?.data?.message || "Something want wrong")
    }
  }


  return (
    <div className="modalOverlay">
      <div className="modalBox">

        <div className="modalHeader">
          <h2>Following</h2>
          <button className="closeBtn" onClick={onClose}>✕</button>
        </div>

        <div className="searchBox">
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="userList">
          {filteredData.map((followingUser) => (
            <div className="userItem" key={followingUser._id} onClick={() => navigate(`/profile/:${followingUser._id}`)}>
              <div className="left">
                <img src={followingUser.profileImage} alt="" />
                <div className="info">
                  <h4>{followingUser.username}</h4>
                </div>
              </div>
              {followingUser?._id != user._id &&
                <button className="actionBtn"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    followAndUnFollow(followingUser?._id);
                  }}
                >
                  Remove
                </button>
              }
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default FollowingModal;
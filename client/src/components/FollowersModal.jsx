import axios from "axios";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";

const FollowersModal = ({ data = [], onClose }) => {
  const [search, setSearch] = useState("");
  const { user } = useSelector(state => state.user);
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
          <h2>Followers</h2>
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
          {filteredData.map((followerUser) => (
            <div className="userItem" key={followerUser._id} onClick={() => navigate(`/profile/${followerUser._id}`)}>
              <div className="left">
                <img src={followerUser.profileImage} alt="" />
                <div className="info">
                  <h4>{followerUser.username}</h4>
                </div>
              </div>
              {followerUser?._id != user._id && < button className="actionBtn" onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                followAndUnFollow(followerUser?._id);
              }}
              >
                {user.following.includes(followerUser._id) ? "Remove" : "Follow"}
              </button>}
            </div>
          ))}
        </div>

      </div>
    </div >
  );
};

export default FollowersModal;
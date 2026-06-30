import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { serverUrl } from '../App';
import { useSelector } from 'react-redux';
import CommentModel from './CommentModel';
import { FaHeart, FaSpinner } from 'react-icons/fa';
import { MdModeEdit } from "react-icons/md";
import toast from 'react-hot-toast';
import { RxCross2 } from 'react-icons/rx';
import { socket } from '../socket';
import FollowersModal from './FollowersModal';
import FollowingModal from './FollowingModel';

const Profile = () => {
  const { id } = useParams();
  const { user } = useSelector(state => state.user)
  const [expanded, setExpanded] = useState(false);
  const [post, setPost] = useState('');
  const [toggle, setToggle] = useState(false);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [activeTab, setActiveTab] = useState(false);
  const [profileUser, setProfileUser] = useState({
    posts: [],
    followers: [],
    following: [],
    bio: "",
  });
  const navigate = useNavigate();

  const fetchUser = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `${serverUrl}/api/user/${id}/profile`,
        { withCredentials: true }
      );
      setProfileUser(data);
      setFollowers(data.followers);
      setFollowing(data.following);
    } catch (error) {
      console.log(error.response);
    } finally {
      setLoading(false);
    }
  }

  const followAndUnFollow = async () => {
    try {
      const { data } = await axios.post(`${serverUrl}/api/user/follow-or-unfollow/${profileUser?._id}`, {}, { withCredentials: true });
      if (data?.success)
        toast.success(data?.message);
    } catch (error) {
      console.log(error.response);
      toast.error(error?.response?.data?.message || "Something want wrong")

    }
  }

  const handleComment = (post) => {
    setToggle(true);
    setPost(post);
  }

  const handleOffModel = () => {
    setToggle(false);
  }

  const handleMessage = async () => {
    try {
      const { data } = await axios.post(
        `${serverUrl}/api/message/conversation/${profileUser._id}`,
        {},
        { withCredentials: true }
      );
      navigate(`/messages/${profileUser._id}`);
    } catch (error) {
      console.log(error.response);
    }
  };


  const handleLogout = async () => {
    try {
      const { data } = await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true });
      toast.success(data.message);
      navigate('/login')
    } catch (error) {
      console.log(error.response);
    }
  }

  const onClose = () => setActiveTab(false)
  useEffect(() => {
    fetchUser();
  }, [id]);


  if (loading) {
    return (
      <div className='feed-container'>
        <div className="loading-wrapper">
          <FaSpinner className='spinner' />
        </div>
      </div>
    );
  }

  return (
    <div className='feed-container'>
      <div className="profile-inner-container">
        <div className="profile-info-section">
          <div className="top-section">
            <button className="profileImage" onClick={() => setShow(!show)}>
              <img src={profileUser?.profileImage} alt="" />
            </button>
            <div className="info-section">
              <h1 className="userName">{profileUser?.username}</h1>
              <h3 className='name'>{profileUser?.name ? profileUser.name : ""}</h3>
              <div className="line-info">
                <button>
                  <h3>{profileUser?.posts?.length || 0}</h3>
                  <h2>Post</h2>
                </button>
                <button onClick={() => setActiveTab("followers")}>
                  <h3>{followers?.length || 0}</h3>
                  <h2>Followers</h2>
                </button>
                <button onClick={() => setActiveTab("following")}>
                  <h3>{following?.length || 0}</h3>
                  <h2>Following</h2>
                </button>
              </div>
            </div>
          </div>
          <div className='bio-container'>
            <p className="bio" style={{
              display: "-webkit-box",
              WebkitLineClamp: expanded ? "unset" : "4",
              WebkitBoxOrient: "vertical",
              overflow: expanded ? "visible" : "hidden",
            }}>
              {profileUser?.bio}
            </p>
            {profileUser?.bio?.length > 100 && (
              <button
                className="bio-toggle"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Show less" : "Show more"}
              </button>
            )}
          </div>
          {
            user._id == profileUser?._id ?
              <div className="btn-wrapper">
                <button onClick={() => navigate(`/edit-profile/${user._id}`)}>Edit Profile</button>
                <button onClick={handleLogout}>Logout</button>
              </div>
              :
              <div className="btn-wrapper">
                <button onClick={followAndUnFollow}>
                  {
                    (user.following.includes(profileUser._id)) ? "Unfollow" :
                      (user.followers.includes(profileUser._id)) ?
                        "Follow back" : "Follow"
                  }
                </button>
                <button onClick={handleMessage}>Message</button>
              </div>
          }
        </div>

        {profileUser?.posts?.length === 0 ? (
          <div className='empty'>No Posts</div>
        ) : (
          <div className="user-posts-wrapper">
            {profileUser?.posts?.map((post) => (
              <div
                onClick={() => handleComment(post)}
                className='post'
                key={post._id}
              >
                <div className="coverbox">
                  <div className="like-wrapper">
                    <FaHeart />
                    {post?.likes?.length || 0}
                  </div>
                </div>
                <div className="image">
                  <img src={post.image} alt="post" />
                </div>
              </div>
            ))}
          </div>
        )}

        {toggle && (
          <CommentModel post={post} handleOffModel={handleOffModel} />
        )}
        {
          show &&
          <div className='image-model'>
            <button className='cross' onClick={() => setShow(!show)}>
              <RxCross2 />
            </button>
            <div className="image">
              <img src={profileUser.profileImage} alt="" />
            </div>
          </div>
        }
        {

          activeTab &&
          (activeTab == "followers" ? <FollowersModal data={followers} onClose={onClose} /> : <FollowingModal data={following} onClose={onClose} />
          )
        }
      </div>
    </div>
  )
}

export default Profile
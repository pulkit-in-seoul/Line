import React, { useEffect, useState } from 'react'
import { FaBookmark, FaRegBookmark, FaRegHeart } from "react-icons/fa";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { IoIosSend } from "react-icons/io";
import { FiMessageSquare } from "react-icons/fi";
import { CiBookmark } from "react-icons/ci";
import CommentModel from './CommentModel';
import { useDispatch, useSelector } from 'react-redux';
import { FaHeart } from "react-icons/fa";
import axios from 'axios';
import { serverUrl } from '../App';
import toast from 'react-hot-toast';
import { addBookmark, addLiked, removeBookmark, removeLiked } from '../redux/user.slice';
import { socket } from '../socket';
import { Link } from 'react-router-dom';
const Post = ({ post, key, handleComment }) => {

  const { user, myLikes, myBookmarks } = useSelector(state => state.user);
  const [toggle, setToggle] = useState(false);
  const [localLikes, setLocalLikes] = useState(post?.likes || []);
  const [show, setShow] = useState(false);
  const [warning, setWarning] = useState(false)
  const isLiked = localLikes.includes(user?._id);
  const dispatch = useDispatch();


  const handleLikes = async () => {
    try {
      if (!isLiked) {
        setLocalLikes(prev => [...prev, user._id]);
        const { data } = await axios.post(
          `${serverUrl}/api/post/${post._id}/like`,
          {},
          { withCredentials: true }
        );
        if (data?.success) {
          toast.success(data.message);
          dispatch(addLiked(post));
        }
      } else {
        setLocalLikes(prev => prev.filter(id => id !== user._id));
        const { data } = await axios.post(
          `${serverUrl}/api/post/${post._id}/dislike`,
          {},
          { withCredentials: true }
        );
        if (data?.success) {
          toast.success(data.message);
          dispatch(removeLiked(post._id));
        }
      }
    } catch (error) {
      setLocalLikes(post?.likes || []);
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  }
  const handleBookmark = async () => {
    try {
      const { data } = await axios.post(
        `${serverUrl}/api/post/${post._id}/bookmark`,
        {},
        { withCredentials: true }
      );

      if (data.success) {
        toast.success(data.message);
        if (toggle) {
          dispatch(removeBookmark(post._id));
        } else {
          dispatch(addBookmark(post._id));
        }
      }
    } catch (error) {
      console.log(error.response);
      toast.error(error?.response?.data?.message || "Something want wrong")

    }
  };

  const followAndUnFollow = async () => {
    try {
      const { data } = await axios.post(`${serverUrl}/api/user/follow-or-unfollow/${post?.author?._id}`, {}, { withCredentials: true });
      if (data?.success)
        toast.success(data?.message)
    } catch (error) {
      console.log(error.response);
      toast.error(error?.response?.data?.message || "Something want wrong")

    }
  }

  const handleDeletePost = async () => {
    try {
      const { data } = await axios.post(`${serverUrl}/api/post/post/delete/${post._id}`, {}, { withCredentials: true });
      if (data?.success)
        toast.success(data?.message)
    } catch (error) {
      console.log(error?.response);
      toast.warning(error?.response?.data?.message || "Something want wrong")
    }
  }


  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.author?.userName,
          text: post?.caption,
          url: `${window.location.origin}/post/${post?._id}`,
        });
      } catch (error) {
        console.log("Share cancelled", error.response);
      }
    } else {
      // fallback for desktop browsers that don't support Web Share API
      navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`);
      toast.success("Link copied to clipboard!");
    }
  };


  useEffect(() => {
    if (myBookmarks) {
      const isBookmarked = myBookmarks?.some(
        (id) => id.toString() === post._id?.toString()
      );
      setToggle(isBookmarked)
    }
  }, [myBookmarks, post?._id]);
  return (
    <>
      <div className='post-card' key={key}>
        <div className="author-info">
          <Link className="profile" to={`/profile/${post?.author?._id}`}>
            <img src={post?.author?.profileImage} alt="" />
            <h1>{post?.author?.username}</h1>
          </Link>
          <button onClick={() => setShow(!show)}>
            <HiOutlineDotsVertical />
          </button>
          {
            show &&
            <div className="options">
              {user._id == post?.author?._id ?
                <button onClick={handleDeletePost}>Delete post</button>
                :
                <button onClick={followAndUnFollow}>
                  {
                    (user.following.includes(post?.author?._id)) ? "Unfollow" :
                      (user.followers.includes(post?.author?._id)) ?
                        "Follow back" : "follow"
                  }
                </button>
              }
              <button onClick={() => setShow(!show)}>Cancel</button>
            </div>
          }
        </div>
        <div className="post">
          <img src={post?.image} alt="" />
        </div>
        <div className="post-icon">
          <div className="left">
            <div className="btn">
              <button onClick={handleLikes}>
                {isLiked ? <FaHeart color="#ff0000" /> : <FaRegHeart />}
              </button>
              <span>{localLikes.length || 0}</span>
            </div>
            <div className="btn">
              <button onClick={() => handleComment(post)}>
                <FiMessageSquare />
              </button>
              <span>{post.comments.length || 0}</span>
            </div>
            <div className="btn">
              <button onClick={handleShare}>
                <IoIosSend />
              </button>
            </div>
          </div>
          <div className="right">
            <div className="btn">
              <button onClick={handleBookmark}>
                {toggle ? <FaBookmark /> : <FaRegBookmark />}
              </button>
            </div>
          </div>
        </div>
        <h4>
          {post?.caption}
        </h4>
      </div>
    </>
  )
}

export default Post
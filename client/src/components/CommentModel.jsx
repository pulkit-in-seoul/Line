import React, { useEffect, useState } from 'react'
import { FaBookmark, FaHeart, FaRegBookmark, FaRegHeart } from 'react-icons/fa'
import { FiMessageSquare } from 'react-icons/fi'
import { HiOutlineDotsVertical } from 'react-icons/hi'
import { IoIosSend } from 'react-icons/io'
import axios from 'axios';
import { serverUrl } from '../App';
import { RxCross2 } from "react-icons/rx";
import { FaArrowLeft } from "react-icons/fa6";
import toast from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux';
import { ImBin } from "react-icons/im";
import { addBookmark, addLiked, removeBookmark, removeLiked } from '../redux/user.slice'
import { Link } from 'react-router-dom'
import { socket } from '../socket'
const CommentModel = ({ post, handleOffModel }) => {
  const { user, myLikes, myBookmarks } = useSelector(state => state.user);

  const [text, setText] = useState('');
  const [comments, setComments] = useState([]);
  const [loading, setloading] = useState(false)
  const [show, setShow] = useState(false);
  const [toggle, setToggle] = useState(false);
  const [localLikes, setLocalLikes] = useState(post?.likes || []);
  const isLiked = localLikes.includes(user?._id);
  const dispatch = useDispatch();

  const addComment = async () => {
    setloading(true)
    try {
      if (!text) {
        toast.warning("Text is reqiured");
        setloading(false)
        return;
      }
      const { data } = await axios.post(`${serverUrl}/api/post/${post._id}/comment`, { text }, { withCredentials: true });
      if (data.success) {
        toast.success(data.message);
        setComments((prev) => [data.comment, ...prev])
      }
      setText("");
    } catch (error) {
      console.log(error);
    }
    finally {
      setloading(false)
    }
  }

  const fetchComment = async () => {
    try {
      const { data } = await axios.get(`${serverUrl}/api/post/${post._id}/post/comments`, { withCredentials: true })
      if (data.success)
        setComments(data.comments)
    } catch (error) {
      console.log(error.response);
    }
  }
  const handleLikes = async () => {
    try {
      // Optimistic update — API response ka wait nahi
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
      // Rollback on error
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
      toast.warning(error?.response?.data?.message || "Something want wrong")

    }
  };

  const followAndUnFollow = async () => {
    try {
      const { data } = await axios.post(`${serverUrl}/api/user/follow-or-unfollow/${post?.author?._id}`, {}, { withCredentials: true });
      if (data?.success)
        toast.success(data?.message)
    } catch (error) {
      console.log(error.response);
      toast.warning(error?.response?.data?.message || "Something want wrong")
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

  const handleDeleteComment = async (commentId) => {
    try {
      const { data } = await axios.delete(`${serverUrl}/api/post/post/comment/delete/${commentId}`, { withCredentials: true })
      if (data?.success) {
        toast.success(data.message);
        setComments(prev => prev.filter(c => c._id !== commentId));
      }
    } catch (error) {
      console.log(error?.response);
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.author?.username,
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
    fetchComment();
  }, []);


  useEffect(() => {
    const isBookmarked = myBookmarks.some(
      (id) => id.toString() === post._id?.toString()
    );
    setToggle(isBookmarked)
  }, [myBookmarks, post._id]);

  return (
    <>
      <div className="cover-box"></div>
      <div className='comment-pouup-model'>
        <button className='cross' onClick={handleOffModel}>
          <RxCross2 />
        </button>
        <div className='back-btn' onClick={handleOffModel}>
          <FaArrowLeft />
        </div>
        <div className="inner-container">
          <div className="post">
            <img src={post?.image} alt="" />
          </div>
          <div className="right-section">
            <div className="author-info">
              <div className="profile">
                <img src={post?.author?.profileImage} alt="" />
                <h1>{post?.author?.username}</h1>
              </div>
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
            <div className="author-caption">
              <div className="caption-and-profile">
                <img src={post?.author?.profileImage} alt="" />
                <h1>{post?.author?.username}</h1>
                <p>{post?.caption}</p>
              </div>
            </div>
            <div className="comments-section">
              {
                comments.length === 0 ?
                  <div className='empty'>No Comment</div> :
                  comments?.map((comment, id) => (
                    <Link
                      className='comment-box'
                      key={id}
                      to={`/profile/${comment?.author?._id}`}>
                      <div className="profile">
                        <img src={comment?.author?.profileImage} alt="" />
                        <h1>{comment?.author?.username}</h1>

                        {
                          user._id == comment.author._id &&
                            <button className='delete-btn' onClick={(e) => {
                              e.preventDefault();      // Link navigate rokta hai
                              e.stopPropagation();     //  Event upar nahi jaata
                              handleDeleteComment(comment._id);
                            }}>
                              <ImBin />
                            </button>
                        }
                      </div>
                      <h3>{comment?.text}</h3>
                    </Link>
                  ))
              }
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
                  <button>
                    <FiMessageSquare />
                  </button>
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
            <div className="input-wrapper">
              <textarea placeholder='Add a comment' className='comment-input-box' value={text} onChange={(e) => setText(e.target.value)}></textarea>
              <button
                onClick={addComment} disabled={loading} style={loading ? { cursor: "not-allowed" } : {}}>Post</button>
            </div>
          </div>
        </div>
      </div >
    </>

  )
}

export default CommentModel
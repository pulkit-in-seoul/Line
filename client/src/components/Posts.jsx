import React, { useState } from 'react'
import { HiOutlineDotsVertical } from "react-icons/hi"
import { useSelector } from 'react-redux'
import Post from './Post';
import CommentModel from './CommentModel';

const Posts = ({ posts }) => {
  const [toggle, setToggle] = useState(false);
  const [post, setPost] = useState('');

  const handleComment = (post) => {
    setToggle(true);
    setPost(post)
  }

  const handleOffModel = () => {
    setToggle(false)
  }
  

  return (
    <div className="post-card-wrapper">
      <div className="posts-wrapper">
        {
          posts.length === 0 ?
          <div className='empty'>No posts</div>
        :
        posts.map((post, key) => (
          <Post post={post} key={key} handleComment={handleComment} />
        ))
        
        }
      </div>
      {toggle && <CommentModel post={post} handleOffModel={handleOffModel} />}
    </div>

  )
}

export default Posts
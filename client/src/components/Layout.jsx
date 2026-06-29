import React, { useEffect } from 'react'
import Posts from './Posts'
import { useDispatch, useSelector } from 'react-redux';
import { socket } from '../socket';
import { addNewPost, removePost } from '../redux/user.slice';
import RightSideBar from '../components/RightSideBar'

const Layout = () => {
  const { posts } = useSelector(state => state.user);
  const dispatch = useDispatch();

  useEffect(() => {
    socket.on('post-created', (post) => {
      console.log(post);
      dispatch(addNewPost(post));
    });
    socket.on('delete-post', (postId) => {
      dispatch(removePost(postId));
    })
    return () => {
      // socket.off('post-created');
      socket.off('delete-post');
    };

  }, [dispatch]);

  return (
    <div className="feed-container">
      <div className="feed-inner-container">
        <Posts posts={posts} />
        <RightSideBar/>
      </div>
    </div>
  )
}

export default Layout
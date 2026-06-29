import React, { useEffect } from 'react'
import { useDispatch, useSelector } from "react-redux";
import axios from 'axios';
import { serverUrl } from '../App';
import { setPosts, setUserPosts } from '../redux/user.slice.js'

const useGetUserPosts = () => {
  const { user } = useSelector(state => state.user)
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await axios.get(`${serverUrl}/api/post/user/posts`, { withCredentials: true });
        if (data?.success)
          dispatch(setUserPosts(data?.posts));
      } catch (error) {
        console.log(error.response);
      }
    }
    fetchPosts();
  }, [dispatch, user])
}

export default useGetUserPosts;
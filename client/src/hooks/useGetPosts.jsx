import React, { useEffect } from 'react'
import { useDispatch, useSelector } from "react-redux";
import axios from 'axios';
import { serverUrl } from '../App';
import { setPosts } from '../redux/user.slice.js'

const useGetPosts = () => {
  const { user } = useSelector(state => state.user)
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await axios.get(`${serverUrl}/api/post/posts`, { withCredentials: true });
        if(data?.success)
        dispatch(setPosts(data?.posts));
      } catch (error) {
        console.log(error.response);
      }
    }
    fetchPosts();
  }, [dispatch])
}

export default useGetPosts;
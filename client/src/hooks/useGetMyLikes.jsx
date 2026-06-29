import React, { useEffect } from 'react'
import { useDispatch, useSelector } from "react-redux";
import axios from 'axios';
import { serverUrl } from '../App';
import { setMyLikes } from '../redux/user.slice.js'

const useGetMyLikes = () => {
  const { user } = useSelector(state => state.user)
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchLikedPosts = async () => {
      try {
        const { data } = await axios.get(`${serverUrl}/api/post/my-likes`, { withCredentials: true });
        dispatch(setMyLikes(data));
      } catch (error) {
        console.log(error.response);
      }
    }
    fetchLikedPosts();
  }, [dispatch, user])
}

export default useGetMyLikes;
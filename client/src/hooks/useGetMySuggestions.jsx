import React, { useEffect } from 'react'
import { useDispatch, useSelector } from "react-redux";
import axios from 'axios';
import { serverUrl } from '../App';
import { setMySuggestion } from '../redux/user.slice.js'

const useGetMySuggestions = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await axios.get(`${serverUrl}/api/user/my-suggestions`, { withCredentials: true });
        if (data?.success)
          dispatch(setMySuggestion(data.users));
      } catch (error) {
        console.log(error.response);
      }
    }
    fetchPosts();
  }, [dispatch])
}

export default useGetMySuggestions;
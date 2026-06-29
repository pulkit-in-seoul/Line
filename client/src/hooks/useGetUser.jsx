import React, { useEffect } from 'react'
import { useDispatch } from "react-redux";
import axios from 'axios';
import { serverUrl } from '../App';
import { setuser } from '../redux/user.slice.js'

const useGetUser = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await axios.get(`${serverUrl}/api/user/user`, { withCredentials: true });
        dispatch(setuser(data));
      } catch (error) {
        dispatch(setuser())
        console.log(error.response);
      }
    }
    fetchUser();
  }, [dispatch])
}

export default useGetUser
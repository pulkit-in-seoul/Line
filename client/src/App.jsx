import { Outlet } from 'react-router-dom';
import './styles/index.scss';
import React from 'react';
import useGetUser from './hooks/useGetUser';
import { Toaster } from 'react-hot-toast';
import useGetPosts from './hooks/useGetPosts';
import useGetUserPosts from './hooks/useGetUserPosts';
import useGetMyLikes from './hooks/useGetMyLikes';
import { useEffect } from 'react';
import { io } from "socket.io-client";
import { socket } from './socket.js';
import { useSelector } from 'react-redux';
import useGetMySuggestions from './hooks/useGetMySuggestions.jsx';

export const serverUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
const App = () => {
  const { user } = useSelector(state => state.user)
  useGetUser();
  useGetPosts();
  useGetUserPosts();
  useGetMyLikes();
  useGetMySuggestions();
  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      console.log("Connected:", socket.id);
    });

    return () => {
      socket.off("connect");
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (user?._id) {
      socket.emit("identity", { userId: user._id });
    }
  }, [user?._id]);

  return (
    <>
      <Outlet />
      <Toaster />
    </>
  )
}

export default App;

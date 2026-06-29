import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Outlet } from "react-router-dom";
import { HashLoader } from 'react-spinners'

const Protected = () => {
  const { user, loading } = useSelector((state => state.user));

  if (loading) {
    return (
      <div className="spinner">
        line
      </div>
    );
  }

  return (
    user ? <Outlet /> : <Navigate to="/login" replace />
  )
}

export default Protected
import React from 'react'
import LeftSidebar from '../components/LeftSidebar'
import { Outlet } from 'react-router-dom'

const Dashboard = () => {
  return (
    <div className='dashboard-container'>
      <div className="container">
        <div className="dashboard-inner-container">
          <LeftSidebar />
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
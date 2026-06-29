import React from 'react'
import { useSelector } from 'react-redux';


const RightSideBar = () => {
  const { user, mySuggestions } = useSelector(state => state.user)
  const followAndUnFollow = async (id) => {
    try {
      const { data } = await axios.post(`${serverUrl}/api/user/follow-or-unfollow/${id}`, {}, { withCredentials: true });
      if (data?.success)
        toast.success(data?.message);
    } catch (error) {
      console.log(error.response);
      toast.error(error?.response?.data?.message || "Something want wrong")
    }
  }
  
  return (
    <div className='right-sidebar'>
      <div className="suggestedPage">

        {/* Header */}
        <div className="topBar">
          <div className="userBox">
            <div className="avatar small">
              <img src={user?.profileImage} alt="" />
            </div>
            <div>
              <p className="username">{user.username}</p>
              <span className="name">{user.name}</span>
            </div>
          </div>
          <button className="switchBtn">Switch</button>
        </div>

        {/* Suggested Title */}
        <div className="suggestedHeader">
          <span>Suggested for you</span>
          <button>See all</button>
        </div>

        {/* List */}
        <div className="list">
          {mySuggestions.map((item) => (
            <div className="row" key={item.id}>
              <div className="left">
                <img src={item.profileImage} alt="" className="avatar" />
                <div className="info">
                  <p className="username">{item.username}</p>
                </div>
              </div>

              <button className="followBtn" onClick={() => followAndUnFollow(item._id)}>
                {user.following.includes(item._id) ? "Unfollow":"Follow"}
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="footer">
          About · Help · Press · API · Jobs · Privacy · Terms
        </div>
      </div>
    </div>
  )
}

export default RightSideBar


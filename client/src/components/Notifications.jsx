import React, { useState } from "react";
import { RxCross2 } from "react-icons/rx";

const tabs = ["All", "People you follow", "Comments", "Follows"];

const notificationsData = [
  {
    type: "like",
    users: "autmnstar_, 13_mrzv_ and 2,308 others",
    text: "liked your comment: Jk and v and jimin",
    time: "48m",
    image: "https://i.pravatar.cc/40?img=1",
  },
  {
    type: "story",
    users: "nav.kaur2013",
    text: "liked your story.",
    time: "2h",
    image: "https://i.pravatar.cc/40?img=2",
  },
  {
    type: "story",
    users: "nav.kaur2013",
    text: "liked your story.",
    time: "2h",
    image: "https://i.pravatar.cc/40?img=3",
  },
];

const Notifications = ({handleShow}) => {
  const [activeTab, setActiveTab] = useState("All");

  return (
    <div className="notifContainer">
      {/* Header */}
      <div className="notifHeader">
        <h2>Notifications</h2>
        <span className="closeBtn" onClick={handleShow}>
            <RxCross2 />
        </span>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "tab active" : "tab"}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Follow Requests */}
      <div className="followRequest">
        <div className="left">
          <img src="https://i.pravatar.cc/40?img=5" alt="" />
          <div>
            <p className="title">Follow requests</p>
            <span className="sub">yk.itz.maria + 9 others</span>
          </div>
        </div>
        <div className="right">›</div>
      </div>

      {/* Notifications List */}
      <div className="notifList">
        <p className="today">Today</p>

        {notificationsData.map((item, index) => (
          <div className="notifItem" key={index}>
            <img src={item.image} alt="" />

            <div className="content">
              <p>
                <span>{item.users}</span> {item.text}
              </p>
              <span className="time">{item.time}</span>
            </div>

            <div className="thumb"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
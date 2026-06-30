import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { serverUrl } from '../App'
import toast from 'react-hot-toast';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { CiSquarePlus } from "react-icons/ci";
import { BeatLoader } from 'react-spinners';
import { addNewPost } from '../redux/user.slice';
import { socket } from '../socket';
const CreatePost = () => {
  const { user } = useSelector(state => state.user);
  const [caption, setCaption] = useState('')
  const [backendImage, setBackendImage] = useState('');
  const [frontendImage, setFrontendImage] = useState('');
  const [loading, setloading] = useState(false);

  const navigate = useNavigate();

  const handleBack = () => {
    setBackendImage('');
    setFrontendImage('')
  }


  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBackendImage(file);
    setFrontendImage(URL.createObjectURL(file));
  }

  const handlePost = async () => {
    setloading(true);
    if (!backendImage) {
      toast.warning("Image is Required");
      setloading(false)
      return;
    }
    try {
      const formData = new FormData();
      formData.append("caption", caption);
      formData.append("image", backendImage);

      const { data } = await axios.post(
        `${serverUrl}/api/post/add-post`,
        formData,
        { withCredentials: true }
      );
      if (data?.success) {
        toast.success(data?.message);
        setBackendImage('');
        setCaption('');
        setFrontendImage('')
      }
    } catch (error) {
      console.log(error.response);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
    finally {
      setloading(false)
    }
  }

  return (
    <div className='feed-container'>
      <div className="feed-inner-container">
        <div className="post-inner-container">
          <div className="modal">
            {frontendImage ?
              <div className='post-image'>
                <button className="back-btn" onClick={handleBack}>
                  <FaArrowLeft />
                </button>
                <img src={frontendImage} alt="" />
              </div> :
              <div className="card">
                <div className="header">
                  Create new post
                </div>

                <div className="upload-area">

                  <div className="icon">
                    <svg width="70" height="70" viewBox="0 0 24 24" fill="none">
                      <path d="M4 16V4h16v12" stroke="white" stroke-width="1.5" />
                      <path d="M4 20h16" stroke="white" stroke-width="1.5" />
                      <path d="M9 13l3-3 3 3" stroke="white" stroke-width="1.5" />
                      <path d="M12 10v8" stroke="white" stroke-width="1.5" />
                    </svg>
                  </div>

                  <p className="text">Drag photos and videos here</p>

                  <label className="btn">
                    Select from computer
                    <input type="file" hidden onChange={handleImage} />
                  </label>

                </div>

              </div>
            }
            <div className="create-section">
              <div className="add-post-on-phone-screen">
                <div className="header">
                  Create new post
                </div>
                {!frontendImage ? <>
                  <p className='pera'>Add Post</p>
                  <label className="btn">
                    <CiSquarePlus />
                    <input type="file" hidden onChange={handleImage} />
                  </label>
                </> :
                  <div className='image'>
                    <img src={frontendImage} alt="" />
                  </div>}
              </div>
              <div className="profile">
                <img src={user?.profileImage} alt="" />
                <h1>{user?.username}</h1>
              </div>
              <div className="caption-wrapper">
                <textarea className='caption' placeholder='Enter caption' value={caption} onChange={(e) => setCaption(e.target.value)} ></textarea>
              </div>
              <button onClick={handlePost} className='postBtn' style={loading ?
                { cursor: "not-allowed" } : {}
              } disabled={loading}>
                {loading ? <BeatLoader width={50} /> : "Post"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div >
  )
}

export default CreatePost
import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { serverUrl } from '../App';
import axios from 'axios'
import toast from "react-hot-toast";
import { CiSquarePlus } from "react-icons/ci";
import { MdModeEdit } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { BeatLoader } from 'react-spinners';
import { setuser } from "../redux/user.slice";
const GENDERS = ["Male", "Female", "Other"];

const EditProfile = () => {
  const { user } = useSelector(state => state.user);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    username: "",
    bio: "",
    website: "",
    email: "",
    phone: "",
    gender: "",
    profileImage: "",
  });

  const [avatar, setAvatar] = useState(null);
  const [saved, setSaved] = useState(false);
  const [backendImage, setBackendImage] = useState('')
  const charLimit = 150;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBackendImage(file);
    setAvatar(URL.createObjectURL(file));
  }

  const handleSave = async () => {
    try {
      setSaved(true);
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("username", form.username);
      formData.append("email", form.email);
      formData.append("gender", form.gender);
      formData.append("bio", form.bio);
      formData.append("mobile", form.phone);
      if (backendImage) formData.append("image", backendImage);

      const { data } = await axios.post(
        `${serverUrl}/api/user/profile/edit`,
        formData,
        {
          withCredentials: true,
        }
      );
      toast.success(data.message);
      dispatch(setuser(data.user))
    } catch (error) {
      console.log(error.response);
    } finally {
      setSaved(false);
    }
  };

  useEffect(() => {
    setForm(user);
    if (user?.profileImage) {
      setAvatar(user?.profileImage);
    }
  }, [user]);


  return (
    <div className="ep-page">
      <div className="ep-inner">

        {/* ── Header ── */}
        <header className="ep-header">
          <button className="ep-header__back" aria-label="Go back" onClick={() => navigate(`/profile/${user._id}`)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <h1 className="ep-header__title">Edit Profile</h1>
          <button className="ep-header__save" onClick={handleSave} disabled={saved}>
            {saved ? <BeatLoader width={50} color="#fff" /> : "Save"}
          </button>
        </header>

        {/* ── Avatar ── */}
        <div className="avatar-wrapper">
          <div className="avatar">
            <div className="coverbox">
              <label className="btn">
                <MdModeEdit />
                <input type="file" hidden onChange={handleAvatar} />
              </label>
            </div>
            <img src={avatar} alt="" />
          </div>
        </div>
        {/* ── Form Fields ── */}
        <div className="ep-form">

          {/* Name */}
          <div className={`ep-field`}>
            <label className="ep-field__label">Name</label>
            <input className="ep-field__input" name="name"
              value={form.name} onChange={handleChange}
              placeholder="Your full name" maxLength={50} />
          </div>

          {/* Username */}
          <div className={`ep-field`}>
            <label className="ep-field__label">Username</label>
            <div className="ep-field__input-wrap">
              <span className="ep-field__prefix">@</span>
              <input className="ep-field__input ep-field__input--prefixed"
                name="username" value={form.username}
                onChange={handleChange} placeholder="username" />
            </div>
          </div>

          {/* Bio */}
          <div className="ep-field ">
            <label className="ep-field__label">Bio</label>
            <textarea className="ep-field__textarea" name="bio"
              value={form.bio} onChange={handleChange}
              rows={4} placeholder="Tell people about yourself…" maxLength={charLimit} />
            <div className="ep-field__counter">
              <span className={form.bio.length > charLimit ? "ep-field__counter--over" : ""}>
                {form.bio.length}
              </span>/{charLimit}
            </div>
          </div>

          {/* Website */}
          <div className={`ep-field `}>
            <label className="ep-field__label">Website</label>
            <input className="ep-field__input" name="website"
              value={form.website} onChange={handleChange}
              placeholder="https://yoursite.com" type="url" />
          </div>

          <div className="ep-divider" />

          {/* Email */}
          <div className="ep-field">
            <label className="ep-field__label">Email</label>
            <input className="ep-field__input" name="email"
              value={form.email} onChange={handleChange}
              placeholder="email@example.com" type="email" />
          </div>

          {/* Phone */}
          <div className="ep-field">
            <label className="ep-field__label">Phone</label>
            <input className="ep-field__input" name="phone"
              value={form.phone} onChange={handleChange}
              placeholder="+91 00000 00000" type="tel" />
          </div>

          {/* Gender */}
          <div className="ep-field">
            <label className="ep-field__label">Gender</label>
            <div className="ep-gender-select" onClick={() => setShowGenderDrop(p => !p)}>
              <span>{form.gender}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                className={`ep-gender-select__arrow `}>
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="ep-dropdown">
              {GENDERS.map(g => (
                <button key={g} className={`ep-dropdown__item ${form.gender === g ? "ep-dropdown__item--active" : ""}`}
                  onClick={() => setForm(p => ({ ...p, gender: g }))}>
                  {g}
                  {form.gender === g && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.2"
                        strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="ep-divider" />

          {/* Danger zone */}
          <div className="ep-links">
            <button className="ep-links__item" onClick={() => navigate('/forgot-password')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Change password
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="ep-links__chevron">
                <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <button className="ep-links__item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Linked accounts
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="ep-links__chevron">
                <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <button className="ep-links__item ep-links__item--danger">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Delete account
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="ep-links__chevron">
                <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

        </div>

        {/* ── Save Button (bottom) ── */}
        <div className="ep-save-bar">
          <button className={`ep-save-btn ${saved ? "ep-save-btn--saved" : ""}`}
            onClick={handleSave} disabled={saved}>
            {saved ? <BeatLoader width={50} /> : "Save Changes"}
          </button>
        </div>

      </div>
    </div >
  );
}

export default EditProfile;
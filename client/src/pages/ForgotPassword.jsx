import React, { useEffect, useState } from "react";
import { FaEye, FaEyeSlash, FaArrowLeft } from "react-icons/fa";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { BarLoader, HashLoader } from "react-spinners";
import { serverUrl } from "../App";
import toast from "react-hot-toast";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [newpassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [toggle1, setToggle1] = useState(false);
  const [toggle2, setToggle2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const sendOtp = async () => {
    setLoading(true);
    try {
      let result = await axios.post(
        `${serverUrl}/api/auth/send-otp`,
        {
          email,
        },
        { withCredentials: true },
      );
      setLoading(false);
      toast.success(result.data.message);
      setStep(2);
    } catch (error) {
      setLoading(false);
      console.log(error.response);
      toast.error(error?.response?.data?.message);
    }
  };
  const verifyOtp = async () => {
    setLoading(true);
    try {
      let result = await axios.post(
        `${serverUrl}/api/auth/verify-otp`,
        {
          email,
          otp,
        },
        { withCredentials: true },
      );
      setLoading(false);
      toast.success(result.data.message);
      setStep(3);
    } catch (error) {
      setLoading(false);
      console.log(error.response);
      toast.error(error?.response?.data?.message);
    }
  };
  const changePassword = async () => {
    setLoading(true);
    if (confirmPassword != newpassword) {
      setLoading(false);
      toast.error("Password is incorrect");
      return null;
    }
    try {
      let result = await axios.post(
        `${serverUrl}/api/auth/reset-password`,
        {
          email,
          newpassword,
        },
        { withCredentials: true },
      );
      setLoading(false);
      toast.success(result.data.message);
      navigate("/login");
    } catch (error) {
      setLoading(false);
      console.log(error.response);
      toast.error(error?.response?.data?.message);
    }
  };
  return (
    <div className="auth-container">
      <div className="container">
        <div className="register-container">
          <div className="form">
            <div className="form-top-section">
              <Link to="/login">
                <FaArrowLeft />
              </Link>
              <h2>Forgot Password</h2>
            </div>
            {step == 1 && (
              <>
                <div className="input-wrapper">
                  <input
                    type="email"
                    placeholder="Enter email "
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                  />
                </div>
                <button
                  className={loading ? "register-btn loader" : "register-btn"}
                  onClick={sendOtp}
                  disabled={loading}
                >
                  {loading ? (
                    <BarLoader color="#000" loading={loading} />
                  ) : (
                    "Send Otp"
                  )}
                </button>
              </>
            )}
            {step == 2 && (
              <>
                <div className="input-wrapper">
                  <input
                    type="number"
                    placeholder="Enter otp"
                    onChange={(e) => setOtp(e.target.value)}
                    value={otp}
                  />
                </div>
                <button
                  className={loading ? "register-btn loader" : "register-btn"}
                  onClick={verifyOtp}
                  disabled={loading}
                >
                  {loading ? (
                    <BarLoader color="#000" loading={loading} />
                  ) : (
                    "Verify Otp"
                  )}
                </button>
              </>
            )}
            {step == 3 && (
              <>
                <div className="input-wrapper">
                  <input
                    type={toggle1 ? "text" : "password"}
                    placeholder="Enter New Password "
                    onChange={(e) => setNewPassword(e.target.value)}
                    value={newpassword}
                  />
                  <button onClick={() => setToggle1(!toggle1)}>
                    {toggle1 ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                <div className="input-wrapper">
                  <input
                    type={toggle2 ? "text" : "password"}
                    placeholder="Enter Confirm Password "
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    value={confirmPassword}
                  />
                  <button onClick={() => setToggle2(!toggle2)}>
                    {toggle2 ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                <button
                  className={loading ? "register-btn loader" : "register-btn"}
                  onClick={changePassword}
                  disabled={loading}
                >
                  {loading ? (
                    <BarLoader color="#000" loading={loading} />
                  ) : (
                    "Forgot Password"
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

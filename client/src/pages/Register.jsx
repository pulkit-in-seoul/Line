import React, { useState } from 'react'
import { serverUrl } from '../App';
import { useNavigate } from 'react-router-dom';
import { setuser } from '../redux/user.slice';

import { IoEye } from "react-icons/io5";
import { IoMdEyeOff } from "react-icons/io";
import axios from 'axios';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [toggle, setToggle] = useState(false)
  const [error, setError] = useState({})

  const navigator = useNavigate();
  const dispatch = useDispatch();

  const handleUsername = (value) => {
    setUsername(value);
    setError({ ...error, usernameError: "" })
  }


  const handleEmail = (value) => {
    setEmail(value);
    setError({ ...error, emailError: "" })
  }

  const handlePassword = (value) => {
    setPassword(value);
    setError({ ...error, passwordError: "" })
  }

  const handleSignUp = async () => {

    try {
      let errors = {
        usernameError: "",
        passwordError: "",
        emailError: "",
      }
      if (!username) errors.usernameError = "Username is required";
      if (!email) errors.emailError = "Email is required";
      if (!password) errors.passwordError = "Password is required";

      setError(errors);
      if (errors.usernameError || errors.passwordError)
        return

      const { data } = await axios.post(`${serverUrl}/api/auth/register`, { email, username, password }, { withCredentials: true });
      dispatch(setuser(data.user));
      toast.success(data.message);
      navigator('/');
    } catch (error) {
      console.log(error.response.data);
      toast.error(error?.response?.data?.message)
    }
  }




  return (
    <div className="auth-container">
      <div className='container'>
        <div className="register-container">
          <div className="form">
            <h1 className="logo">line</h1>
            <div>
              <div className="input-wrapper">
                <input type="text" onChange={(e) => handleUsername(e.target.value)} value={username} placeholder='Enter Username' />
                {error.usernameError && <p> {error?.usernameError}</p>}
              </div>
              <div className="input-wrapper">
                <input
                  type="email"
                  onChange={(e) => handleEmail(e.target.value)} value={email} placeholder='Enter Email' />
                {error.emailError && <p> {error?.emailError}</p>}
              </div>

              <div className="input-wrapper">
                <input
                  type={toggle ? "text" : "password"}
                  onChange={(e) => handlePassword(e.target.value)} value={password} placeholder='Enter Password' />
                {error.passwordError && <p> {error?.passwordError}</p>}
                <button onClick={() => setToggle(!toggle)}>
                  {toggle ? <IoMdEyeOff /> : <IoEye />}
                </button>
              </div>
              <button className='register-btn' onClick={handleSignUp}>Sign up</button>
              <hr />
              <button className='register-btn' onClick={() => navigator('/login')}>login</button>
            </div>
          </div>
        </div >
      </div >
    </div>
  )

}

export default Register
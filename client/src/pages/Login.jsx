import React, { useEffect, useState } from 'react'
import { serverUrl } from '../App';
import { IoMdEyeOff } from 'react-icons/io';
import { IoEye } from 'react-icons/io5';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { setuser } from '../redux/user.slice';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [toggle, setToggle] = useState(false)
  const [error, setError] = useState({});
  const navigator = useNavigate();
  const dispatch = useDispatch();

  const handleIdentifier = (value) => {
    setIdentifier(value);
    setError({ ...error, usernameError: "" })
  }

  const handlePassword = (value) => {
    setPassword(value);
    setError({ ...error, passwordError: "" })
  }


  const handleLogin = async () => {
    try {
      let errors = {
        usernameError: "",
        passwordError: ""
      }
      if (!identifier) errors.usernameError = "This field is required";
      if (!password) errors.passwordError = "Password is required";

      setError(errors);
      if (errors.usernameError || errors.passwordError)
        return

      const { data } = await axios.post(`${serverUrl}/api/auth/login`, { identifier, password }, { withCredentials: true });
      dispatch(setuser(data?.user));
      toast.success(data?.message);
      navigator('/');
    } catch (error) {
      toast.error(error?.response?.data?.message);
      console.log(error.response.data);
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
                <input type="text" onChange={(e) => handleIdentifier(e.target.value)} value={identifier} placeholder='Enter Username or email' />
                {error.usernameError && <p> {error?.usernameError}</p>}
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
              <Link to="/forgot-password" className="forgot-btn">Forgot password?</Link>

              <button className='register-btn' onClick={handleLogin}>login</button>
              <hr />
              <button className='register-btn' onClick={() => navigator('/register')}>create an account</button>
            </div>
          </div>
        </div >
      </div >
    </div>
  )
}

export default Login
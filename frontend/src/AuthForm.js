import React, { useEffect, useState, useMemo} from 'react';
import './AuthForm.css';
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ fname: '', lname: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Auto-dismiss messages after 5 seconds
    useEffect(() => {
      if (message) {
        const timer = setTimeout(() => {
          setMessage("");
        }, 5000);
        return () => clearTimeout(timer);
      }
    }, [message]);
  
    useEffect(() => {
      if (error) {
        const timer = setTimeout(() => {
          setError("");
        }, 5000);
        return () => clearTimeout(timer);
      }
    }, [error]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      console.log("Logging in with:", formData.email, formData.password);
      setLoading(true);
      try {
        const res = await api.post("/login/", {
          email: formData.email,
          password: formData.password
        });
        setMessage("Login successful");
        localStorage.setItem('session', formData.email);
        window.location.reload(false);
        //fetchProducts();
      } catch (err) {
        console.log("Error in login user:", err);
        setError("Login failed");
      }
      setLoading(false);
    } else {
      setLoading(true);
      if (formData.password !== formData.confirmPassword) {
        alert("Passwords do not match!");
        return;
      }
      const res = await api.post("/register/", {
          email: formData.email,
          password: formData.password,
          fname: formData.fname,
          lname: formData.lname
        });
      
      console.log("Registering with:", formData.email);
      setMessage("Registration successful");
      window.location.reload(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="form-card">
        <h2>{isLogin ? 'Login' : 'Register'}</h2>
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
            <div>
              <input className="input-box" type="text" name="fname" placeholder="First Name" onChange={handleChange} required />
            </div>
            <div>
              <input className="input-box" type="text" name="lname" placeholder="Last Name" onChange={handleChange} required />
            </div>
           </>
          )}
          <div>
            <input className="input-box" type="email" name="email" placeholder="Email" onChange={handleChange} required/>
          </div>
          <div>
            <input className="input-box" type="password" name="password" placeholder="Password" onChange={handleChange} required/>
          </div>
          
          {!isLogin && (
              <div>
                <input className="input-box" type="password" name="confirmPassword" placeholder="Confirm Password" onChange={handleChange} required />
              </div>
          )}
          <div><button type="submit">{isLogin ? 'Login' : 'Sign Up'}</button></div>
        </form>
          {message && <div className="success-msg">{message}</div>}
          {error && <div className="error-msg">{error}</div>}
        <p onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "Need an account? Register" : "Already have an account? Login"}
        </p>
      </div>
    </div>
  );
};

export default AuthForm;

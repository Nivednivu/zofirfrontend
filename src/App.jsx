import { useState } from "react";
import "./App.css";

function App() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors({...errors, profileImage: "Please select an image file"});
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setErrors({...errors, profileImage: "File size should be less than 5MB"});
        return;
      }
      
      setProfileImage(file);
      setErrors({...errors, profileImage: ""});
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email";
    }
    
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    if (isRegister && !profileImage) {
      newErrors.profileImage = "Profile image is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('password', password);
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }

      const res = await fetch("http://localhost:5000/register", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      if (data.success) {
        alert("Registration Successful!");
        setIsRegister(false);
        setEmail("");
        setPassword("");
        setProfileImage(null);
        setPreviewImage("");
        setErrors({});
      } else {
        alert(data.message || "Registration Failed");
      }
    } catch (error) {
      alert("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (data.success) {
        alert("Login Successful");
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = "/success";
      } else {
        alert(data.message || "Login Failed");
      }
    } catch (error) {
      alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>
        
        <button 
          className="toggle-btn"
          onClick={() => {
            setIsRegister(!isRegister);
            setErrors({});
          }}
        >
          {isRegister ? "Already have an account? Login" : "Need an account? Register"}
        </button>
        
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => {
              setEmail(e.target.value);
              setErrors({...errors, email: ""});
            }}
            className={errors.email ? "error" : ""}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={e => {
              setPassword(e.target.value);
              setErrors({...errors, password: ""});
            }}
            className={errors.password ? "error" : ""}
          />
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>

        {isRegister && (
          <div className="form-group">
            <label>Profile Image</label>
            <div className="file-upload">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                id="file-input"
              />
              <label htmlFor="file-input" className="file-label">
                Choose Image
              </label>
              <span className="file-info">
                {profileImage ? profileImage.name : "No file chosen"}
              </span>
            </div>
            
            {previewImage && (
              <div className="image-preview">
                <img 
                  src={previewImage} 
                  alt="Preview" 
                />
              </div>
            )}
            
            {errors.profileImage && (
              <span className="error-text">{errors.profileImage}</span>
            )}
          </div>
        )}

        <button 
          className="submit-btn"
          onClick={isRegister ? handleRegister : handleLogin}
          disabled={loading}
        >
          {loading ? "Processing..." : (isRegister ? "Register" : "Login")}
        </button>
      </div>
    </div>
  );
}

export default App;

import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "react-toastify"
import { useAuth } from "../context/AuthContext"
import "./Profile.css"
import api from "../config/api"

const API_URL = process.env.REACT_APP_API_URL;

const Profile = () => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
      })
    }
  }, [user])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await axios.put(`${API_URL}/users/profile`, formData)
      toast.success("Profile updated successfully!")
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container profile-page">
      <div className="profile-card card">
        <div className="profile-header">
          <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <h1>Profile Settings</h1>
            <p>Manage your account information</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Updating..." : "Update Profile"}
          </button>
        </form>
      </div>

      <div className="account-info card">
        <h2>Account Information</h2>
        <div className="info-item">
          <span className="info-label">User ID</span>
          <span className="info-value">{user?._id}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Member Since</span>
          <span className="info-value">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</span>
        </div>
      </div>
    </div>
  )
}

export default Profile

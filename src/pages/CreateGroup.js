"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-toastify"
import "./CreateGroup.css"

const CreateGroup = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "other",
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data } = await axios.post(`${process.env.REACT_APP_API_URL}/groups`, formData)
      toast.success("Group created successfully!")
      navigate(`/groups/${data._id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create group")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container create-group-page">
      <div className="create-group-card card">
        <h1>Create New Group</h1>
        <p className="subtitle">Start tracking expenses with your friends or family</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Group Name *</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="e.g., Trip to Paris, Roommates, Office Party"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              className="form-control"
              rows="3"
              placeholder="Optional description about this group..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Group Type *</label>
            <select name="type" className="form-control" value={formData.type} onChange={handleChange} required>
              <option value="trip">Trip</option>
              <option value="household">Household</option>
              <option value="event">Event</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/groups")}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Group"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateGroup

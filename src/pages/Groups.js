"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { toast } from "react-toastify"
import "./Groups.css"

const Groups = () => {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")

  useEffect(() => {
    fetchGroups()
  }, [])

  const fetchGroups = async () => {
    try {
      const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/groups`)
      setGroups(data)
    } catch (error) {
      toast.error("Failed to load groups")
    } finally {
      setLoading(false)
    }
  }

  const filteredGroups = filter === "all" ? groups : groups.filter((g) => g.type === filter)

  if (loading) {
    return <div className="loading">Loading groups...</div>
  }

  return (
    <div className="container groups-page">
      <div className="page-header">
        <h1>My Groups</h1>
        <Link to="/groups/new" className="btn btn-primary">
          + Create New Group
        </Link>
      </div>

      <div className="filter-tabs">
        <button className={`filter-tab ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>
          All
        </button>
        <button className={`filter-tab ${filter === "trip" ? "active" : ""}`} onClick={() => setFilter("trip")}>
          Trips
        </button>
        <button
          className={`filter-tab ${filter === "household" ? "active" : ""}`}
          onClick={() => setFilter("household")}
        >
          Household
        </button>
        <button className={`filter-tab ${filter === "event" ? "active" : ""}`} onClick={() => setFilter("event")}>
          Events
        </button>
        <button className={`filter-tab ${filter === "other" ? "active" : ""}`} onClick={() => setFilter("other")}>
          Other
        </button>
      </div>

      {filteredGroups.length === 0 ? (
        <div className="empty-state card">
          <p>No groups found. Create one to get started!</p>
          <Link to="/groups/new" className="btn btn-primary">
            Create Group
          </Link>
        </div>
      ) : (
        <div className="groups-grid">
          {filteredGroups.map((group) => (
            <Link key={group._id} to={`/groups/${group._id}`} className="group-item card">
              <div className="group-item-header">
                <h3>{group.name}</h3>
                <span className={`badge badge-${group.type}`}>{group.type}</span>
              </div>
              <p className="group-item-description">{group.description}</p>
              <div className="group-item-footer">
                <span>👥 {group.members.length}</span>
                <span>💰 {group.expenses?.length || 0}</span>
                <span className="group-date">{new Date(group.createdAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default Groups

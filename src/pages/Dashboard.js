"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { toast } from "react-toastify"
import "./Dashboard.css"

const API_URL = process.env.REACT_APP_API_URL;

const Dashboard = () => {
  const [stats, setStats] = useState({ totalGroups: 0, totalExpenses: 0, totalAmount: 0 })
  const [recentGroups, setRecentGroups] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/groups`)
      setRecentGroups(data.slice(0, 5))

      const totalExpenses = data.reduce((sum, group) => sum + (group.expenses?.length || 0), 0)

      setStats({
        totalGroups: data.length,
        totalExpenses,
        totalAmount: 0,
      })
    } catch (error) {
      toast.error("Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  return (
    <div className="container dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <Link to="/groups/new" className="btn btn-primary">
          + Create Group
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.totalGroups}</h3>
            <p>Total Groups</p>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-icon">💸</div>
          <div className="stat-content">
            <h3>{stats.totalExpenses}</h3>
            <p>Total Expenses</p>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{recentGroups.reduce((sum, g) => sum + g.members.length, 0)}</h3>
            <p>Total Members</p>
          </div>
        </div>
      </div>

      <div className="recent-groups">
        <h2>Recent Groups</h2>
        {recentGroups.length === 0 ? (
          <div className="empty-state card">
            <p>No groups yet. Create your first group to get started!</p>
            <Link to="/groups/new" className="btn btn-primary">
              Create Group
            </Link>
          </div>
        ) : (
          <div className="groups-list">
            {recentGroups.map((group) => (
              <Link key={group._id} to={`/groups/${group._id}`} className="group-card card">
                <div className="group-header">
                  <h3>{group.name}</h3>
                  <span className="group-type">{group.type}</span>
                </div>
                <p className="group-description">{group.description}</p>
                <div className="group-stats">
                  <span>👥 {group.members.length} members</span>
                  <span>💰 {group.expenses?.length || 0} expenses</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard

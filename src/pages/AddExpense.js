"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-toastify"
import { useAuth } from "../context/AuthContext"
import "./AddExpense.css"

const AddExpense = () => {
  const { groupId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [group, setGroup] = useState(null)
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    category: "other",
    splitType: "equal",
    notes: "",
  })
  const [participants, setParticipants] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchGroup()
  }, [groupId])

  const fetchGroup = async () => {
    try {
      const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/groups/${groupId}`)
      setGroup(data)

      // Initialize participants with equal split
      const initialParticipants = data.members.map((member) => ({
        user: member.user._id,
        name: member.user.name,
        share: 0,
        selected: true,
      }))
      setParticipants(initialParticipants)
    } catch (error) {
      toast.error("Failed to load group")
      navigate("/groups")
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })

    // Recalculate shares when amount or split type changes
    if (name === "amount" || name === "splitType") {
      calculateShares(value, name === "splitType" ? value : formData.splitType)
    }
  }

  const calculateShares = (amount, splitType) => {
    const amt = Number.parseFloat(amount) || 0
    const selectedParticipants = participants.filter((p) => p.selected)

    if (splitType === "equal" && selectedParticipants.length > 0) {
      const share = amt / selectedParticipants.length
      setParticipants(
        participants.map((p) => ({
          ...p,
          share: p.selected ? share : 0,
        })),
      )
    }
  }

  const handleParticipantToggle = (userId) => {
    const updated = participants.map((p) => (p.user === userId ? { ...p, selected: !p.selected } : p))
    setParticipants(updated)
    calculateShares(formData.amount, formData.splitType)
  }

  const handleShareChange = (userId, share) => {
    setParticipants(participants.map((p) => (p.user === userId ? { ...p, share: Number.parseFloat(share) || 0 } : p)))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const selectedParticipants = participants.filter((p) => p.selected).map((p) => ({ user: p.user, share: p.share }))

    if (selectedParticipants.length === 0) {
      toast.error("Please select at least one participant")
      setLoading(false)
      return
    }

    const totalShares = selectedParticipants.reduce((sum, p) => sum + p.share, 0)
    if (Math.abs(totalShares - Number.parseFloat(formData.amount)) > 0.01) {
      toast.error("Total shares must equal the expense amount")
      setLoading(false)
      return
    }

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/expenses`, {
        groupId,
        ...formData,
        amount: Number.parseFloat(formData.amount),
        paidBy: user._id,
        participants: selectedParticipants,
      })

      toast.success("Expense added successfully!")
      navigate(`/groups/${groupId}`)
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add expense")
    } finally {
      setLoading(false)
    }
  }

  if (!group) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="container add-expense-page">
      <div className="add-expense-card card">
        <h1>Add Expense</h1>
        <p className="subtitle">Add a new expense to {group.name}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Description *</label>
            <input
              type="text"
              name="description"
              className="form-control"
              placeholder="e.g., Dinner at restaurant, Uber ride, Hotel booking"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Amount ($) *</label>
              <input
                type="number"
                name="amount"
                className="form-control"
                placeholder="0.00"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select
                name="category"
                className="form-control"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="food">Food</option>
                <option value="transport">Transport</option>
                <option value="accommodation">Accommodation</option>
                <option value="entertainment">Entertainment</option>
                <option value="utilities">Utilities</option>
                <option value="shopping">Shopping</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Split Type *</label>
            <select
              name="splitType"
              className="form-control"
              value={formData.splitType}
              onChange={handleChange}
              required
            >
              <option value="equal">Equal Split</option>
              <option value="custom">Custom Amounts</option>
            </select>
          </div>

          <div className="form-group">
            <label>Participants *</label>
            <div className="participants-list">
              {participants.map((participant) => (
                <div key={participant.user} className="participant-item">
                  <label className="participant-checkbox">
                    <input
                      type="checkbox"
                      checked={participant.selected}
                      onChange={() => handleParticipantToggle(participant.user)}
                    />
                    <span>{participant.name}</span>
                  </label>
                  {formData.splitType === "custom" && participant.selected && (
                    <input
                      type="number"
                      className="share-input"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      value={participant.share}
                      onChange={(e) => handleShareChange(participant.user, e.target.value)}
                    />
                  )}
                  {formData.splitType === "equal" && participant.selected && (
                    <span className="share-amount">${participant.share.toFixed(2)}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              className="form-control"
              rows="3"
              placeholder="Optional notes about this expense..."
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate(`/groups/${groupId}`)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Adding..." : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddExpense

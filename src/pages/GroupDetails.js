"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import axios from "axios"
import { toast } from "react-toastify"
import "./GroupDetails.css"

const GroupDetails = () => {
  const { id} = useParams()
  const groupId= id
  const navigate = useNavigate()
  const [group, setGroup] = useState(null)
  const [settlements, setSettlements] = useState([])
  const [balances, setBalances] = useState([])
  const [activeTab, setActiveTab] = useState("expenses")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!groupId) return
    fetchGroupDetails()
    fetchSettlements()
  }, [groupId])

  const fetchGroupDetails = async () => {
    try {
      const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/groups/${groupId}`)
      setGroup(data)
    } catch (error) {
      toast.error("Failed to load group details")
      navigate("/groups")
    } finally {
      setLoading(false)
    }
  }

  const fetchSettlements = async () => {
    try {
      const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/settlements/${id}`)
      setSettlements(data.settlements)
      setBalances(data.balances)
    } catch (error) {
      console.error("Failed to load settlements:", error)
    }
  }

  const handleExportCSV = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/export/expenses/${id}`, {
        responseType: "blob",
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `${group.name}-expenses.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()

      toast.success("CSV exported successfully!")
    } catch (error) {
      toast.error("Failed to export CSV")
    }
  }

  if (loading) {
    return <div className="loading">Loading group details...</div>
  }

  if (!group) {
    return <div className="loading">Group not found</div>
  }

  const totalExpenses = group.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0

  return (
    <div className="container group-details-page">
      <div className="group-header-section">
        <div>
          <h1>{group.name}</h1>
          <p className="group-description">{group.description}</p>
          <div className="group-meta">
            <span className={`badge badge-${group.type}`}>{group.type}</span>
            <span>👥 {group.members.length} members</span>
            <span>💰 ${totalExpenses.toFixed(2)} total</span>
          </div>
        </div>
        <div className="group-actions">
          <Link to={`/expenses/new/${id}`} className="btn btn-primary">
            + Add Expense
          </Link>
          <button onClick={handleExportCSV} className="btn btn-secondary">
            📥 Export CSV
          </button>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === "expenses" ? "active" : ""}`} onClick={() => setActiveTab("expenses")}>
          Expenses
        </button>
        <button className={`tab ${activeTab === "balances" ? "active" : ""}`} onClick={() => setActiveTab("balances")}>
          Balances
        </button>
        <button
          className={`tab ${activeTab === "settlements" ? "active" : ""}`}
          onClick={() => setActiveTab("settlements")}
        >
          Settlements
        </button>
        <button className={`tab ${activeTab === "members" ? "active" : ""}`} onClick={() => setActiveTab("members")}>
          Members
        </button>
      </div>

      <div className="tab-content">
        {activeTab === "expenses" && (
          <div className="expenses-list">
            {group.expenses?.length === 0 ? (
              <div className="empty-state card">
                <p>No expenses yet. Add your first expense!</p>
                <Link to={`/expenses/new/${id}`} className="btn btn-primary">
                  Add Expense
                </Link>
              </div>
            ) : (
              group.expenses?.map((expense) => (
                <div key={expense._id} className="expense-item card">
                  <div className="expense-main">
                    <div>
                      <h3>{expense.description}</h3>
                      <p className="expense-meta">
                        Paid by {expense.paidBy.name} • {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="expense-amount">${expense.amount.toFixed(2)}</div>
                  </div>
                  <div className="expense-footer">
                    <span className={`category-badge category-${expense.category}`}>{expense.category}</span>
                    <span className="split-type">{expense.splitType} split</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "balances" && (
          <div className="balances-list">
            {balances.map((balance) => (
              <div key={balance.user._id} className="balance-item card">
                <div className="balance-user">
                  <div className="user-avatar">{balance.user.name.charAt(0).toUpperCase()}</div>
                  <div>
                    <h3>{balance.user.name}</h3>
                    <p>{balance.user.email}</p>
                  </div>
                </div>
                <div className={`balance-amount ${balance.balance >= 0 ? "positive" : "negative"}`}>
                  {balance.balance >= 0 ? "+" : ""}${(Number(balance)|| 0).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "settlements" && (
          <div className="settlements-list">
            {settlements.length === 0 ? (
              <div className="empty-state card">
                <p>All settled up! No payments needed.</p>
              </div>
            ) : (
              settlements.map((settlement, index) => (
                <div key={index} className="settlement-item card">
                  <div className="settlement-content">
                    <span className="settlement-from">{settlement.from.name}</span>
                    <span className="settlement-arrow">→</span>
                    <span className="settlement-to">{settlement.to.name}</span>
                  </div>
                  <div className="settlement-amount">${settlement.amount.toFixed(2)}</div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "members" && (
          <div className="members-list">
            {group.members.map((member) => (
              <div key={member.user._id} className="member-item card">
                <div className="member-info">
                  <div className="user-avatar">{member.user.name.charAt(0).toUpperCase()}</div>
                  <div>
                    <h3>{member.user.name}</h3>
                    <p>{member.user.email}</p>
                  </div>
                </div>
                <span className="join-date">Joined {new Date(member.joinedAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default GroupDetails

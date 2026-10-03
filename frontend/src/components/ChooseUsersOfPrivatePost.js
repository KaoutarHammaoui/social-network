import { FetchFollowersByCurrentUser } from "@/lib/api/server/posts";
import { useState } from "react";
import { useAuth } from "./AuthProvider";

export default function ChooseUsersOfPrivatePost({ users, setUsers }) {
  const {user, loading, logout} = useAuth();
  const [countSelected, setCountSelected] = useState(0);
  const [value, setValue] = useState("")
  const [pg, setPg] = useState(1)
  const [suggUsers, setSuggUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState([]);

  const LoadingSearchFollowers= async (v)=>{
    let u =await  FetchFollowersByCurrentUser(user.id, v, pg)
    console.log(u)
    setSuggUsers((users)=>[...users, ...u])
    
  }
  const SearchHandle = (e)=>{
      LoadingSearchFollowers(e.target.value)
    
  }
  return (
    <aside className="floating-followers-sidebar">
      <div className="followers-panel-header">
        <div className="followers-panel-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <span>Followers</span>
        </div>
        <span className="followers-badge">{countSelected} Selected</span>
      </div>

      <div className="followers-search-container">
        <div className="followers-search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" placeholder="Search followers..." className="followers-search-input" onChange={(e)=>SearchHandle(e)} />
        </div>

        {
          suggUsers && (
              suggUsers.map((user)=>{
                  return (
                    <div className="search-dropdown-results">
                      <div className="dropdown-user-item">
                        <img src="/avatar3.jpg" alt="Youssef" className="dropdown-avatar" />
                        <div className="dropdown-user-info">
                          <span className="dropdown-name">{user.first_name} {user.last_name}</span>
                        </div>
                        <span className="add-action-text">+ Add</span>
                      </div>
                    </div>
                  )
              })
          )
        }

      </div>

      <div className="followers-vertical-list">
        <div className="follower-card-row selected">
          <div className="follower-user-info">
            <div className="follower-avatar-wrapper">
              <img src="/avatar1.jpg" alt="Amine" className="follower-avatar" />
              <span className="online-status"></span>
            </div>
            <div className="follower-text">
              <span className="follower-name">Amine Ben</span>
              <span className="follower-handle">@amine_dev</span>
            </div>
          </div>
          <button type="button" className="check-btn checked" aria-label="Décocher">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
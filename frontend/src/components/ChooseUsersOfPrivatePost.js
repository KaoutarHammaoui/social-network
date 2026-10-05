import { FetchFollowersByCurrentUser } from "@/lib/api/server/posts";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";

export default function ChooseUsersOfPrivatePost() {
  const RefScroll = useRef(null)
  const { user } = useAuth();
  const [suggUsers, setSuggUsers] = useState([])
  const [show, setShow] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [value, setValue] = useState("")
  const [countSelected, setCountSelected] = useState(0);
  const [selectedUser, setSelectedUser] = useState([]);


  const LoadingSearchFollowers = async (value) => {
    let u = await FetchFollowersByCurrentUser(user.id, value)
    setSuggUsers([...u.followers])
    if (u.has_more) {
      setHasMore(true)
    }
  }
  useEffect(() => {
    if (hasMore) {
      LoadingSearchFollowers(value)
      setHasMore(false)
    }
  }, [hasMore])

  const SearchHandle = (e) => {
    if (e.target.value=="") {
      setShow(true)
      return
    }
    setShow(false)
    LoadingSearchFollowers(e.target.value)
    setValue(e.target.value)
  }
  const AddUser = (user) => {
  setSelectedUser((prev) => {
    if (prev.some((u) => u.id === user.id)) {
      return prev;
    }
    setCountSelected((prev) => prev++);
    return [...prev, user];
  });
  setShow(true);
};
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
          <input type="text" placeholder="Search followers..." className="followers-search-input"  onChange={(e) => SearchHandle(e)} />
        </div>
        <div className="search-dropdown-results" style={{ display: !show ? 'block' : 'none' }}>
          {
            suggUsers.length > 0 && (
              suggUsers.map((user, index) => {
                return (

                  <div className="dropdown-user-item" key={index}>
                    {
                      user.avatar ? (<img src={`http://localhost:8080${user.avatar.replaceAll("\\", "/")}`} alt="Avatar" className="dropdown-avatar" />) : (<svg className="user-avatar-img" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
                    }
                    <div className="dropdown-user-info">
                      <span className="dropdown-name">{user.first_name} {user.last_name}</span>
                    </div>
                    <span className="add-action-text" onClick={() => AddUser(user)}>+ Add</span>
                  </div>
                )
              })
            )
          }
        </div>

        <div ref={RefScroll}></div>
      </div>

      <div className="followers-vertical-list">
        {
          selectedUser.map((user, index) => {
            return(
              <div className="follower-card-row selected" key={index}>
              <div className="follower-user-info">
                <div className="follower-avatar-wrapper">
                    {
                      user.avatar ? (<img src={`http://localhost:8080${user.avatar.replaceAll("\\", "/")}`} alt="Avatar" className="avatar" />) : (<svg className="user-avatar-img" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
                    }
                  <span className="online-status"></span>
                </div>
                <div className="follower-text">
                  <span className="follower-name">{user.first_name} {user.last_name}</span>
                </div>
              </div>
              <button type="button" className="check-btn checked" aria-label="Décocher">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </button>
            </div>
            )
          })
        }
      </div>
    </aside>
  );
}
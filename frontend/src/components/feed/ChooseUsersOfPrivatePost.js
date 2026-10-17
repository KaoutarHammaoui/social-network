import { FetchFollowersByCurrentUser } from "@/lib/api/server/posts";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../AuthProvider";

export default function ChooseUsersOfPrivatePost({ setUsers }) {
  const { user } = useAuth()

  const [value, setValue] = useState("")
  const [suggUsers, setSuggUsers] = useState([])
  const [hasMore, setHasMore] = useState(false)

  const [selectedUser, setSelectedUser] = useState([]);
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const RefScroll = useRef(null)
  const [show, setShow] = useState(false)

  const [error, setError] = useState("")

  const userId = user?.id
  const LoadingSearchFollowers = async (searchValue, requestedPage = 1) =>{
    if (!userId || loading) {
      return
    }

    setLoading(true)

    const result = await FetchFollowersByCurrentUser(userId, searchValue, requestedPage)
    if (result.error) {
      setError(result.error)
      setHasMore(false)
      setLoading(false)
      return
    }

    setError("")
    setSuggUsers((currentUsers) => requestedPage > 1
      ? [...currentUsers, ...result.followers]
      : result.followers)
    setPage(result.page ?? requestedPage)
    setHasMore(Boolean(result.has_more))
    setLoading(false)
  }

  useEffect(() => {
    if (!RefScroll.current || !hasMore || loading || show) {
      return
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setHasMore(false)
        LoadingSearchFollowers(value, page + 1)
      }
    })

    observer.observe(RefScroll.current)
    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, page, show, value, LoadingSearchFollowers])

  const SearchHandle = (e) => {
    const nextValue = e.target.value
    setValue(nextValue)
    setShow(false)
    setSuggUsers([])
    setPage(1)
    setHasMore(false)
    LoadingSearchFollowers(nextValue)
  }




  const AddUserSelected = (user) => {
    if (selectedUser.some((u) => u.id === user.id)) {
      return;
    }
    const newSelectedUsers = [...selectedUser, user];
    setSelectedUser((prev) => [...prev, user]);
    setUsers(newSelectedUsers.map((u) => u.id));
    setValue("");
    setShow(true);
  };

  const DeleteUserSelected = (userId) => {
    setSelectedUser((prev) => prev.filter((p) => p.id != userId))
    const newSelectedUsers = selectedUser.filter((i) => i.id != userId)
    setUsers(newSelectedUsers.map((u) => u.id))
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
        <span className="followers-badge">{selectedUser.length} Selected</span>
      </div>

      <div className="followers-search-container">
        <div className="followers-search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" placeholder="Search followers..." className="followers-search-input" onChange={(e) => SearchHandle(e)} value={value} />
        </div>
        {suggUsers.length > 0 &&
          (<div className="search-dropdown-results" style={{ display: !show ? 'block' : 'none' }}>
            {
              suggUsers.map((user, index) => {
                return (
                  <div className="dropdown-user-item" key={index}>
                    {
                      user.avatar ? (<img src={`http://${window.location.hostname}:8080${user.avatar.replaceAll("\\", "/")}`} alt="Avatar" className="dropdown-avatar" />) : (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
                    }
                    <div className="dropdown-user-info">
                      <span className="dropdown-name">{user.first_name} {user.last_name}</span>
                    </div>
                    <span className="add-action-text" onClick={() => AddUserSelected(user)}>+ Add</span>
                  </div>
                )
              })

            }
          </div>
          )}
        <div ref={RefScroll}></div>
      </div>

      <div className="followers-vertical-list">
        {
          selectedUser.map((user, index) => {
            return (
              <div className="follower-card-row selected" key={index}>
                <div className="follower-user-info">
                  <div className="follower-avatar-wrapper">
                    {
                      user.avatar ? (<img src={`http://${window.location.hostname}:8080${user.avatar.replaceAll("\\", "/")}`} alt="Avatar" className="avatar" />) : (<svg className="user-avatar-img" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
                    }
                    <span className="online-status"></span>
                  </div>
                  <div className="follower-text">
                    <span className="follower-name">{user.first_name} {user.last_name}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="check-btn subtract-btn"
                  onClick={() => { DeleteUserSelected(user.id); }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                </button>
              </div>
            )
          })
        }
      </div>
      {error && (
        <div className="error-form" role="alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{error}</span>
        </div>
      )}
    </aside>
  );
}
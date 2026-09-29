"use client";

import React from "react";
import { useAuth } from "./AuthProvider";

export default function Header() {
    //Badge d Notification  => Khammaou s'il y pas d notif display none => <span className="notification-badge"></span>
    const {user, loading, logout} = useAuth();
    
    if (!user) {
        return  
    }
    if (user.avatar_url) {
        var avatarUrl =`http://localhost:8080${user.avatar_url.replaceAll("\\", "/")}`
    }

    let avatar = user.avatar_url? 
        (<img src={avatarUrl} alt={`Avatar de ${user.first_name}`} className="user-avatar-img"/>)
        :(<svg  className="user-avatar-img" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
    
    let userName = user.nickname ?  user.nickname : `${user.first_name} ${user.last_name}`
    
    return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-logo-wrapper">
          <div className="brand-logo-icon">S</div>
        </div>
        <div className="brand-text">
          <span className="brand-title">
            Social<span className="brand-highlight">Network</span>
          </span>
        </div>
      </div>

      <div className="header-center">
        <div className="search-container">
          <span className="search-icon"> 
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search members, groups..."
            className="search-input"
          />
          <kbd className="search-shortcut">⌘K</kbd>
        </div>
      </div>

      <div className="header-actions">
        <button className="icon-btn notification-btn" title="Notifications" aria-label="Notifications">
          
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
    </svg>
    <span className="notification-badge"></span>
        </button>

        <div className="header-divider"></div>

        <div className="user-profile">
          <div className="user-avatar-wrapper">
            {avatar}

            <span className="online-indicator" title="En ligne"></span>
          </div>
          <div className="user-info">
            <span className="user-name">{userName}</span>
          </div>
        </div>

        <button className="logout-btn" onClick={()=>{logout()}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
        </button>
      </div>
    </header>
  );
}

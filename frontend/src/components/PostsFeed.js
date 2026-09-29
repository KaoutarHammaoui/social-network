'use client';

import FetchPostsFeed from "@/lib/api/server/posts";
import { useEffect, useRef, useState } from "react";

export default function PostsFeed() {
  const limit = 2
  let refSen = useRef(null)
  let [posts, setPosts] = useState([])
  let [cursorCreatedAt, setCursorCreatedAt] = useState('')
  let [cursorId, setCursorId] = useState(0)
  let [loading, setLoading] = useState(false)
  let [end, setEnd] = useState(false)

 async function loadingPosts() {
    if (loading){return}
    setLoading(true)

    let p = await FetchPostsFeed(
        limit,
        cursorCreatedAt,
        cursorId
    )
    if (p.error) {
      console.log(p.error)
      setEnd(true)
      return
    }
    setPosts((oldPosts) => [...oldPosts, ...p])

    setCursorId(p[p.length - 1].id)
    setCursorCreatedAt(p[p.length - 1].createdAt)
    
    setLoading(false)
}

  // useEffect(() => {
  //   loadingPosts()
  // }, [])

  useEffect(() => {
    const observer = new IntersectionObserver((entries)=>{
      if (entries[0].isIntersecting && !loading && !end) {
        loadingPosts()

      }
    })
    observer.observe(refSen.current)
       return () => {
        observer.disconnect()
    }
  }, [loading, end])


  return (
    <div className="posts-container">
      {
        posts.map((post, index) => {
          return (
            <article className="post-card" key={index}>
              <header className="post-header">
                <div className="author-info">
                  <div className="avatar-wrapper">
                    {/* <img src={post?.avatar} alt="Avatar" className="avatar" /> */}
                    <span className="online-badge"></span> {/* KHAMMAOU */}
                  </div>
                  <div className="author-details">
                    <h3 className="author-name">{post.firstName} {post.lastName}</h3>
                    <span className="post-time">{post.createdAt}</span>
                  </div>
                </div>

                <button className="icon-action-btn" aria-label="Plus d'options">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                  </svg>
                </button>
              </header>

              <div className="post-body">
                <p className="post-text">{post.content}</p>

                <div className="post-image-wrapper">
                  {/* <img
                    src={post.image}
                    alt="Aperçu publication"
                    className="post-image"
                  /> */}
                  <div className="image-overlay"></div>
                </div>
              </div>

              <footer className="post-footer">
                <div className="actions-left">
                  <button className="action-btn comment-btn" aria-label="Commentaires">
                    <svg className="action-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    <span>8</span>
                  </button>
                </div>
                <div className="actions-right">
                  <button className="icon-action-btn details-btn" aria-label="Plus de détails">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                      <polyline points="15 3 21 3 21 9"></polyline>
                      <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                  </button>
                </div>
              </footer>
            </article>)
        })
      }
      <div ref={refSen}></div>
    </div>
  );
}


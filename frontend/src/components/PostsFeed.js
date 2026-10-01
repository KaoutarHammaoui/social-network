'use client';

import FetchPostsFeed, { FetchCountCommentsByPost } from "@/lib/api/server/posts";
import { useEffect, useRef, useState } from "react";
import CommentsPost from "./CommentsPost";
import UpdateDate from "@/lib/utils/formatDate";

export default function PostsFeed() {
  const date = new Date();
  const limit = 5;
  const refSen = useRef(null);

  const [posts, setPosts] = useState([]);
  const [cursorCreatedAt, setCursorCreatedAt] = useState('');
  const [cursorId, setCursorId] = useState(0);
  const [loading, setLoading] = useState(false);
  const [end, setEnd] = useState(false);
  const [showComments, setShowComments] = useState({})

  const [checkDetailsPost, setCheckDetailsPost] = useState({});

  async function loadingPosts() {
    if (loading || end) return;
    setLoading(true);

    let p = await FetchPostsFeed(
      limit,
      cursorCreatedAt,
      cursorId
    );

    if (!p || p.error || p.length === 0) {
      setEnd(true);
      setLoading(false);
      return;
    }
    const postsUpdt = await Promise.all(
        p.map(async (post) => {
          const countComments = await FetchCountCommentsByPost(post.id);

          return {
            ...post,
            count: countComments.count,
          };
        })
      );
    setPosts((oldPosts) => [...oldPosts, ...postsUpdt]);
    setCursorId(postsUpdt[postsUpdt.length - 1].id);
    setCursorCreatedAt(postsUpdt[postsUpdt.length - 1].createdAt);
    
    setLoading(false);
  }

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loading && !end) {
        loadingPosts();
      }
    });

    if (refSen.current) {
      observer.observe(refSen.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [loading, end, cursorId, cursorCreatedAt]);

  return (
    <div className="posts-container">
      {posts.map((post, index) => {
        let time = UpdateDate(post.createdAt)
        const avatar = post.avatar
          ? `http://localhost:8080${post.avatar.replaceAll("\\", "/")}`
          : "/default-avatar.png";

        const image = post.image
          ? `http://localhost:8080${post.image.replaceAll("\\", "/")}`
          : null;

        const MAX_LIMIT = 100;
        const isLongContent = post.content && post.content.length > MAX_LIMIT;
        const isExpanded = checkDetailsPost[index] || false;

        const displayedContent =
          isLongContent && !isExpanded
            ? `${post.content.slice(0, MAX_LIMIT)}...`
            : post.content;


        return (
          <article className="post-card" key={post.id}>
            <header className="post-header">
              <div className="author-info">
                <div className="avatar-wrapper">
                  <img src={avatar} alt="Avatar" className="avatar" />
                  <span className="online-badge"></span>
                </div>
                <div className="author-details">
                  <h3 className="author-name">{post.firstName} {post.lastName}</h3>
                  <span className="post-time">{time}</span>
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

            <div className="post-body" style={{ maxHeight: isExpanded ? '300px' : 'none', overflowY: isExpanded ? 'auto' : 'none', paddingRight: isExpanded ? '6px' : '0' }}>
              <p className="post-text">
                {displayedContent}
                {isLongContent && (
                  <button
                   onClick={() =>
                      setCheckDetailsPost((prev) => {
                      if (!prev[index]){
                          for (let key of Object.keys(prev)) {
                            prev[key] = false
                          }
                      }
                      return {...prev,
                        [index]: !prev[index],
                      }
                 })
                    }

                    className="see-more-btn"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#7AA95C',
                      fontWeight: '700',
                      cursor: 'pointer',
                      padding: '0 4px',
                      fontSize: '13px',
                      textDecoration: 'none'
                    }}
                  >
                    {isExpanded ? "see less" : "see more"}

                  </button>
                )}
              </p>

              {image && (
                <div className="post-image-wrapper">
                  <img src={image}  className="post-image" />
                  <div className="image-overlay"></div>
                </div>
              )}
            </div>

            <footer className="post-footer">
              <div className="actions-left">
               
              </div>
              <div className="actions-right">
                <button className="action-btn comment-btn" 
                 onClick={() =>
                      setShowComments((prev) => {
                      if (!prev[index]){
                          for (let key of Object.keys(prev)) {
                            prev[key] = false
                          }
                      }
                      return {...prev,
                        [index]: !prev[index],
                      }
                 })
                    }
                >
                  <svg className="action-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>{post.count}</span>
                </button>
              </div>
              {
                showComments[index] && (
                  <CommentsPost idPost={post.id}/>
                )
              }
            </footer>
             
          </article>
        );
      })}
      

      <div ref={refSen} style={{ height: '20px', margin: '10px 0' }}></div>
    </div>
  );
}

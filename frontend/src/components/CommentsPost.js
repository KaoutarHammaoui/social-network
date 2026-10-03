"use client";

import { FetchCommentsPost } from "@/lib/api/server/posts";
import UpdateDate from "@/lib/utils/formatDate";
import { useEffect, useRef, useState } from "react";

export default function CommentsPost({idPost}) {
    const limit = 2
    let [comments, setComments] = useState([])
    let [loading, setLoading] = useState(false)
    let [end, setEnd] = useState(false)
    let [cursorId, setCursorId] = useState(0)
    let [cursorCreatedAt, setCursorCreatedAt] = useState("")
    var refSen = useRef(null)

    async function LoadingCommentsPost(){
        if (loading) {
          return
        }
        setLoading(true)
        let c = await FetchCommentsPost(limit, cursorCreatedAt, cursorId, idPost)
        if (c.error) {
          setEnd(true)
          setLoading(false);

          return
        }
        if (!c || c.error) {
    setEnd(true);
    setLoading(false);
    return;
  }

  // Aucun commentaire supplémentaire
  if (c.length === 0) {
    setEnd(true);
    setLoading(false);
    return;
  }
        setComments((prev)=>[...prev, ...c])
       setCursorId(c[c.length - 1].id)
       setCursorCreatedAt(c[c.length - 1].createdAt)
       setLoading(false)

    }

   useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loading && !end) {
        LoadingCommentsPost();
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
    <div className="comments-popover">
      <div className="comments-popover-header">
        <span>Commentaires</span>
      </div>

      <div className="comments-popover-body">
          {
            comments.map((comment, index)=>{
              let time = UpdateDate(comment.createdAt)
              const avatar = comment.avatar
              ? `http://localhost:8080${comment.avatar.replaceAll("\\", "/")}`
              : "/default-avatar.png";  
                return ( <div className="comment-item" key={index}>
                  
                    <img src={avatar} alt="Avatar" className="comment-avatar" />
                    <div className="comment-bubble">
                      <div className="comment-meta">
                        <span className="comment-author">{comment.nickName ? comment.nickName : comment.firstName + comment.lastName}</span>
                        <span className="comment-time">{time}</span>
                      </div>
                      <p className="comment-text">{comment.content}</p>
                    </div>
                  </div>)
            })
          }
          <div ref={refSen}></div>

      </div>

      <div className="comments-popover-footer">
        <img src="/default-avatar.png" alt="Avatar" className="comment-avatar-small" />
        <div className="comment-input-box">
          <input
            type="text"
            className="comment-input"
            placeholder="Écrire un commentaire..."
          />
          <button type="button" className="comment-send-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>

    </div>
  );
}
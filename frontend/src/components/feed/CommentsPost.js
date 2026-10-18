"use client";

import { InsertCommentByPost } from "@/lib/api/client/posts";
import { FetchCommentsPost, FetchCountCommentsByPost } from "@/lib/api/server/posts";
import UpdateDate from "@/lib/utils/formatDate";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../AuthProvider";

export default function CommentsPost({ idPost, setPosts }) {
  const { user } = useAuth();

  const limit = 10;
  let [comments, setComments] = useState([]);
  let [loading, setLoading] = useState(false);
  let [end, setEnd] = useState(false);
  let [cursorId, setCursorId] = useState(0);
  let [cursorCreatedAt, setCursorCreatedAt] = useState("");
  var refSen = useRef(null);
  const [error, setError] = useState("")
  const [image, setImage] = useState(null)
  const [content, setContent] = useState("")
  async function LoadingCommentsPost() {
    if (loading) {
      return;
    }
    setLoading(true);
    let c = await FetchCommentsPost(limit, cursorCreatedAt, cursorId, idPost);
    if (!c || c.error) {
      setEnd(true);
      setLoading(false);
      return;
    }

    if (c.length === 0) {
      setEnd(true);
      setLoading(false);
      return;
    }
    setComments((prev) => [...prev, ...c]);
    setCursorId(c[c.length - 1].id);
    setCursorCreatedAt(c[c.length - 1].createdAt);
    setLoading(false);
    let count = await FetchCountCommentsByPost(idPost);

    setPosts((prev) =>
      prev.map((post) =>
        post.id === idPost
          ? { ...post, count: count.count }
          : post
      )
    );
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


  const InsertComment = async (data) => {
    let res = await InsertCommentByPost(data)
    if (res.error) {
      setError(res.error)
      return
    }
    setComments([]); setLoading(false); setEnd(false); setCursorId(0); setCursorCreatedAt("");
    setError('');
    setContent("");
    setImage(null)

  }
  const CreateComment = () => {
    let data = new FormData()
    if (content.length == "" && !image) {
      setError("Content or image is required")
      return
    }

    if (content) {
      if (content.length > 100) {
        setError("Content is too long (max 100 characters)")
        return
      }
      data.append("content", content)
    }


    if (image) {
      data.append("myImage", image)

    }

    data.append("postId", idPost)
    InsertComment(data)
  }

  return (
    <div className="comments-popover">
      <div className="comments-popover-header">
        <span>Commentaires</span>

        <button
          type="button"
          className="modal-close-btn"
          onClick={(e) => {
            e.currentTarget.closest("details").open = false;
          }}
        >
          ✕
        </button>

      </div>

      <div className="comments-popover-body">
        {comments.map((comment, index) => {
          let time = UpdateDate(comment.createdAt);

          const commentImg = comment.image
            ? `http://${window.location.hostname}:8080${comment.image.replaceAll("\\", "/")}`
            : null;

          return (
            <div className="comment-item" key={index}>
              <div className="avatar-wrapper">

                {comment.avatar ? (<img src={`http://${window.location.hostname}:8080${comment.avatar.replaceAll("\\", "/")}`} alt="Avatar" className="comment-avatar-small" />) : (<svg className="user-avatar-img" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)}
              </div>
              <div className="comment-bubble">
                <div className="comment-meta">
                  <span className="comment-author">
                    {comment.nickName
                      ? comment.nickName
                      : comment.firstName + " " + comment.lastName}
                  </span>
                  <span className="comment-time">{time}</span>
                </div>
                <p className="comment-text">{comment.content}</p>
                {commentImg && (
                  <div className="comment-image-wrapper">
                    <img src={commentImg} alt="Pièce jointe" className="comment-image" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={refSen}></div>
      </div>

      <div className="comments-popover-footer">
        <div className="avatar-wrapper">

          {user.avatar ? (<img src={`http://${window.location.hostname}:8080${user.avatar.replaceAll("\\", "/")}`} alt="Avatar" className="comment-avatar-small" />) : (<svg className="user-avatar-img" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
          }</div>
        <div className="comment-input-box">

          <label htmlFor={`comment-file-${idPost}`} className="comment-attach-btn" title="Ajouter une image">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </label>
          <input type="file" className="file-input-hidden" onChange={(e) => setImage(e.target.files[0])} id={`comment-file-${idPost}`} />

          <input type="text" className="comment-input" placeholder="Comment..." value={content} onChange={(e) => setContent(e.target.value)} />

          <button type="button" className="comment-send-btn"
            onClick={CreateComment}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
      {
        error && <p className="error-form" style= {{width: "80%" , padding:"2px", margin:"0 auto"}} >{error}</p>

      }
    </div>
  );
} 
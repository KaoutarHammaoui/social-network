'use client';

import { useEffect, useState } from "react";
import PostsFeed from "./PostsFeed";
import { InsertPost } from "@/lib/api/client/posts";
import ChooseUsersOfPrivatePost from "./ChooseUsersOfPrivatePost";

export default function CreatePostFeed({setRefreshP}) {
    const [error, setError] = useState("");
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [state, setState] = useState("0")
    const [image, setImage] = useState(null)
    const [users, setUsers] = useState([])
  
    const InsertPostFeed = async (data) => {
        let res = await InsertPost(data)
        console.log(res)
        if (res.error) {
            setError(res.error)
            return
        } else {
            setTitle(""); setContent(""); setState("0"); setImage(null)
            setRefreshP(true)
        }
    }

    const CreatePost = () => {
        if (title.length == 0 || content.length == 0) {
            setError("Title, content, and state are required")
            return
        }
        if (title.length > 100) {
            setError("Title must not exceed 100 characters.")
            return
        }
        if (content.length > 500) {
            setError("Content must not exceed 500 characters.")
            return
        }
        if (state != "1" && state != "2" && state != "0") {
            setError("Invalid post state.")
            return
        }

        let data = new FormData()
        data.append("title", title)
        data.append("content", content)
        data.append("state", state)

        if (image) {
            data.append("myImage", image)
        }

        InsertPostFeed(data)
    }


    return (
        <div className="create-post-container" >
            <input type="checkbox" id="toggle-post" className="toggle-checkbox" hidden  />

            <label htmlFor="toggle-post" className="create-post-trigger">
                <div className="create-post-btn-toggle">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    <span>Create Post</span>
                </div>
                <span className="trigger-placeholder">What's on your mind?</span>
            </label>
            <label htmlFor="toggle-post" className="close-overlay"></label>

            <div className="create-post-card">
                <form className="create-post-form">
                    <div className="form-group">
                        <label className="form-label" htmlFor="post-title">Title</label>
                        <input
                            type="text"
                            id="post-title"
                            className="form-input"
                            placeholder="Give your post a title..."
                            name="title"
                            onChange={(e) => { setTitle(e.target.value) }}
                            value={title}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="post-content">Content</label>
                        <textarea
                            id="post-content"
                            className="form-textarea"
                            rows="3"
                            placeholder="Write something..."
                            name="content"
                            onChange={(e) => setContent(e.target.value)}
                            value={content}
                        ></textarea>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label className="form-label">Image</label>
                            <label htmlFor="post-image" className="file-upload-btn">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <polyline points="21 15 16 10 5 21" />
                                </svg>
                                <span>Choose an image</span>
                            </label>
                            <input type="file" id="post-image" className="file-input-hidden" name="myImage"
                                onChange={(e) => setImage(e.target.files[0])}
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label className="form-label" >State Of Post</label>
                            <select id="post-state" className="form-select" name="state"
                                onChange={(e) => setState(e.target.value)}
                                value={state}
                            >
                                <option value="0">🌐 Public</option>
                                <option value="1">🔑 Almost-Private</option>
                                <option value="2">🔒 Private</option>
                            </select>
                           
                        </div>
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
                    <div className="form-actions">
                        <button className="submit-post-btn" onClick={(e) => {
                            e.preventDefault()
                            CreatePost()
                        }}>
                            Share
                        </button>
                    </div>
                </form>
                 {
                                state === "2" && (
                                    <ChooseUsersOfPrivatePost users = {users} setUsers = {setUsers} />
                                )
                            }
            </div>
        </div>
    );
}
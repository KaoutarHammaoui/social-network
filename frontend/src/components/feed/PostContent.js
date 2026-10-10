"use client";

import FetchPostsFeed, { FetchCountCommentsByPost, FetchPostsByAccount, FetchPostsByCurrentUser } from "@/lib/api/server/posts";
import { useAuth } from "../AuthProvider";
import { useEffect, useRef, useState } from "react";
import UpdateDate from "@/lib/utils/formatDate";
import CommentsPost from "./CommentsPost";
import Link from "next/link";

export default function PostContent({ userAccount, typeContent, refresh, setRefreshP }) {
    const { user } = useAuth()
    const limit = 10;
    const refSen = useRef(null);

    const [posts, setPosts] = useState([]);
    const [cursorCreatedAt, setCursorCreatedAt] = useState('');
    const [cursorId, setCursorId] = useState(0);
    const [loading, setLoading] = useState(false);
    const [end, setEnd] = useState(false);
    const [checkDetailsPost, setCheckDetailsPost] = useState({});
    const [error, setError] = useState("")

    useEffect(() => {
        if (refresh) {
            setPosts([]); setCursorCreatedAt(''); setCursorId(0); setLoading(false); setEnd(false);
            setRefreshP(false);
        }
    }, [refresh])

    async function loadingPosts() {
        if (loading || end) return;
        setLoading(true);

        switch (typeContent) {
            case "feed":
                var p = await FetchPostsFeed(limit, cursorCreatedAt, cursorId);
                break;
            case "accountUser":
                if (userAccount === user.id) {
                    var p = await FetchPostsByCurrentUser(user.id, limit, cursorCreatedAt, cursorId);
                } else {
                    var p = await FetchPostsByAccount(userAccount, limit, cursorCreatedAt, cursorId);
                }
                break;
            default:
                return;
        }

        if (!p || p.error || p.length === 0) {
            if (p?.error) {
                setError(p.error);
            }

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
    }, [loading, end, cursorId, cursorCreatedAt, error]);

    return (
        <>
            <div className="posts-container">
                {(loading && posts.length != 0) && (
                    <p>Loading Posts ...</p>
                )}
                {
                    (!loading && posts.length === 0) && (

                        <div className="empty-state">
                            {/* <svg className="empty-feed-icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#A7001E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> */}
                            <svg className="empty-feed-icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                                <path d="M18 14h-8" />
                                <path d="M15 18h-5" />
                                <path d="M10 6h8v4h-8V6Z" />
                            </svg>

                            {
                                error ? (
                                    <p>{error}</p>
                                ) : (
                                    <>
                                        <h3>No Posts Found</h3>
                                        <p>There are no posts to display right now.</p></>
                                )
                            }
                            <button className="empty-state-btn" onClick={() => window.location.reload()}>
                                Refresh Feed
                            </button>
                        </div>

                    )
                }
                {posts.map((post, index) => {
                    const time = UpdateDate(post.createdAt)
                    const avatar = post.avatar ? `http://${window.location.hostname}:8080${post.avatar.replaceAll("\\", "/")}` : false
                    const image = post.image ? `http://${window.location.hostname}:8080${post.image.replaceAll("\\", "/")}` : false
                    const MAX_LIMIT = 100;
                    const isLongContent = post.content && post.content.length > MAX_LIMIT;
                    const isExpanded = checkDetailsPost[index] || false;
                    const displayedContent = isLongContent && !isExpanded ? `${post.content.slice(0, MAX_LIMIT)}...` : post.content;

                    return (

                        <article className="post-card" key={post.id}>
                            <header className="post-header">
                                <div className="author-info">
                                    <div className="avatar-wrapper">
                                        {
                                            avatar ? (<img src={avatar} alt="Avatar" className="avatar" />) : (<svg className="user-avatar-img" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
                                        }
                                        <span className="online-badge"></span>
                                    </div>
                                    <div className="author-details">
                                        <Link href={`/profile/${post.userId}`}><h3 className="author-name">{post.firstName} {post.lastName}</h3></Link>
                                        <span className="post-time">{time}</span>
                                    </div>
                                </div>
                                <div className="state-menu-wrapper">
                                    <button className="icon-action-btn" type="button">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                            <circle cx="5" cy="12" r="2" />
                                            <circle cx="12" cy="12" r="2" />
                                            <circle cx="19" cy="12" r="2" />
                                        </svg>
                                    </button>

                                    <div id="state" className="state-floating-badge">
                                        <p>
                                            {post.state === 0
                                                ? "Public Post"
                                                : post.state === 1
                                                    ? "Almost Private Post"
                                                    : "Private Post"}
                                        </p>
                                    </div>
                                </div>
                            </header>

                            <div className="post-body" style={{ maxHeight: isExpanded ? '300px' : 'none', overflowY: isExpanded ? 'auto' : 'none', paddingRight: isExpanded ? '6px' : '0' }}>
                                {/* <h2 className="post-title">{post.title}</h2> */}
                                <p className="post-text">
                                    {displayedContent}
                                    {isLongContent && (
                                        <button
                                            onClick={() =>
                                                setCheckDetailsPost((prev) => {
                                                    if (!prev[index]) {
                                                        for (let key of Object.keys(prev)) {
                                                            prev[key] = false
                                                        }
                                                    }
                                                    return {
                                                        ...prev,
                                                        [index]: !prev[index],
                                                    }
                                                })
                                            }

                                            className="see-more-btn"
                                        // style={{
                                        //   background: 'none',
                                        //   border: 'none',
                                        //   color: '#7AA95C',
                                        //   fontWeight: '700',
                                        //   cursor: 'pointer',
                                        //   padding: '0 4px',
                                        //   fontSize: '13px',
                                        //   textDecoration: 'none'
                                        // }}
                                        >
                                            {isExpanded ? "see less" : "see more"}

                                        </button>
                                    )}
                                </p>

                                {image && (
                                    <div className="post-image-wrapper">
                                        <img src={image} className="post-image" />
                                        <div className="image-overlay"></div>
                                    </div>
                                )}
                            </div>

                            <footer className="post-footer">
                                <div className="actions-left">

                                </div>
                                <div className="actions-right" >

                                    <details name="comments-group" className="comments-details">
                                        <summary className="action-btn comment-btn">
                                            <svg className="action-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                                            </svg>
                                            <span>{post.count}</span>
                                        </summary>
                                        <CommentsPost idPost={post.id} setPosts={setPosts} />
                                    </details>
                                </div>
                            </footer>

                        </article>
                    );
                })}
                <div ref={refSen}></div>
                {/* <div ref={refSen} style={{ height: '20px', margin: '10px 0' }}></div> */}
            </div></>
    );
}
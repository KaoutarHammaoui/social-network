"use client"

import { useState } from "react";
import {
    followUser,
    unfollowUser,
    acceptFollowRequest,
    declineFollowRequest,
    cancelFollowRequest,
} from '@/lib/api/client/users';
import { useAuth } from "../AuthProvider";
import EditProfileButton from "./EditProfileButton";

export default function FollowButton({ profile }) {
    const [relation, setRelation] = useState(profile.relation);
    const [loading, setLoading] = useState(false);
    const [hovering,setHovering]=useState(false)
    const { user } = useAuth();
    
    if (!user) {
        return null;
    }

    if (user.id === profile.id) {
        
        return (
            <EditProfileButton profile={profile}/>
        )
    }

    //handlers
    async function handleFollow() {
        setLoading(true);
        console.log("loading in Follow 2 :",loading);

        try {
            const response = await followUser(profile.id);

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            console.log("API data in Follow: ",data);
            
            if (data.action === "following") {
                setRelation((previous) => ({
                    ...previous,
                    following: true,
                    follow_request_sent: false,
                }));
            }

            if (data.action === "requested") {
                setRelation((previous) => ({
                    ...previous,
                    following: false,
                    follow_request_sent: true,
                }));
            }
        } finally {
            setLoading(false);
        }
    }

    async function handleUnfollow() {
        setLoading(true);

        try {
            const response = await unfollowUser(profile.id);

            if (!response.ok) {
                return;
            }


            
            setRelation((previous) => ({
                ...previous,
                following: false,
            }));
            setHovering(false);
            
        } finally {
            setLoading(false);
        }
    }

    async function handleCancelRequest() {
        setLoading(true);

        try {
            const response = await cancelFollowRequest(profile.id);

            if (!response.ok) {
                return;
            }

            
            setRelation((previous) => ({
                ...previous,
                follow_request_sent: false,
            }));
            setHovering(false);
            
        } finally {
            setLoading(false);
        }
    }

    async function handleDeclineRequest() {
        setLoading(true);

        try {
            const response = await declineFollowRequest(profile.id);

            if (!response.ok) {
                return;
            }

            
            setRelation((previous) => ({
                ...previous,
                follow_request_received: false,
            }));
            
        } finally {
            setLoading(false);
        }
    }

    async function handleAcceptRequest() {
        setLoading(true);

        try {
            const response = await acceptFollowRequest(profile.id);

            if (!response.ok) {
                return;
            }

            
            setRelation((previous) => ({
                ...previous,
                followed:true,
                follow_request_received: false,
            }));
            
        } finally {
            setLoading(false);
        }
    }

    //rendering
    if (relation.following && relation.follow_request_received) {
        return (
            <div className="profile-action-stack">
                <div className="profile-request-actions">
                    <button className="profile-action-btn profile-action-btn-primary" onClick={handleAcceptRequest} disabled={loading}>
                        Accept
                    </button>
                    <button className="profile-action-btn profile-action-btn-secondary" onClick={handleDeclineRequest} disabled={loading}>
                        Reject
                    </button>
                </div>
                <button
                    className="profile-action-btn profile-action-btn-secondary"
                    onClick={handleUnfollow}
                    disabled={loading}
                    onMouseEnter={()=>{setHovering(true)}}
                    onMouseLeave={()=>{setHovering(false)}}
                >
                    {loading? "...":hovering?"Unfollow":"Following"}
                </button>
            </div>
        )
    }
    if (relation.following) {
        return (
            <button
                className="profile-action-btn profile-action-btn-secondary"
                onClick={handleUnfollow}
                disabled={loading}
                onMouseEnter={()=>{setHovering(true)}}
                onMouseLeave={()=>{setHovering(false)}}
            >
                {loading? "...":hovering?"Unfollow":"Following"}
            </button>
        )
    }

    if (relation.follow_request_sent && relation.follow_request_received) {
        return (
            <div className="profile-action-stack">
                <div className="profile-request-actions">
                    <button className="profile-action-btn profile-action-btn-primary" onClick={handleAcceptRequest} disabled={loading}>
                        Accept
                    </button>
                    <button className="profile-action-btn profile-action-btn-secondary" onClick={handleDeclineRequest} disabled={loading}>
                        Reject
                    </button>
                </div>
                <button
                    className="profile-action-btn profile-action-btn-secondary"
                    onClick={handleCancelRequest}
                    disabled={loading}
                    onMouseEnter={()=>{setHovering(true)}}
                    onMouseLeave={()=>{setHovering(false)}}
                >
                    {loading?"...":hovering?"Cancel request":"Pending"}
                </button>
            </div>
            
        )
    }

    if (relation.follow_request_received) {
        return (
            <div className="profile-request-actions">
                <button className="profile-action-btn profile-action-btn-primary" onClick={handleAcceptRequest} disabled={loading}>
                    Accept
                </button>
                <button className="profile-action-btn profile-action-btn-secondary" onClick={handleDeclineRequest} disabled={loading}>
                    Reject
                </button>
            </div>
        );
    }

    if (relation.follow_request_sent) {
        return (
            <button
                className="profile-action-btn profile-action-btn-secondary"
                onClick={handleCancelRequest}
                disabled={loading}
                onMouseEnter={()=>{setHovering(true)}}
                onMouseLeave={()=>{setHovering(false)}}
            >
                {loading?"...":hovering?"Cancel request":"Pending"}
            </button>
        )
    }
    return (
        <div className="profile-action-stack">
            <button
                className="profile-action-btn profile-action-btn-primary"
                onClick={handleFollow}
                disabled={loading}
            >
                {loading?"...":"Follow"}
            </button>
        </div>
    )
}

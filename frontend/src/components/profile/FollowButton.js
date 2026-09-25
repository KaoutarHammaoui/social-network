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
import EditProfileButton from "./EdirProfileButton";

export default function FollowButton({ profile }) {
    const [relation, setRelation] = useState(profile.relation);
    const [loading, setLoading] = useState(false);
    const [hovering,setHovering]=useState(false)
    const { user } = useAuth();
    
    if (!user) {
        return null;
    }

    if (user.id===profile.user_id) {
        return (
            <EditProfileButton profile={profile}/>
        )
    }

    //handlers
    async function handleFollow() {
        
        console.log("loading in Follow 1 :",loading);
        setLoading(true);
        console.log("loading in Follow 2 :",loading);

        try {
            const response = await followUser(profile.user_id);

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
            const response = await unfollowUser(profile.user_id);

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
            const response = await cancelFollowRequest(profile.user_id);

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
            const response = await declineFollowRequest(profile.user_id);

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
            const response = await acceptFollowRequest(profile.user_id);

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
            <div>
                <div>
                    <button onClick={handleAcceptRequest} disabled={loading}>
                        Accept
                    </button>
                    <button onClick={handleDeclineRequest} disabled={loading}>
                        Reject
                    </button>
                </div>
                <button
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
            <div>
                <div>
                    <button onClick={handleAcceptRequest} disabled={loading}>
                        Accept
                    </button>
                    <button onClick={handleDeclineRequest} disabled={loading}>
                        Reject
                    </button>
                </div>
                <button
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
            <div>
                <button onClick={handleAcceptRequest} disabled={loading}>
                    Accept
                </button>
                <button onClick={handleDeclineRequest} disabled={loading}>
                    Reject
                </button>
            </div>
        );
    }

    if (relation.follow_request_sent) {
        return (
            <button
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
        <div>
            <button
                onClick={handleFollow}
                disabled={loading}
            >
                {loading?"...":"Follow"}
            </button>
        </div>
    )
}


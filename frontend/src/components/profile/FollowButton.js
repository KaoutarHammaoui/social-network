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
    /* =========================================================
       FOLLOW BUTTON - PRESENTATION ONLY
       ---------------------------------------------------------
       NOTHING LOGICAL IS TOUCHED IN THIS SECTION. All five API handlers
       (handleFollow, handleUnfollow, handleCancelRequest, handleAcceptRequest,
       handleDeclineRequest), the `relation` / `loading` / `hovering` state, the
       `user` from `useAuth()`, the `!user` and `user.id === profile.user_id`
       guards, the ORDER of the five mutually-exclusive relation branches, every
       `onClick` / `disabled` / `onMouseEnter` / `onMouseLeave` attribute and
       every button label (including the hover label swaps) are unchanged.

       WHAT CHANGED
       ClassNames only, chosen to follow the button hierarchy:

         FOLLOW (the main action a visitor can take)
           -> `btn btn--primary`  - indigo fill. The most important action in
              the profile header, so it is the one saturated control there.

         FOLLOWING / PENDING (the neutral "current state" control)
           -> `btn btn--secondary` - outlined. Deliberately NOT filled: a
              steady-state relationship is not something the user needs to be
              pushed towards. It gains a soft red-tinted treatment on hover so
              the existing in-JS label swap ("Following" -> "Unfollow") is
              reinforced visually, which is where the destructive action
              becomes apparent.

         ACCEPT (a positive, confirming action)
           -> `btn btn--accent` - teal. Teal is the palette's positive /
              confirmed colour.

         REJECT (destructive: it declines a request and can end a relation)
           -> `btn btn--danger` - restrained red, soft background.

         The two request buttons are wrapped in `.follow-actions__group` so they
         read as a single paired control rather than two loose buttons. The
         wrapper elements were already there; only classes were added.
       ========================================================= */
    if (relation.following && relation.follow_request_received) {
        return (
            <div className="follow-actions">
                <div className="follow-actions__group">
                    <button className="btn btn--accent btn--sm" onClick={handleAcceptRequest} disabled={loading}>
                        Accept
                    </button>
                    <button className="btn btn--danger btn--sm" onClick={handleDeclineRequest} disabled={loading}>
                        Reject
                    </button>
                </div>
                <button
                    className="follow-btn-current btn btn--secondary btn--sm"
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
                className="follow-btn-current btn btn--secondary btn--sm"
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
            <div className="follow-actions">
                <div className="follow-actions__group">
                    <button className="btn btn--accent btn--sm" onClick={handleAcceptRequest} disabled={loading}>
                        Accept
                    </button>
                    <button className="btn btn--danger btn--sm" onClick={handleDeclineRequest} disabled={loading}>
                        Reject
                    </button>
                </div>
                <button
                    className="follow-btn-current btn btn--secondary btn--sm"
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
            <div className="follow-actions__group">
                <button className="btn btn--accent btn--sm" onClick={handleAcceptRequest} disabled={loading}>
                    Accept
                </button>
                <button className="btn btn--danger btn--sm" onClick={handleDeclineRequest} disabled={loading}>
                    Reject
                </button>
            </div>
        );
    }

    if (relation.follow_request_sent) {
        return (
            <button
                className="follow-btn-current btn btn--secondary btn--sm"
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
                className="btn btn--primary"
                onClick={handleFollow}
                disabled={loading}
            >
                {loading?"...":"Follow"}
            </button>
        </div>
    )
}


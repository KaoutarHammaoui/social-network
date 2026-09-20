"use client"

import { useState } from "react";
import {
    followUser,
    unfollowUser,
    acceptFollowRequest,
    declineFollowRequest,
    cancelFollowRequest,
} from '@/lib/api/client/users';

export default function FollowButton({ profile }) {
    const [relations, setRelations] = useState(profile.relation);
    const [loading, setLoading] = useState(false);



    if (relation.following) {
        return (
            <button>
                Unfollow
            </button>
        )
    }
    if (relation.follow_request_sent) {
        return (
            <button>
                Request sent
            </button>
        )
    }
    if (relation.follow_request_received) {
        return (
            <>
                <button>Accept</button>
                <button>Reject</button>
            </>
        );
    }
    return (
        <div>
            <button>
                Follow
            </button>
        </div>
    )
}

async function handleFollow() {
    setLoading(true);

    try {
        const response = await followUser(profile.user_id);

        if (!response.ok) {
            return;
        }

        const data = await response.json();

        if (data.message === "following") {
            setRelation((previous) => ({
                ...previous,
                following: true,
                follow_request_sent: false,
            }));
        }

        if (data.message === "requested") {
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

        const data = await response.json();

        
        setRelation((previous) => ({
            ...previous,
            following: false,
        }));
        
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

        const data = await response.json();

        
        setRelation((previous) => ({
            ...previous,
            follow_request_sent: false,
        }));
        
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

        const data = await response.json();

        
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

        const data = await response.json();

        
        setRelation((previous) => ({
            ...previous,
            followed:true,
            follow_request_received: false,
        }));
        
    } finally {
        setLoading(false);
    }
}
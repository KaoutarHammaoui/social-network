"use client";

import { useState } from "react";
import ProfileStats from "./ProfileStats";
import FollowersList from "./FollowersList";
import FollowingsList from './FollowingList';

export default function ProfileLists({followersCount,followingsCount,followers,followings}) {
    const [activeList, setActiveList] = useState(null);

    return (
        <>
            <ProfileStats
                followers={followersCount}
                followings={followingsCount}
                onShowList={setActiveList}
            />

            {activeList === "followers" && (
                <FollowersList followers={followers} />
            )}
            {activeList === "followings" && (
                <FollowingsList followings={followings} />
            )}
        </>
    )
}
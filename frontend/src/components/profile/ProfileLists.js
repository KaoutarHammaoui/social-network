"use client";

import { useState } from "react";
import ProfileStats from "./ProfileStats";
import FollowList from "./FollowList";

export default function ProfileLists({followersCount,followingsCount,profileId}) {
    const [activeList, setActiveList] = useState(null);

    return (
        <section className="profile-lists">
            <ProfileStats
                followers={followersCount}
                followings={followingsCount}
                onShowList={setActiveList}
            />

            {activeList === "followers" && (
                <FollowList profileId={profileId} type="followers" />
            )}
            {activeList === "followings" && (
                <FollowList profileId={profileId} type="following"/>
            )}
        </section>
    )
}

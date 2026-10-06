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

            {activeList && (
                <div className="follow-modal-backdrop">
                    <div className="follow-modal" role="dialog" aria-modal="true">
                        <button
                            className="follow-modal-close"
                            type="button"
                            onClick={() => setActiveList(null)}
                            aria-label="Close follow list"
                        >
                            Close
                        </button>
                        <FollowList
                            profileId={profileId}
                            type={activeList === "followers" ? "followers" : "following"}
                        />
                    </div>
                </div>
            )}
        </section>
    )
}

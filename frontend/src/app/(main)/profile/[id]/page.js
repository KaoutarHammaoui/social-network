
import PostContent from "@/components/feed/PostContent";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileInfo from "@/components/profile/ProfileInfo";
import ProfileLists from "@/components/profile/ProfileLists";
import { getProfile } from "@/lib/api/server/users";
import { notFound } from "next/navigation";

export default async function ProfilePage({ params }) {
    const { id } = await params;

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
        notFound();
    }

    //Fetch profile
    const response = await getProfile(id);


    if (response.status === 400 || response.status === 404) {
        notFound();
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        const errMessage = error.error || `${response.status}: unable to fetch profile`;
        return (
            <div className="groups-error-state">
                <h2>Something went wrong.</h2>
                <p>{errMessage}</p>
            </div>
        );
    }

    const data = await response.json();
    const user = data.profile;

    if (!user) {
        notFound();
    }

    return (
        <main className="profile-page">
            <div className="profile-page-content">
                <ProfileHeader profile={user} />
                <ProfileInfo profile={user} />
                {user.can_view_full_profile && (
                    <ProfileLists
                        followersCount={user.followers_count}
                        followingsCount={user.followings_count}
                        profileId={user.id}
                    />
                )}
                <PostContent typeContent={"accountUser"} userAccount={id} />
            </div>
        </main>
    );
}

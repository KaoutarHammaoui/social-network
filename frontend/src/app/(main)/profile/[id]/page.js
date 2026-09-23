import FollowersList from "@/components/profile/FollowersList";
import FollowingList from "@/components/profile/FollowingList";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileInfo from "@/components/profile/ProfileInfo";
import ProfileStats from "@/components/profile/ProfileStats";
import { getProfile } from "@/lib/api/server/users";
import { notFound } from "next/navigation";

export default async function ProfilePage({ params }) {
    const { id } = await params;

        const response = await getProfile(id);

        if (response.status==404) {
            notFound();
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));

            const errMessage= error.error || `${response.status}: unable to fetch profile`
            throw new Error(errMessage)
            
        }

        const data = await response.json();
        const user = data.profile;
        console.log(user);
        

        if (!user) {
            notFound();
        }

        return (
            <main className="profile-page">
                <ProfileHeader profile={user} />
                <ProfileStats profile={user} />
                <ProfileInfo profile={user} />
                <FollowersList followers={user.followers}/>
                <FollowingList followings={user.followings}/>
            </main>
        );
}
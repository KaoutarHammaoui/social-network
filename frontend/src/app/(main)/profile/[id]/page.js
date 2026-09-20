import FollowersList from "@/components/profile/FollowersList";
import FollowingList from "@/components/profile/FollowingList";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileInfo from "@/components/profile/ProfileInfo";
import ProfileStats from "@/components/profile/ProfileStats";
import { getProfile } from "@/lib/api/server/users";

export default async function ProfilePage({ params }) {
    const { id } = await params;

    try {
        const response = await getProfile(id);

        if (!response.ok) {
            console.error(`Failed to fetch profile. Status: ${response.status}`);
            console.log(response);
            const error = await response.json();
            console.log("error: ",error.error);
            
            return (
                <main className="profile-page">
                    <p>Unable to load profile ({error.error}).</p>
                </main>
            );
        }

        const data = await response.json();
        const user = data.profile;
        console.log(user);
        

        if (!user) {
            return (
                <main className="profile-page">
                    <p>Profile not found.</p>
                </main>
            );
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

    } catch (error) {
        console.error("ProfilePage Error:", error);
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";

        return (
            <main className="profile-page">
                <p>Error: {errorMessage}</p>
            </main>
        );
    }
}
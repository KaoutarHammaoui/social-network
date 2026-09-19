import FollowersList from "@/components/profile/FollowersList";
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
            
            return (
                <main className="profile-page">
                    <p>Unable to load profile (Error {response.status}).</p>
                </main>
            );
        }

        const data = await response.json();
        const user = data.profile;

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
                <h1>{user.first_name} {user.last_name}</h1>
                <p>{user.about_me || "No bio available."}</p>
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
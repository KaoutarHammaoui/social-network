import FollowersList from "@/components/profile/FollowersList";
import FollowingList from "@/components/profile/FollowingList";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileInfo from "@/components/profile/ProfileInfo";
import ProfileLists from "@/components/profile/ProfileLists";
import ProfileStats from "@/components/profile/ProfileStats";
import { getFollowers, getProfile, getFollowings } from "@/lib/api/server/users";
import { notFound } from "next/navigation";

export default async function ProfilePage({ params }) {
    const { id } = await params;

    //Fetch profile
    const response = await getProfile(id);
    

        if (response.status==404) {
            notFound("Profile");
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
            notFound("Profile");
        }
    
    const PAGE=1
        
    //Fetch Followers
    const followersResponse = await getFollowers(id, PAGE);
    if (followersResponse.status===404) {
        notFound();
    }

    if (!followersResponse.ok) {
        const error = await followersResponse.json().catch(() => ({}));

        const errMessage= error.error || `${followersResponse.status}: unable to fetch followers`
        throw new Error(errMessage)
            
    }

    const followersData = await followersResponse.json();
    console.log(followersData);

    //Fetch Followings
    const followingsResponse = await getFollowings(id, PAGE);
    if (followingsResponse.status===404) {
        notFound();
    }

    if (!followingsResponse.ok) {
        const error = await followingsResponse.json().catch(() => ({}));

        const errMessage= error.error || `${followingsResponse.status}: unable to fetch followings`
        throw new Error(errMessage)
            
    }

    const followingsData = await followingsResponse.json();
    console.log(followingsData);
    
    return (
        <main className="profile-page">
            <ProfileHeader profile={user} />
            <ProfileInfo profile={user} />
            {user.can_view_full_profile && (
                <ProfileLists
                    followersCount={user.followers_count}
                    followingsCount={user.followings_count}
                    followers={followersData}
                    followings={followingsData}
                />
            )}
        </main>
    );
}
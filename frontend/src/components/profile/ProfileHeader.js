import FollowButton from "./FollowButton";
import { getAvatar } from "@/lib/utils/helpers";

export default function ProfileHeader({ profile }) {
    const avatar = getAvatar(profile.avatar);
    console.log(avatar);
    
    return (
        <section className="profile-header">
            
                <img
                    src={avatar}
                    alt={`${profile.first_name}'s avatar`}
                />

            <div>
                <h1>{profile.first_name} {profile.last_name}</h1>
                {profile.nickname && (
                    <p>@{profile.nickname }</p>
                )}
            </div>
            <FollowButton profile={profile}/>
        </section>
    )
}
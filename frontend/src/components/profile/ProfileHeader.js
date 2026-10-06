import FollowButton from "./FollowButton";
import { getAvatar } from "@/lib/utils/helpers";

export default function ProfileHeader({ profile }) {
    const avatar = getAvatar(profile.avatar);
    console.log(avatar);
    
    return (
        <section className="profile-header">
            <div className="profile-avatar-wrap">
                <img
                    className="profile-avatar"
                    src={avatar}
                    alt={`${profile.first_name}'s avatar`}
                />
            </div>

            <div className="profile-title-block">
                <h1 className="profile-name">{profile.first_name} {profile.last_name}</h1>
                {profile.nickname && (
                    <p className="profile-handle">@{profile.nickname }</p>
                )}
            </div>
            <div className="profile-header-actions">
                <FollowButton profile={profile}/>
            </div>
        </section>
    )
}

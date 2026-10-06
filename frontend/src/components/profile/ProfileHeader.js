import FollowButton from "./FollowButton";
import { avatarImage, getAvatar } from "@/lib/utils/helpers";

export default function ProfileHeader({ profile }) {
    const avatar = getAvatar(profile.avatar);
    console.log(avatar);
    // const image = avatarImage(avatar,profile.avatar,profile.first_name)
    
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
                 <div className="profile-name-row">
                    <h1 className="profile-name">
                        {profile.first_name} {profile.last_name}
                    </h1>

                    <span
                        className={`profile-visibility ${
                            profile.is_public ? "is-public" : "is-private"
                        }`}
                        title={profile.is_public ? "Public profile" : "Private profile"}
                        aria-label={profile.is_public ? "Public profile" : "Private profile"}
                    >
                        {profile.is_public ? (
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="2" y1="12" x2="22" y2="12" />
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z" />
                            </svg>
                        ) : (
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="3" y="11" width="18" height="10" rx="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                        )}
                    </span>
                </div>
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

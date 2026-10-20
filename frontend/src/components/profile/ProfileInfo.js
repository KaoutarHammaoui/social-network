import { birthDateFormat, timeIsZero } from "@/lib/utils/formatDate";

export default function ProfileInfo({ profile }) {
    const dob_absent = timeIsZero(profile.date_of_birth);
    
    return (
        <section className="profile-info">
            <h2 className="profile-section-title">About</h2>
            <p className="profile-bio">{profile.about_me || "No bio available."}</p>
            {profile.gender && (
                <div className="profile-info-row">
                    <span className="profile-info-label">Gender</span>
                    <span className="profile-info-value">{profile.gender}</span>
                </div>
            )}
            {!dob_absent && (
                <div className="profile-info-row">
                    <span className="profile-info-label">Date of birth</span>
                    <span className="profile-info-value">{birthDateFormat(profile.date_of_birth)}</span>
                </div>
            )}
            {profile.email && (
                <div className="profile-info-row">
                    <span className="profile-info-label">Email</span>
                    <span className="profile-info-value">{profile.email}</span>
                </div>
            )}
        </section>
    )
}

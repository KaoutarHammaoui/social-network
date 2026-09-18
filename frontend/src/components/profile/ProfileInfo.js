export default function ProfileInfo({ profile }) {
    return (
        <section className="profile-info">
            <h2>About</h2>
            <p>{profile.about_me}</p>
            
            <div>
                <span>Gender</span>
                <span>{profile.gender}</span>
            </div>
            <div>
                <span>Email</span>
                <span>{profile.email}</span>
            </div>
        </section>
    )
}
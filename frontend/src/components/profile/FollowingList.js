import UserCard from "../user/UserCard";
import LoadMoreButton from "./LoadMoreButton";

export default function FollowingsList({ followings }) {
    const list = followings.following;
    if (!list) {
        return
    }
    return (
        <section className="following">
            <h2>Following</h2>
            <div>
                {list.length === 0 ? (
                    <p>Not following anyone yet.</p>
                ) : (
                    list.map((user) => (
                        <UserCard
                            key={user.id}
                            user={user}
                        />
                    ))
                )}
            </div>
            {followings.has_more && 
                <LoadMoreButton
                    type="followings"    
                    data={followings}
                />
            }
        </section>
    )
}
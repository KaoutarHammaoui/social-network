import { getAvatar } from "@/lib/utils/helpers";
import Link from "next/link";

export default function UserCard({ user,onClick }) {
    const avatar = getAvatar(user.avatar);
    return (
        <Link className="user-card" href={`/profile/${user.id}`} onClick={onClick}>

            
            <img
                className="user-card-avatar"
                src={avatar}
                alt={user.last_name+"'s avatar"}
            />
            

            <div className="user-card-body">
                <p className="user-card-name">{user.first_name} {user.last_name}</p>
                {user.nickname && (
                    <span className="user-card-handle">@{ user.nickname}</span>
                )}
            </div>
        </Link>
    )
}

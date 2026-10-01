import { getAvatar } from "@/lib/utils/helpers";
import Link from "next/link";

export default function UserCard({ user }) {
    const avatar = getAvatar(user.avatar_url);
    return (
        <Link href={`/profile/${user.id}`}>

            
            <img
                src={avatar}
                alt={user.last_name+"'s avatar"}
            />
            

            <div>
                <p>{user.first_name} {user.last_name}</p>
                <span>@{ user.nickname}</span>
            </div>
        </Link>
    )
}
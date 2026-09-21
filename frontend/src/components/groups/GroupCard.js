import Link from "next/link";

export default function GroupCard({group}) {
    return (
        <div>
            <h2>{group.title}</h2>
            <p>{group.description}</p>
            <Link href={`/groups/${group.id}`}>View Group</Link>
        </div>
    )
} 
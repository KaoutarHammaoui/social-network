export default function GroupCard({group}) {
    return (
        <div>
            <h2>{group.title}</h2>
            <p>{group.description}</p>
            <link href={`/groups/${group.id}`}>View Group</link>
        </div>
    )
} 
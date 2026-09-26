import GroupCard from "./GroupCard";

export default function GroupsList({groups}) {
    return (
        <div className="groups-container">
            {groups.map((group) => (
                <GroupCard 
                    key={group.id}
                    group={group}
                />    
            ))}
        </div>
    )
}
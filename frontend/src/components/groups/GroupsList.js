import GroupCard from "./GroupCard";

export default function GroupsList({groups}) {
    return (
        /* =========================================================
           GROUPS LIST
           ---------------------------------------------------------
           PRESENTATION ONLY. The `groups.map(...)` loop, the `key`, and the
           `<GroupCard group={group} />` props are all untouched.

           WHAT CHANGED
           Added `grid--cards` alongside the existing `groups-container` class.

           WHY
           The class was already there but had no rule behind it, so the cards
           simply stacked. `grid--cards` turns the list into an auto-fitting
           grid (`minmax(260px, 1fr)`), so groups sit side by side and the
           column count adapts to the available width of this column - not to
           the viewport. A wider variant would be `.grid--wide`; a single
           column is used on tablet and below (see responsive.css).
           ========================================================= */
        <div className="groups-container grid--cards">
            {groups.map((group) => (
                <GroupCard
                    key={group.id}
                    group={group}
                />
            ))}
        </div>
    )
}

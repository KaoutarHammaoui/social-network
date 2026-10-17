"use client";

import { useState } from "react";

export default function ExpandableText({
    content,
    maxLength = 100,
    className,
    expandedClassName = "",
}) {
    const [isExpanded, setIsExpanded] = useState(false)
    const text = content || ""
    const isLong = text.length > maxLength
    const displayedText = isLong && !isExpanded
        ? `${text?.slice(0, maxLength)}...`
        : text
    const classes = [className, isExpanded && expandedClassName]
        .filter(Boolean)
        .join(" ");

    return (
        <p className={classes}>
            {displayedText}
            {isLong && (
                <button
                    className="see-more-btn"
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setIsExpanded((expanded) => !expanded)}
                >
                    {isExpanded ? "See less" : "See more"}
                </button>
            )}
        </p>
    )
}

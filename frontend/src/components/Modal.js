"use client";

import { useEffect, useRef } from "react";

export default function Modal({ open, onClose, title, children }) {
    const dialogRef = useRef(null)

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open])

    return (
        <dialog
            ref={dialogRef}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    onClose()
                }
            }}
            onClose={onClose}
        >
            <div>
                {title && <h3>{title}</h3>}

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ✕
                </button>
            </div>

            {children}
        </dialog>
    )
}

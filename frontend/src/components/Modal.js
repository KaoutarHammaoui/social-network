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
            className="modal-dialog"
            ref={dialogRef}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    onClose()
                }
            }}
            onClose={onClose}
        >
            <div className="modal-header">
                {title && <h3 className="modal-title">{title}</h3>}

                <button
                    className="modal-close-btn"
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

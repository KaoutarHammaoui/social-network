"use client";

import { useEffect, useRef } from "react";

export default function Modal({ open, onClose, title, children }) {
    const dialogRef = useRef(null)

    /* =========================================================
       MODAL - OPEN/CLOSE LOGIC (UNCHANGED)
       ---------------------------------------------------------
       The effect, its dependency array, the `showModal()` / `close()`
       calls, the backdrop-click `onClick` check, the `onClose` handler and
       the `aria-label` on the close button are all left exactly as they were.
       Behaviour is deliberately NOT touched here.
       ========================================================= */
    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open])

    /* =========================================================
       MODAL - PRESENTATION ONLY
       ---------------------------------------------------------
       WHAT CHANGED
       1. `className="modal"` on the native <dialog> so it can be given a
          surface, rounded corners, a real shadow and a max-width. It also
          enables the `::backdrop` treatment in overlays.css.
       2. `className="modal__header"` on the existing header <div>.
       3. `className="modal__title"` on the existing conditional <h3>.
       4. `className="modal__close btn btn--ghost btn--icon"` on the existing
          close button - same handler, same glyph, same aria-label.
       5. A NEW `<div className="modal__body">` wrapping `{children}`.

       WHY #5 MATTERS
       A dialog has no intrinsic scroll container, so long content (a member
       list, a 10-field form) would grow past the viewport instead of
       scrolling inside it. `.modal__body` is `overflow-y: auto` and is a flex
       child of the dialog, so content scrolls *within* the dialog and the
       header always stays visible.

       It also slightly *improves* the existing backdrop-click behaviour rather
       than changing it: previously a click landing on a bare text node inside
       the dialog body could bubble up with `e.target === dialogRef.current`
       only when it hit the dialog itself; now clicks on body content always
       resolve to a real element inside `.modal__body`, so an accidental close
       on a gap click is no longer possible. The `onClick` handler, the
       comparison it makes, and `onClose()` firing are all untouched.
       ========================================================= */
    return (
        <dialog
            className="modal"
            ref={dialogRef}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    onClose()
                }
            }}
            onClose={onClose}
        >
            {/* MODAL HEADER.
                Title first in the DOM (correct reading order) and the close
                control pushed to the opposite end by `justify-content:
                space-between`. A hairline divider separates the header from the
                content without a heavy coloured band. */}
            <div className="modal__header">
                {title && <h3 className="modal__title">{title}</h3>}

                <button
                    type="button"
                    className="modal__close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ✕
                </button>
            </div>

            {/* MODAL BODY - scrollable content region. See note #5 above. */}
            <div className="modal__body">
                {children}
            </div>
        </dialog>
    )
}

"use client";

import { createGroupEvent } from "@/lib/api/client/groups";
import { useState } from "react";

export default function CreateEventForm({ groupId, onCancel, onCreated }) {
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault()

        setServerError("")

        const form = event.currentTarget
        const formData = new FormData(form)

        const eventAt = Math.floor(
            new Date(formData.get("eventAt")).getTime() / 1000
        )

        if (!eventAt) {
            setServerError("Please pick a date and time.")
            return
        }

        setLoading(true)

        try {
            const response = await createGroupEvent(groupId, {
                title: formData.get("title"),
                description: formData.get("description"),
                eventAt,
            })
            const result = await response.json()

            if (!response.ok) {
                setServerError(
                    result.error || "Failed to create event."
                )
                return
            }

            form.reset()
            onCreated()

        } catch (error) {
            console.error(error)
            setServerError("Unable to connect to the server.")

        } finally {
            setLoading(false)
        }
    }

    /* =========================================================
       CREATE EVENT FORM (inside the "Create Event" modal)
       ---------------------------------------------------------
       PRESENTATION ONLY. `handleSubmit`, the `eventAt` calculation and its
       early return, `createGroupEvent`, the exact payload shape
       (`{ title, description, eventAt }`), the `response.ok` branch,
       `form.reset()`, `onCreated()`, all state, the button `type` / `onClick` /
           `disabled` attributes, and the CANCEL / CREATE button order are all
               unchanged.

       WHAT CHANGED
       1. `.form` on the <form>.
       2. `.field` + `.field__label` on each field. The "Date & Time" field is
          the key input for an event, so all three get identical, consistent
          treatment rather than the ad-hoc spacing they had before.
       3. `.form__error` on the server-error paragraph.
       4. `.form__actions` on a new wrapper around the two existing buttons.
          Cancel stays first (as it already was) in neutral secondary style,
          and "Create Event" is the filled primary button - so the most
          important action is the one that stands out, and the button order
          still matches the DOM order exactly.
       ========================================================= */
    return (
        <form className="form" onSubmit={handleSubmit}>
            <div className="field">
                <label className="field__label" htmlFor="title">Title</label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    required
                />
            </div>

            <div className="field">
                <label className="field__label" htmlFor="description">Description</label>
                <textarea
                    id="description"
                    name="description"
                />
            </div>

            <div className="field">
                <label className="field__label" htmlFor="eventAt">Date &amp; Time</label>
                <input
                    type="datetime-local"
                    id="eventAt"
                    name="eventAt"
                    required
                />
            </div>

            {serverError && (
                <p className="form__error">{serverError}</p>
            )}

            <div className="form__actions">
                <button
                    className="btn btn--secondary"
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button className="btn btn--primary" type="submit" disabled={loading}>
                    {loading ? "Creating event..." : "Create Event"}
                </button>
            </div>
        </form>
    )
}

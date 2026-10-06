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

    return (
        <form className="groups-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label className="form-label" htmlFor="title">Title</label>
                <input
                    className="form-input"
                    type="text"
                    id="title"
                    name="title"
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="description">Description</label>
                <textarea
                    className="form-textarea"
                    id="description"
                    name="description"
                />
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="eventAt">Date &amp; Time</label>
                <input
                    className="form-input"
                    type="datetime-local"
                    id="eventAt"
                    name="eventAt"
                    required
                />
            </div>

            {serverError && (
                <div className="error-form" role="alert">{serverError}</div>
            )}

            <div className="form-actions">
                <button
                    className="groups-secondary-btn"
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button className="groups-primary-btn" type="submit" disabled={loading}>
                    {loading ? "Creating event..." : "Create Event"}
                </button>
            </div>
        </form>
    )
}

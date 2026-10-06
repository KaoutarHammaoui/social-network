"use client";

export default function Error({ error, reset }) {
    return (
        <div className="groups-error-state">
            <h2>Something went wrong.</h2>
            <p>{ error.message}</p>

            <button className="groups-primary-btn" onClick={() => reset()}>
                Try again
            </button>
        </div>
    );
}


"use client";
import { useAuth } from "./AuthProvider"

export default function Navbar() {
    const { user, loading, logout } = useAuth();

    return (
        <nav>
            <h1>Social Network</h1>

            {loading ? (
                <p>Loading...</p>
            ) : user ? (
                    <>
                        <p> {user.first_name}</p>
                        {user.nickname && (
                            <p>@{ user.nickname}</p>
                        )}
                        <button onClick={logout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <p>Not logged in</p>
            )}
            {/* <div>
                <a href="/">Home</a>
                <a href="/groups">Groups</a>
                <a href="/notifications">Notifications</a>
                <a href="/chat">Chat</a>
            </div> */}
        </nav>
    )
}
import { getProfile } from "@/lib/api/server/users";

export default async function ProfilePage({ params }) {
    const { id } = await params;

    try {
        const response = await getProfile(id);

        if (!response.ok) {
            console.error(`Failed to fetch profile. Status: ${response.status}`);
            return (
                <main className="p-4">
                    <p>Unable to load profile (Error {response.status}).</p>
                </main>
            );
        }

        const data = await response.json();
        const user = data.profile;

        if (!user) {
            return (
                <main className="p-4">
                    <p>Profile not found.</p>
                </main>
            );
        }

        return (
            <main className="p-4">
                <h1>{user.first_name} {user.last_name}</h1>
                <p>{user.about_me || "No bio available."}</p>
            </main>
        );

    } catch (error) {
        console.error("ProfilePage Error:", error);
        
        // Safely extract message string from Error object
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";

        return (
            <main className="p-4">
                <p>Error: {errorMessage}</p>
            </main>
        );
    }
}
import { getProfile } from "@/lib/api";

export default async function ProfilePage({ params }) {
    const { id } = await params;

    // const response = getProfile(id);

    // const user = await response.json();

    return (
        <main>
            {/* <h1>{user.first_name}</h1>
            <p>{ user.about_me}</p> */}
            <h1>Profile { id}</h1>
        </main>
    )
}
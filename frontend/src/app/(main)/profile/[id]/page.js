export default async function Profile({ params }) {
    const { id } = await params;

    const response = await fetch(
        `http://localhost:8080/api/users/${id}`
    );

    const user = await response.json();

    return (
        <main>
            <h1>{user.nickname}</h1>
            <p>{ user.about_me}</p>
        </main>
    )
}
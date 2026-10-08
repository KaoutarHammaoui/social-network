import Link from "next/link";

export default function NotFound() {
    return (
        <main className="not-found">
            <h1>404</h1>
            <h2>Page not found</h2>

            <p>
                Sorry, we couldn't find the page you're looking for.
            </p>

            <Link href="/">
                Go back home
            </Link>
        </main>
    );
}
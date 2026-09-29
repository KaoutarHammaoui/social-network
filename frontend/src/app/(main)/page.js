import Image from "next/image";
import styles from "./page.module.css";
import UserSearch from '@/components/user/UserSearch';

export default function HomePage() {
  return (
      <main >
        <h1>Home</h1>
        <UserSearch />
        <section>
          <h2>Latest posts</h2>

        </section>
      </main>
  );
}

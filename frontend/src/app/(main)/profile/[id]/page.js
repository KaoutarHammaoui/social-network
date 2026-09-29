import FollowersList from "@/components/profile/FollowersList";
import FollowingList from "@/components/profile/FollowingList";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileInfo from "@/components/profile/ProfileInfo";
import ProfileStats from "@/components/profile/ProfileStats";
import { getProfile } from "@/lib/api/server/users";
import { notFound } from "next/navigation";

export default async function ProfilePage({ params }) {
    const { id } = await params;

        const response = await getProfile(id);

        if (response.status==404) {
            notFound();
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));

            const errMessage= error.error || `${response.status}: unable to fetch profile`
            throw new Error(errMessage)

        }

        const data = await response.json();
        const user = data.profile;
        console.log(user);


        if (!user) {
            notFound();
        }

        /* =========================================================
           PROFILE PAGE
           ---------------------------------------------------------
           PRESENTATION ONLY. `getProfile`, the `response.status === 404` check,
           the `!response.ok` branch, the thrown Error, `data.profile`, the
           `!user` guard and all five child components with their exact props
           are unchanged. The original `className="profile-page"` is kept.

           WHAT CHANGED
           The page-level <main> became a <div>, because the (main) layout
           already renders the page's single <main> landmark and nesting a
           second one inside it is an accessibility problem.

           `.profile-page` is a vertical flex stack with a consistent gap, which
           is what turns these five previously-unrelated sibling sections into
           one page with a clear reading order:
               identity -> stats -> about -> followers -> following
           ========================================================= */
        return (
            <div className="profile-page">
                <ProfileHeader profile={user} />
                <ProfileStats profile={user} />
                <ProfileInfo profile={user} />
                <FollowersList followers={user.followers}/>
                <FollowingList followings={user.followings}/>
            </div>
        );
}

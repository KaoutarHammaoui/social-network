import { getFullImageUrl } from "../api/client/api";

const DEFAULT_AVATAR = "/default-profile.svg";

export function capitalize(str) {
  if (!str) return str; 
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function createGroupsUrl(search, mine, page) {
    const params = new URLSearchParams();

    params.set("search", search);
    params.set("mine", mine);
    params.set("page", page);

    return `/groups?${params.toString()}`;
}

export function getAvatar(imagePath) {
  return !imagePath ? DEFAULT_AVATAR : getFullImageUrl(imagePath);
}

// export function avatarImage(imagePath,userAvatar,userName) {
//   return userAvatar? 
//         (<img src={imagePath} alt={`Avatar de ${userName}`} className="profile-avatar"/>)
//       : (
//         <svg
//           className="profile-avatar"
//           width="22" height="22"
//           viewBox="0 0 24 24"
//           fill="none" stroke="currentColor" 
//           strokeWidth="1" 
//           strokeLinecap="round" 
//           strokeLinejoin="round">
//             <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
//             <circle cx="12" cy="7" r="4" />
//         </svg>
//       )
// }
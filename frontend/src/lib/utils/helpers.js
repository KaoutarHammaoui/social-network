import { getFullImageUrl } from "../api/client/api";

const DEFAULT_AVATAR = "/default-avatar.svg";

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


export function removeWhiteSpace(text) {
  return (text||"").replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
}

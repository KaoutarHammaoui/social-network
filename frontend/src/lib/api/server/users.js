import { apiFetch } from "./api";
import { createGroupsUrl } from "@/lib/utils/formatDate";

export async function getProfile(userId) {
    return apiFetch(`/api/users/${userId}`)
}

export async function getGroups(search = "", mine = false, page = 1) {
    const URL = createGroupsUrl(search,mine,page)

    return apiFetch(`/api${URL}`);
}

export async function getGroupDetails(groupID) {
    return apiFetch(`/api/groups/${groupID}`)
}
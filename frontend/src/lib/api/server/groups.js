import { createGroupsUrl } from "@/lib/utils/helpers";
import { apiFetch } from "./api";

export async function getGroups(search = "", mine = false, page = 1) {
    const URL = createGroupsUrl(search,mine,page)

    return apiFetch(`/api${URL}`);
}

export async function getGroupDetails(groupID) {
    return apiFetch(`/api/groups/${groupID}`)
}
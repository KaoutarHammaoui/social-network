export function createGroupsUrl(search, mine, page) {
    const params = new URLSearchParams();

    params.set("search", search);
    params.set("mine", mine);
    params.set("page", page);

    return `/groups?${params.toString()}`;
}
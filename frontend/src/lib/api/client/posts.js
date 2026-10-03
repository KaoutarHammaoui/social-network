"use client";

import { apiFetch } from "./api";


export async function InsertPost(data){
    let url = "/api/posts"
    let res = await apiFetch(url, {
        method: "POST", 
        body: data
    })
    let result = await res.json()
    console.log(result)
    return result
 
}
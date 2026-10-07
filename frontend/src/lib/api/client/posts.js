"use client";

import { apiFetch } from "./api";


export async function InsertPost(data){
    let url = "/api/posts"
    let res = await apiFetch(url, {
        method: "POST", 
        body: data
    })
    let result = await res.json()
    return result
 
}
export async function InsertCommentByPost(data){
    let url = `/api/comments`
    let res = await apiFetch(url, {
            method: "POST", 
            body: data
    })
    
    return await res.json()
}
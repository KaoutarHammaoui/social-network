"use client";

import { editProfile } from "@/lib/api/client/users";
import {validateProfileForm} from '@/lib/utils/profileValidation'
import { useState } from "react";
import { useRouter } from 'next/navigation';
import { capitalize } from "@/lib/utils/helpers";

export default function ProfileEditor({ profile , onSuccess }) {
    const router = useRouter();
    
    const [firstName, setFirstName] = useState(profile.first_name);
    const [lastName, setLastName] = useState(profile.last_name);
    const [password, setPassword] = useState("");
    const [nickname, setNickname] = useState(profile.nickname ?? "");
    const [aboutMe, setAboutMe] = useState(profile.about_me ?? "");
    const [dob, setDOB] = useState(
        profile.date_of_birth?.slice(0, 10) ?? ""
    );
    const [gender, setGender] = useState(profile.gender ?? "");
    const [email, setEmail] = useState(profile.email);
    const [isPublic, setIsPublic] = useState(profile.is_public);
    
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        setErrors({});
        setServerError("");


        const formData = new FormData(e.currentTarget);

        //validation
        const { isValid, errors } =
            validateProfileForm(formData,"update");
        
        if (!isValid) {
            setErrors(errors);
            return;
        }

        setLoading(true);
        
        try {
            const response = await editProfile(formData);

            const result = await response.json();

            if (!response.ok) {
                if (result.error) {
                    setServerError(result.error);
                    return;
                }
                if (result.errors && Object.keys(result.errors).length>0) {
                    setErrors(result.errors);
                    return;
                }

                setServerError("Update failed. Please try again.");
                return;
            }

            router.refresh();
            onSuccess();
        
        } catch (error) {
            console.error(error);
            setServerError(
                "Unable to connect to the server"
            );

        } finally {
            setLoading(false);
        }

    }



    return (
        <form onSubmit={handleSubmit}>
            <div>
                <label htmlFor="firstName">First name</label>
                <input type="text" id="firstName" name="first_name" value={firstName}  onChange={(e)=>{setFirstName(e.target.value)}} />
                {errors.first_name && (
                    <p>{errors.first_name}</p>
                )}
            </div>

            <div>
                <label htmlFor="lastName">Last name</label>
                <input type="text" id="lastName" name="last_name" value={lastName}  onChange={(e)=>{setLastName(e.target.value)}} />
                {errors.last_name && (
                    <p>{errors.last_name}</p>
                )}
            </div>

            <div>
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email" value={email}  onChange={(e)=>{setEmail(e.target.value)}}/>
                {errors.email && (
                    <p>{errors.email}</p>
                )}
            </div>

            <div>
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" placeholder="New password" value={password}  onChange={(e)=>{setPassword(e.target.value)}}/>
                {errors.password && (
                    <p>{errors.password}</p>
                )}
            </div>

            <div>
                <label htmlFor="dob">Date of birth</label>
                <input type="date" id="dob" name="date_of_birth" value={dob}  onChange={(e)=>{setDOB(e.target.value)}}/>
                {errors.date_of_birth && (
                    <p>{errors.date_of_birth}</p>
                )}
            </div>

            <div>
                <label htmlFor="nickname">Nickname</label>
                <input type="text" id="nickname" name="nickname" value={nickname}  onChange={(e)=>{setNickname(e.target.value)}}/>
                {errors.nickname && (
                    <p>{errors.nickname}</p>
                )}
            </div>
            
            <div>
                <label htmlFor="gender">Gender</label>
                <select id="gender" name="gender" value={gender} onChange={(e)=>{setGender(e.target.value)}}>
                    <option value="">Prefer not to say.</option>
                    {profile.gender == "male" || profile.gender == "female" ? (
                        <option value={profile.gender}>{capitalize(profile.gender)}</option>
                    ) : (
                        <>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                        </>
                    )}
                
                </select>
                {errors.gender && (
                    <p>{errors.gender}</p>
                )}
            </div>
            

            <div>
                <label htmlFor="aboutMe">About me</label>
                <textarea id="aboutMe" name="about_me" maxLength={150} value={aboutMe} onChange={(e)=>{setAboutMe(e.target.value)}}></textarea>
                {errors.about_me && (
                    <p>{errors.about_me}</p>
                )}
            </div>

            <div>
                <label htmlFor="isPublic">
                <input type="checkbox" id="isPublic" name="is_public" checked={isPublic}  onChange={(e)=>{setIsPublic(e.target.checked)}}/>
                Public Profile
                </label>
            </div>

            <div>
                <label htmlFor="avatar">Avatar</label>
                <input type="file" id="avatar" name="myImage" accept="image/*"/>
                {errors.avatar && (
                    <p>{errors.avatar}</p>
                )}
            </div>
            {serverError && (
                <p>{ serverError}</p>
            )}

            <button type="submit" disabled={loading}>
                {loading?"Updating Profile...":"Save"}
            </button>
        </form>
    )
}
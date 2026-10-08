"use client";

import { editProfile } from "@/lib/api/client/users";
import {validateProfileForm} from '@/lib/utils/profileValidation'
import { useState } from "react";
import { useRouter } from 'next/navigation';
import { capitalize } from "@/lib/utils/helpers";

export default function ProfileEditor({ profile , onSuccess, onCancel }) {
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
        <form className="profile-editor-form" onSubmit={handleSubmit}>
            <div className="profile-editor-field">
                <label className="profile-editor-label" htmlFor="firstName">First name</label>
                <input className="profile-editor-input" type="text" id="firstName" name="first_name" value={firstName}  onChange={(e)=>{setFirstName(e.target.value)}} />
                {errors.first_name && (
                    <p className="profile-editor-error">{errors.first_name}</p>
                )}
            </div>

            <div className="profile-editor-field">
                <label className="profile-editor-label" htmlFor="lastName">Last name</label>
                <input className="profile-editor-input" type="text" id="lastName" name="last_name" value={lastName}  onChange={(e)=>{setLastName(e.target.value)}} />
                {errors.last_name && (
                    <p className="profile-editor-error">{errors.last_name}</p>
                )}
            </div>

            <div className="profile-editor-field">
                <label className="profile-editor-label" htmlFor="email">Email</label>
                <input className="profile-editor-input" type="email" id="email" name="email" value={email}  onChange={(e)=>{setEmail(e.target.value)}}/>
                {errors.email && (
                    <p className="profile-editor-error">{errors.email}</p>
                )}
            </div>

            <div className="profile-editor-field">
                <label className="profile-editor-label" htmlFor="password">Password</label>
                <input className="profile-editor-input" type="password" id="password" name="password" placeholder="New password" value={password}  onChange={(e)=>{setPassword(e.target.value)}}/>
                {errors.password && (
                    <p className="profile-editor-error">{errors.password}</p>
                )}
            </div>

            <div className="profile-editor-field">
                <label className="profile-editor-label" htmlFor="dob">Date of birth</label>
                <input className="profile-editor-input" type="date" id="dob" name="date_of_birth" value={dob}  onChange={(e)=>{setDOB(e.target.value)}}/>
                {errors.date_of_birth && (
                    <p className="profile-editor-error">{errors.date_of_birth}</p>
                )}
            </div>

            <div className="profile-editor-field">
                <label className="profile-editor-label" htmlFor="nickname">Nickname</label>
                <input className="profile-editor-input" type="text" id="nickname" name="nickname" value={nickname}  onChange={(e)=>{setNickname(e.target.value)}}/>
                {errors.nickname && (
                    <p className="profile-editor-error">{errors.nickname}</p>
                )}
            </div>
            
            <div className="profile-editor-field">
                <label className="profile-editor-label" htmlFor="gender">Gender</label>
                <select className="profile-editor-input" id="gender" name="gender" value={gender} onChange={(e)=>{setGender(e.target.value)}}>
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
                    <p className="profile-editor-error">{errors.gender}</p>
                )}
            </div>
            

            <div className="profile-editor-field profile-editor-field-full">
                <label className="profile-editor-label" htmlFor="aboutMe">About me</label>
                <textarea className="profile-editor-input profile-editor-textarea" id="aboutMe" name="about_me" maxLength={150} value={aboutMe} onChange={(e)=>{setAboutMe(e.target.value)}}></textarea>
                {errors.about_me && (
                    <p className="profile-editor-error">{errors.about_me}</p>
                )}
            </div>

            <div className="profile-editor-field profile-editor-field-full">
                <label className="profile-editor-checkbox" htmlFor="isPublic">
                <input type="checkbox" id="isPublic" name="is_public" checked={isPublic}  onChange={(e)=>{setIsPublic(e.target.checked)}}/>
                Public Profile
                </label>
            </div>

            <div className="profile-editor-field profile-editor-field-full">
                <label className="profile-editor-label" htmlFor="avatar">Avatar</label>
                <input className="profile-editor-file" type="file" id="avatar" name="myImage" accept="image/*"/>
                {errors.avatar && (
                    <p className="profile-editor-error">{errors.avatar}</p>
                )}
            </div>
            {serverError && (
                <p className="profile-editor-error profile-editor-server-error">{ serverError}</p>
            )}

            <div className="profile-editor-actions">
                <button
                    className="profile-action-btn profile-action-btn-secondary profile-editor-action"
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>
                <button
                    className="profile-action-btn profile-action-btn-primary profile-editor-action"
                    type="submit"
                    disabled={loading}
                >
                    {loading?"Saving...":"Save"}
                </button>
            </div>
        </form>
    )
}

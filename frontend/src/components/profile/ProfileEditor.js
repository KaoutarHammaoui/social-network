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



    /* =========================================================
       PROFILE EDITOR
       ---------------------------------------------------------
       PRESENTATION ONLY. Every controlled `value` / `onChange` pair, all eleven
       `useState` initial values, `handleSubmit`, `validateProfileForm(formData,
       "update")`, the FormData read, `editProfile`, `result.error` /
       `result.errors` branching, `router.refresh()`, `onSuccess()`, all state,
       the `capitalize(profile.gender)` call, the gender <option> conditional
       block, `type="submit"`, `disabled={loading}` and every `name` / `id` /
       `htmlFor` / `maxLength` / `accept` / `checked` attribute are unchanged.

       WHAT CHANGED
       1. `.form .form--grid` on the <form>, matching the registration form.
          Because both classes are on the same element, the shared vertical
          rhythm still applies when the grid collapses to one column on mobile.
       2. `.field` on every field wrapper, plus `.field--invalid` when that
          field has an error, and `.field__label` / `.field__error` classes.
       3. `.form__row-full` on the About-me and Avatar rows so those two
          full-width controls span both columns (grid placement only).
       4. `.form__actions` on a new wrapper around the submit button, which
          becomes `btn btn--primary`. The Cancel button is supplied by the
          parent (EditProfileButton) and sits in its own action row beneath
          this form, so the two are visually separated by this form's bottom
          divider.
       ========================================================= */
    return (
        <form className="form form--grid" onSubmit={handleSubmit}>
            <div className={`field${errors.first_name ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="firstName">First name</label>
                <input type="text" id="firstName" name="first_name" value={firstName}  onChange={(e)=>{setFirstName(e.target.value)}} />
                {errors.first_name && (
                    <p className="field__error">{errors.first_name}</p>
                )}
            </div>

            <div className={`field${errors.last_name ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="lastName">Last name</label>
                <input type="text" id="lastName" name="last_name" value={lastName}  onChange={(e)=>{setLastName(e.target.value)}} />
                {errors.last_name && (
                    <p className="field__error">{errors.last_name}</p>
                )}
            </div>

            <div className={`field${errors.email ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="email">Email</label>
                <input type="email" id="email" name="email" value={email}  onChange={(e)=>{setEmail(e.target.value)}}/>
                {errors.email && (
                    <p className="field__error">{errors.email}</p>
                )}
            </div>

            <div className={`field${errors.password ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="password">Password</label>
                <input type="password" id="password" name="password" placeholder="New password" value={password}  onChange={(e)=>{setPassword(e.target.value)}}/>
                {errors.password && (
                    <p className="field__error">{errors.password}</p>
                )}
            </div>

            <div className={`field${errors.date_of_birth ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="dob">Date of birth</label>
                <input type="date" id="dob" name="date_of_birth" value={dob}  onChange={(e)=>{setDOB(e.target.value)}}/>
                {errors.date_of_birth && (
                    <p className="field__error">{errors.date_of_birth}</p>
                )}
            </div>

            <div className={`field${errors.nickname ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="nickname">Nickname</label>
                <input type="text" id="nickname" name="nickname" value={nickname}  onChange={(e)=>{setNickname(e.target.value)}}/>
                {errors.nickname && (
                    <p className="field__error">{errors.nickname}</p>
                )}
            </div>

            <div className={`field${errors.gender ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="gender">Gender</label>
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
                    <p className="field__error">{errors.gender}</p>
                )}
            </div>

            {/* The bio is a long free-text control, so it spans both columns. */}
            <div className={`field form__row-full${errors.about_me ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="aboutMe">About me</label>
                <textarea id="aboutMe" name="about_me" maxLength={150} value={aboutMe} onChange={(e)=>{setAboutMe(e.target.value)}}></textarea>
                {errors.about_me && (
                    <p className="field__error">{errors.about_me}</p>
                )}
            </div>

            <div className="field">
                <label className="field__label" htmlFor="isPublic">
                <input type="checkbox" id="isPublic" name="is_public" checked={isPublic}  onChange={(e)=>{setIsPublic(e.target.checked)}}/>
                Public Profile
                </label>
            </div>

            <div className={`field form__row-full${errors.avatar ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="avatar">Avatar</label>
                <input type="file" id="avatar" name="myImage" accept="image/*"/>
                {errors.avatar && (
                    <p className="field__error">{errors.avatar}</p>
                )}
            </div>

            {serverError && (
                <p className="form__error form__row-full">{ serverError}</p>
            )}

            <div className="form__actions form__row-full">
                <button className="btn btn--primary" type="submit" disabled={loading}>
                    {loading?"Updating Profile...":"Save"}
                </button>
            </div>
        </form>
    )
}
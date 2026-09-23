"use client";

import { useState } from "react";

export default function ProfileEditor({profile}) {
    const [firstName, setFirstName] = useState(profile.first_name);
    const [lastName, setLastName] = useState(profile.last_name);
    const [password, setPassword] = useState(profile.password);
    const [nickname, setNickname] = useState(profile.nickname ?? "");
    const [aboutMe, setsetAboutMe] = useState(profile.about_me ?? "");
    const [dob, setDOB] = useState(
        profile.date_of_birth?.slice(0, 10) ?? ""
    );
    const [gender, setGender] = useState(profile.gender ?? "");
    const [email, setEmail] = useState(profile.email);
    const [isPublic, setIsPublic] = useState(profile.is_public);
    const [avatar, setAvatar] = useState(null);
    
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);



    return (
        <form onSubmit={handleSubmit}>
            <div>
                <label htmlFor="firstName">First name</label>
                <input type="text" id="firstName" name="first_name" value={firstName}  />
                {errors.first_name && (
                    <p>{errors.first_name}</p>
                )}
            </div>

            <div>
                <label htmlFor="lastName">Last name</label>
                <input type="text" id="lastName" name="last_name" value={lastName}  />
                {errors.last_name && (
                    <p>{errors.last_name}</p>
                )}
            </div>

            <div>
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email" value={email} />
                {errors.email && (
                    <p>{errors.email}</p>
                )}
            </div>

            <div>
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" value={pa} />
                {errors.password && (
                    <p>{errors.password}</p>
                )}
            </div>

            <div>
                <label htmlFor="dob">Date of birth</label>
                <input type="date" id="dob" name="date_of_birth" value={firstName} />
                {errors.date_of_birth && (
                    <p>{errors.date_of_birth}</p>
                )}
            </div>

            <div>
                <label htmlFor="nickname">Nickname</label>
                <input type="text" id="nickname" name="nickname" value={firstName} />
                {errors.nickname && (
                    <p>{errors.nickname}</p>
                )}
            </div>

            <div>
                <label htmlFor="gender">Gender</label>
                <select id="gender" name="gender">
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                </select>
                {errors.gender && (
                    <p>{errors.gender}</p>
                )}
            </div>

            <div>
                <label htmlFor="aboutMe">About me</label>
                <textarea id="aboutMe" name="about_me" maxLength={150} value={firstName}></textarea>
                {errors.about_me && (
                    <p>{errors.about_me}</p>
                )}
            </div>

            <div>
                <label htmlFor="isPublic">
                <input type="checkbox" id="isPublic" name="is_public" />
                Public Profile
                </label>
            </div>

            <div>
                <label htmlFor="avatar">Avatar</label>
                <input type="file" id="avatar" name="myImage" accept="image/*" />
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
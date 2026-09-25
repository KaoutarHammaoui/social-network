"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { validateProfileForm } from '@/lib/utils/profileValidation';


export default function RegistrationForm() {
    const router = useRouter();

    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);


    async function handleSubmit(event) {
        event.preventDefault();

        setErrors({});
        setServerError("");


        const formData = new FormData(event.currentTarget);

        //validation
        const { isValid, errors } =
            validateProfileForm(formData);
        
        if (!isValid) {
            setErrors(errors);
            return;
        }

        setLoading(true);
        
        try {
            const response = await fetch("http://localhost:8080/api/auth/register", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                if (result.error) {
                    setServerError(
                        result.error || "Registration failed."
                    );
                    return;
                }
                if (result.errors && Object.keys(result.errors).length>0) {
                    setErrors(result.errors);
                    return;
                }

                setServerError("Registration failed. Please try again.");
                return;
            }

            router.push("/login");
        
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
                <input type="text" id="firstName" name="first_name" required />
                {errors.first_name && (
                    <p>{errors.first_name}</p>
                )}
            </div>

            <div>
                <label htmlFor="lastName">Last name</label>
                <input type="text" id="lastName" name="last_name" required />
                {errors.last_name && (
                    <p>{errors.last_name}</p>
                )}
            </div>

            <div>
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email" required/>
                {errors.email && (
                    <p>{errors.email}</p>
                )}
            </div>

            <div>
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" required/>
                {errors.password && (
                    <p>{errors.password}</p>
                )}
            </div>

            <div>
                <label htmlFor="dob">Date of birth</label>
                <input type="date" id="dob" name="date_of_birth" required/>
                {errors.date_of_birth && (
                    <p>{errors.date_of_birth}</p>
                )}
            </div>

            <div>
                <label htmlFor="nickname">Nickname</label>
                <input type="text" id="nickname" name="nickname" />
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
                <textarea id="aboutMe" name="about_me" maxLength={150}></textarea>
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
                {loading?"Creating account...":"Register"}
            </button>
        </form>
    )
}


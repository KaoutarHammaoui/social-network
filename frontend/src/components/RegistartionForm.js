"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { validateProfileForm } from '@/lib/utils/profileValidation';
import { registerRequest } from '@/lib/api/client/users';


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
            const response = await registerRequest(formData);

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
        <form className="auth-form auth-form-grid" onSubmit={handleSubmit}>
            <div className="auth-field">
                <label className="auth-label" htmlFor="firstName">First name <span className="auth-required">*</span></label>
                <input className="auth-input" type="text" id="firstName" name="first_name" required />
                {errors.first_name && (
                    <p className="auth-error">{errors.first_name}</p>
                )}
            </div>

            <div className="auth-field">
                <label className="auth-label" htmlFor="lastName">Last name <span className="auth-required">*</span></label>
                <input className="auth-input" type="text" id="lastName" name="last_name" required />
                {errors.last_name && (
                    <p className="auth-error">{errors.last_name}</p>
                )}
            </div>

            <div className="auth-field">
                <label className="auth-label" htmlFor="email">Email <span className="auth-required">*</span></label>
                <input className="auth-input" type="email" id="email" name="email" required/>
                {errors.email && (
                    <p className="auth-error">{errors.email}</p>
                )}
            </div>

            <div className="auth-field">
                <label className="auth-label" htmlFor="password">Password <span className="auth-required">*</span></label>
                <input className="auth-input" type="password" id="password" name="password" required/>
                {errors.password && (
                    <p className="auth-error">{errors.password}</p>
                )}
            </div>

            <div className="auth-field">
                <label className="auth-label" htmlFor="dob">Date of birth <span className="auth-required">*</span></label>
                <input className="auth-input" type="date" id="dob" name="date_of_birth" required/>
                {errors.date_of_birth && (
                    <p className="auth-error">{errors.date_of_birth}</p>
                )}
            </div>

            <div className="auth-field">
                <label className="auth-label" htmlFor="nickname">Nickname</label>
                <input className="auth-input" type="text" id="nickname" name="nickname" />
                {errors.nickname && (
                    <p className="auth-error">{errors.nickname}</p>
                )}
            </div>

            <div className="auth-field">
                <label className="auth-label" htmlFor="gender">Gender</label>
                <select className="auth-input auth-select" id="gender" name="gender">
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                </select>
                {errors.gender && (
                    <p className="auth-error">{errors.gender}</p>
                )}
            </div>

            <div className="auth-field auth-field-full">
                <label className="auth-label" htmlFor="aboutMe">About me</label>
                <textarea className="auth-input auth-textarea" id="aboutMe" name="about_me" maxLength={150}></textarea>
                {errors.about_me && (
                    <p className="auth-error">{errors.about_me}</p>
                )}
            </div>

            <div className="auth-field auth-field-full">
                <label className="auth-checkbox" htmlFor="isPublic">
                <input className="auth-checkbox-input" type="checkbox" id="isPublic" name="is_public" />
                Public Profile
                </label>
            </div>

            <div className="auth-field auth-field-full">
                <label className="auth-label" htmlFor="avatar">Avatar</label>
                <input className="auth-file" type="file" id="avatar" name="myImage" accept="image/*" />
                {errors.avatar && (
                    <p className="auth-error">{errors.avatar}</p>
                )}
            </div>
            {serverError && (
                <p className="auth-error auth-server-error">{ serverError}</p>
            )}

            <button className="auth-submit auth-field-full" type="submit" disabled={loading}>
                {loading?"Creating account...":"Register"}
            </button>
        </form>
    )
}

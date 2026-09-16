"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';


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
            validateRegistration(formData);
        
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

            router.push("/login")
        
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

function validateRegistration(formData) {
    const errors = {}
    
    const firstName = formData.get("first_name")?.trim();
    const lastName = formData.get("last_name")?.trim();
    const gender = formData.get("gender")?.trim().toLowerCase();
    const nickname = formData.get("nickname")?.trim();
    const dob = formData.get("date_of_birth")?.trim();
    const email = formData.get("email")?.trim();
    const password = formData.get("password") || "";
    const aboutMe = formData.get("about_me")?.trim();
    const avatar = formData.get("avatar");
    

    //Required

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email) {
        errors.email = "Email address is required.";
    } else if(!emailRegex.test(email)){
        errors.email = "Please enter a valid email address";
    }

    const nameRegex = /^[a-zA-Z]{3,20}$/;
    if (!firstName) {
        errors.first_name = "First name is required.";
    } else if (!nameRegex.test(firstName)) {
        errors.first_name = "First name should containe at least 3 letters."
    }
    if (!lastName) {
        errors.last_name = "Last name is required.";
    } else if (!nameRegex.test(lastName)) {
        errors.last_name = "Last name should containe at least 3 letters."
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[ -~]{8,64}$/;
    if (!password) {
        errors.password = "Password is required.";
    } else if (!passwordRegex.test(password)) {
        errors.password = "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, and a digit.";
    }

    if (!dob) {
        errors.date_of_birth = "Date of birth is required.";
    } else {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff<0 || (monthDiff===0 && today.getDate()<birthDate.getDate)) {
            age--;
        }

        if (isNaN(birthDate.getTime())) {
            errors.date_of_birth="Please enter a valid date."
        }else if (age<13) {
            errors.date_of_birth = "You must be at least 13 years old to register.";
        }

    }

    //Optional

    if (gender && !["male","female"].includes(gender)) {
        errors.gender = "Please select a valid gender option.";
    }


    const nicknameRegex = /^[!-?A-~]{3,15}$/;
    if (nickname && !nicknameRegex.test(nickname)) {
        errors.nickname = "Nickname must be 3 to 15 characters long with no @";
    }

    const maxLength = 150;
    if (aboutMe && aboutMe.length>maxLength) {
        errors.about_me=`About me cannot exceed 150 characters {currently ${aboutMe.length}/${maxLength}.`
    }

    if (avatar && avatar.size > 0) {
        const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
        const maxSize = 5 * 1024 * 1024;

        if (!allowedTypes.includes(avatar.type)) {
            errors.avatar = "Avatar must be a JPEG, PNG, or GIF image.";
        }else if (avatar.size> maxSize) {
            errors.avatar = "Avatar file must be less than 5MB.";
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    }
}
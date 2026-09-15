"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';


export default function LoginForm() {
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
        try {
            const response = await fetch("http://localhost:8080/api/auth/login", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                    setServerError(
                        result.error || "Login failed."
                    );
                    return;
            }
            const userId = response.user_id;
            router.push(`/profile/${userId}`);
        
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
                <label htmlFor="identifier">Email or Nickname</label>
                <input type="text" id="identifier" name="identifier" required/>
                {errors.identifier && (
                    <p>{errors.identifier}</p>
                )}
            </div>

            <div>
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" required/>
                {errors.password && (
                    <p>{errors.password}</p>
                )}
            </div>

            

            {serverError && (
                <p>{ serverError}</p>
            )}

            <button type="submit" disabled={loading}>
                {loading?"logging in...":"login"}
            </button>
        </form>
    )
}
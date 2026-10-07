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
            validateLogin(formData);
        
        if (!isValid) {
            setErrors(errors);
            return;
        }

        setLoading(true);

        
        try {
            const data = Object.fromEntries(formData);
            const loginData = JSON.stringify(data);

            const response = await fetch("http://localhost:8080/api/auth/login", {
                method: "POST",
                body: loginData,
                credentials:"include",
            });

            const result = await response.json();

            if (!result.ok) {
                if (result.error) {
                    setServerError(
                        result.error || "Login failed."
                    );
                    return;
                }
                if (result.errors && Object.keys(result.errors).length>0) {
                    setErrors(result.errors);
                    return;
                }
            }
            const userId = result.user_id;
            router.push(`/`);
        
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
        <form className="auth-form auth-form-single" onSubmit={handleSubmit}>

            <div className="auth-field">
                <label className="auth-label" htmlFor="identifier">Email or Nickname</label>
                <input className="auth-input" type="text" id="identifier" name="identifier" required/>
                {errors.identifier && (
                    <p className="auth-error">{errors.identifier}</p>
                )}
            </div>

            <div className="auth-field">
                <label className="auth-label" htmlFor="password">Password</label>
                <input className="auth-input" type="password" id="password" name="password" required/>
                {errors.password && (
                    <p className="auth-error">{errors.password}</p>
                )}
            </div>

            

            {serverError && (
                <p className="auth-error auth-server-error">{ serverError}</p>
            )}

            <button className="auth-submit" type="submit" disabled={loading}>
                {loading?"logging in...":"login"}
            </button>
        </form>
    )
}

function validateLogin(formData) {
    const errors = {};

    const identifier = formData.get("identifier")?.trim();
    const password = formData.get("password") || "";

    if (!identifier) {
        errors.identifier = "Identifier is required.";
    }

    if (!password) {
        errors.password = "Password is required.";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    }
}

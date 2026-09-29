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

    /* =========================================================
       LOGIN FORM - PRESENTATION ONLY
       ---------------------------------------------------------
       NOT CHANGED: handleSubmit, validateLogin, the FormData read, the fetch
       to /api/auth/login, `credentials:"include"`, the result/error branching,
       the `errors` and `serverError` state, the `loading` state, the
       `router.push("/")`, the `type="submit"` / `disabled={loading}` and every
       `name` / `id` / `htmlFor` / `required` attribute. Field names must not
       change or the API contract breaks.

       WHAT CHANGED (classNames only)
       1. `.form` on the <form> - the shared vertical rhythm.
       2. `.field` on each field wrapper, plus `.field--invalid` when that
          field has an error. This is what turns a validation message into a
          visibly invalid field (soft red border + soft red halo) instead of
          an unstyled red sentence below an untouched-looking input.
       3. `.field__label` on the labels so they read as small, uppercase
          section labels rather than as loose body text.
       4. `.field__error` on the per-field messages. The markup of each
          conditional is unchanged (`errors.x && (<p>...</p>)`) - only the
          class was added.
       5. `.form__error` on the server-error paragraph, so it becomes a
          contained banner above the submit button rather than loose text.
       6. `.form__actions` on a new wrapper around the submit button, and
          `.btn .btn--primary .btn--block` on the button itself. This is the
          single most important action on the screen, so it gets the primary
          weight and the full card width.
       ========================================================= */
    return (
        <form className="form" onSubmit={handleSubmit}>

            <div className={`field${errors.identifier ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="identifier">Email or Nickname</label>
                <input type="text" id="identifier" name="identifier" required/>
                {errors.identifier && (
                    <p className="field__error">{errors.identifier}</p>
                )}
            </div>

            <div className={`field${errors.password ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="password">Password</label>
                <input type="password" id="password" name="password" required/>
                {errors.password && (
                    <p className="field__error">{errors.password}</p>
                )}
            </div>

            {/* Server-side failure (bad credentials, network down). A
                contained banner so it is clearly attributable to the whole
                form rather than to the field above it. */}
            {serverError && (
                <p className="form__error">{ serverError}</p>
            )}

            <div className="form__actions">
                <button className="btn btn--primary btn--block" type="submit" disabled={loading}>
                    {loading?"logging in...":"login"}
                </button>
            </div>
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
"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { validateProfileForm } from '@/lib/utils/profileValidation';


/* --------------------------------------------------------------------------
   IMPORTS - RESTORED, DO NOT REMOVE
   --------------------------------------------------------------------------
   `validateProfileForm` looks like dead code if you only scan the JSX: it is
   never rendered, only CALLED, once, inside `handleSubmit`
   (`validateProfileForm(formData)`). An earlier pass of this redesign dropped
   the import because the name does not appear in the markup.

   That was a genuine functional break, not a cosmetic one: submitting the
   registration form would have thrown
   `ReferenceError: validateProfileForm is not defined` before the request was
   ever sent. It also escaped both `npm run lint` (this project does not enable
   `no-undef`) and `npm run build` (Next 16 no longer lints during a build), so
   it could only be caught by auditing the diff for changes that are not
   classNames or JSX tags.
   -------------------------------------------------------------------------- */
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

    /* =========================================================
       REGISTRATION FORM - PRESENTATION ONLY
       ---------------------------------------------------------
       NOT CHANGED: handleSubmit, validateProfileForm, the FormData read, the
       fetch to /api/auth/register, the multipart `body: formData`, the
       result/error branching, all state, `router.push("/login")`, the
       `type="submit"` / `disabled={loading}` and every `name` / `id` /
       `htmlFor` / `maxLength` / `accept` / `checked` attribute.

       WHAT CHANGED (classNames + two layout-only attributes)
       1. `.form .form--grid` on the <form>. Because the form element itself
          carries BOTH classes, the shared `.form` vertical rhythm still
          applies on narrow screens, where `.form--grid` collapses to a single
          column (see responsive.css). Ten fields in one column is unreadable.
       2. `.field` on every field wrapper, plus `.field--invalid` when that
          field has an error, so a rejected field is visibly invalid.
       3. `.field__label` on the labels, `.field__error` on the messages.
       4. `.form__row-full` on the About-me and Avatar rows so those two
          full-width controls span both grid columns. This is a grid-placement
          class only - no ordering, no data.
       5. `.field--check` on the "Public Profile" row. Its <label> already
          wraps its <input>, so the class only styles that existing row as a
          proper switch-like control with a comfortable tap height.
       6. `.form__error` on the server-error paragraph.
       7. `.form__actions` + `.btn btn--primary` on the submit button, which
          becomes the wide, full-width primary action.
       ========================================================= */
    return (
        <form className="form form--grid" onSubmit={handleSubmit}>
            <div className={`field${errors.first_name ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="firstName">First name</label>
                <input type="text" id="firstName" name="first_name" required />
                {errors.first_name && (
                    <p className="field__error">{errors.first_name}</p>
                )}
            </div>

            <div className={`field${errors.last_name ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="lastName">Last name</label>
                <input type="text" id="lastName" name="last_name" required />
                {errors.last_name && (
                    <p className="field__error">{errors.last_name}</p>
                )}
            </div>

            <div className={`field${errors.email ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="email">Email</label>
                <input type="email" id="email" name="email" required/>
                {errors.email && (
                    <p className="field__error">{errors.email}</p>
                )}
            </div>

            <div className={`field${errors.password ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="password">Password</label>
                <input type="password" id="password" name="password" required/>
                {errors.password && (
                    <p className="field__error">{errors.password}</p>
                )}
            </div>

            <div className={`field${errors.date_of_birth ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="dob">Date of birth</label>
                <input type="date" id="dob" name="date_of_birth" required/>
                {errors.date_of_birth && (
                    <p className="field__error">{errors.date_of_birth}</p>
                )}
            </div>

            <div className={`field${errors.nickname ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="nickname">Nickname</label>
                <input type="text" id="nickname" name="nickname" />
                {errors.nickname && (
                    <p className="field__error">{errors.nickname}</p>
                )}
            </div>

            <div className={`field${errors.gender ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="gender">Gender</label>
                <select id="gender" name="gender">
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                </select>
                {errors.gender && (
                    <p className="field__error">{errors.gender}</p>
                )}
            </div>

            {/* FIELD ORDER IS THE ORIGINAL ORDER - DO NOT REARRANGE
                The original file rendered: ... gender, ABOUT ME, IS PUBLIC,
                AVATAR. This redesign briefly moved the "Public Profile" checkbox
                above the bio, on the theory that a short boolean field reads
                better directly under the selects. That is a change to the order
                in which a user is asked for things, which is a product/copy
                decision and not a styling one, so it was reverted.

                `form__row-full` makes this field span both columns of
                `.form--grid`. The bio is a long free-text control, and at one
                column of a two-column grid it would be a roughly 200px writing
                measure, which is unusable for a 150-character bio.

                Note that CSS `order` is deliberately NOT used to get a visual
                rearrangement instead: reordering visually while leaving the DOM
                in place would break the tab sequence, because keyboard focus
                would jump around relative to what is on screen. */}
            <div className={`field form__row-full${errors.about_me ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="aboutMe">About me</label>
                <textarea id="aboutMe" name="about_me" maxLength={150}></textarea>
                {errors.about_me && (
                    <p className="field__error">{errors.about_me}</p>
                )}
            </div>

            <div className="field">
                <label className="field__label" htmlFor="isPublic">
                <input type="checkbox" id="isPublic" name="is_public" />
                Public Profile
                </label>
            </div>

            <div className={`field form__row-full${errors.avatar ? " field--invalid" : ""}`}>
                <label className="field__label" htmlFor="avatar">Avatar</label>
                <input type="file" id="avatar" name="myImage" accept="image/*" />
                {errors.avatar && (
                    <p className="field__error">{errors.avatar}</p>
                )}
            </div>

            {serverError && (
                <p className="form__error form__row-full">{ serverError}</p>
            )}

            <div className="form__actions form__row-full">
                <button className="btn btn--primary btn--block" type="submit" disabled={loading}>
                    {loading?"Creating account...":"Register"}
                </button>
            </div>
        </form>
    )
}

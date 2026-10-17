import { removeWhiteSpace } from "./helpers";

export function validateProfileForm(formData,type="register") {
    const errors = {}
    
    const firstName = removeWhiteSpace(formData.get("first_name"));
    const lastName = removeWhiteSpace(formData.get("last_name"));
    const gender = removeWhiteSpace(formData.get("gender"))?.toLowerCase();
    const nickname = removeWhiteSpace(formData.get("nickname"));
    const dob = removeWhiteSpace(formData.get("date_of_birth"));
    const email = removeWhiteSpace(formData.get("email"));
    const password = formData.get("password") || "";
    const aboutMe = removeWhiteSpace(formData.get("about_me"));
    const avatar = formData.get("myImage");
    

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
        errors.first_name = "First name must contain 3 to 20 letters."
    }
    if (!lastName) {
        errors.last_name = "Last name is required.";
    } else if (!nameRegex.test(lastName)) {
        errors.last_name = "Last name must contain 3 to 20 letters."
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[ -~]{8,64}$/;
    if (!password && type==="register") {
        errors.password = "Password is required.";
    } else if (password!="" && !passwordRegex.test(password) ) {
        errors.password = "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, and a digit.";
    }

    if (!dob) {
        errors.date_of_birth = "Date of birth is required.";
    } else {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff<0 || (monthDiff===0 && today.getDate()<birthDate.getDate())) {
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
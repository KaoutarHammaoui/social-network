import { useState } from 'react';
import ProfileEditor from './ProfileEditor';

export default function EditProfileButton({profile}) {
    const [editing, setEditing] = useState(false);

    if (!editing) {
        return (
            <button
                type='button'
                onClick={()=>setEditing(true)}>
                Edit profile
            </button>
        )
    }

    return (
        <div>
            <ProfileEditor
                profile={profile}
                onSuccess={()=>{setEditing(false)}}
            />
            <button
                type="button"
                onClick={() => setEditing(false)}
            >
                Cancel
            </button>
        </div>
    )
}
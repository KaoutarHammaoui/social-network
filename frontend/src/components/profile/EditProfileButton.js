import { useState } from 'react';
import ProfileEditor from './ProfileEditor';

export default function EditProfileButton({profile}) {
    const [editing, setEditing] = useState(false);

    if (!editing) {
        return (
            <button
                className="profile-action-btn profile-action-btn-secondary"
                type='button'
                onClick={()=>setEditing(true)}>
                Edit profile
            </button>
        )
    }

    return (
        <div className="profile-editor-panel">
            <ProfileEditor
                profile={profile}
                onSuccess={()=>{setEditing(false)}}
            />
            <button
                className="profile-action-btn profile-action-btn-secondary profile-editor-cancel"
                type="button"
                onClick={() => setEditing(false)}
            >
                Cancel
            </button>
        </div>
    )
}

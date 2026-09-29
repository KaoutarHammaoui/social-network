import { useState } from 'react';
import ProfileEditor from './ProfileEditor';

export default function EditProfileButton({profile}) {
    const [editing, setEditing] = useState(false);

    /* =========================================================
       EDIT PROFILE TOGGLE
       ---------------------------------------------------------
       PRESENTATION ONLY. The `editing` state, both `setEditing` calls, the two
       returns, the `onClick` handlers, `type` attributes, and the
       `<ProfileEditor profile onSuccess />` props are all unchanged.

       WHAT CHANGED
       1. "Edit profile" becomes `btn btn--secondary`. It is the owner's own
          action on their own profile, and the relationship controls (Follow /
          Following) are the primary-weight controls in this header, so the
          edit action stays one step below them.
       2. The expanded editor gets `profile-editor` on the existing <div>. This
          is important: a 10-field form appearing inline directly beside the
          avatar would otherwise look like it belongs to the identity block.
          The class gives it its own inset surface, a divider above it and its
          own padding, so it reads as a separate editing mode.
       3. "Cancel" becomes `btn btn--ghost`.
       4. A new `.profile-editor__actions` wrapper groups the editor's own Save
          button and this Cancel button on a shared right-aligned action row.
          This is a layout-only wrapper with no props and no handlers.
       ========================================================= */
    if (!editing) {
        return (
            <button
                type='button'
                className="btn btn--secondary"
                onClick={()=>setEditing(true)}>
                Edit profile
            </button>
        )
    }

    return (
        <div className="profile-editor">
            <ProfileEditor
                profile={profile}
                onSuccess={()=>{setEditing(false)}}
            />

            {/* PRESENTATION-ONLY WRAPPER: aligns the editor's Save button and
                this Cancel button together as one action row. */}
            <div className="profile-editor__actions">
                <button
                    className="btn btn--ghost"
                    type="button"
                    onClick={() => setEditing(false)}
                >
                    Cancel
                </button>
            </div>
        </div>
    )
}

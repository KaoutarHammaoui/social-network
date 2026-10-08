package chat

func (r *Repositiry) CreateGroupMessage(groupID int64, senderID int, content string) (*GroupMsg, error) {
	query := `INSERT INTO group_messages (group_id, sender_id, content) VALUES (?, ?, ?)`
	res, err := r.db.Exec(query, groupID, senderID, content)
	if err != nil {
		return nil, err
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}

	return r.GetGroupMessageByID(int(id))
}

func (r *Repositiry) GetGroupMessageByID(id int) (*GroupMsg, error) {
	query := `SELECT id, group_id, sender_id, content, created_at FROM group_messages WHERE id = ?`

	var m GroupMsg
	err := r.db.QueryRow(query, id).Scan(&m.ID, &m.GroupId, &m.SenderId, &m.Content, &m.CreateAt)
	if err != nil {
		return nil, err
	}
	return &m, nil
}

func (r *Repositiry) GetGroupMessages(groupID int64, limit, offset int) ([]GroupMsg, error) {
	query := `
		SELECT id, group_id, sender_id, content, created_at
		FROM (
			SELECT id, group_id, sender_id, content, created_at
			FROM group_messages
			WHERE group_id = ?
			ORDER BY created_at DESC, id DESC
			LIMIT ? OFFSET ?
		)
		ORDER BY created_at ASC, id ASC
	`
	rows, err := r.db.Query(query, groupID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var messages []GroupMsg
	for rows.Next() {
		var m GroupMsg
		if err := rows.Scan(&m.ID, &m.GroupId, &m.SenderId, &m.Content, &m.CreateAt); err != nil {
			return nil, err
		}
		messages = append(messages, m)
	}
	return messages, rows.Err()
}

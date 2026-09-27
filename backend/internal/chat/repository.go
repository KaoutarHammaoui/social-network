package chat

import (
	"database/sql"
)

type Repositiry struct {
	db *sql.DB
}

func NewRepo(db *sql.DB) *Repositiry {
	return &Repositiry{db: db}
}

func (r *Repositiry) CreateMessage(senderID, receiverId int, content string) (*Message, error) {
	query := `INSERT INTO messages (sender_id,receiver_id,content) VALUES (?,?,?)`
	res, resErr := r.db.Exec(query, senderID, receiverId, content)
	if resErr != nil {
		return nil, resErr
	}
	InsertedId, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}
	return r.GetMessageByID(int(InsertedId))
}

func (r *Repositiry) GetMessageByID(id int) (*Message, error) {
	var m Message
	query := `SELECT id, sender_id, receiver_id,content,is_read,created_at FROM messages WHERE id=?`

	resErr := r.db.QueryRow(query, id).Scan(&m.ID, &m.SenderId, &m.Receiver_id, &m.Content,&m.IsRead, &m.Created_at)
	if resErr != nil {
		return nil, resErr
	}
	return &m, nil
}

func (r *Repositiry) GetConversation(fstUser, ndUser,limit,offset int)([]Message,error){
	//THE WHERE CONDITION IS NOT DUPLICATED, TS JUST 2 CHECK BOTH USER 1 ADN USER2
	query:=`SELECT id, sender_id, receiver_id,content,is_read,created_at FROM messages WHERE (sender_id=? AND receiver_id =?) OR (sender_id=? AND receiver_id =?) ORDER BY created_at ASC LIMIT? OFFSET?`
	rows,resErr:=r.db.Query(query,fstUser,ndUser,ndUser,fstUser,limit,offset)
	if resErr!=nil{
		return nil,resErr
	}
	defer rows.Close()
	var conversation []Message
	for rows.Next(){
		var m Message
		if err:= rows.Scan(&m.ID,&m.SenderId,&m.Receiver_id,&m.Content,&m.IsRead,&m.Created_at);err!=nil{
			return nil,err 
		}
		conversation = append(conversation, m)

	}
	return  conversation,rows.Err()	
}

func (r *Repositiry) MarkASREad(msgID int)(error){
	query:=`UPDATE messages SET is_read =1 WHERE id=?`
	_,err:= r.db.Exec(query,msgID)
	
	return  err
}

func (r *Repositiry) GetUnreadMsgsCount (userId int) (int,error){
	query:=`SELECT COUNT(*) FROM messages WHERE receiver_id=? AND is_read=0`
	var count int
	CountErr:=r.db.QueryRow(query,userId).Scan(&count)
	if CountErr!=nil{
		return 0,CountErr
	}
	return count,nil
}
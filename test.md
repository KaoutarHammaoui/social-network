Post : 
    3 state
        public (alll users )
        almost Private (only followers)
        private only the followers chosen by the creator of the post will able to see it 


COntext in sql
opértion sql depend d la requete http si est il annulée , annule aussi l'opération sql
context.Context 
type Context interface {
    Deadline() (deadline time.Time, ok bool)
    Done() <-chan struct{} // lorsqu'il le context est annulée (channel fermé)
    Err() error
    Value(key any) any
}
Un channel permet à des goroutines de communiquer ou d'attendre un événement.
Donc le package  d GO qui creer le contexrt c est une interface 
                  Context
                     │
          ┌──────────┴──────────┐
          ↓                     ↓
   client déconnecte       timeout atteint
          │                     │
          ↓                     ↓
      cancel                  cancel
          └──────────┬──────────┘
                     ↓
               Done() fermé
                     ↓
              opérations
              informées

              /**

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
 * Tactique Awale optimisée
 * -------------------------------------------------
 * Stratégie : recherche minimax avec élagage alpha-bêta et
 * approfondissement itératif (iterative deepening), bornée par
 * un budget de temps par coup. Évalue chaque position selon :
 *   - la différence de graines capturées (poids dominant)
 *   - le contrôle du plateau (graines de son côté)
 *   - la mobilité (nombre de coups légaux)
 *   - la vulnérabilité (trous à 1 ou 2 graines exposés à une capture)
 *
 * @param {Object} initialState - Etat initial du jeu (optionnel).
 * @param {string} playerId - Identifiant du joueur.
 * @returns {Function} - Fonction qui prend l'état courant et renvoie un coup valide.
 */

// ----- Constantes de temps -----
const TIME_BUDGET_MS = 450; // budget de réflexion par coup
const MAX_DEPTH = 9;

// ----- Aide : plage de trous d'un joueur -----
function range(player) {
  return player === 1 ? [0, 5] : [6, 11];
}

function opponentOf(player) {
  return player === 1 ? 2 : 1;
}

// ----- Simule un coup : semis + capture -----
function applyMove(state, idx, player) {
  const work = state.slice();
  let seeds = work[idx];
  work[idx] = 0;
  let pos = idx;

  while (seeds > 0) {
    pos = (pos + 1) % 12;
    if (pos === idx) continue; // on saute le trou de départ (règle de la boucle)
    work[pos]++;
    seeds--;
  }

  const [olo, ohi] = range(opponentOf(player));
  let captured = 0;
  let cp = pos;
  while (cp >= olo && cp <= ohi && (work[cp] === 2 || work[cp] === 3)) {
    captured += work[cp];
    work[cp] = 0;
    cp--;
  }

  return { state: work, captured, lastPos: pos };
}

function sideSum(state, player) {
  const [lo, hi] = range(player);
  let s = 0;
  for (let i = lo; i <= hi; i++) s += state[i];
  return s;
}

// ----- Génère les coups légaux (respecte la règle "no starving") -----
function getLegalMoves(state, player) {
  const [lo, hi] = range(player);
  const raw = [];
  for (let i = lo; i <= hi; i++) if (state[i] > 0) raw.push(i);
  if (raw.length === 0) return [];

  const opp = opponentOf(player);
  const safe = raw.filter((i) => {
    const { state: ns } = applyMove(state, i, player);
    return sideSum(ns, opp) > 0;
  });

  return safe.length > 0 ? safe : raw;
}

// ----- Fonction d'évaluation heuristique -----
function evaluate(state, rootPlayer, capDiff) {
  const opp = opponentOf(rootPlayer);
  const [mlo, mhi] = range(rootPlayer);

  const mySeeds = sideSum(state, rootPlayer);
  const oppSeeds = sideSum(state, opp);

  let vulnerability = 0;
  for (let i = mlo; i <= mhi; i++) {
    if (state[i] === 1 || state[i] === 2) vulnerability++;
  }

  const mobility = getLegalMoves(state, rootPlayer).length;

  return capDiff * 15 + (mySeeds - oppSeeds) * 1 + mobility * 0.5 - vulnerability * 1.5;
}

// ----- Recherche minimax + alpha-bêta -----
function search(state, toMove, depth, alpha, beta, c1, c2, rootPlayer, deadline) {
  if (depth === 0 || Date.now() > deadline) {
    const diff = rootPlayer === 1 ? c1 - c2 : c2 - c1;
    return { score: evaluate(state, rootPlayer, diff), move: null };
  }

  const moves = getLegalMoves(state, toMove);

  if (moves.length === 0) {
    // Fin de partie naturelle : chacun garde les graines de son côté.
    const c1f = c1 + (toMove === 1 ? 0 : sideSum(state, 1));
    const c2f = c2 + (toMove === 2 ? 0 : sideSum(state, 2));
    const finalC1 = toMove === 1 ? c1 + sideSum(state, 1) : c1;
    const finalC2 = toMove === 2 ? c2 + sideSum(state, 2) : c2;
    const diff = rootPlayer === 1 ? finalC1 - finalC2 : finalC2 - finalC1;
    return { score: diff * 15, move: null };
  }

  // Tri des coups : on essaie d'abord ceux qui capturent le plus (meilleur élagage)
  const scored = moves.map((m) => {
    const { captured } = applyMove(state, m, toMove);
    return { m, captured };
  });
  scored.sort((a, b) => b.captured - a.captured);
  const orderedMoves = scored.map((s) => s.m);

  const maximizing = toMove === rootPlayer;
  let bestMove = orderedMoves[0];
  let best = maximizing ? -Infinity : Infinity;

  for (const move of orderedMoves) {
    const { state: ns, captured } = applyMove(state, move, toMove);
    const nc1 = toMove === 1 ? c1 + captured : c1;
    const nc2 = toMove === 2 ? c2 + captured : c2;

    const res = search(ns, opponentOf(toMove), depth - 1, alpha, beta, nc1, nc2, rootPlayer, deadline);

    if (maximizing) {
      if (res.score > best) {
        best = res.score;
        bestMove = move;
      }
      alpha = Math.max(alpha, best);
    } else {
      if (res.score < best) {
        best = res.score;
        bestMove = move;
      }
      beta = Math.min(beta, best);
    }

    if (alpha >= beta) break; // élagage alpha-bêta
    if (Date.now() > deadline) break;
  }

  return { score: best, move: bestMove };
}

// ----- Export principal -----
export default (_data, _id) => {
  let playerNum = 0;

  return (state) => {
    // Détection du joueur : conservé d'une itération à l'autre via la fermeture (closure).
    if (playerNum === 0) {
      playerNum = state.every((v) => v === 4) ? 1 : 2;
    }

    const legal = getLegalMoves(state, playerNum);
    if (legal.length === 0) return 0; // aucun coup possible (ne devrait pas être appelé)
    if (legal.length === 1) return legal[0];

    const deadline = Date.now() + TIME_BUDGET_MS;
    let bestMove = legal[0];
    let depth = 1;

    // Approfondissement itératif : on garde le meilleur coup trouvé
    // à la dernière profondeur complètement explorée avant la limite de temps.
    while (depth <= MAX_DEPTH && Date.now() < deadline) {
      const res = search(state, playerNum, depth, -Infinity, Infinity, 0, 0, playerNum, deadline);
      if (res.move !== null && res.move !== undefined) {
        bestMove = res.move;
      }
      depth++;
    }

    return bestMove;
  };
};
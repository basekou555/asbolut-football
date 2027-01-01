/* ========== LA FORME DES MOTS ==========
   (le propriétaire, 30/12/2026 : « les sous-textes dans les onglets ou dans les boutons… c'est du
   texte, des longues phrases. Je sais que c'est ça qui rend le jeu immersif. Dans le fond, on est
   pas mal. Mais dans la forme, ça peut être plus joli ».)
   Aucun mot n'est retiré : on les range. Trois formes, et une règle.
   1. Quelqu'un parle : sa phrase est dans une bulle ; ce qui est autour est du décor.
   2. Plusieurs choses à la suite : une rangée par chose, jamais une ligne de « · ».
   3. Ce qu'un choix rapporte ou coûte : une pastille de couleur avec son icône, et des mots
      qui se lisent (le bleu et le rouge ne sont plus dans le texte, mais dans la pastille).
   La règle : une phrase d'accroche, puis le reste en plus petit. */

/* ---------- 1. les répliques ---------- */
function bulleHTML(t, qui){
  return `<div class="bul">${qui ? `<small>${esc(qui)}</small>` : ''}${esc(String(t).trim())}</div>`;
}
/* On coupe le texte à ses guillemets. Une réplique est une phrase entière : un mot cité au
   milieu d'une phrase (« Gagner les seconds ballons ») reste où il est. */
function coupeMots(t){
  t = String(t == null ? '' : t); const l = []; let i = 0, deb = 0;
  const re = /«\s*([^«»]+?)\s*»/g; let m;
  while ((m = re.exec(t))){
    const av = t.slice(deb, m.index).trim(), ap = t.slice(m.index + m[0].length);
    const entier = m[1].length >= 12 && (!av || /[.!?:…]$/.test(av)) && (!ap.trim() || /^\s*[A-ZÀ-Ý0-9«]/.test(ap) || /^\.(\s|$)/.test(ap));
    if (!entier) continue;
    if (av) l.push({ t: av });
    l.push({ t: m[1], q: true });
    deb = m.index + m[0].length + (/^\./.test(ap) ? 1 : 0); re.lastIndex = Math.max(re.lastIndex, deb);
  }
  const fin = t.slice(deb).trim(); if (fin) l.push({ t: fin });
  return l;
}
function causerHTML(t){
  const l = coupeMots(t), parle = l.some(x => x.q);
  return `<div class="causer">${l.map(x => x.q ? bulleHTML(x.t) : `<p class="narr${parle ? ' decor' : ''}">${esc(x.t)}</p>`).join('')}</div>`;
}
/* « 🤝 Ton agent : « … » » : la bulle porte le nom de celui qui parle. */
function parleHTML(t){
  const m = String(t || '').match(/^([^«]*?)\s*[:.]?\s*«\s*([^«»]+?)\s*»\s*$/);
  return m && m[1] ? bulleHTML(m[2], m[1]) : noteHTML(t);
}

/* ---------- 2. les rangées ---------- */
/* { ico, t, s, d, ton } : l'icône, le nom, ce que ça fait, et à droite ce qui se compare. */
function lisHTML(l){
  return `<div class="lis">${l.filter(Boolean).map(r => `<div class="li${r.ton ? ' ' + r.ton : ''}"><span class="i">${r.ico || ''}</span><span>${
    r.t ? `<b>${esc(r.t)}</b>${r.m ? ` <u>${esc(r.m)}</u>` : ''}` : ''}${r.s ? `<small${r.t ? '' : ' class="seul"'}>${esc(r.s)}</small>` : ''}</span>${r.d ? `<em>${esc(r.d)}</em>` : ''}</div>`).join('')}</div>`;
}
const RE_EMO = /^((?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[▲▼])(?:\u200d|\ufe0f|\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Emoji_Modifier})*)\s*/u;
/* Une remarque : son icône devant, le texte à côté. */
function noteHTML(t, ton){
  t = String(t || ''); if (!t) return '';
  const m = t.match(RE_EMO);
  return `<div class="dit${ton ? ' ' + ton : ''}">${lisHTML([{ ico: m ? m[1] : '', s: m ? t.slice(m[0].length) : t }])}</div>`;
}

/* ---------- 3. ce qu'une case ouvre ---------- */
/* La première phrase se lit seule ; les autres la complètent. Une initiale (« K. Lanvin ») ne
   finit pas une phrase. */
function phrases(t){
  const l = String(t || '').match(/[^.!?…]+[.!?…]+(?:\s*»)?|[^.!?…]+$/g) || [], r = [];
  l.forEach(x => { const p = r[r.length - 1];
    if (p != null && (/(^|[\s(])[A-ZÀ-Ý]\.$/.test(p) || /^\S/.test(x))) r[r.length - 1] = p + x; else r.push(x); });
  return r.map(x => x.trim()).filter(Boolean);
}
function detailHTML(o){
  const c = o.lis && o.lis.length ? '' : coupeMots(o.t).map((x, i) => { if (x.q) return bulleHTML(x.t);
    const p = phrases(x.t); return i ? `<p class="l2">${esc(x.t)}</p>` : `<p class="l1">${esc(p[0] || '')}</p>${p[1] ? `<p class="l2">${esc(p.slice(1).join(' '))}</p>` : ''}`; }).join('');
  return `<div class="det">${o.nom ? `<div class="dh">${o.ico || ''} ${esc(maj1(o.nom))}</div>` : ''}${c}${o.avant ? `<p class="l1">${esc(o.avant)}</p>` : ''}${
    o.lis && o.lis.length ? lisHTML(o.lis) : ''}${o.html || ''}${o.pq ? `<p class="cons">${esc(o.pq)}</p>` : ''}</div>`;
}

/* ---------- qui parle, dans un arrêt ---------- */
const VOIX = { banc:'🎽', coachTemps:'🎽', agentCible:'🤝', agentTemps:'🤝', tempsLibre:'🏡', bancLong:'🪑', presse:'🎙️', ancien:'🧔', rival:'👀', jeune:'🌱', tension:'⚡',
  coachPlan:'🎽', capitaine:'🎖️', serie:'🌧️', famille:'🏡', supporters:'📣', corps:'🩹', contrat:'✍️', projetEcole:'🏫', projetAffaire:'🏪', projetDiplome:'🎓', projetImage:'📸',
  staffUp:'🛎️', sponsor:'📸', premierGros:'💰', nouveauCoach:'🎽', brassard:'🎖️', retour:'🩹', piqure:'💉', double:'🔁', pereStade:'🏟️', rumeur:'🗞️', selection:'🇫🇷', coachAvis:'🎽',
  gesteOubli:'😤', derbyJ:'🔥', derby:'🔥', ancienClub:'🏟️', soiree:'🌙', president:'🏛️', direction:'💼', achat:'🛎️', enveloppe:'🏛️', maison:'🏡', adversaire:'🎥', deplacement:'🚌',
  photo:'📸', ardoise:'📞', nomSali:'🎙️', fauxBillets:'💸', autreMaillot:'👕', cadre:'🟨', euroListe:'📝', adieu:'🏁', maladroit:'🎯', depayse:'🧳', unSeul:'🏗️', leurCoach:'🎙️', avisPres:'📞', arreteCa:'✋', clause:'🚪', ailleurs:'📞', augment:'💶', dBrassard:'🎖️', compte:'🎥', plaque:'🎯', courir:'😤', influence:'🌱', blesse:'🏥', gLever:'🩹', gMental:'🧠', gVideo:'🎥', gRepas:'🏡', feu2:'🔥', feu3:'🔥' };
const voixDe = a => a.id === 'feu1' && S.fyTir && FY_SCENES[S.fyTir.id] ? FY_SCENES[S.fyTir.id].ico : a.id === 'agent' ? (S.mode === 'coach' ? '🚪' : '🤝') : VOIX[a.id] || '💬';

/* ---------- les listes de « Situation », communes aux deux modes ---------- */
/* Quelqu'un qu'on paie : son nom, son métier, ce qu'il change, et ses étoiles. */
function ligneGens(id, quoi, n, ico){
  const p = pers(id), m = gMeta(id);
  return { ico: ico || '🧑', t: p.nom, m: m.m, s: p.absent ? "absent en ce moment" : `${quoi}${p.lien < G_SUIT ? ", mais il regarde ailleurs" : ''}`, d: n ? '★'.repeat(n) : '', ton: p.absent || p.lien < G_SUIT ? 'mal' : '' };
}
/* Qui manque samedi, et pour combien de temps. */
function lignesAbsents(){
  const j = n => `${n} journée${n > 1 ? 's' : ''}`;
  const moi = S.mode !== 'coach' && (S.etats.blessure > 0 || S.etats.suspension > 0)
    ? [{ ico: S.etats.blessure > 0 ? '🩼' : '🟥', t:'Toi', d: j(S.etats.blessure > 0 ? S.etats.blessure : S.etats.suspension) }] : [];
  return moi.concat((S.equipe || []).concat(S.mode === 'coach' ? [] : S.concurrents || []).filter(x => x.blesse > 0 || x.susp > 0)
    .map(x => ({ ico: x.conge ? '🏡' : x.blesse > 0 ? '🩼' : '🟥', t: x.nom, m: POSTE_MOT[x.poste] || '', d: j(x.blesse > 0 ? x.blesse : x.susp) })));
}
/* Ce qu'on a bâti : l'icône est dans le catalogue, pas dans la partie. */
function bati(l, cat){
  return l.map(x => { const c = cat.find(y => y.id === x.id) || cat.find(y => y.nom === x.nom) || {}; return { ico: c.ico || '🏗️', t: x.nom, s: c.trace || '', d: x.annee ? String(x.annee) : '' }; });
}

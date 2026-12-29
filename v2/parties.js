/* ========== PLUSIEURS PARTIES À LA FOIS ==========
   Le propriétaire, 27/12/2026 : « pouvoir jouer plusieurs parties en même temps, sans
   avoir à raccrocher les crampons pour pouvoir jouer une autre partie… quand je commence
   une partie, j'ai envie d'aller au bout ».

   CHAQUE PARTIE A SA CLÉ, et celle qu'on joue aussi : la première garde `ac2` (une
   carrière d'avant n'a donc rien à migrer), les autres prennent `ac2-2` à `ac2-6`, et
   `ac2-active` dit laquelle s'ouvre au lancement. Changer de partie ne déplace rien, donc
   une écriture qui échoue ne peut pas en remplacer une autre.

   CELLES QUI ATTENDENT SONT COMPRESSÉES. Mesuré : 384 Ko (entraîneur·euse) et 534 Ko
   (joueur·euse) après seize saisons, quand un téléphone en donne parfois deux millions et
   demi de caractères en tout. On ne remplace le texte par sa version compressée qu'après
   l'avoir relue et comparée : au moindre doute, la partie reste telle quelle. */
const NB_PARTIES = 6;
const CLES_PARTIES = ['ac2'].concat([...Array(NB_PARTIES - 1).keys()].map(i => `ac2-${i + 2}`));
let VUE_PARTIES = false, EFFACER_CLE = null, PARTIES_MSG = null, PARTIES_OCCUPE = false;

const lireBrut = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
const estColis = t => !!t && (t[0] === 'z' || t[0] === 'j');
function resumes(){ try { return JSON.parse(lireBrut('ac2-resumes') || '{}') || {}; } catch(e){ return {}; } }
function noterResume(cle, r){
  const t = resumes(); if (r) t[cle] = r; else delete t[cle];
  try { localStorage.setItem('ac2-resumes', JSON.stringify(t)); } catch(e){}
}
function resumePartie(d){
  if (!d || !d.moi || !d.club) return null;
  const c = d.carriere || {};
  return { mode: d.mode === 'coach' ? 'coach' : 'joueur', nom: d.moi.nom, age: d.moi.age,
    poste: d.moi.posteNom || '', club: d.club.nom, annee: d.annee, journee: d.journee || 0,
    saisons: c.saisons || 0, titres: c.titres || 0,
    fini: /^c?carriere$/.test(d.ecran || ''), quand: d.quand || 0 };
}
function lesParties(){
  const res = resumes();
  return CLES_PARTIES.map(cle => {
    const t = lireBrut(cle); if (!t) return null;
    let r = null;
    if (cle === CLE && S) r = resumePartie(S);
    else if (estColis(t)) r = res[cle] || null;
    else { try { r = resumePartie(JSON.parse(t)); } catch(e){} }
    return { cle, active: cle === CLE && !!S, r };
  }).filter(Boolean);
}
function cleLibre(){ return CLES_PARTIES.find(k => !lireBrut(k)) || null; }
/* Une partie qu'on quitte : compressée, relue, comparée, et seulement alors remplacée. */
async function rangerPartie(cle){
  const t = lireBrut(cle); if (!t || estColis(t)) return;
  try {
    noterResume(cle, resumePartie(JSON.parse(t)));
    const colis = await emballer(t);
    if (colis.length >= t.length || await deballer(colis) !== t) return;
    if (cle !== CLE && lireBrut(cle) === t) localStorage.setItem(cle, colis);
  } catch(e){ /* elle reste en clair, et elle se lit quand même */ }
}
function poserActive(cle){ CLE = cle; try { localStorage.setItem('ac2-active', cle); } catch(e){} }
function viderPartie(){
  S = null; ETAPE = -1; RETOUR = 'semaine'; filtreVendre = null;
  NEW.origine = null; NEW.ambition = null; NEW.mode = null;
  VUE_PARTIES = false; EFFACER_CLE = null; PARTIES_MSG = null;
}
/* Le journal est le seul écran qui se pose par-dessus un autre : on revient dessous avant
   d'écrire, sinon la partie rouvrirait sur la semaine en sautant l'écran en cours. */
function quitterPartie(){
  if (!S) return true;
  if (S.ecran === 'journal') S.ecran = RETOUR;
  if (sauver()) return true;
  PARTIES_MSG = "Cette partie n'a pas pu être enregistrée : je ne l'ai pas quittée.";
  rendre(); return false;
}
async function ouvrirPartie(cle){
  if (PARTIES_OCCUPE) return;
  if (cle === CLE && S) return fermerParties();
  if (!quitterPartie()) return;
  PARTIES_OCCUPE = true;
  try {
    const t = lireBrut(cle); let clair = t;
    if (estColis(t)){
      try { clair = await deballer(t); JSON.parse(clair); }
      catch(e){ PARTIES_MSG = "Cette partie n'a pas pu être relue. Elle n'a pas été touchée."; return rendre(); }
      try { localStorage.setItem(cle, clair); }
      catch(e){ PARTIES_MSG = "Plus assez de place pour ouvrir cette partie : effaces-en une autre d'abord."; return rendre(); }
    }
    const avant = CLE;
    viderPartie(); poserActive(cle); demarrer();
    if (avant !== cle) rangerPartie(avant);
  } finally { PARTIES_OCCUPE = false; }
}
function nouvellePartieACote(){
  if (PARTIES_OCCUPE) return;
  if (S && !quitterPartie()) return;
  const libre = lireBrut(CLE) ? cleLibre() : CLE;
  if (!libre){ VUE_PARTIES = true;
    PARTIES_MSG = `Tu as déjà ${NB_PARTIES} parties. Efface-en une pour en commencer une autre.`; return rendre(); }
  const avant = CLE;
  viderPartie(); poserActive(libre); rendre();
  if (avant !== libre) rangerPartie(avant);
}
function demanderEffacer(cle){ EFFACER_CLE = cle; PARTIES_MSG = null; rendreSurPlace(); }
function effacerPartie(cle){
  if (EFFACER_CLE !== cle || PARTIES_OCCUPE) return;
  try { localStorage.removeItem(cle); } catch(e){}
  noterResume(cle, null);
  EFFACER_CLE = null; PARTIES_MSG = "Partie effacée.";
  if (cle === CLE){ const m = PARTIES_MSG; viderPartie(); VUE_PARTIES = lesParties().length > 0; PARTIES_MSG = m; }
  rendre();
}
function ouvrirParties(){ VUE_PARTIES = true; EFFACER_CLE = null; PARTIES_MSG = null; rendre(); }
function fermerParties(){ VUE_PARTIES = false; EFFACER_CLE = null; PARTIES_MSG = null; rendre(); }

function quandMots(t){
  if (!t) return '';
  const j = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  return j <= 0 ? "jouée aujourd'hui" : j === 1 ? "jouée hier" : j < 31 ? `jouée il y a ${j} jours`
    : `jouée le ${new Date(t).toLocaleDateString('fr-FR')}`;
}
function partiesHTML(){
  const l = lesParties().sort((a, b) => (b.active - a.active) || (((b.r && b.r.quand) || 0) - ((a.r && a.r.quand) || 0)));
  const carte = ({ cle, active, r }) => {
    const titre = r ? `${r.nom} · ${r.club}` : "Une partie que je n'arrive pas à lire";
    const quoi = r ? [r.mode === 'coach' ? 'Entraîneur·euse' : r.poste || 'Joueur·euse', `${r.age} ans`,
      r.fini ? `terminée en ${r.annee}` : `${r.annee}-${r.annee + 1}`,
      r.saisons ? `${r.saisons} saison${r.saisons > 1 ? 's' : ''}` : 'première saison',
      r.titres ? `${r.titres} titre${r.titres > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ') : '';
    return `<div class="partie${active ? ' on' : ''}">
      <b>${r ? (r.mode === 'coach' ? '📋' : '👟') : '❔'} ${esc(titre)}</b>
      <span class="sub">${esc(quoi)}</span>
      <span class="sub">${active ? 'celle que tu joues' : esc(quandMots(r && r.quand))}</span>
      ${EFFACER_CLE === cle
        ? `<p class="sub">Effacer cette partie ? Elle ne reviendra pas.</p>
          <div class="btn-row"><button class="btn" onclick="demanderEffacer(null)">Non, la garder</button>
          <button class="btn danger" onclick="effacerPartie('${cle}')">Oui, l'effacer</button></div>`
        : `<div class="btn-row"><button class="btn${active ? ' ghost' : ''}" onclick="ouvrirPartie('${cle}')">${active ? 'Continuer' : r && r.fini ? 'Relire' : 'Reprendre'}</button>
          <button class="btn ghost" onclick="demanderEffacer('${cle}')">Effacer</button></div>`}
    </div>`;
  };
  const place = l.length < NB_PARTIES;
  return `<div class="card no-sticky">
    <div class="step">${l.length} sur ${NB_PARTIES}</div>
    <h2>Mes parties</h2>
    ${PARTIES_MSG ? `<p class="narr">${esc(PARTIES_MSG)}</p>` : ''}
    ${l.map(carte).join('')}
    <div class="btn-row">${place ? '<button class="btn" onclick="nouvellePartieACote()">Nouvelle partie</button>' : ''}
      ${S ? `<button class="btn ghost" onclick="fermerParties()">Revenir</button>` : ''}</div>
    ${['coach', 'joueur'].map(m => livreHTML(m).replace('Le livre des records', `Records ${m === 'coach' ? 'entraîneur·euse' : 'joueur·euse'}`)).join('')}
    ${place || PARTIES_MSG ? '' : `<p class="sub">Six parties au plus : efface-en une pour en commencer une autre.</p>`}
  </div>`;
}
/* UNE SAUVEGARDE QUI ÉCHOUE NE SE TAIT PLUS : jusqu'ici l'erreur était avalée, donc on
   pouvait jouer une saison entière qui n'était écrite nulle part. */
function alerteSauvegarde(){
  if (document.getElementById('alerteSauv')) return;
  const e = document.createElement('div');
  e.id = 'alerteSauv'; e.className = 'demenagement';
  e.innerHTML = `<p><b>La partie n'est plus enregistrée.</b> Le téléphone n'a plus de place pour elle : efface une partie dans 📁, puis continue.</p>`;
  (document.querySelector('.wrap') || document.body).prepend(e);
}
function finAlerteSauvegarde(){ const e = document.getElementById('alerteSauv'); if (e) e.remove(); }

/* ========== LE DÉMÉNAGEMENT ==========
   « On peut changer l'URL mdrr » (le propriétaire, 06/12/2026). L'adresse du jeu était
   celle d'un autre projet (bouge-tes-fesses-by-vaness), et elle se lisait à l'écran
   d'accueil d'un téléphone.

   CHANGER D'ADRESSE, C'EST CHANGER DE STOCKAGE. La sauvegarde vit dans `localStorage`,
   qui appartient à une adresse et à une seule : sur la nouvelle, le jeu démarrerait
   vide. Une carrière qui ne suit pas, c'est exactement ce que ce jeu ne doit pas faire.
   D'où ce fichier, qui fait deux choses et rien d'autre :

   1. SUR L'ANCIENNE ADRESSE, un bandeau propose d'emporter la carrière. Il ne s'affiche
      que si la nouvelle adresse répond vraiment, et répond avec CE jeu (le nom du
      manifeste) : le code peut donc être en ligne avant que l'adresse existe, et un
      nom pris par quelqu'un d'autre n'afficherait rien.
   2. SUR LA NOUVELLE, la sauvegarde arrive dans l'ancre de l'URL (`#demenagement=…`),
      compressée. L'ancre n'est jamais envoyée au serveur, et elle est effacée de la
      barre d'adresse dès qu'elle est lue.

   ON NE PERD JAMAIS RIEN : si la nouvelle adresse a déjà une carrière AU MOINS AUSSI
   AVANCÉE (on compte les lignes du journal, qui ne font que s'allonger), on la garde ;
   sinon l'ancienne est rangée sous `ac2-avant-demenagement` avant d'être remplacée.
   Emporter deux fois est donc sans danger. */

const ADRESSE_ANCIENNE = 'bouge-tes-fesses-by-vaness.vercel.app';
/* PLUSIEURS NOMS CANDIDATS, et le premier qui sert ce jeu gagne. Vercel refuse un nom de
   `.vercel.app` déjà pris par un autre projet (« Project not found » pour absolute-foot, le
   06/12/2026), et on ne peut pas savoir d'ici lequel est libre : le propriétaire ajoute celui
   que Vercel accepte, et le bandeau le trouve sans qu'on ait à toucher au code. */
const ADRESSES_NOUVELLES = ['absolute-foot', 'absolute-foot-basek', 'absolutefoot', 'absolute-foot-game']
  .map(n => `https://${n}.vercel.app/v2/`);
const ANCRE_COLIS = '#demenagement=';

function versBase64(u8){
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function deBase64(b){
  b = b.replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  const s = atob(b), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
/* `z` = compressé (une carrière de vingt saisons pèse quatre cents kilo-octets, et une
   URL n'est pas faite pour ça), `j` = texte brut pour un navigateur qui ne sait pas
   compresser. */
async function emballer(texte){
  const octets = new TextEncoder().encode(texte);
  if (typeof CompressionStream !== 'function') return 'j' + versBase64(octets);
  const flux = new Blob([octets]).stream().pipeThrough(new CompressionStream('gzip'));
  return 'z' + versBase64(new Uint8Array(await new Response(flux).arrayBuffer()));
}
async function deballer(colis){
  const u = deBase64(colis.slice(1));
  if (colis[0] === 'j') return new TextDecoder().decode(u);
  if (colis[0] !== 'z' || typeof DecompressionStream !== 'function') throw new Error('format');
  const flux = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(flux).text();
}

const lireCle = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
const longueurJournal = d => (d && Array.isArray(d.journal)) ? d.journal.length : -1;
const decrire = d => [d && d.club && d.club.nom, d && d.annee].filter(Boolean).join(', ');

/* ---------- l'arrivée (nouvelle adresse) ---------- */
async function recevoirDemenagement(){
  if (!location.hash.startsWith(ANCRE_COLIS)) return null;
  const colis = location.hash.slice(ANCRE_COLIS.length);
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const texte = await deballer(colis);
    const arrivee = JSON.parse(texte);
    if (!arrivee || typeof arrivee.v !== 'number') throw new Error('pas une carrière');
    /* Avec plusieurs parties, « la même » se reconnaît à son départ : une carrière qu'on
       n'a pas ici se range à côté des autres, sans rien remplacer. */
    const id = d => d && d.moi ? [d.mode, d.moi.nom, d.journal && d.journal[0] && d.journal[0].txt].join('|') : null;
    let cle = null;
    for (const k of (typeof CLES_PARTIES === 'undefined' ? ['ac2'] : CLES_PARTIES)){
      const t = lireCle(k); if (!t) continue;
      try { if (id(JSON.parse(estColis(t) ? await deballer(t) : t)) === id(arrivee)){ cle = k; break; } } catch(e){}
    }
    if (!cle) cle = typeof cleLibre === 'function' ? cleLibre() : 'ac2';
    if (!cle) return { ok:false, txt:"Tu as déjà six parties ici : efface-en une, puis renvoie ta carrière." };
    let brut = lireCle(cle);
    if (brut && estColis(brut)) brut = await deballer(brut);
    let ici = null; try { ici = JSON.parse(brut || 'null'); } catch(e){}
    if (ici && longueurJournal(ici) >= longueurJournal(arrivee))
      return { ok:false, txt:"Il y a déjà ici une carrière au moins aussi avancée : je la garde, rien n'a été remplacé." };
    if (brut) localStorage.setItem('ac2-avant-demenagement', brut);
    localStorage.setItem(cle, texte);
    localStorage.setItem('ac2-active', cle);
    const ou = decrire(arrivee);
    return { ok:true, txt:'Ta carrière a suivi' + (ou ? ' — ' + ou : '') + '. Tu peux installer l’app depuis cette adresse.' };
  } catch(e){
    return { ok:false, txt:"La carrière est arrivée abîmée : rien n'a été changé ici. Retourne sur l'ancienne adresse et recommence." };
  }
}

/* ---------- le départ (ancienne adresse) ---------- */
async function annoncerDemenagement(){
  if (location.hostname !== ADRESSE_ANCIENNE) return;
  let cible = null;
  for (const a of ADRESSES_NOUVELLES){
    try {
      const r = await fetch(a + 'manifest.webmanifest', { cache:'no-store' });
      if (r.ok && (await r.json()).name === 'Absolut Coach'){ cible = a; break; }
    } catch(e){}
  }
  if (!cible) return;
  const nom = cible.replace(/^https:\/\//, '').replace(/\/v2\/$/, '');
  const partie = lireCle('ac2-demenagee');
  if (!lireCle(cleActive()))
    return poserBandeau(`<b>Le jeu a déménagé</b> sur ${nom}.`, 'Y aller →', () => { location.href = cible; });
  const txt = partie
    ? `<b>Ta carrière est partie</b> sur ${nom} le ${partie}. Ce que tu joues encore ici n'y sera que si tu la renvoies.`
    : `<b>Le jeu a déménagé</b> sur ${nom}. Ta carrière est ici : emporte-la avant de jouer là-bas.`;
  poserBandeau(txt, partie ? 'La renvoyer →' : 'Emporter ma carrière →', async b => {
    b.disabled = true; b.textContent = 'Emballage…';
    try {
      const colis = await emballer(lireCle(cleActive()));
      const d = new Date();
      try { localStorage.setItem('ac2-demenagee', d.toLocaleDateString('fr-FR') + ' à ' + d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })); } catch(e){}
      location.href = cible + ANCRE_COLIS + colis;
    } catch(e){ b.disabled = false; b.textContent = 'Réessayer →'; }
  });
}

function poserBandeau(html, libelle, action){
  const hote = document.querySelector('.wrap') || document.body;
  const vieux = document.getElementById('demenagement'); if (vieux) vieux.remove();
  const el = document.createElement('div');
  el.id = 'demenagement'; el.className = 'demenagement';
  el.innerHTML = `<p>${html}</p><div class="dem-act"></div>`;
  const zone = el.querySelector('.dem-act');
  if (libelle){
    const b = document.createElement('button');
    b.className = 'btn'; b.type = 'button'; b.textContent = libelle;
    b.addEventListener('click', () => action(b));
    zone.append(b);
  }
  const x = document.createElement('button');
  x.className = 'dem-x'; x.type = 'button'; x.setAttribute('aria-label', 'Fermer'); x.textContent = '✕';
  x.addEventListener('click', () => el.remove());
  zone.append(x);
  hote.prepend(el);
}
function annoncerArrivee(r){ if (r) poserBandeau(r.ok ? `<b>Bienvenue.</b> ${r.txt}` : r.txt, null); }

/* ========== LA DIRECTION ARTISTIQUE, EN MORCEAUX ==========
   Le propriétaire, 29/12/2026 : « je veux bien voir à quoi ressemblerait un jeu plus rapide
   à lire », puis, sur les maquettes : « j'aime trop la nouvelle DA, c'est plus joli, efficace,
   les espaces sont mieux utilisés, il y a moins de mots ».

   LA RÈGLE : ON VOIT D'ABORD, ON LIT SEULEMENT SI ON TOUCHE. Un écran de tous les jours tient
   sur un téléphone. Une phrase devient une jauge, une flèche ou une puce ; la phrase est
   derrière la puce. Les morceaux d'ici servent aux deux modes : un écran les assemble, il
   n'en réécrit pas. */

/* ---------------- la ligne du haut ---------------- */
function hautHTML(o){
  return `<div class="top"><div class="l"><b class="who">${esc(o.titre)}</b><span>${o.sous || ''}</span></div>
    <div class="r"><span>${o.droite || ''}</span><button class="rap" onclick="ouvrirParties()" title="Mes parties">📁</button>${
      boutonAide()}<button class="rap" onclick="ouvrirRapport()" title="Signaler un problème">⚠</button></div></div>`;
}

/* ---------------- les jauges ---------------- */
/* Cinq crans, jamais le chiffre. Le ton dit si c'est bien ou mal, donc la jauge ne se lit
   pas seulement à sa longueur. */
function jaugeHTML(v, ton){
  const n = v <= 0 ? 0 : clamp(Math.ceil(v / 20), 1, 5);
  return `<span class="jauge ${ton || 'ok'}">${[1, 2, 3, 4, 5].map(i => `<s${i <= n ? ' class="o"' : ''}></s>`).join('')}</span>`;
}
/* Le rapport de force : le curseur est du côté du plus fort, nous à gauche. */
function balanceHTML(ecart){
  return `<span class="bal"><s style="left:${clamp(50 - ecart * 3, 6, 94)}%"></s></span>`;
}
const fleche = (a, b, s, inv) => a == null || b == null || Math.abs(a - b) < s ? ''
  : (a > b) !== !!inv ? '<i class="up">▲</i>' : '<i class="dn">▼</i>';
/* Ce que ça coûte en jambes, de un à trois points. */
const pipsHTML = n => n > 0 ? `<span class="pip" title="ce que ça coûte en jambes">${'●'.repeat(n)}<u>${'●'.repeat(Math.max(0, 3 - n))}</u></span>` : '';

/* ---------------- l'affiche ---------------- */
/* `rdv` : un ou deux matchs, dans l'ordre. `cases` : ce qu'on doit savoir avant de choisir. */
function afficheHTML(o){
  const deux = o.rdv.length > 1;
  return `<div class="aff${o.feu ? ' feu' : ''}">${o.rdv.map(r => `<div class="rdv${deux ? ' petit' : ''}${r.feu ? ' chaud' : ''}">
      <div class="l"><span class="q">${r.quand}</span><span class="d">${r.droite || ''}</span></div>
      <div class="t">${r.titre}</div></div>`).join('')}
    ${o.cases && o.cases.length ? `<div class="cases">${o.cases.map(c => `<div class="${c.ton || ''}"><span class="k">${esc(c.nom)}</span>${c.v}</div>`).join('')}</div>` : ''}
    ${o.pied ? `<div class="pied">${o.pied}</div>` : ''}</div>`;
}

/* ---------------- les puces ---------------- */
/* Une icône et une flèche ; la phrase s'ouvre dessous, une à la fois. Rien n'est sauvegardé
   et rien n'est redessiné : c'est une façon de lire. */
let PUCE_N = 0;
function pucesHTML(l, ouverte){
  l = l.filter(Boolean); if (!l.length) return '';
  const id = 'pu' + (++PUCE_N);
  return `<div class="puces" data-d="${id}">${l.map((c, i) => `<button class="pu${c.ton ? ' ' + c.ton : ''}" aria-expanded="${i === ouverte}" aria-label="${esc(c.nom || '')}" onclick="direPuce(this)">${c.ico} ${c.et || `<small>${esc(c.mot || motPuce(c.nom))}</small>`}<template>${
    c.html || detailHTML(c)}</template></button>`).join('')}</div>
    <div class="dit" id="${id}"${ouverte == null ? ' hidden' : ''}>${ouverte == null ? '' : l[ouverte].html || detailHTML(l[ouverte])}</div>`;
}
/* Une puce sans flèche ni nombre porte un mot : une icône seule ne se devine pas. */
const motPuce = n => String(n || '').replace(/^(Le |La |L'|Les |Ta |Ton |Tes |Ce qui |Ce que tu )/i, '').split(/[ ,.]/)[0].toLowerCase();
function direPuce(b){
  if (!b || !b.parentElement) return;
  const z = b.parentElement, d = document.getElementById(z.dataset.d), o = b.getAttribute('aria-expanded') === 'true';
  [...z.children].forEach(x => x.setAttribute('aria-expanded', 'false'));
  b.setAttribute('aria-expanded', String(!o));
  d.hidden = o; d.innerHTML = b.querySelector('template').innerHTML;
}

/* ---------------- les tuiles de choix ---------------- */
/* Deux par rangée : le nom, ce que ça rapporte à gauche, ce que ça coûte à droite, et dans le
   coin l'icône de ceux qui feraient ce choix à ta place. */
function tuileHTML(o){
  return `<button class="tu${o.large ? ' large' : ''}${o.off ? ' off' : ''}"${o.off ? ' disabled' : ` onclick="${o.onclick}"`}>
    <b${[...(o.coin || '')].length > 1 && !o.large ? ` style="padding-right:${[...o.coin].length * 18}px"` : ''}>${o.ico ? `${o.ico} ` : ''}${esc(o.nom)}</b>${o.coin ? `<em>${o.coin}</em>` : ''}
    <span class="b ${o.ton || ''}"><span>${o.bas || ''}</span>${pipsHTML(o.pips)}</span></button>`;
}
/* Le titre d'une famille de choix : son nom, à quoi elle sert, et son coût s'il est commun. */
function teteHTML(ico, nom, quoi, droite){
  return `<div class="tet"><b>${ico} ${esc(nom)}</b><span>${esc(quoi)}</span>${droite || ''}</div>`;
}
/* Un réglage : on est dans l'un ou dans l'autre, et il reste. */
function segHTML(l){
  return `<div class="seg">${l.map(x => `<button aria-pressed="${!!x.on}" onclick="${x.onclick}">${x.t}</button>`).join('')}</div>`;
}
function quatHTML(l){
  l = l.filter(Boolean);
  // un nombre impair laisserait un trou : la dernière case prend la ligne
  return `<div class="quat">${l.map((x, i) => `<div class="${x.ton || ''}${l.length % 2 && i === l.length - 1 ? ' large' : ''}"><span class="k">${esc(x.k)}</span><b>${x.v}</b>${x.s ? `<span class="s">${x.s}</span>` : ''}</div>`).join('')}</div>`;
}

/* ---------------- la barre du bas ---------------- */
/* L'adversaire, l'effectif, la situation, le classement : un seul volet ouvert à la fois,
   sous la barre. Il vit hors de la sauvegarde et se referme quand on change d'écran. */
let VOLET = null;
const LARGE = matchMedia('(min-width:1000px)');
if (LARGE.addEventListener) LARGE.addEventListener('change', () => { if (S) rendreSurPlace(); });   // on tourne la tablette
const cleVolet = () => S.ecran + '-' + S.annee + '-' + S.journee;
function ouvrirVolet(id){
  VOLET = VOLET && VOLET.id === id && VOLET.cle === cleVolet() ? null : { id, cle: cleVolet() };
  rendreSurPlace();
}
function barreHTML(l){
  l = l.filter(Boolean);
  /* Sur une tablette couchée, le volet a sa place à droite : il est toujours ouvert. */
  const ici = VOLET && VOLET.cle === cleVolet() ? l.find(x => x.id === VOLET.id) : LARGE.matches ? l[0] : null;
  return `<div class="cote"><nav class="barre">${l.map(x => `<button${ici === x ? ' class="on"' : ''} onclick="ouvrirVolet('${x.id}')"><b>${x.ico}</b>${esc(x.nom)}</button>`).join('')}<button onclick="ouvrirJournal()"><b>📓</b>Journal</button></nav>
    ${ici ? `<div class="volet">${ici.html()}</div>` : ''}</div>`;
}
const voletAdv = (adv, extra) => ({ id:'adv', ico:'🆚', nom: nomCourt(adv.nom), html: () => ficheAdvHTML(adv, extra ? extra() : '') });
/* Dans un volet, le titre du bloc est caché : il doit donc être déjà ouvert. */
const ouvrirBloc = h => h.replace('<details class="fold">', '<details class="fold" open>');
const voletEff = () => ({ id:'eff', ico:'👥', nom:'Effectif', html: () => ouvrirBloc(effectifHTML()) });
const voletClas = () => ({ id:'clas', ico:'📊', nom:'Classement', html: () => ouvrirBloc(classementHTML()) });
const voletSit = html => ({ id:'sit', ico:'🧭', nom:'Situation', html: () => html });
/* « Olympique de Marseille » ne tient pas sous une icône : on garde la ville. */
const NOMS_COURTS = { 'Olympique Lyonnais':'Lyon', 'LOSC Lille':'Lille', 'Lille OSC':'Lille', 'Paris Saint-Germain':'Paris SG', 'Girondins de Bordeaux':'Bordeaux', 'Stade Rennais':'Rennes',
  'Stade Brestois':'Brest', 'Stade Lavallois':'Laval', 'Racing Club de Paris':'Racing', 'Montpellier HSC':'Montpellier', 'Nîmes Olympique':'Nîmes', 'AS Nancy-Lorraine':'Nancy', 'ES Troyes AC':'Troyes',
  'Manchester United':'Man United', 'Manchester City':'Man City', 'Atlético Madrid':'Atlético', 'Athletic Bilbao':'Bilbao', 'Borussia Dortmund':'Dortmund', 'Borussia Mönchengladbach':"M'gladbach",
  'Bayer Leverkusen':'Leverkusen', 'Bayern Munich':'Bayern', 'Nottingham Forest':'Nottingham', 'Celtic Glasgow':'Celtic', 'Glasgow Rangers':'Rangers', 'RSC Anderlecht':'Anderlecht', 'Ajax Amsterdam':'Ajax',
  'Étoile Rouge de Belgrade':'Étoile Rouge', 'Steaua Bucarest':'Steaua' };
function nomCourt(n){
  n = String(n);
  if (NOMS_COURTS[n]) return NOMS_COURTS[n];
  return n.replace(/^(Olympique|Stade|Racing Club|RC|AS|FC|SC|SO|EA|US|USL|OGC|AJ|En Avant|Football Club|Sporting Club)( de | des | du | d'| )/i, '')
    .replace(/ (FC|AC|AFC|OC|SCO|AF|HAC|CF|UD|United|City)$/i, '').trim() || n;
}

/* ---------------- le film sur une ligne ---------------- */
/* Tes moments et vos buts au-dessus, les leurs en dessous, chacun à sa minute. Deux moments
   trop proches s'écartent ; on touche pour lire. */
function axeHTML(m){
  const l = filmLignes(m).filter(x => !x.chgs && (x.moi || x.fort)), fin = Math.max(90, ...l.map(x => x.min));
  if (!l.length) return '';
  const ecart = 8.2, poser = r => {
    r.sort((a, b) => a.min - b.min);
    let p = -9; r.forEach(x => { x.p = Math.max(clamp(x.min / fin * 100, 2, 98), p + ecart); p = x.p; });
    let q = 98 + ecart; for (let i = r.length - 1; i >= 0; i--){ r[i].p = Math.min(r[i].p, q - ecart); q = r[i].p; }
  };
  const haut = l.filter(x => !x.eux), bas = l.filter(x => x.eux);
  poser(haut); poser(bas);
  /* ce qu'on lit sans rien toucher : le dernier moment qui est à toi, sinon le dernier but */
  const vu = [...haut].reverse().find(x => x.moi) || haut[haut.length - 1] || bas[bas.length - 1];
  const id = 'pu' + (++PUCE_N), dit = x => `<b>${x.min}ᵉ.</b> ${x.t}`;
  const pt = (x, cl) => `<button class="${cl}${x.moi ? ' moi' : ''}${x.rate ? ' rate' : ''}" style="left:${x.p}%" aria-expanded="${x === vu}" aria-label="${x.min}ᵉ minute" onclick="direPuce(this)">${x.point ? '<i class="pt"></i>' : x.ico}<template>${dit(x)}</template></button>`;
  return `<div class="axeb"><div class="axe" data-d="${id}">${haut.map(x => pt(x, 'h')).join('')}${bas.map(x => pt(x, 'bas')).join('')}</div>
    <div class="ech"><span>0</span><span>45</span><span>${fin}</span></div></div><div class="dit" id="${id}">${dit(vu)}</div>`;
}
/* Les buteurs sous le nom de l'équipe : « Toi ×2, Lambert ». */
function buteursHTML(m, nous){
  const n = {};
  m.evs.filter(e => e.type === 'but' && !!e.nous === nous).forEach(e => { const q = e.moi ? 'Toi' : e.qui || ''; if (q && q !== m.adv.nom) n[q] = (n[q] || 0) + 1; });
  return Object.entries(n).map(([q, k]) => esc(q) + (k > 1 ? ` ×${k}` : '')).join(', ');
}
/* Le score, en affiche : chez eux ou chez nous, la première équipe reçoit. */
function scoreHTML(m, o = {}){
  const eq = nous => `<div><b>${esc(nous ? S.club.nom : m.adv.nom)}</b><small>${o.sansButeurs ? '' : buteursHTML(m, nous)}</small></div>`;
  const a = m.adv.dom, bn = o.n == null ? m.bn : o.n, be = o.e == null ? m.be : o.e;
  return `<div class="aff${o.feu ? ' feu' : ''}"><div class="l"><span class="q">${o.quand || ''}</span><span class="d">${o.droite || ''}</span></div>
    <div class="sc">${eq(a)}<div class="n">${a ? bn : be} – ${a ? be : bn}</div>${eq(!a)}</div>${o.pied ? `<div class="pied">${o.pied}</div>` : ''}</div>`;
}
/* Les notes en court : toi, les trois meilleurs, et celui qui est passé à côté. */
function notesCourtesHTML(m){
  const l = (m.notes || []).slice().sort((a, b) => b.note - a.note); if (l.length < 2) return '';
  const moi = l.find(x => x.moi), autres = l.filter(x => !x.moi);
  const vus = [...autres.slice(0, moi ? 2 : 3), autres[autres.length - 1]];
  const ligne = (j, cl) => { const t = `<span>${esc(j.moi ? 'Toi' : j.nom)}${faitsHTML(j.f)}${j.min && j.min < 90 ? ` <i>${j.min}'</i>` : ''}</span><strong>${virg(j.note)}</strong>`;
    return j.d && j.d.length ? `<details class="lg ${cl}"><summary>${t}</summary>${detailNoteHTML(j.d, j.note).replace('Ta note', j.moi ? 'Ta note' : 'Sa note')}</details>`
      : `<div class="lg ${cl}">${t}</div>`; };
  return `<div class="lgs">${moi ? ligne(moi, 'moi') : ''}${vus.map((j, i) => ligne(j, i === vus.length - 1 ? 'bas' : '')).join('')}</div>`;
}
function filmEtNotesHTML(m){
  return `<details class="fold cote"${LARGE.matches ? ' open' : ''}><summary>Tout le film, toutes les notes</summary>
    <div class="tl">${filmHTML(m)}</div>
    ${m.jugement ? `<p class="sub">${esc(m.jugement)}</p>` : ''}
    ${m.notes && m.notes.length > 1 ? notesHTML(m) : ''}
    ${(m.reserveVue || []).length ? `<h3>Avec la réserve</h3><div class="notes duo">${m.reserveVue.map(j => `<div>
      <span class="p">${j.poste}</span><span>${esc(j.nom)}</span><span class="n">${virg(j.note)}</span></div>`).join('')}</div>` : ''}</details>`;
}
/* Ce que le match change, en puces. */
/* Deux effets dans le même sens sur la même chose font une seule puce. */
const pucesMvt = (l, icos) => (l || []).reduce((r, x) => {
  const d = r.find(y => y.k === x.k && y.up === x.up && x.mot && y.mot);
  if (d) d.mot += ` ${x.mot}`; else r.push({ ...x });
  return r; }, []).map(x => ({ ico: icos[x.k] || LIEN_ICO[x.k] || '•', et: x.up ? '<i class="up">▲</i>' : '<i class="dn">▼</i>', t: x.mot }));
/* Une décision de match : le score et la minute en tête, puis le choix. */
function minuteHTML(m, min, n, e, etiq){
  return scoreHTML(m, { n, e, sansButeurs:true, quand: m.mer ? COMP_NOM[m.mer.c] : '', droite: etiq || `${min}ᵉ minute`,
    pied: `<span class="temps"><s style="width:${clamp(min / (min > 90 ? 120 : 90) * 100, 2, 100)}%"></s></span>` });
}

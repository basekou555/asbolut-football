/* ========== LE LIVRE DES RECORDS ==========
   « Ce qui peut être cool, c'est qu'il soit basé sur toutes les expériences de jeu qu'on a
   eues… la plus longue série de victoires, la plus grosse défaite, le meilleur joueur, le plus
   gros transfert. Et sur la page de fin de saison, ça apparaît qu'on ait battu un record »
   (le propriétaire, 29/12/2026). Donc rien d'inventé : un livre par mode, commun à toutes les
   parties, dans sa propre clé (`ac2-records`). Effacer une partie ne l'efface pas.

   LE JOURNAL EST LA MÉMOIRE : il porte tous les scores depuis le premier match. `relever()`
   relit une sauvegarde entière, donc le même code remplit le livre la première fois avec les
   parties déjà jouées, et juge la saison qui vient de finir. */
const CLE_LIVRE = 'ac2-records';
const RECORDS = {
  coach: [
    { id:'serie', nom:"Plus longue série de victoires", bat:"victoires de suite", pres:1 },
    { id:'invaincu', nom:"Plus longue série sans défaite", bat:"matchs sans défaite", pres:1 },
    { id:'saison', nom:"Meilleure saison en première division", bat:"points", pres:3 },
    { id:'victoire', nom:"Plus grosse victoire" },
    { id:'joueur', nom:"Meilleur joueur sur une saison" },
    { id:'buteur', nom:"Meilleur buteur sur une saison", pres:2 },
    { id:'achat', nom:"Plus gros achat" }, { id:'vente', nom:"Plus grosse vente" },
    { id:'defaite', nom:"Plus grosse défaite", triste:true } ],
  joueur: [
    { id:'buts', nom:"Plus de buts en une saison", bat:"buts", pres:2 },
    { id:'passes', nom:"Plus de passes décisives en une saison", bat:"passes décisives", pres:2 },
    { id:'moyenne', nom:"Meilleure moyenne sur une saison", pres:.1 },
    { id:'decisif', nom:"Plus de matchs de suite avec un but", bat:"matchs de suite avec un but", pres:1 },
    { id:'serie', nom:"Plus longue série de victoires", bat:"victoires de suite", pres:1 },
    { id:'victoire', nom:"Plus grosse victoire" }, { id:'salaire', nom:"Plus gros salaire" },
    { id:'defaite', nom:"Plus grosse défaite", triste:true } ] };
function lireLivre(){ try { return JSON.parse(localStorage.getItem(CLE_LIVRE)) || {}; } catch(e){ return {}; } }
function ecrireLivre(l){ try { localStorage.setItem(CLE_LIVRE, JSON.stringify(l)); } catch(e){} }

/* Tous les scores d'une partie, dans l'ordre : l'année, le club, les buts des deux côtés. */
function matchsDe(d){
  const l = [], coach = d.mode === 'coach';
  const clubs = [...new Set([...(d.carriere ? d.carriere.annees.map(a => a.club) : []), d.club && d.club.nom].filter(Boolean))].sort((a, b) => b.length - a.length);
  (d.journal || []).forEach(x => {
    if (!['match', 'coupe', 'trophee', 'euro'].includes(x.type)) return;
    const t = String(x.txt || '');
    let r;
    if (x.type === 'match' && coach && (r = /^(\(ext\.\) )?(.+?) (\d+)-(\d+) (.+?)\.$/.exec(t)) && clubs.includes(r[2]))
      return l.push({ an:x.annee, club:r[2], adv:r[5], n:+r[3], e:+r[4], ch:true });
    if (x.type === 'match' && !coach && (r = /^J\d+ · (.+?) – (.+?) (\d+)-(\d+)(?: ·|$)/.exec(t))){
      const dom = clubs.includes(r[1]) && !(clubs.includes(r[2]) && d.carriere.annees.some(a => a.annee === x.annee && a.club === r[2]) && !d.carriere.annees.some(a => a.annee === x.annee && a.club === r[1]));
      const b = /toi : .*?, (\d+) buts?/.exec(t), joue = /toi : \d+ min/.test(t);
      return l.push({ an:x.annee, club: dom ? r[1] : r[2], adv: dom ? r[2] : r[1], n: dom ? +r[3] : +r[4], e: dom ? +r[4] : +r[3], joue, buts: b ? +b[1] : 0, ch:true });
    }
    // la coupe et l'Europe : le score est toujours écrit de notre côté
    if (x.type !== 'match' && (r = /, (\d+)-(\d+) contre (.+?)[.,]/.exec(t.replace(/ : (\d)/, ', $1'))))
      l.push({ an:x.annee, club: (d.carriere && (d.carriere.annees.find(a => a.annee === x.annee) || {}).club) || d.club.nom, adv:r[3], n:+r[1], e:+r[2] });
  });
  return l;
}
/* Ce qu'une partie a fait de mieux. `an` : une seule saison, celle qu'on juge. */
function relever(d, an){
  if (!d || !d.moi || !d.club) return {};
  const o = {}, coach = d.mode === 'coach', c = d.carriere || { annees:[] };
  const mets = (id, v, aff, x) => { if (v > 0 && isFinite(v) && (!o[id] || v > o[id].v)) o[id] = { v, aff, an:x.an, club:x.club, de:x.de || '' }; };
  const m = matchsDe(d);
  let s = 0, inv = 0, dec = 0;
  m.forEach(x => {
    const ok = an == null || x.an === an, V = x.n > x.e;
    s = V ? s + 1 : 0; inv = x.n >= x.e ? inv + 1 : 0;
    if (x.joue) dec = x.buts ? dec + 1 : 0;
    if (!ok) return;
    mets('serie', s, `${s} victoire${s > 1 ? 's' : ''}`, x);
    if (coach) mets('invaincu', inv, `${inv} match${inv > 1 ? 's' : ''}`, x); else mets('decisif', dec, `${dec} match${dec > 1 ? 's' : ''}`, x);
    if (V) mets('victoire', (x.n - x.e) + x.n / 100, `${x.n}-${x.e}`, { ...x, de:`contre ${x.adv}` });
    if (x.e > x.n) mets('defaite', (x.e - x.n) + x.e / 100, `${x.n}-${x.e}`, { ...x, de:`contre ${x.adv}` });
  });
  const ans = c.annees.filter(a => an == null || a.annee === an);
  const cours = !c.annees.some(a => a.annee === d.annee) && (an == null || an === d.annee), st = d.stats || {};
  if (coach){
    const pts = (a, club, div) => { const n = (a.v || 0) * 3 + (a.n || 0); if (div === 1) mets('saison', n, `${n} points`, { an:a.annee || d.annee, club }); };
    ans.forEach(a => { if (!a.vire && !a.parti) pts(a, a.club, a.div); });
    if (cours) pts(st, d.club.nom, d.division || 1);
    if (an == null || an === d.annee) (d.equipe || []).forEach(j => {
      const nb = j.nb || 0, moy = nb ? j.sum / nb : 0, x = { an:d.annee, club:d.club.nom, de:j.nom };
      if (nb >= 20) mets('joueur', Math.round(moy * 100) / 100, virg(moy), x);
      if (j.sB) mets('buteur', j.sB, `${j.sB} but${j.sB > 1 ? 's' : ''}`, x);
    });
    [['achat', d.recAchat], ['vente', d.recVente]].forEach(([id, x]) => { if (x && (an == null || x.an === an)) mets(id, x.prix, x.aff, { ...x, de:x.nom }); });
  } else {
    const an1 = (a, x) => {
      if (a.buts) mets('buts', a.buts, `${a.buts} but${a.buts > 1 ? 's' : ''}`, x);
      if (a.passes) mets('passes', a.passes, `${a.passes} passe${a.passes > 1 ? 's' : ''}`, x);
      if (a.note && a.matchs >= 20) mets('moyenne', Math.round(a.note * 10) / 10, virg(a.note), x);
    };
    ans.forEach(a => an1(a, { an:a.annee, club:a.club }));
    if (cours) an1({ buts:st.buts, passes:st.passes, matchs:st.matchs, note: d.bilan ? d.bilan.note : null }, { an:d.annee, club:d.club.nom });
    if (d.salaire && (an == null || an === d.annee)) mets('salaire', d.salaire, money(d.salaire, d.annee).replace('.', ','), { an:d.annee, club:d.club.nom });
  }
  return o;
}
/* Une partie a un numéro à elle : sa clé peut resservir après un effacement. */
const idPartie = d => d.pid || (d.pid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
/* Range ce qui est mieux, et rend ce qui a été battu. */
function inscrire(d, cand){
  const l = lireLivre(), mode = d.mode === 'coach' ? 'coach' : 'joueur', p = l[mode] = l[mode] || {}, pid = idPartie(d), battus = [];
  RECORDS[mode].forEach(r => { const x = cand[r.id], a = p[r.id];
    if (!x || (a && x.v <= a.v + 1e-9)) return;
    if (a) battus.push({ id:r.id, neuf:x, avant:a });
    p[r.id] = { ...x, qui:d.moi.nom, pid }; });
  ecrireLivre(l);
  return battus;
}
/* La première fois : toutes les parties encore sur l'appareil, rangées ou non. */
async function remplirLivre(){
  if (lireLivre().fait) return;
  for (const cle of CLES_PARTIES){
    try {
      let t = cle === CLE && S ? JSON.stringify(S) : lireBrut(cle); if (!t) continue;
      if (estColis(t)) t = await deballer(t);
      const d = JSON.parse(t); if (d && d.carriere !== undefined && d.journal){ if (cle === CLE && S) d.pid = idPartie(S); inscrire(d, relever(d)); }
    } catch(e){ /* une partie illisible n'empêche pas les autres */ }
  }
  const l = lireLivre(); l.fait = true; ecrireLivre(l);
}
/* La saison qui finit : ce qu'elle a battu, et ce qu'elle a manqué de peu. Une seule fois. */
function jugerRecords(){
  const mode = S.mode === 'coach' ? 'coach' : 'joueur', avant = lireLivre()[mode] || {}, cand = relever(S, S.annee), pid = idPartie(S);
  const battus = inscrire(S, cand).map(b => ({ id:b.id, aff:b.neuf.aff, de:b.neuf.de, avant:{ aff:b.avant.aff, an:b.avant.an, club:b.avant.club, de:b.avant.de, ailleurs:b.avant.pid !== pid, qui:b.avant.qui } }));
  const pres = RECORDS[mode].filter(r => r.pres && avant[r.id] && cand[r.id] && !battus.some(b => b.id === r.id) && cand[r.id].v < avant[r.id].v && avant[r.id].v - cand[r.id].v <= r.pres + 1e-9)
    .map(r => ({ id:r.id, aff:cand[r.id].aff, avant:avant[r.id].aff }));
  battus.forEach(b => jrn('trophee', `🏅 Record battu, ${minuscule(RECORDS[mode].find(r => r.id === b.id).nom)} : ${b.aff}.`));
  return { battus, pres };
}
function recordsBilanHTML(){
  if (!S.bilan) return '';
  if (!S.bilan.rec){ S.bilan.rec = jugerRecords(); sauver(); }
  const mode = S.mode === 'coach' ? 'coach' : 'joueur', R = id => RECORDS[mode].find(r => r.id === id), b = S.bilan.rec;
  const ligne = x => { const a = x.avant; return `${x.de ? `${esc(maj1(x.de))}. ` : ''}L'ancien : ${esc(a.aff)}${a.de ? ` ${/^contre/.test(a.de) ? '' : 'de '}${esc(a.de)}` : ''}, ${esc(a.club)} en ${a.an}${a.ailleurs ? ', dans une autre partie' : ''}.`; };
  const bons = b.battus.filter(x => !R(x.id).triste), tristes = b.battus.filter(x => R(x.id).triste);
  /* Un seul grand bandeau, le premier de la liste ; les autres se lisent en dessous. Quatre
     bandeaux dorés d'affilée, et plus aucun n'est un événement. */
  const grand = x => `<div class="rec"><div class="t">🏅 ${R(x.id).bat ? `Record : ${esc(x.aff.replace(/^(\d+(,\d+)?).*/, '$1'))} ${esc(R(x.id).bat)}` : `${esc(R(x.id).nom)} : ${esc(x.aff)}`}</div><p>${ligne(x)}</p></div>`;
  const petit = x => `<div class="lg or" style="margin:0 0 6px"><span>🏅 ${esc(R(x.id).nom)} : <b>${esc(x.aff)}</b><br><i>${ligne(x)}</i></span></div>`;
  return bons.map((x, i) => i ? petit(x) : grand(x)).join('')
    + b.pres.slice(0, 2).map(x => `<div class="lg" style="margin:0 0 8px"><span>⏳ ${esc(R(x.id).nom)}, raté de peu<br><i>${esc(x.aff)}, ton record est de ${esc(x.avant)}</i></span></div>`).join('')
    + tristes.map(x => `<div class="lg" style="margin:0 0 8px"><span>🌧️ ${esc(R(x.id).nom)} : ${esc(x.aff)}<br><i>${ligne(x)}</i></span></div>`).join('');
}
function livreHTML(mode, ouvert){
  mode = mode || (S && S.mode === 'coach' ? 'coach' : 'joueur');
  const p = lireLivre()[mode] || {}, pid = S ? S.pid : null, l = RECORDS[mode].filter(r => p[r.id]);
  if (!l.length) return '';
  return `<details class="fold"${ouvert ? ' open' : ''}><summary>Le livre des records <i>toutes tes parties</i></summary><div class="lgs" style="margin:0">${l.map(r => { const x = p[r.id];
    return `<div class="lg"><span>${esc(r.nom)}<br><i>${x.de ? `${esc(maj1(x.de))}, ` : ''}${esc(x.club)}, ${x.an}${x.pid === pid ? '' : ` · ${esc(x.qui)}`}</i></span><strong style="white-space:nowrap">${esc(x.aff)}</strong></div>`; }).join('')}</div></details>`;
}

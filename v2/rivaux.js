/* ========== LES RIVALITÉS ==========
   À l'écran, on dit « rivalité » partout (le propriétaire, 30/12/2026 : « un match Barça-Real et
   t'as mis derby… tous les derbys sont des rivalités, mais toutes les rivalités ne sont pas des
   derbys »). `derby` reste le nom interne des grandes, celles qui comptent double.
   « Les derbies et les rivaux, ça j'aime bien » (le propriétaire, 29/12/2026). Quatre matchs
   qui ne ressemblent pas aux autres :
   - **le derby**, le vrai, entre deux villes qui ne s'aiment pas : le stade et le club comptent
     double, dans les deux sens ;
   - **l'homme d'en face** (entraîneur·euse) : celui qui a pris ta place, ou ton ancien adjoint ;
   - **le rival** : un club sans vrai derby dans son championnat en a un quand même, celui qui lui
     ressemble le plus. C'est le même toute ta carrière là-bas, et on tient les comptes ;
   - **ton ancien club** : là-bas, on se souvient de toi.
   L'affiche de la semaine le dit avant le choix, l'écran du résultat dit ce que ça a fait. */
const DERBYS = [
  ['RC Lens', 'LOSC Lille'], ['Olympique Lyonnais', 'AS Saint-Étienne'], ['Paris Saint-Germain', 'Olympique de Marseille'],
  ['Olympique Lyonnais', 'Paris Saint-Germain'], ['Olympique Lyonnais', 'Olympique de Marseille'],
  ['Stade Rennais', 'FC Nantes'], ['OGC Nice', 'AS Monaco'], ['Girondins de Bordeaux', 'Toulouse FC'], ['RC Strasbourg', 'FC Metz'],
  ['AS Nancy-Lorraine', 'FC Metz'], ['EA Guingamp', 'Stade Briochin'], ['Le Havre AC', 'SM Caen'], ['SC Bastia', 'AC Ajaccio'], ['AC Ajaccio', 'Gazélec Ajaccio'],
  ['Montpellier HSC', 'Nîmes Olympique'], ['USL Dunkerque', 'US Boulogne'], ['Valenciennes FC', 'LOSC Lille'], ['Stade de Reims', 'ES Troyes AC'],
  ['Paris FC', 'AS Red Star 93'], ['Angers SCO', 'Le Mans FC'], ['FC Sochaux', 'Besançon RC'], ['Stade Brestois', 'FC Lorient'],
  ['Manchester United', 'Manchester City'], ['Liverpool FC', 'Everton'], ['Liverpool FC', 'Manchester United'], ['Arsenal', 'Tottenham'], ['Chelsea', 'Tottenham'], ['Chelsea', 'Fulham'], ['Newcastle United', 'Sunderland'],
  ['Aston Villa', 'Birmingham City'], ['Wolverhampton', 'West Bromwich'], ['Nottingham Forest', 'Derby County'], ['Portsmouth', 'Southampton'],
  ['Norwich City', 'Ipswich Town'], ['Leeds United', 'Manchester United'], ['Sheffield United', 'Sheffield Wednesday'], ['Leicester City', 'Coventry City'],
  ['Real Madrid', 'FC Barcelone'], ['Real Madrid', 'Atlético Madrid'], ['FC Barcelone', 'Espanyol'], ['FC Séville', 'Real Betis'], ['Athletic Bilbao', 'Real Sociedad'],
  ['Celta Vigo', 'Deportivo La Corogne'], ['Valence CF', 'Levante'], ['Real Oviedo', 'Sporting Gijón'], ['Getafe', 'Rayo Vallecano'],
  ['Inter Milan', 'Milan AC'], ['Juventus', 'Torino'], ['AS Roma', 'Lazio'], ['Genoa', 'Sampdoria'], ['Pise', 'Fiorentina'], ['Hellas Vérone', 'Vicenza'], ['Juventus', 'Inter Milan'], ['Juventus', 'Napoli'],
  ['Borussia Dortmund', 'Schalke 04'], ['Bayern Munich', 'Borussia Dortmund'], ['Bayern Munich', 'Nuremberg'], ['Hambourg SV', 'Werder Brême'], ['FC Cologne', 'Borussia Mönchengladbach'],
  ['VfB Stuttgart', 'Karlsruhe'], ['Nuremberg', 'SpVgg Fürth'], ['Eintracht Francfort', 'Mayence'], ['FC Cologne', 'Bayer Leverkusen'],
  /* Complétées le 01/01/2027 (« tu peux te faire une petite recherche sur les rivalités, même pour
     les autres championnats »). On a laissé celles où l'on passe couramment d'un club à l'autre
     (Arsenal-Chelsea, Milan-Juventus, Barcelone-Atlético, Bayern-Brême) : ici, une rivalité ferme
     aussi le marché. Un club sans rivalité en trouve une tout seul (`clubRival()`). */
  ['Olympique de Marseille', 'Girondins de Bordeaux'], ['Olympique de Marseille', 'SC Toulon'], ['OGC Nice', 'AS Cannes'], ['OGC Nice', 'SC Bastia'],
  ['Paris Saint-Germain', 'Racing Club de Paris'], ['Paris Saint-Germain', 'Paris FC'], ['Red Star', 'Racing Club de Paris'], ['Red Star', 'Paris FC'],
  ['AJ Auxerre', 'Dijon FCO'], ['AJ Auxerre', 'ES Troyes AC'], ['CS Sedan', 'Stade de Reims'], ['FC Rouen', 'Le Havre AC'], ['FC Rouen', 'US Quevilly-Rouen'],
  ['Stade Lavallois', 'Angers SCO'], ['Stade Lavallois', 'Le Mans FC'], ['EA Guingamp', 'Stade Brestois'], ['EA Guingamp', 'Stade Rennais'], ['FC Lorient', 'Vannes OC'],
  ['RC Strasbourg', 'FC Mulhouse'], ['FC Mulhouse', 'SR Colmar'], ['Dijon FCO', 'FC Gueugnon'], ['SC Bastia', 'Gazélec Ajaccio'], ['FC Istres', 'FC Martigues'],
  ['Tours FC', 'LB Châteauroux'], ['Tours FC', 'US Orléans'], ['Tours FC', 'Le Mans FC'],
  ['West Ham', 'Tottenham'], ['Crystal Palace', 'Charlton'], ['Queens Park Rangers', 'Chelsea'], ['Queens Park Rangers', 'Fulham'], ['Chelsea', 'Leeds United'],
  ['Middlesbrough', 'Sunderland'], ['Middlesbrough', 'Newcastle United'], ['Leicester City', 'Nottingham Forest'], ['Leicester City', 'Derby County'],
  ['Aston Villa', 'West Bromwich'], ['Birmingham City', 'Wolverhampton'], ['Stoke City', 'West Bromwich'], ['Stoke City', 'Wolverhampton'],
  ['Osasuna', 'Real Saragosse'], ['Osasuna', 'Athletic Bilbao'], ['Deportivo Alavés', 'Athletic Bilbao'], ['Deportivo Alavés', 'Real Sociedad'],
  ['Racing Santander', 'Athletic Bilbao'], ['Valence CF', 'Villarreal'], ['Elche CF', 'Hércules'],
  ['AS Roma', 'Napoli'], ['Juventus', 'Fiorentina'], ['Bologna', 'Fiorentina'], ['Bologna', 'Parme'], ['Bologna', 'Cesena'], ['Parme', 'Reggiana'],
  ['Atalanta', 'Brescia'], ['Hellas Vérone', 'Brescia'], ['Bari', 'Lecce'], ['Bari', 'Foggia'], ['Napoli', 'Avellino'],
  ['Hanovre', 'Eintracht Brunswick'], ['Fortuna Düsseldorf', 'MSV Duisbourg'], ['Fortuna Düsseldorf', 'FC Cologne'], ['Bochum', 'Schalke 04'], ['Bochum', 'Wattenscheid'],
  ['Rot-Weiss Essen', 'Schalke 04'], ['Rot-Weiss Essen', 'MSV Duisbourg'], ['SC Fribourg', 'Karlsruhe'], ['SC Fribourg', 'VfB Stuttgart'],
  ['Kaiserslautern', 'Mayence'], ['Kaiserslautern', 'Eintracht Francfort'],
];
const estDerby = (a, b) => DERBYS.some(d => d.includes(a) && d.includes(b) && a !== b);
/* Les saisons passées dans un club, hors celui d'aujourd'hui. */
const saisonsA = nom => ((S.carriere && S.carriere.annees) || []).filter(a => a.club === nom).length;

/* Le rival d'un club qui n'a pas de derby : le plus proche en force le jour où on le cherche. */
function clubRival(){
  const l = S.ligue.equipes.filter(e => e.nom !== S.club.nom);
  if (l.some(e => estDerby(S.club.nom, e.nom))) return null;
  const r = S.clubRival;
  if (r && r.pour === S.club.nom && l.some(e => e.nom === r.nom)) return r.nom;
  const p = l.slice().sort((a, b) => Math.abs(a.force - S.club.force) - Math.abs(b.force - S.club.force))[0];
  if (!p) return null;
  S.clubRival = { pour:S.club.nom, nom:p.nom };
  return p.nom;
}
/* « 3 victoires à 1 pour vous » : les comptes avec un club, tant qu'on est du même côté. */
function comptes(nom){
  const d = (S.duels || {})[`${S.club.nom}/${nom}`]; if (!d || !(d.v + d.d)) return '';
  return d.v === d.d ? ` ${d.v} partout depuis que tu es là.` : ` ${Math.max(d.v, d.d)} victoire${Math.max(d.v, d.d) > 1 ? 's' : ''} à ${Math.min(d.v, d.d)} pour ${d.v > d.d ? 'vous' : 'eux'} depuis que tu es là.`;
}
/* Ce que ce match a de particulier, ou rien. Le championnat seulement : c'est le match que
   la semaine prépare. */
function feuAffiche(adv){
  if (!adv || !adv.nom || adv.nom === S.club.nom) return null;
  if (estDerby(S.club.nom, adv.nom)) return { type:'derby', t:'🔥 Rivalité', pied:`Pour le stade, celui-là compte double.${comptes(adv.nom)}` };
  if (arEnnemi(adv.nom)) return { type:'ennemi', t:'💢 Ils t\'en veulent', pied: adv.dom ? "Tu as laissé leur club sans argent. Leurs supporters feront le voyage pour toi." : "Tu as laissé leur club sans argent. Samedi, tout le stade sera contre toi." };
  if (S.mode === 'coach' && S.rival && S.rival.club === adv.nom && cStyleClub(adv.nom).coach === S.rival.nom)
    return { type:'homme', t:`⚔️ ${S.rival.nom}`, pied:`Il a pris ta place à ${S.rival.club}. La presse attend.` };
  if (S.mode === 'coach' && cStyleClub(adv.nom).ex) return { type:'homme', t:`⚔️ ${cStyleClub(adv.nom).coach}`, pied:"Ton ancien adjoint. Il connaît tes plans." };
  const n = saisonsA(adv.nom);
  if (n) return { type:'ancien', t:'↩️ Ton ancien club', pied:`Tu y as passé ${n} saison${n > 1 ? 's' : ''}. Là-bas, on s'en souvient.` };
  if (clubRival() === adv.nom) return { type:'rival', t:'🔥 Rivalité', pied: comptes(adv.nom).trim() || "La même taille que vous. Personne ici ne veut finir derrière eux." };
  return null;
}
/* Renvoyé : quelqu'un reprend ton banc, et il a un nom. */
function poserRival(){
  const r = cStyleClub(S.club.nom); cNouveauCoachAdv(r); r.depuis = S.annee; delete r.ex;
  S.rival = { nom:r.coach, club:S.club.nom, an:S.annee };
}
/* Après le match : ce que ça a fait. `mot(k, up, txt)` écrit la puce du résultat. */
function reglerFeu(m, res, mot){
  const f = feuAffiche(m.adv); if (!f) return;
  const L = (k, v) => { if (S.liens[k] != null) S.liens[k] = clamp(S.liens[k] + v); }, V = res === 'V', D = res === 'D', coach = S.mode === 'coach';
  if (f.type === 'derby' || f.type === 'rival'){
    const k = `${S.club.nom}/${m.adv.nom}`, d = (S.duels = S.duels || {})[k] = S.duels[k] || { v:0, n:0, d:0 };
    d[V ? 'v' : D ? 'd' : 'n']++;
  }
  const la = coach || m.minutes ? 1 : .4;
  if (f.type === 'rival'){
    m.feu = V ? '🔥 Le rival est battu' : D ? '🔥 Battus par le rival' : '🔥 Personne ne se départage';
    if (V || D){
      L('supporters', (V ? 3.5 : -3.5) * la);
      if (coach){ V ? L('president', cGainPresident(1.2)) : cCoutPresident(1.2, null); } else L('club', (V ? 1.5 : -1) * la);
      mot('supporters', V, `${V ? `${m.adv.nom} battu, et le stade a chanté jusqu'aux voitures.` : `Perdre contre ${m.adv.nom}, ici, ça se paie à la boulangerie.`}${comptes(m.adv.nom)}`);
    }
  } else if (f.type === 'derby'){
    m.feu = V ? '🔥 Les rivaux sont battus' : D ? '🔥 Battus par les rivaux' : '🔥 Personne ne se départage';
    if (V || D){
      L('supporters', (V ? 6 : -6) * la);
      if (coach){ V ? L('president', cGainPresident(2.5)) : cCoutPresident(2.5, null); } else { L('club', (V ? 2.5 : -2) * la); if (D && m.minutes) coutMental(1, `la défaite contre ${m.adv.nom}`); }
      mot('supporters', V, V ? `${m.adv.nom} battu. Demain, toute la ville le portera.` : "Perdre celui-là, le stade ne l'oubliera pas avant le retour.");
      jrn('trophee', V ? `🔥 Victoire contre les rivaux : ${m.adv.nom}.` : `🔥 Défaite contre les rivaux : ${m.adv.nom}.`);
    }
    if (coach) rivSoir(m, res, mot);
    if (!coach && m.buts && S.celebre) feterAncien();
    else if (!coach && m.buts){ L('supporters', 4); mot('supporters', true, "Tu as marqué contre les rivaux. Ton nom restera sur un mur."); }
  } else if (f.type === 'ennemi'){
    m.feu = V ? '💢 Gagné chez ceux qui t\'en veulent' : D ? '💢 Ils tiennent leur revanche' : '💢 Ils t\'en veulent toujours';
    if (m.adv.dom && V) m.feu = '💢 Ceux qui t\'en veulent sont battus';
    if (V || D){ L('presse', V ? 4 : -4); L('supporters', V ? 2 : -2); if (D) cCoutPresident(1, null);
      mot('presse', V, V ? "Ils étaient venus pour te voir perdre. Le stade s'est vidé avant la fin." : "Leur journal a ressorti tous tes contrats en première page, et le tien l'a repris."); }
  } else if (f.type === 'homme'){
    m.feu = f.t;
    if (V || D){ L('presse', V ? 4 : -4); if (V) L('president', cGainPresident(1));
      mot('presse', V, V ? "La presse a sa une : c'est toi qui avais raison." : "La presse a sa une, et ce n'est pas la tienne."); }
  } else {
    m.feu = '↩️ Ton ancien club';
    if (coach && (V || D)){ L('presse', V ? 2 : -2); mot('presse', V, V ? "Battre son ancien club, ça se raconte." : "Ils ont chanté ton nom, pour rire."); }
    if (!coach && m.buts && S.celebre) feterAncien();
  }
  function feterAncien(){
      if (S.celebre === 'oui'){ L('supporters', 6); bougerProches(-3); mot('supporters', true, "Tu as fêté ton but devant eux. Ici on adore ; là-bas, ils ont sifflé jusqu'au bout."); }
      else { L('supporters', -4); bougerProches(3); mot('supporters', false, "Tu as levé les mains, sans fêter. Ton public d'aujourd'hui n'a pas aimé."); }
  }
  S.celebre = null;
}
const feuResultat = m => m.feu || '';

/* ---------------- les deux semaines où ça se décide avant ---------------- */
const feuSamedi = () => feuAffiche(adversaire(S.journee));
/* Ton ancien club en face, même quand c'est aussi le grand rival d'aujourd'hui. */
const feuAncien = () => { const f = feuSamedi() || {}; return f.type === 'ancien' || f.type === 'derby' && saisonsA(adversaire(S.journee).nom) > 0; };
const vuFeu = id => (S.vuArrets || {})[id] || 0;
CARRETS.push({ id:'derby', quand: () => (feuSamedi() || {}).type === 'derby' && vuFeu('derby') < 1, prio: () => Math.random() < .7,
  /* Celui qui n'a jamais joué ce match : le plus jeune du onze. */
  sujet: () => { const l = cBase().onze.map(x => x.ref || cJoueur(x.nom)).filter(j => j && j.poste !== 'G').sort((a, b) => a.age - b.age); return l[0] ? l[0].nom : null; },
  titre: () => "Ils sont cinquante aux grilles",
  texte: x => `Des supporters veulent parler au groupe avant ${adversaire(S.journee).nom}. ${x} n'a jamais joué ce match-là, et il les regarde depuis la fenêtre du vestiaire.`,
  options:[
    { l:"Les laisser entrer", liens:{ supporters:6 }, ligne:1.2, formeSujet:-3,
      dits:[{ c:'foot', t:"📣 le stade s'en souviendra" }, { c:'risk', t:"😬 le plus jeune n'en dormira pas" }] },
    { l:"Garder les portes fermées", liens:{ supporters:-5 }, formeSujet:1.5,
      dits:[{ c:'foot', t:"🧘 le plus jeune prépare un match, pas une guerre" }, { c:'risk', t:"📣 ils le raconteront" }] } ] });
ARRETS.push({ id:'derbyJ', quand: () => (feuSamedi() || {}).type === 'derby' && vuFeu('derbyJ') < 1 && S.sansJouer < 2, prio: () => Math.random() < .7,
  titre:"On ne te parle que de samedi",
  texte: () => `Le boulanger, le chauffeur, le gamin du troisième. Et un micro, devant le centre : « Vous allez les battre, ${adversaire(S.journee).nom} ? »`,
  options:[
    { l:"« Oui. »", liens:{ supporters:7 }, promesse:'resultat',
      dit:[{ c:'foot', t:"📣 la ville le répète déjà" }, { c:'risk', t:"🤞 si vous perdez, c'est ta phrase qu'on ressortira" }] },
    { l:"« On va jouer notre match. »", liens:{ supporters:-4, coach:4 },
      dit:[{ c:'foot', t:"🎽 le coach souffle" }, { c:'risk', t:"📣 personne ne rêve avec ça" }] } ] });
ARRETS.push({ id:'ancienClub', quand: () => feuAncien() && S.moi.poste !== 'G' && !S.celebre && vuFeu('ancienClub') < 1 && S.sansJouer < 2, prio: () => Math.random() < .6,
  titre:"Si tu marques, samedi ?",
  texte: () => { const a = adversaire(S.journee).nom, n = saisonsA(a); return `${n > 1 ? `${n} saisons` : 'Une saison'} à ${a}. Un ancien coéquipier t'a écrit : « Tu fêteras, si tu marques ? »`; },
  options:[
    { l:"« Un but, ça se fête »", celebre:'oui', dit:[{ c:'foot', t:"📣 ton stade adorera" }, { c:'risk', t:"🏡 là-bas, tu avais encore des amis" }] },
    { l:"« Pas contre vous »", celebre:'non', dit:[{ c:'foot', t:"🏡 on te le rendra, là-bas" }, { c:'risk', t:"📣 ici, on te trouvera bien poli" }] } ] });

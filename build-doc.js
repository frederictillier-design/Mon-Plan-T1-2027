// Génère PLAN.md à partir de plan.js (même source que l'application).
// Usage : node build-doc.js [FTP]   (FTP par défaut : celle de plan.js)
const fs = require("fs");
const P = require("./plan.js");
const FTP = Number(process.argv[2]) || P.meta.ftpDefault;
const DAYS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
const LBL = { lun: "Lun", mar: "Mar", mer: "Mer", jeu: "Jeu", ven: "Ven", sam: "Sam", dim: "Dim" };
const W = (p) => Math.round(FTP * p / 100);
const watts = (z) => `${W(z[0])}–${W(z[1])} W`;
const hm = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h${r ? String(r).padStart(2, "0") : ""}` : `${r} min`; };
const dateOf = (n, i) => { const d = new Date(P.meta.start + "T12:00:00"); d.setDate(d.getDate() + (n - 1) * 7 + i); return d; };
const fd = (d) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const SP = { velo: "Vélo", test: "Test", natation: "Natation", renfo: "Renforcement", eveil: "Éveils & assouplissement", ski: "Ski", repos: "Repos" };

let md = `# ${P.meta.title}\n\n`;
md += `**Objectif :** ${P.meta.event.name} — ${P.meta.event.note}.  \n`;
md += `**Cibles juin 2027 :** FTP > ${P.meta.ftpGoal} W · poids ${P.meta.weightGoal} kg (départ : ${P.meta.weightStart} kg, FTP ${P.meta.ftpDefault} W, soit ${(P.meta.ftpDefault / P.meta.weightStart).toFixed(2)} → ${(P.meta.ftpGoal / P.meta.weightGoal).toFixed(2)} W/kg).  \n`;
md += `**Période :** 4 janvier → 4 avril 2027 (13 semaines). Test FTP de départ le 31/12/2026 (à confirmer), premier test CP le 13/01/2027.  \n`;
md += `**Référence :** ${P.meta.reference2026}\n\n`;
md += `> Les watts ci-dessous sont calculés sur une FTP de **${FTP} W**, à remplacer par la valeur du 31/12, puis par CP / W′ après le 13/01. Dans l'application, ils se recalculent automatiquement après chaque test.\n\n`;

md += `## Principes\n\n` + P.principles.map((x) => `- ${x}`).join("\n") + "\n\n";

md += `## ${P.prelude.title}\n\n${P.prelude.desc}\n\n| Date | Séance |\n|---|---|\n` + P.prelude.days.map((x) => `| ${new Date(x.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} | ${x.keys.map((k) => P.workouts[k].title).join(" + ")} |`).join("\n") + "\n\n";
md += `## Dépense active\n\n${P.energy.goal}\n\n` + P.energy.rules.map((x) => `- ${x}`).join("\n") + `\n\n| Période | Moyenne estimée |\n|---|---|\n` + P.energy.estimate.map(([a, b]) => `| ${a} | ~${b} kcal/j |`).join("\n") + `\n\n${P.energy.dayGoal}\n\n| Sem. | ${DAYS.map((d) => LBL[d]).join(" | ")} | Total kcal |\n|---|${DAYS.map(() => "---").join("|")}|---|\n` + P.weeks.map((w) => `| S${w.n} | ${DAYS.map((d) => P.kcalDay(w.days[d], FTP).goal).join(" | ")} | ${P.kcalWeek(w.n, FTP)} |`).join("\n") + `\n\n_${P.energy.estimateNote}_\n\n`;

const nf = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, " ");
const VO = P.volume;
md += `## Volume 2027\n\n${VO.goal}\n\n| Mois | Km | D+ (m) | Cumul km | Cumul D+ | 2026 (km / m) |\n|---|---|---|---|---|---|\n`;
{ let k = 0, e = 0; VO.months.forEach(([m, a, d], i) => { k += a; e += d; md += `| ${m} | ${a} | ${nf(d)} | ${nf(k)} | ${nf(e)} | ${VO.ref2026[i][0]} / ${nf(VO.ref2026[i][1])}${i === 11 ? " (au 27/12)" : ""} |\n`; }); }
md += "\n" + VO.rules.map((x) => `- ${x}`).join("\n") + `\n\n_${VO.estNote}_\n\n`;

md += `## Zones de puissance (FTP ${FTP} W)\n\n| Zone | % FTP | Watts |\n|---|---|---|\n`;
md += P.zones.map((z) => `| ${z.z} — ${z.name} | ${z.pct[0]}–${z.pct[1]} % | ${W(z.pct[0])}–${W(z.pct[1])} W |`).join("\n") + "\n\n";

md += `## Vue d'ensemble\n\n| Sem. | Dates | Type | Thème | Vélo | Total | Km | D+ (m) |\n|---|---|---|---|---|---|---|---|\n`;
P.weeks.forEach((wk) => {
  let v = 0, t = 0;
  DAYS.forEach((d) => wk.days[d].forEach((k) => { const w = P.workouts[k]; t += w.dur; if (w.sport === "velo" || w.sport === "test") v += w.dur; }));
  md += `| S${wk.n} | ${fd(dateOf(wk.n, 0))} → ${fd(dateOf(wk.n, 6))} | ${{ charge: "Charge", recup: "Allégée", ski: "Ski", test: "Reprise + test" }[wk.type]} | ${wk.theme} | ${hm(v)} | ${hm(t)} | ~${P.volumeOf(wk.n)[0]} | ~${nf(P.volumeOf(wk.n)[1])} |\n`;
});
md += "\n";

P.blocks.forEach((b) => {
  md += `## ${b.name}\n\n${b.focus}\n\n| Sem. | ${DAYS.map((d) => LBL[d]).join(" | ")} |\n|---|${DAYS.map(() => "---").join("|")}|\n`;
  b.weeks.forEach((n) => {
    const wk = P.weeks[n - 1];
    md += `| **S${n}** (${fd(dateOf(n, 0))}) | ${DAYS.map((d) => wk.days[d].map((k) => P.workouts[k].title).join(" + ")).join(" | ")} |\n`;
  });
  md += "\n";
});

md += `## Bibliothèque des séances\n\n`;
["velo", "test", "natation"].forEach((sp) => {
  md += `### ${SP[sp]}\n\n`;
  Object.entries(P.workouts).filter(([, w]) => w.sport === sp).forEach(([key, w]) => {
    const bike = sp === "velo" || sp === "test";
    md += `**${w.title}** — ${hm(w.dur)} · ~${P.kcalOf(key, FTP)} kcal${VO.est[key] ? ` · ${VO.est[key][0]} km · ${VO.est[key][1]} m D+` : ""}${w.outdoor ? " (extérieur si possible)" : ""}\n\n`;
    w.steps.forEach((s) => {
      md += `- ${s.t}${s.d ? " — " + hm(s.d) : ""}${bike && s.z ? ` — **${watts(s.z)}** (${s.z[0]}–${s.z[1]} %)` : ""}${s.c ? ` — ${s.c} rpm` : ""}${s.n ? ` · _${s.n}_` : ""}\n`;
    });
    md += "\n";
  });
});
md += `## Renfo du matin (programme nage & vélo)\n\nCinq séances de 30 min, du lundi au vendredi. Lundi 4 janvier : tests à la place de la séance A. Semaines allégées (S4, S13) : environ 20 min. Semaine de ski (S8) : mobilité 15 min le soir. Le programme complet dure 16 semaines, jusqu'au 23 avril ; ce plan couvre les semaines 1 à 13.\n\n`;
P.renfoTables().forEach(({ ph, sessions }) => {
  md += `### Phase ${ph.n} — ${ph.nom}\n\n${ph.resume}\n\n**Charge :** ${ph.charge}\n\n`;
  sessions.forEach((x) => { md += `**${x.k} — ${x.s.nom}** · _${x.s.but}_\n\n| Exercice | ${x.weeks.map((n) => "S" + n).join(" | ")} | Consigne (début de phase) |\n|---|${x.weeks.map(() => "---").join("|")}|---|\n` + x.rows.map((r) => `| ${r.t} | ${r.q.join(" | ")} | ${r.n} |`).join("\n") + "\n\n"; });
});
md += `### Mobilité après le ski (S8)\n\n` + P.workouts.r8A.steps.map((s) => `- ${s.t} — ${s.q}${s.n ? ` · _${s.n}_` : ""}`).join("\n") + "\n\n";
md += `### Tests de renfo (lundi 4 janvier et vendredi 23 avril)\n\n` + P.renfo.tests.map((t) => `- **${t.t}** (${t.u}) : ${t.n}`).join("\n") + "\n\n";
md += `---\n_Document généré depuis \`plan.js\` et \`renfo.js\` (node build-doc.js). Application de suivi : index.html._\n`;
fs.writeFileSync("PLAN.md", md);
console.log("PLAN.md écrit —", md.length, "caractères");

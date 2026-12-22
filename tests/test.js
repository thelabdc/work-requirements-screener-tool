// Unit tests for the screener routing logic (DC question set)v2.1.
// The tests require js/logic.js directly — what is tested is the shipped rules file.
// Run: node tests/test.js  — exits non-zero on any failure.
const L = require('../js/logic.js');
function base(over){
  return Object.assign({programs:["medicaid","snap"], age:"30",
    q3:"no",q4:"no",q5:"no",q6:[],q7:"no",q19:"no",q20:"no",q8:[],q9:["none"],q10:"no",q21:"no",
    q11:"no",q12:"no",q13:"no",q14:"no",q15:"no",q16:"no",q18:"no"}, over||{});
}
let ok = true, n = 0;
function t(name, state, want){
  n++;
  const got = L.computeResults(state).map(x=>x.id).join(",");
  const pass = got === want; ok = ok && pass;
  console.log((pass?"PASS ":"FAIL ")+name+"  got="+got+" want="+want);
}
function j(name, fn, state, want){
  n++;
  const got = fn(state); const pass = got === want; ok = ok && pass;
  console.log((pass?"PASS ":"FAIL ")+name+"  got="+got+" want="+want);
}
/* age rules */
t("65+ all three -> age-exempt cards", base({programs:["medicaid","snap","tanf"], age:"70"}), "M1,S1,T1");
t("TANF-only 60-64 -> T1", base({programs:["tanf"], age:"62"}), "T1");
t("62 M+S+T: TANF age-exempt, others continue", base({programs:["medicaid","snap","tanf"], age:"62", q12:"yes"}), "M4,S4,T1");
t("17: under-18 reasons; SNAP 16-17 routes to SNAP6", base({programs:["medicaid","snap","tanf"], age:"17"}), "M3,S6,T2");
t("18: Medicaid reason, SNAP subject", base({programs:["medicaid","snap"], age:"18", q14:"yes"}), "M3,S4");
j("Q2 jump: 65 M+S", L.q2Jump, base({age:"65"}), true);
j("Q2 jump: 64 M+S -> no", L.q2Jump, base({age:"64"}), false);
j("Q2 jump: 60 T-only", L.q2Jump, base({programs:["tanf"], age:"60"}), true);
j("Q2 jump: 60 M+T -> no (Medicaid open)", L.q2Jump, base({programs:["medicaid","tanf"], age:"60"}), false);
/* tribal */
j("Q4 jump: M+S tribal -> NO jump (SNAP continues to SNAP6/S3)", L.q4Jump, base({q4:"yes"}), false);
j("Q4 jump: Medicaid-only tribal -> jump", L.q4Jump, base({programs:["medicaid"], q4:"yes"}), true);
j("Q4 jump: yes, TANF selected -> no", L.q4Jump, base({programs:["medicaid","snap","tanf"], q4:"yes"}), false);
t("tribal M+S -> M2 + SNAP6 (S2 removed)", base({q4:"yes"}), "M2,S6");
/* exemption asymmetries */
t("foster care: Medicaid only", base({q3:"yes", q14:"yes"}), "M3,S4");
t("Q6 ill-carer: M+S+T exempt", base({programs:["medicaid","snap","tanf"], q6:["ill"]}), "M3,S3,T2");
t("Q6 child<6: M+S exempt, TANF not", base({programs:["medicaid","snap","tanf"], q6:["child6"], q18:"yes"}), "M3,S3,T3");
t("pregnancy: all three", base({programs:["medicaid","snap","tanf"], q7:"yes"}), "M3,S3,T2");
t("past-12mo pregnancy (Q19): Medicaid only", base({q19:"yes"}), "M3,S5");
t("single parent of infant (Q20): TANF exempt", base({programs:["medicaid","tanf"], q19:"yes", q20:"yes"}), "M3,T2");
t("SSDI: M+S exempt, TANF not", base({programs:["medicaid","snap","tanf"], q8:["ssdi"], q18:"yes"}), "M3,S3,T3");
t("SSI: all three", base({programs:["medicaid","snap","tanf"], q8:["ssi"]}), "M3,S3,T2");
t("Q9 medical: all three", base({programs:["medicaid","snap","tanf"], q9:["medical"]}), "M3,S3,T2");
t("Q9 homelessness: SNAP only, via SNAP6", base({programs:["medicaid","snap","tanf"], q9:["homeless"]}), "M5,S6,T4");
t("Q9 DV: SNAP(SNAP6)+TANF, not Medicaid", base({programs:["medicaid","snap","tanf"], q9:["dv"]}), "M5,S6,T2");
t("Q9 childcare: TANF only", base({programs:["medicaid","snap","tanf"], q9:["childcare6"]}), "M5,S5,T2");
t("Q10 treatment: M+S exempt", base({q10:"yes"}), "M3,S3");
/* meeting sets */
t("school (Q12): M+S meeting", base({q12:"yes"}), "M4,S4");
t("farmworker (Q13): SNAP only", base({q13:"yes"}), "M5,S4");
t("$217.50/wk (Q14): SNAP only", base({q14:"yes"}), "M5,S4");
t("$580/mo (Q15): Medicaid only", base({q15:"yes"}), "M4,S5");
t("unemployment (Q16): SNAP meeting", base({q16:"yes"}), "M5,S4");
t("Q18 hours: TANF only", base({programs:["medicaid","snap","tanf"], q18:"yes"}), "M5,S5,T3");
t("nothing: both action cards", base(), "M5,S5");
/* jump coherence */
j("post-block: both exempt -> jump", L.allDetermined, base({q5:"yes"}), true);
j("post-block: Medicaid-only exemption, SNAP open -> continue", L.allDetermined, base({q3:"yes"}), false);
/* === Q21 incarceration (Dec 2026): Medicaid-only exemption === */
t("Q21 incarcerated: Medicaid exempt, SNAP/TANF not", base({programs:["medicaid","snap","tanf"], q21:"yes", q14:"yes", q18:"yes"}), "M3,S4,T3");
t("Q21 incarcerated blocks M4 (meeting loses to exemption)", base({programs:["medicaid"], q21:"yes", q15:"yes"}), "M3");
t("Q21 no: unchanged baseline", base({q21:"no"}), "M5,S5");
j("Q21 alone does not satisfy SNAP (allDetermined false)", L.allDetermined, base({q21:"yes"}), false);
/* === SNAP6 track (EOM Oct spec, merged Dec 2026) === */
t("SNAP6: tribal SNAP-only -> S6 (warning card)", base({programs:["snap"], q4:"yes"}), "S6");
t("SNAP6: tribal + pregnant -> full exemption wins (S3, no warning)", base({programs:["snap"], q4:"yes", q7:"yes"}), "S3");
t("SNAP6: child in household (Q5) -> M3 + S6", base({q5:"yes"}), "M3,S6");
t("SNAP6: homeless + medical -> S3 (medical is a full exemption)", base({programs:["snap"], q9:["homeless","medical"]}), "S3");
t("SNAP6: substances alone -> S6; with treatment (Q10) -> S3", base({programs:["snap"], q9:["substances"]}), "S6");
t("SNAP6: substances + treatment -> S3", base({programs:["snap"], q9:["substances"], q10:"yes"}), "S3");
t("SNAP6: Q6 caregiving pulls to S3", base({programs:["snap"], q6:["child6"]}), "S3");
console.log(`\n${n} tests, ${ok ? 'ALL PASS' : 'FAILURES PRESENT'}`);
process.exit(ok ? 0 : 1);

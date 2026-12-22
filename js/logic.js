/* ============================================================================
   logic.js — THE POLICY RULES (no UI; pure functions)v2.1
   ----------------------------------------------------------------------------
   Everything that decides an outcome lives in this file:
     - small helpers (yes/anySel/has/picked/ageNum)
     - age rules, exemption-reason builders, "already meeting" sets
     - the jump rules (early exits) — see SKIP LOGIC below
     - computeResults(state): answers in -> result cards out (e.g. M3, S4)

   SKIP LOGIC lives in three places, by design:
     1. WHO SEES A QUESTION  -> each question's `visible:` function (js/questions.js)
     2. EARLY EXITS (jumps)  -> q2Jump / q4Jump / allDetermined below
     3. THE WALKER           -> js/ui.js steps through questions.js in order,
                                skipping any question whose visible() says no,
                                and exits to results when a jump rule fires.

   ADAPT: dollar thresholds, ages, and program names inside these rules are
   DC's 2026 policy. Change them to match YOUR state's rules, then update
   tests/test.js to match (see TESTING.md).
   ============================================================================ */
function yes(v){ return v === "yes"; }
function anySel(a){ return Array.isArray(a) && a.length > 0 && a.indexOf("none") === -1; }
function has(a, v){ return Array.isArray(a) && a.indexOf(v) !== -1; }
function picked(s, p){ return s.programs.indexOf(p) !== -1; }
function ageNum(s){ var n = parseInt(s.age, 10); return isNaN(n) ? -1 : n; }

/* Q2 jumps (rev 3): Med >=65, SNAP >=65, TANF >=60 */
function medAgeJump(s){ return ageNum(s) >= 65; }
function snapAgeJump(s){ return ageNum(s) >= 65; }
function tanfAgeJump(s){ return ageNum(s) >= 60; }
/* age exemption reasons: Med <=18 ("18 or younger"), SNAP <18, TANF <18 */
function medAgeReason(s){ var n = ageNum(s); return n >= 0 && n <= 18; }
function snapAgeReason(s){ var n = ageNum(s); return n >= 0 && n < 18; }
function tanfAgeReason(s){ var n = ageNum(s); return n >= 0 && n < 18; }

/* per-selected-option Q9/Q6 display strings (rev 3 — only what was chosen shows) */
function medExemptReasons(s){
  var r = [];
  if (medAgeReason(s)) r.push("You are 18 or younger.");
  if (yes(s.q3)) r.push("You aged out of foster care.");
  if (yes(s.q5)) r.push("You are living with a child under 14.");
  if (has(s.q6,"ill") || has(s.q6,"child6")) r.push("You are caring for someone who cannot care for themselves.");
  if (yes(s.q7)) r.push("You are pregnant.");
  if (yes(s.q19)) r.push("You were pregnant in the last 12 months.");
  if (anySel(s.q8)) r.push("You are receiving disability benefits.");
  if (has(s.q9,"medical")) r.push("You are unable to work due to a medical condition.");
  if (yes(s.q10)) r.push("You are in a drug or alcohol treatment program.");
  if (yes(s.q21)) r.push("You were incarcerated in the previous 3 months.");
  return r;
}
function snapExemptReasons(s){
  var r = [];
  if (snapAgeReason(s)) r.push("You are under 18.");
  if (yes(s.q4)) r.push("you are an American Indian, Urban Indian, or California Indian.");
  if (yes(s.q5)) r.push("You are living with a child under 14.");
  if (has(s.q6,"ill") || has(s.q6,"child6")) r.push("You are caring for someone who cannot care for themselves.");
  if (yes(s.q7)) r.push("You are pregnant.");
  if (anySel(s.q8)) r.push("You have a disability.");
  if (has(s.q9,"medical")) r.push("You are unable to work due to a medical condition.");
  if (has(s.q9,"homeless")) r.push("You are experiencing continuous homelessness.");
  if (has(s.q9,"substances")) r.push("You are struggling with drugs or alcohol.");
  if (has(s.q9,"dv")) r.push("You are experiencing domestic violence.");
  if (yes(s.q10)) r.push("You are a regular participant in a drug or alcohol treatment program.");
  return r;
}
function tanfQ8(s){
  return Array.isArray(s.q8) && s.q8.some(function(v){ return v !== "none" && v !== "ssdi"; });
}
function tanfExemptReasons(s){
  var r = [];
  if (tanfAgeReason(s)) r.push("You are under 18.");
  if (has(s.q6,"ill")) r.push("You are caring for someone who is ill or has a disability.");
  if (yes(s.q7)) r.push("You are in your second or third trimester of pregnancy.");
  if (tanfQ8(s)) r.push("You have a disability.");
  if (has(s.q9,"medical")) r.push("You are unable to work due to a medical condition.");
  if (has(s.q9,"substances")) r.push("You are struggling with drugs or alcohol.");
  if (has(s.q9,"dv")) r.push("You are experiencing domestic violence.");
  if (has(s.q9,"childcare6")) r.push("You cannot find appropriate childcare for your child under 6.");
  if (yes(s.q20)) r.push("You are the single parent of a child under 12 months old.");
  return r;
}
/* meeting sets (rev 3): M = 11/12/15; S = 11/12/13/14/16; T = 18 only */
function medMeeting(s){ return yes(s.q11) || yes(s.q12) || yes(s.q15); }
function snapMeeting(s){ return yes(s.q11) || yes(s.q12) || yes(s.q13) || yes(s.q14) || yes(s.q16); }
function tanfMeeting(s){ return yes(s.q18); }

function medDetermined(s){ return medAgeJump(s) || yes(s.q4) || medExemptReasons(s).length > 0; }
function snapDetermined(s){ return snapAgeJump(s) || snapExemptReasons(s).length > 0; }
function tanfDetermined(s){ return tanfAgeJump(s) || tanfExemptReasons(s).length > 0; }
function programDetermined(s, p){
  if (p === "medicaid") return medDetermined(s);
  if (p === "snap") return snapDetermined(s);
  return tanfDetermined(s);
}
function allDetermined(s){
  return s.programs.length > 0 && s.programs.every(function(p){ return programDetermined(s, p); });
}
function q2Jump(s){
  return s.programs.length > 0 && s.programs.every(function(p){
    if (p === "medicaid") return medAgeJump(s);
    if (p === "snap") return snapAgeJump(s);
    return tanfAgeJump(s);
  });
}
/* Q4 jump (EOM Oct spec): Yes AND Medicaid is the ONLY selected program.
   A tribal SNAP user is no longer settled at Q4 — they continue, because
   their SNAP outcome is SNAP6 (general-work-requirements warning) unless a
   later FULL exemption pulls them to SNAP3. */
function q4Jump(s){ return yes(s.q4) && s.programs.length === 1 && s.programs[0] === "medicaid"; }

/* SNAP6 (EOM Oct spec): ABAWD-exempt but still subject to SNAP's General
   Work Requirements -> exemption card WITH the suitable-job warning.
   A FULL exemption always wins and routes to SNAP3 (no warning):
   the exclusion list below must contain every full exemption. */
function snapFullExempt(s){ return yes(s.q7) || anySel(s.q8) || yes(s.q10) || has(s.q9, "medical") || anySel(s.q6); }
function snap6Trigger(s){
  var n = ageNum(s);
  return (n >= 16 && n <= 17) || yes(s.q4) ||
         yes(s.q5) ||
         has(s.q9, "homeless") || has(s.q9, "substances") || has(s.q9, "dv");
}
function snap6Reasons(s){
  var r = [];
  var n = ageNum(s);
  if (n >= 0 && n < 18) r.push("You are under 18.");
  if (yes(s.q4)) r.push("You are an American Indian, Urban Indian, or California Indian.");
  if (yes(s.q5)) r.push("You are living with a child under 14.");
  if (has(s.q9, "homeless")) r.push("You are experiencing continuous homelessness.");
  if (has(s.q9, "dv")) r.push("You are experiencing domestic violence.");
  if (has(s.q9, "substances")) r.push("You are struggling with drugs or alcohol.");
  return r;
}
function computeResults(s){
  var out = [];
  if (picked(s, "medicaid")){
    if (medAgeJump(s)) out.push({p:"medicaid", id:"M1"});
    else if (yes(s.q4)) out.push({p:"medicaid", id:"M2"});
    else {
      var mr = medExemptReasons(s);
      if (mr.length) out.push({p:"medicaid", id:"M3", reasons:mr});
      else if (medMeeting(s)) out.push({p:"medicaid", id:"M4"});
      else out.push({p:"medicaid", id:"M5"});
    }
  }
  if (picked(s, "snap")){
    if (snapAgeJump(s)) out.push({p:"snap", id:"S1"});
    else {
      var sr = snapExemptReasons(s);
      if (sr.length){
        if (snap6Trigger(s) && !snapFullExempt(s)) out.push({p:"snap", id:"S6", reasons:snap6Reasons(s)});
        else out.push({p:"snap", id:"S3", reasons:sr});
      }
      else if (snapMeeting(s)) out.push({p:"snap", id:"S4"});
      else out.push({p:"snap", id:"S5"});
    }
  }
  if (picked(s, "tanf")){
    if (tanfAgeJump(s)) out.push({p:"tanf", id:"T1"});
    else {
      var tr = tanfExemptReasons(s);
      if (tr.length) out.push({p:"tanf", id:"T2", reasons:tr});
      else if (tanfMeeting(s)) out.push({p:"tanf", id:"T3"});
      else out.push({p:"tanf", id:"T4"});
    }
  }
  return out;
}


/* Node export so the test suite can require() this file directly.
   Browsers ignore this block. */
if (typeof module !== "undefined" && module.exports){
  module.exports = { computeResults: computeResults, allDetermined: allDetermined,
                     q2Jump: q2Jump, q4Jump: q4Jump };
}


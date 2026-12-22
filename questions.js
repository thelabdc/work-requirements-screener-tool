/* ============================================================================
   questions.js — THE QUESTION SCHEMA (content + who sees what)
   ----------------------------------------------------------------------------
   The QUESTIONS array below is the screener. Each entry holds one question's
   wording, help text, options, and its `visible:` function — the gate that
   decides who sees it. ARRAY ORDER = DISPLAY ORDER, top to bottom.

   Why the key numbers are not sequential: keys keep the POLICY SPEC's question
   numbers so every question can be traced back to the policy document
   (the spec added Q19-Q21 after Q18 was written). The comment above each entry
   gives both: spec number and display position.

   To ADD a question: insert an entry where it should appear, add its key to
   freshState() in ui.js, use its answer in a rule in logic.js, add tests.
   To REMOVE one: delete the entry, its freshState key, its rule, its tests.

   ADAPT: wording below includes DC-specific items — dollar amounts in Q14/Q15,
   211/LinkU help links (Q9). Review every title/help string for your jurisdiction.
   ============================================================================ */
/* ============ QUESTIONS (spec rev 3 order: 1,2,3,4,5,6,7,19,20,8,9,10,11,12,13,14,15,16,18) ============ */
function medPicked(s){ return picked(s,"medicaid"); }
function snapPicked(s){ return picked(s,"snap"); }
function tanfPicked(s){ return picked(s,"tanf"); }

var QUESTIONS = [
 /* Q1  — shown 1st — everyone */
 { key:"programs", type:"multi", title:"Which benefits do you receive?",
   help:"Select all that apply to you or your household.",
   options:[
     {v:"medicaid", label:"Medicaid", sub:"Health coverage through Medicaid"},
     {v:"snap", label:"SNAP", sub:"Monthly food benefits on an EBT card, sometimes called food stamps"},
     {v:"tanf", label:"TANF", sub:"Temporary cash assistance for families with children"}
   ]},
 /* Q2  — shown 2nd — everyone; can jump straight to results (65+/60+) */
 { key:"age", type:"number", title:"How old are you?",
   help:"Type your age as a number.",
   after:function(s){ return q2Jump(s) ? "results" : null; }},
 /* Q3  — shown 3rd — Medicaid users aged 21-25 only */
 { key:"q3", type:"single", yesno:true,
   visible:function(s){ var n = ageNum(s); return medPicked(s) && n >= 21 && n <= 25; },
   title:"Have you aged out of foster care?" },
 /* Q4  — shown 4th — Medicaid or SNAP; jump if Yes and no TANF */
 { key:"q4", type:"single", yesno:true,
   visible:function(s){ return medPicked(s) || snapPicked(s); },
   title:"Are you an American Indian, Urban Indian, or California Indian?",
   help:"Select \u201cYes\u201d if you know you are eligible for Indian Health Services.",
   after:function(s){ return q4Jump(s) ? "results" : null; }},
 /* Q5  — shown 5th — Medicaid or SNAP */
 { key:"q5", type:"single", yesno:true,
   visible:function(s){ return medPicked(s) || snapPicked(s); },
   title:"Is there a child under the age of 14 who lives in your household?",
   help:"You do not have to be the child\u2019s parent, be responsible for the child, or be their legal guardian. If you live with the child, select \u201cYes.\u201d" },
 /* Q6  — shown 6th — everyone */
 { key:"q6", type:"multi", noneV:"none", title:"Do you care for someone who cannot care for themselves?",
   help:"Caring for someone means you are responsible for day-to-day tasks like making food, bathing and personal care, running errands, and monitoring their health and wellbeing. The person does not need to live with you. Choose all that apply.",
   options:[
     {v:"ill", label:"Person who is ill or has a disability"},
     {v:"child6", label:"Child under age 6"},
     {v:"none", label:"None of the above"}
   ]},
 /* Q7  — shown 7th — everyone */
 { key:"q7", type:"single", yesno:true, title:"Are you pregnant?" },
 /* Q19 — shown 8th — Medicaid users who answered No to Q7 (spec added late; number kept for traceability) */
 { key:"q19", type:"single", yesno:true,
   visible:function(s){ return medPicked(s) && s.q7 === "no"; },
   title:"Were you pregnant in the past 12 months?" },
 /* Q20 — shown 9th — TANF users, if Q19=Yes or Q6 includes child under 6 */
 { key:"q20", type:"single", yesno:true,
   visible:function(s){ return tanfPicked(s) && (s.q19 === "yes" || has(s.q6, "child6")); },
   title:"Are you a single parent caring for a child less than 12 months old?" },
 /* Q8  — shown 10th — everyone */
 { key:"q8", type:"multi", noneV:"none", title:"Are you receiving any of these disability benefits?",
   help:"Choose all that apply.",
   options:[
     {v:"ssdi", label:"Social Security Disability Benefits (SSDI)"},
     {v:"ssi", label:"Supplemental Security Income (SSI)"},
     {v:"vet", label:"Veteran\u2019s disability"},
     {v:"workers", label:"Workers\u2019 compensation"},
     {v:"pension", label:"Disability pension"},
     {v:"insurance", label:"Disability insurance payments"},
     {v:"dmedicaid", label:"Disability-related Medicaid"},
     {v:"none", label:"None of the above"}
   ]},
 /* Q9  — shown 11th — everyone
    ADAPT: help text links to 211 and LinkU (DC resource finder) — point to your local equivalents. */
 { key:"q9", type:"multi", noneV:"none", title:"Are any of these things preventing you from working?",
   helpHtml:'We know these are sensitive topics. Sharing this information could help you get ready to show that you do not have to follow work requirements. If you need help with any of these challenges, you can call <a href="tel:211">211</a> or look for resources at <a href="https://linkudmv.org" target="_blank" rel="noopener noreferrer">LinkU<span class="sr-only"> (opens in a new window)</span></a>. Choose all that apply.',
   options:[
     {v:"medical", label:"A medical condition", sub:"This includes physical and mental health issues"},
     {v:"homeless", label:"Experiencing continuous homelessness"},
     {v:"substances", label:"Struggling with drugs or alcohol"},
     {v:"dv", label:"Experiencing domestic violence"},
     {v:"childcare6", label:"Cannot find appropriate childcare for your child under age 6"},
     {v:"none", label:"None of the above"}
   ]},
 /* Q10 — shown 12th — Medicaid or SNAP. END OF EXEMPTION BLOCK: after this, fully-exempt users jump to results */
 { key:"q10", type:"single", yesno:true,
   visible:function(s){ return medPicked(s) || snapPicked(s); },
   title:"Are you in a drug or alcohol treatment program?",
   help:"This could include regularly attending Alcoholics Anonymous, Narcotics Anonymous, or other substance use anonymous meetings or ongoing services from a substance use disorder (SUD) provider." },
 /* Q11 — shown 13th — Medicaid or SNAP */
 { key:"q11", type:"single", yesno:true,
   visible:function(s){ return medPicked(s) || snapPicked(s); },
   title:"Are you participating in a Vocational Rehabilitation program or receiving Vocational Rehabilitation services locally or from the Department of Veterans Affairs?",
   help:"You could be participating in a program but not receiving services." },
 /* Q21 — shown 14th — Medicaid only (added Dec 2026) */
 { key:"q21", type:"single", yesno:true,
   visible:function(s){ return medPicked(s); },
   title:"Were you incarcerated in the past 3 months?",
   help:"This could be at any other jail or prison. Sharing this information could help you delay the start of work requirements." },
 /* Q12 — shown 15th — Medicaid or SNAP */
 { key:"q12", type:"single", yesno:true,
   visible:function(s){ return medPicked(s) || snapPicked(s); },
   title:"Do you go to school full-time, or at least half-time?",
   help:"Your school defines what it means to be at least \u201chalf-time\u201d based on how many classes you are taking. Ask your high school/GED, college, or university for your status." },
 /* Q13 — shown 16th — SNAP only */
 { key:"q13", type:"single", yesno:true,
   visible:function(s){ return snapPicked(s); },
   title:"Are you a seasonal or migrant farmworker who will start a job in the next 30 days?",
   help:"This means you work on a farm with a work agreement (like a contract) for part of the year, or you move from place to place for your farm work." },
 /* Q14 — shown 17th — SNAP only
    ADAPT: $217.50/week is DC's 2026 figure (30 x federal minimum wage test). */
 { key:"q14", type:"single", yesno:true,
   visible:function(s){ return snapPicked(s); },
   title:"Do you earn $217.50 or more each week from work?",
   help:"We know this can be hard to calculate. If you don\u2019t know the exact amount, just estimate." },
 /* Q15 — shown 18th — Medicaid only
    ADAPT: $580/month is DC's 2026 Medicaid income threshold; appears in title AND help text. */
 { key:"q15", type:"single", yesno:true,
   visible:function(s){ return medPicked(s); },
   title:"Does your household earn $580 or more each month?",
   help:"This is the total monthly income for everyone in your Medicaid household, not only your income. For example, if you are not working but your spouse is, your spouse\u2019s income counts toward meeting this requirement. This can come from work or other sources such as Social Security, unemployment benefits, renting out your property, etc. If you only work for part of the year, please average your income over the past six months. If your total income in the past six months was $580 a month or more, select \u201cYes.\u201d Here is a helpful formula: (Total Income over Past Six Months) \u00f7 6. Example: $3,600 \u00f7 6 = $600." },
 /* Q16 — shown 19th — SNAP only */
 { key:"q16", type:"single", yesno:true,
   visible:function(s){ return snapPicked(s); },
   title:"Do you get, or are you applying for, unemployment benefits?" },
 /* Q18 — shown 20th (last) — TANF only */
 { key:"q18", type:"single", yesno:true,
   visible:function(s){ return tanfPicked(s); },
   title:"Is your household currently doing required hours of work activities?",
   help:"For one parent households this is 30 hours each week. For two parent households this is 35 hours per week. This can include any combination of the following:",
   helpList:["Working a job","Doing on-the-job training","Looking for a job","Preparing to look for a job by building life skills, soft skills, attending mental health or substance-abuse treatment, etc.","Doing community service work","Serving as an AmeriCorps or VISTA service member","Attending vocational training programs","Taking education classes needed for a job","Doing work experience activities to build basic job skills","Attending high school or GED classes","Providing childcare for another TANF participant who is doing community service"] }
];

var YESNO = [{v:"yes",label:"Yes"},{v:"no",label:"No"}];
/* questions in the exemption block: after the last visible one, jump if all programs determined */
var EX_BLOCK = {q3:1,q4:1,q5:1,q6:1,q7:1,q19:1,q20:1,q8:1,q9:1,q10:1};



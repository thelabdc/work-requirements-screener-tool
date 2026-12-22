/* ============================================================================
   results.js — THE 14 RESULT CARDS (all user-facing outcome text)
   ----------------------------------------------------------------------------
   resultContent() at the bottom holds every card: case "M1".."M5" (Medicaid),
   "S1".."S5" (SNAP), "T1".."T4" (TANF). Shared sentences (contact lines,
   effect dates) are defined once above it so identical text cannot drift
   apart between cards.

   ADAPT — THIS FILE IS MOSTLY JURISDICTION-SPECIFIC. Replace:
     - the link/contact constants right below (benefits portal, phone, email)
     - agency names (DHCF, DHS) and program page links inside the cards
     - every date (Jan/Mar/June 2027 rollout, grace period) and dollar amount
     - policy sentences that are DC rules (grace period, 6-month renewals)
   ============================================================================ */
function esc(t){
  return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

/* ADAPT: all five constants below are DC contact points. */
/* ============ RESULTS (spec rev 3: accordions, single notice, neutral colors) ============ */
var DD_LINK = '<a href="https://districtdirect.dc.gov/ua/" target="_blank" rel="noopener noreferrer">District Direct<span class="sr-only"> (opens in a new window)</span></a>';
var SNAP_PAGE = '<a href="https://workrequirements.dc.gov/snap" target="_blank" rel="noopener noreferrer">SNAP work requirements page<span class="sr-only"> (opens in a new window)</span></a>';
var ASKESA = '<a href="mailto:example@example.gov">example@example.gov</a>';
var CALL = '<a href="tel:XXXXXXXXXX">(XXX) XXX-XXXX</a>';
var SVC = '<a href="https://dhs.dc.gov/service/find-service-center-near-you" target="_blank" rel="noopener noreferrer">our service centers<span class="sr-only"> (opens in a new window)</span></a>';

function ul(items){ return '<ul>' + items.map(function(i){ return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
var accSeq = 0;
function acc(title, bodyHtml){
  accSeq++;
  return '<div class="acc"><button type="button" class="acc-btn" aria-expanded="false" aria-controls="accB' + accSeq + '">' +
         esc(title) + '<span class="acc-chev" aria-hidden="true">+</span></button>' +
         '<div class="acc-body" id="accB' + accSeq + '" hidden>' + bodyHtml + '</div></div>';
}
var SNAP_WARN = '<p>However, please know that you could lose your SNAP benefits if 1) you are offered a suitable job and you turn it down, or 2) you quit the job you have or reduce your hours below 30 per week without a valid reason.</p>';
var SNAP_CONTACT = '<p>To learn more about work requirements, visit our ' + SNAP_PAGE + ' and talk with DHS staff. You can email ' + ASKESA + ', call DHS\u2019s call center at ' + CALL + ' or come to one of ' + SVC + '.</p>';
var TANF_CONTACT = '<p>To learn more, you can email ' + ASKESA + ', call DHS\u2019s call center at ' + CALL + ' or come to one of ' + SVC + '.</p>';
/* ADAPT: DC rollout dates (Jan 1 / Mar 1, 2027) — exempt-card version. */
var MED_EFFECT = ul([
  '<strong>Current Members:</strong> If you already have Medicaid, work requirement rules will not affect you until your first renewal on or after March 1, 2027. When you renew, you must show that you met the rules for at least one month during your current coverage period or that you should be exempt.',
  '<strong>New Applicants:</strong> If you apply or are newly added to a case on or after January 1, 2027, the rules apply to you immediately. You must show that you met the work requirements in the month before you applied, unless you have a good reason to be excused.'
]);
/* ADAPT: DC rollout dates AND the DC "Hold Harmless" grace period (through June 30, 2027)
   — used on the two "you DO need to meet" Medicaid cards. */
var MED_EFFECT_GRACE = ul([
  '<strong>Current Members:</strong> If you already have Medicaid, work requirement rules will not affect you until your first renewal on or after March 1, 2027. You will not lose coverage as a result of work requirements for all renewals through June 30, 2027 because of a grace period for work requirements. At your next renewal, you will need to show that you meet the work rules for at least one month during the current coverage period or have a reason to skip them to keep your coverage.',
  '<strong>New Applicants:</strong> If you apply or are newly added to a case on or after January 1, 2027, the rules apply to you immediately. You must show that you met the work requirements in the month before you applied, unless you have a good reason to be excused. However, the District will not deny you coverage as a result of work requirements for all applications through June 30, 2027 as a result of a grace period for work requirements.'
]);
function exemptLine(why){
  return '<p>This is called an exemption. It means you are excused from work requirements because ' + why + '</p>';
}
var STILL_WORK = '<p>Being exempt does not stop you from working. You can still work or join training programs like SNAP Employment &amp; Training if you want to.</p>';
var KEEP_MED = ul(['Keep your address and phone number up to date in ' + DD_LINK + '.',
                   'Watch your mail and respond to any renewal notices.']);
var KEEP_DHS = ul(['Keep your address and phone number up to date in ' + DD_LINK + '.',
                   'Watch your mail and respond to any recertifications when DHS sends them.']);

function resultContent(r){
  switch (r.id){
  case "M1": return { need:false, body: exemptLine('you are 65 or older.') + acc('What do I need to do?', KEEP_MED) + STILL_WORK };
  case "M2": return { need:false, body: exemptLine('you are an American Indian, Urban Indian, or California Indian.') + acc('What do I need to do?', KEEP_MED) + STILL_WORK };
  case "M3": return { need:false,
    body:'<p>This is called an exemption. It means you are excused from work requirements because:</p>' + ul(r.reasons.map(esc)) +
    acc('When does this take effect?', MED_EFFECT) +
    acc('What do I need to do?', ul([
      'Gather documents that prove your exemption. DC may verify some of your exemptions through data matching, but exemptions are not always automatic. You may be asked to provide documentation.',
      'Watch your mail for a notice from DHCF about the new requirement. DC will contact affected residents before the requirement starts.'])) + STILL_WORK };
  case "M4": case "M5":
    var m4 = r.id === "M4";
    return { need:true,
    body:'<p class="rc-status">From what you\u2019ve shared, ' + (m4 ? 'you are likely already meeting them.' : 'you are not there yet, but you still have time to prepare.') + '</p>' +
    /* ADAPT: Medicaid hour/income figures below are DC 2026 values. */
    '<p>Starting in 2027, most adults age 19\u201364 must show at least <strong>80 hours a month</strong> of work, school, job training, or community service\u2014or prove an income of at least <strong>$580 a month</strong>\u2014to keep Medicaid benefits.</p>' +
    acc('When does this take effect?', MED_EFFECT_GRACE) +
    acc('What do I need to do?', m4 ? ul([
      'Save pay stubs, class schedules, or volunteer logs each month.',
      'Keep your contact information current in ' + DD_LINK + ' so you never miss a reporting notice.',
      'When DHCF asks you to verify your hours, please respond by the deadline. Medicaid renewals for adult group coverage will now happen <strong>every 6 months</strong>, so you will hear from the Department of Health Care Finance (DHCF) more frequently to review your case.'])
    : ul([
      'Explore job training and employment programs through DC Department of Employment Services (<a href="https://does.dc.gov" target="_blank" rel="noopener noreferrer">does.dc.gov<span class="sr-only"> (opens in a new window)</span></a>).',
      'If you have a health condition that limits your ability to work, talk to your doctor about documentation \u2014 you may qualify for the medically frail exemption.',
      'Watch your mail. DHCF will send instructions on how and when to report before the requirement starts. Medicaid renewals for adult group coverage will now happen <strong>every 6 months</strong>, so you will hear from the Department of Health Care Finance (DHCF) more frequently to review your case.',
      'Do not drop coverage or ignore notices \u2014 coverage continues as long as you respond and either meet the requirement or claim an exemption.'])) };
  case "S1": return { need:false, body: exemptLine('you are 65 or older.') + acc('What do I need to do?', KEEP_DHS) + STILL_WORK };
  case "S3": return { need:false,
    body:'<p>This is called an exemption. It means you are excused from work requirements because:</p>' + ul(r.reasons.map(esc)) +
    acc('What do I need to do?', '<p>Now is a good time to gather documentation that proves your exemption. Take a look at the types of documents DHS will need to confirm your exemption from work requirements by checking our verification documents page. Be ready to share your documents with us the next time you apply or recertify for SNAP benefits.</p>' + SNAP_CONTACT) + STILL_WORK };
  case "S6": return { need:false,
    body:'<p>This is called an exemption. It means you are excused from work requirements because:</p>' + ul(r.reasons.map(esc)) + SNAP_WARN +
    acc('What do I need to do?', '<p>Now is a good time to gather documentation that proves your exemption. Take a look at the types of documents DHS will need to confirm your exemption from work requirements by checking our verification documents page. Be ready to share your documents with us the next time you apply or recertify for SNAP benefits.</p>' + SNAP_CONTACT) + STILL_WORK };
  case "S4": case "S5":
    var s4 = r.id === "S4";
    return { need:true,
    body:'<p class="rc-status">From what you\u2019ve shared, ' + (s4 ? 'you are likely already meeting them.' : 'you may not be there yet, but you have time to prepare.') + '</p>' +
    /* ADAPT: SNAP effective date + 80-hour figure are DC/federal 2026 values. */
    '<p>As of June 2026, most adults age 18\u201364 must show at least <strong>80 hours a month</strong> of work, school, job training, or community service to keep SNAP benefits.</p>' +
    acc('What do I need to do?', (s4 ?
      '<p>Begin saving pay stubs, class schedules, or volunteer logs each month. When you next recertify for SNAP, DHS will check your information and officially tell you if you need to follow SNAP ABAWD work requirements. If yes, you\u2019ll have to start following the work requirements within three months. You will not lose your SNAP benefits for not following ABAWD rules before you next recertify.</p>'
      : '<p>When you next recertify for SNAP, DHS will check your information and officially tell you if you need to follow SNAP ABAWD work requirements. If yes, you\u2019ll have to start following the work requirements within three months. You will not lose your SNAP benefits for not following ABAWD rules before you next recertify.</p>' +
        '<p>The <a href="https://workrequirements.dc.gov/snap#snap-et" target="_blank" rel="noopener noreferrer">SNAP Employment and Training program<span class="sr-only"> (opens in a new window)</span></a> can help you now get a job, find a training program, or enroll in the SNAP Volunteer Program.</p>') + SNAP_CONTACT) };
  case "T1": return { need:false, body: exemptLine('you are 60 or older.') + acc('What do I need to do?', KEEP_DHS) + STILL_WORK };
  case "T2": return { need:false,
    body:'<p>This is called an exemption. It means you are excused from work requirements because:</p>' + ul(r.reasons.map(esc)) +
    acc('What do I need to do?', '<p>Now is a great time to gather any documents that show you qualify for an exemption. Visit our verification documents page to see the types of proof DHS will need to confirm your exemption from TANF work requirements. Please have these documents ready to share the next time you apply for or recertify your TANF benefits.</p>' + TANF_CONTACT) + STILL_WORK };
  case "T3": case "T4":
    var t3 = r.id === "T3";
    return { need:true,
    body:'<p class="rc-status">From what you\u2019ve shared, ' + (t3 ? 'you are likely already meeting them.' : 'you may not be there yet, but you have time to prepare.') + '</p>' +
    '<p>Most adults age 18\u201359 must show between <strong>30\u201335 hours a week</strong> of approved work activities to keep TANF benefits.</p>' +
    acc('What do I need to do?', '<p>If you haven\u2019t already, complete an Individual Responsibility Plan (IRP) with your caseworker, and continue to save documentation like pay stubs, class schedules, or volunteer logs.</p>' + TANF_CONTACT) };
  }
}

var PROGRAM_META = { medicaid:{name:"Medicaid",cls:"rh-medicaid"}, snap:{name:"SNAP",cls:"rh-snap"}, tanf:{name:"TANF",cls:"rh-tanf"} };

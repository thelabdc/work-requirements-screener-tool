/* ============================================================================
   ui.js — THE SCREEN ENGINE (rendering + flow; no policy decisions)
   ----------------------------------------------------------------------------
   Renders one question at a time, handles Back/Continue, draws the results.
   Loads LAST; uses the globals defined by logic.js, questions.js, results.js.

   THE WALKER (skip logic, part 3 of 3 — see logic.js header): the Continue
   handler always steps forward through the master QUESTIONS array, skipping
   entries whose visible() returns false. It never reorders, so the flow can
   never lose its place. It exits early to the results screen when a
   question's `after:` hook fires (Q2/Q4 jumps) or when the exemption block
   ends with every selected program already determined (EX_BLOCK + allDetermined).

   You should rarely need to edit this file when adapting the screener.
   ============================================================================ */
(function(){
"use strict";
var app = document.getElementById("sq-app");
if (!app) return;
/* ============ STATE & FLOW ============ */
var state, history_, prog;
function freshState(){
  return { programs:[], age:"", q3:"", q4:"", q5:"", q6:[], q7:"", q19:"", q20:"", q8:[], q9:[], q10:"", q21:"",
           q11:"", q12:"", q13:"", q14:"", q15:"", q16:"", q18:"" };
}
function visibleList(){
  return QUESTIONS.filter(function(q){ return !q.visible || q.visible(state); });
}
function optionsFor(q){ return q.yesno ? YESNO : q.options; }

function renderQuestion(qi){
  var q = QUESTIONS[qi];
  var vis = visibleList();
  prog = { pos: vis.indexOf(q) + 1, total: vis.length };
  paintQuestion(qi);
}
function paintQuestion(qi){
  var q = QUESTIONS[qi];
  var multi = q.type === "multi";
  var isNum = q.type === "number";
  var html = '';
  html += '<div class="sq-prog"><span class="sq-label" id="sqProgLabel">Question ' + prog.pos + ' of ' + prog.total + '</span>';
  html += '<div class="sq-bar" role="progressbar" aria-labelledby="sqProgLabel" aria-valuemin="1" aria-valuemax="' + prog.total + '" aria-valuenow="' + prog.pos + '"><span style="width:' + Math.round(prog.pos / prog.total * 100) + '%"></span></div></div>';
  html += '<section class="card step visible" aria-labelledby="sqTitle">';
  html += '<h3 class="q-title" id="sqTitle" tabindex="-1">' + esc(q.title) + '</h3>';
  if (q.helpHtml) html += '<p class="q-help">' + q.helpHtml + '</p>';
  else if (q.help) html += '<p class="q-help">' + esc(q.help) + '</p>';
  if (q.helpList){
    html += '<ul class="q-help q-help-list">';
    q.helpList.forEach(function(item){ html += '<li>' + esc(item) + '</li>'; });
    html += '</ul>';
  }
  if (isNum){
    html += '<div class="sq-numwrap"><label class="sr-only" for="sqNum">Your age</label>';
    html += '<input class="sq-num" id="sqNum" type="text" inputmode="numeric" autocomplete="off" maxlength="3" value="' + esc(state[q.key]) + '"></div>';
  } else {
    html += '<div class="sq-choices" role="group" aria-labelledby="sqTitle">';
    optionsFor(q).forEach(function(o){
      var checked = multi ? (state[q.key].indexOf(o.v) !== -1) : (state[q.key] === o.v);
      html += '<label class="sq-choice' + (checked ? ' selected' : '') + '">';
      html += '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="sq-' + q.key + '" value="' + o.v + '"' + (checked ? ' checked' : '') + '>';
      html += '<span class="sq-clabel">' + esc(o.label);
      if (o.sub) html += '<span class="sq-csub">' + esc(o.sub) + '</span>';
      html += '</span></label>';
    });
    html += '</div>';
  }
  html += '<p class="sq-err" id="sqErr" hidden></p>';
  html += '<div class="step-nav">';
  if (history_.length) html += '<button type="button" class="btn btn-ghost" id="sqBack">\u2039 Back</button>';
  html += '<button type="button" class="btn btn-primary" id="sqNext">Continue \u203a</button>';
  html += '</div></section>';
  app.innerHTML = html;

  if (!isNum){
    var inputs = app.querySelectorAll('.sq-choice input');
    inputs.forEach(function(inp){
      inp.addEventListener('change', function(){
        if (multi){
          var val = inp.value;
          var arr = state[q.key];
          if (q.noneV && val === q.noneV && inp.checked){
            arr.length = 0; arr.push(q.noneV);
            inputs.forEach(function(o){ if (o !== inp) o.checked = false; });
          } else if (inp.checked){
            if (q.noneV){
              var ni = arr.indexOf(q.noneV);
              if (ni !== -1) arr.splice(ni, 1);
              inputs.forEach(function(o){ if (o.value === q.noneV) o.checked = false; });
            }
            if (arr.indexOf(val) === -1) arr.push(val);
          } else {
            var i2 = arr.indexOf(val); if (i2 !== -1) arr.splice(i2, 1);
          }
        } else {
          state[q.key] = inp.value;
        }
        app.querySelectorAll('.sq-choice').forEach(function(c){
          var ci = c.querySelector('input');
          c.classList.toggle('selected', ci.checked);
        });
      });
    });
  } else {
    var numEl = document.getElementById('sqNum');
    numEl.addEventListener('input', function(){ state[q.key] = numEl.value.trim(); });
    numEl.addEventListener('keydown', function(e){
      if (e.key === "Enter"){ e.preventDefault(); document.getElementById('sqNext').click(); }
    });
  }

  var back = document.getElementById('sqBack');
  if (back) back.addEventListener('click', function(){
    var prev = history_.pop();
    renderQuestion(prev); reposition(); focusTitle();
  });
  document.getElementById('sqNext').addEventListener('click', function(){
    var err = document.getElementById('sqErr');
    if (isNum){
      var raw = (state[q.key] || "").trim();
      var n = /^\d{1,3}$/.test(raw) ? parseInt(raw, 10) : NaN;
      if (raw === ""){
        err.textContent = "Please enter your age to continue.";
        err.hidden = false; err.setAttribute('role','alert'); return;
      }
      if (isNaN(n) || n < 10 || n > 110){
        err.textContent = "Please check your age \u2014 enter a number between 10 and 110.";
        err.hidden = false; err.setAttribute('role','alert'); return;
      }
      state[q.key] = String(n);
    } else {
      var answered = multi ? state[q.key].length > 0 : !!state[q.key];
      if (!answered){
        err.textContent = "Please select an answer to continue.";
        err.hidden = false; err.setAttribute('role','alert'); return;
      }
    }
    err.hidden = true;
    if (q.after && q.after(state) === "results"){ history_.push(qi); showResults(); return; }
    var next = null;
    for (var i = qi + 1; i < QUESTIONS.length; i++){
      if (!QUESTIONS[i].visible || QUESTIONS[i].visible(state)){ next = i; break; }
    }
    /* leaving the exemption block: if every selected program's outcome is already
       determined, go straight to results (spec rev 3 post-Q10 jump, program-coherent) */
    if (EX_BLOCK[q.key] && (next === null || !EX_BLOCK[QUESTIONS[next].key]) && allDetermined(state)){
      history_.push(qi); showResults(); return;
    }
    history_.push(qi);
    if (next === null){ showResults(); }
    else { renderQuestion(next); reposition(); focusTitle(); }
  });
}

function reposition(){
  var headerEl = document.querySelector("header");
  var headerH = headerEl ? headerEl.offsetHeight : 0;
  var top = app.getBoundingClientRect().top;
  window.scrollTo({ top: window.scrollY + top - headerH - 12, behavior: "auto" });
}
function focusTitle(){
  var t = document.getElementById('sqTitle') || document.getElementById('sqResultsTitle');
  if (t) t.focus({ preventScroll:true });
}


function showResults(){
  accSeq = 0;
  var results = computeResults(state);
  var html = '<h3 class="results-title" id="sqResultsTitle" tabindex="-1">Your results</h3>';
  html += '<p class="rc-notice">This is not a final decision on your benefits. It is based on the information you shared, and you may still need to take action. When it\u2019s time to renew your coverage a case worker will ask you more detailed questions so they can make a formal determination if work requirements apply to you.</p>';
  results.forEach(function(r){
    var meta = PROGRAM_META[r.p];
    var c = resultContent(r);
    var headline = c.need
      ? 'You probably <strong>DO</strong> need to meet work requirements to keep your benefits.'
      : 'You probably <strong>DO NOT</strong> need to meet work requirements to keep your benefits.';
    html += '<article class="result-card">';
    html += '<div class="result-head ' + meta.cls + '"><span class="rh-name">' + meta.name + '</span><p class="rh-headline">' + headline + '</p></div>';
    html += '<div class="result-body">' + c.body + '</div>';
    html += '</article>';
  });
  html += '<div class="result-actions">';
  html += '<button type="button" class="btn btn-primary" id="sqPrint">Print or Save My Results</button>';
  html += '<button type="button" class="btn btn-ghost" id="sqRestart">Start Over</button>';
  html += '</div>';
  app.innerHTML = html;
  var sub = document.querySelector('.screener-sub');
  if (sub) sub.hidden = true;
  var secTitle = document.querySelector('#screener .section-title');
  if (secTitle) secTitle.hidden = true;
  app.querySelectorAll('.acc-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      var body = document.getElementById(btn.getAttribute('aria-controls'));
      if (body) body.hidden = open;
      btn.querySelector('.acc-chev').textContent = open ? '+' : '\u2013';
    });
  });
  document.getElementById('sqPrint').addEventListener('click', function(){ window.print(); });
  document.getElementById('sqRestart').addEventListener('click', function(){
    state = freshState(); history_ = [];
    var sub2 = document.querySelector('.screener-sub');
    if (sub2) sub2.hidden = false;
    var secTitle2 = document.querySelector('#screener .section-title');
    if (secTitle2) secTitle2.hidden = false;
    renderQuestion(0); reposition(); focusTitle();
  });
  var secEl = document.getElementById("screener");
  var hdrEl = document.querySelector("header");
  window.scrollTo({ top: window.scrollY + secEl.getBoundingClientRect().top - (hdrEl ? hdrEl.offsetHeight : 0) - 12, behavior: "auto" });
  focusTitle();
}

state = freshState();
history_ = [];
renderQuestion(0);
})();

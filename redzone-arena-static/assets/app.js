const DISCORD_INVITE = 'https://discord.gg/FNbmZTynVh';
const seed = {
  teams: [
    {id:'T1', name:'Sukhbaatar Wolves', captain:'Bataa', discord:'@bataa'},
    {id:'T2', name:'UB Reapers', captain:'Tugsuu', discord:'@tugsuu'},
    {id:'T3', name:'Dark Steppe', captain:'Mendee', discord:'@mendee'},
    {id:'T4', name:'Khan Elite', captain:'Temuulen', discord:'@temuulen'}
  ],
  matches: [
    {id:'M-1001', a:'T1', b:'T2', map:'Sandstone', room:'194822', score:'10-7', status:'confirmed', winner:'T1'},
    {id:'M-1002', a:'T3', b:'T4', map:'Province', room:'783221', score:'-', status:'scheduled', winner:null},
    {id:'M-1003', a:'T2', b:'T4', map:'Rust', room:'662014', score:'8-10', status:'dispute', winner:'T4', ss:'screenshot pending'}
  ]
};
let data = JSON.parse(localStorage.getItem('redzoneData') || 'null') || seed;
function save(){ localStorage.setItem('redzoneData', JSON.stringify(data)); render(); }
function teamName(id){ return data.teams.find(t=>t.id===id)?.name || 'Unknown'; }
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',2300); }
function statusText(s){ return {scheduled:'scheduled', pending:'pending', confirmed:'confirmed', dispute:'dispute'}[s] || s; }
function render(){
  document.getElementById('discordTop').href = DISCORD_INVITE;
  document.getElementById('teamCount').textContent = data.teams.length;
  document.getElementById('matchCount').textContent = data.matches.length;
  document.getElementById('disputeCount').textContent = data.matches.filter(m=>m.status==='dispute').length;
  renderTeams(); renderMatches(); renderForms(); renderLeaderboard(); renderAdmin(); renderFeed();
}
function renderTeams(){
  teamsGrid.innerHTML = data.teams.map(t=>`<div class="team-card"><h3>${esc(t.name)}</h3><p class="muted">Captain: ${esc(t.captain)}<br>Discord: ${esc(t.discord||'-')}<br>Verified: ✅</p></div>`).join('');
}
function renderMatches(){
  matchesTable.innerHTML = data.matches.map(m=>`<tr><td><b>${m.id}</b></td><td>${esc(teamName(m.a))} <span class="muted">vs</span> ${esc(teamName(m.b))}</td><td>${esc(m.map)}</td><td>${esc(m.room)}</td><td>${esc(m.score||'-')}</td><td><span class="pill ${m.status}">${statusText(m.status)}</span></td><td>${actionButtons(m)}</td></tr>`).join('');
}
function actionButtons(m){
  if(m.status==='pending') return `<button class="btn small" onclick="confirmMatch('${m.id}')">Opponent confirm</button> <button class="btn small ghost" onclick="disputeMatch('${m.id}')">Dispute</button>`;
  if(m.status==='scheduled') return `<a class="btn small ghost" href="#submit">Submit</a>`;
  if(m.status==='dispute') return `<button class="btn small" onclick="approveMatch('${m.id}','${m.winner||m.a}')">Admin approve</button>`;
  return '✅ done';
}
function renderForms(){
  const optsTeams = data.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('');
  matchTeamA.innerHTML = optsTeams; matchTeamB.innerHTML = optsTeams;
  submitterTeam.innerHTML = optsTeams; winnerTeam.innerHTML = optsTeams;
  resultMatch.innerHTML = data.matches.filter(m=>m.status!=='confirmed').map(m=>`<option value="${m.id}">${m.id} — ${esc(teamName(m.a))} vs ${esc(teamName(m.b))}</option>`).join('') || '<option>No open matches</option>';
}
function renderLeaderboard(){
  const rows = data.teams.map(t=>{let w=0,l=0; data.matches.filter(m=>m.status==='confirmed').forEach(m=>{if(m.winner===t.id) w++; else if(m.a===t.id||m.b===t.id) l++;}); return {team:t.name,w,l,pts:w*3};}).sort((a,b)=>b.pts-a.pts);
  leaderboard.innerHTML = rows.map(r=>`<tr><td><b>${esc(r.team)}</b></td><td>${r.w}</td><td>${r.l}</td><td>${r.pts}</td></tr>`).join('');
}
function renderAdmin(){
  const list = data.matches.filter(m=>m.status==='pending'||m.status==='dispute');
  adminList.innerHTML = list.map(m=>`<div class="admin-card"><div><b>${m.id}</b> — ${esc(teamName(m.a))} vs ${esc(teamName(m.b))}<br><span class="muted">Status: ${m.status} | Score: ${esc(m.score||'-')} | SS: ${esc(m.ss||'-')}</span></div><div><button class="btn small" onclick="approveMatch('${m.id}','${m.winner||m.a}')">Approve</button></div></div>`).join('') || '<p class="muted">Одоогоор dispute/pending алга.</p>';
}
function renderFeed(){
  liveFeed.innerHTML = data.matches.slice(-4).reverse().map(m=>`<div class="feed-item"><div><b>${m.id}</b><br><span class="muted">${esc(teamName(m.a))} vs ${esc(teamName(m.b))}</span></div><span class="pill ${m.status}">${m.status}</span></div>`).join('');
}
teamForm.addEventListener('submit', e=>{e.preventDefault(); data.teams.push({id:'T'+Date.now(), name:teamName.value.trim(), captain:captainName.value.trim(), discord:discordName.value.trim()}); teamForm.reset(); closeModal('teamModal'); save(); toast('Team нэмэгдлээ');});
matchForm.addEventListener('submit', e=>{e.preventDefault(); if(matchTeamA.value===matchTeamB.value) return toast('Team A/B өөр байх ёстой'); data.matches.push({id:'M-'+Math.floor(1000+Math.random()*9000), a:matchTeamA.value, b:matchTeamB.value, map:mapInput.value.trim(), room:roomInput.value.trim(), score:'-', status:'scheduled', winner:null}); matchForm.reset(); closeModal('matchModal'); save(); toast('Match үүсгэлээ');});
resultForm.addEventListener('submit', e=>{e.preventDefault(); const m=data.matches.find(x=>x.id===resultMatch.value); if(!m) return toast('Open match алга'); m.score=scoreInput.value.trim(); m.winner=winnerTeam.value; m.ss=ssInput.value.trim(); m.status='pending'; resultForm.reset(); save(); toast('Result pending confirm боллоо');});
function confirmMatch(id){ const m=data.matches.find(x=>x.id===id); if(m){m.status='confirmed'; save(); toast('Confirmed. Win/Loss бүртгэгдлээ');} }
function disputeMatch(id){ const m=data.matches.find(x=>x.id===id); if(m){m.status='dispute'; save(); toast('Dispute үүслээ');} }
function approveMatch(id,winner){ const m=data.matches.find(x=>x.id===id); if(m){m.winner=winner; m.status='confirmed'; if(!m.score||m.score==='-') m.score='admin approved'; save(); toast('Admin approved');} }
function openModal(id){ document.getElementById(id).classList.add('show'); }
function closeModal(id){ document.getElementById(id).classList.remove('show'); }
function esc(s){ return String(s ?? '').replace(/[&<>'"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
render();

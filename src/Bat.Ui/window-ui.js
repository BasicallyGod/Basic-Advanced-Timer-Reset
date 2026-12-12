'use strict';
(() => {
  let mode='main',reminderReturn,reminderLayout='pill',showRecording=localStorage.getItem('bat-recording-controls')==='true';
  let movingReminder=null;
  const fields=['reminder-action','reminder-account','reminder-day','reminder-hour','reminder-minute'];
  $('recording-slot').append($('recording')); $('reminder-slot').append($('reminder-dialog'));
  function fit(){
    const menu=document.querySelector('.window-menu');menu.querySelector('div').style.top=mode==='pill'?$('desktop-gadget').getBoundingClientRect().height+'px':'';
    if(mode==='main')return;
    const menuBottom=menu.open?menu.querySelector('div').getBoundingClientRect().bottom:0;
    notify('host.layout',{mode:$('reminder-dialog').hidden?showRecording?'tracking':'pill':'drawer',height:Math.ceil(Math.max($('desktop-gadget').getBoundingClientRect().height,menuBottom)+($('banner').hidden?0:$('banner').getBoundingClientRect().height)+12)});
  }
  function setMode(value){
    document.querySelector('.window-menu').open=false;
    mode=value==='main'?'main':'pill';document.body.dataset.windowMode=mode;
    if(mode==='main'&&!$('reminder-dialog').hidden){saveDraft();if(movingReminder){movingReminder=null;restoreCapture();}$('reminder-dialog').hidden=true;$('quick-reminder').setAttribute('aria-expanded','false');}
    if(mode==='main')notify('host.layout',{mode:'main'});else fit();
  }
  function saveDraft(){if(movingReminder)return;try{localStorage.setItem('bat-reminder-draft',JSON.stringify(Object.fromEntries(fields.map(id=>[id,$(id).value]))));}catch{banner('The reminder draft could not be saved for recovery. Keep BAT open until it is set.');}}
  try{const saved=JSON.parse(localStorage.getItem('bat-reminder-draft')||'null');if(saved)for(const id of fields)if(typeof saved[id]==='string')$(id).value=saved[id];}catch{}
  function openReminder(returnFocus=document.activeElement,reminder=null){
    if($('reminder-dialog').hidden)reminderLayout=mode;
    reminderReturn=returnFocus;
    if(reminder){if(!movingReminder)saveDraft();movingReminder=reminder;const due=localDate(new Date(reminder.due));$('reminder-action').value=reminder.action;$('reminder-account').value=reminder.account;$('reminder-day').value=due.slice(0,10);$('reminder-hour').value=due.slice(11,13);$('reminder-minute').value=due.slice(14,16);}
    else if(movingReminder){movingReminder=null;restoreCapture();}
    $('reminder-action').readOnly=!!reminder;$('reminder-account').disabled=!!reminder;$('reminder-title').textContent=reminder?'Move reminder':'Bring this back to me';$('save-reminder').textContent=reminder?'Move reminder':'Set reminder';$('reminder-error').textContent='';
    if(!$('reminder-day').value){const date=new Date(Date.now()+30*60000);const value=localDate(date);$('reminder-day').value=value.slice(0,10);$('reminder-hour').value=value.slice(11,13);$('reminder-minute').value=value.slice(14,16);}
    document.querySelector('.window-menu').open=false;
    $('reminder-dialog').hidden=false;$('quick-reminder').setAttribute('aria-expanded','true');fit();$(reminder?'reminder-hour':'reminder-action').focus();
  }
  function restoreCapture(){let saved;try{saved=JSON.parse(localStorage.getItem('bat-reminder-draft')||'null');}catch{}for(const id of fields)$(id).value=saved?.[id]||'';$('reminder-action').readOnly=false;$('reminder-account').disabled=false;}
  function closeReminder(restoreFocus=true){const wasOpen=!$('reminder-dialog').hidden;saveDraft();if(movingReminder){movingReminder=null;restoreCapture();}$('reminder-dialog').hidden=true;$('quick-reminder').setAttribute('aria-expanded','false');if(wasOpen&&mode==='pill')setMode(reminderLayout);else fit();if(restoreFocus)(reminderReturn?.isConnected?reminderReturn:$('quick-reminder')).focus();}
  function reminderDue(){
    const day=$('reminder-day').value,hour=$('reminder-hour').value,minute=$('reminder-minute').value;
    if(!/^\d{1,2}$/.test(hour)||!/^\d{1,2}$/.test(minute)||Number(hour)>23||Number(minute)>59)throw Error('Enter valid hours and minutes.');
    const date=new Date(day+'T'+hour.padStart(2,'0')+':'+minute.padStart(2,'0'));
    if(!Number.isFinite(date.getTime())||date.getHours()!==Number(hour)||date.getMinutes()!==Number(minute))throw Error('That local time is unavailable. Choose another time.');
    if(date.getTime()<=Date.now())throw Error('Choose a reminder time in the future.');return date.toISOString();
  }
  function step(field,delta){
    const hour=Number($('reminder-hour').value),minute=Number($('reminder-minute').value);
    const date=new Date($('reminder-day').value+'T12:00:00Z');if(!Number.isFinite(date.getTime())||!Number.isInteger(hour)||!Number.isInteger(minute)||hour<0||hour>23||minute<0||minute>59)return;
    let total=hour*60+minute+delta*(field==='reminder-hour'?60:1);
    if(total<0){total+=1440;date.setUTCDate(date.getUTCDate()-1);}if(total>=1440){total-=1440;date.setUTCDate(date.getUTCDate()+1);}
    $('reminder-day').value=date.toISOString().slice(0,10);$('reminder-hour').value=String(Math.floor(total/60)).padStart(2,'0');$('reminder-minute').value=String(total%60).padStart(2,'0');saveDraft();
  }
  function renderClock(snapshot){
    $('wall-clock').textContent=new Date(snapshot.now).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit',second:'2-digit'});
    $('presence-label').textContent=snapshot.activeAccount?'Recording · '+snapshot.activeAccount:'Your working day';
    $('desktop-gadget').classList.toggle('is-recording',!!snapshot.activeAccount);
    const due=snapshot.workspace.reminders.filter(r=>!r.done&&new Date(r.due)<=new Date(snapshot.now)).length;
    $('pill-count').textContent=due+' due';$('pill-count').hidden=!due;
    $('tracking-controls').classList.toggle('active',!!snapshot.activeAccount);
    $('tracking-controls').setAttribute('aria-label',(showRecording?'Hide':'Show')+' recording controls');
  }
  function renderRecentNotes(snapshot){
    const list=$('recent-notes');list.replaceChildren();
    for(const note of snapshot.workspace.notes.filter(n=>n.title.trim()||n.body.trim()).sort((a,b)=>b.updated.localeCompare(a.updated)).slice(0,3)){
      const button=text('button','','recent-note');
      const glyph=document.createElementNS('http://www.w3.org/2000/svg','svg');glyph.classList.add('icon');glyph.setAttribute('aria-hidden','true');const use=document.createElementNS(glyph.namespaceURI,'use');use.setAttribute('href','#i-note');glyph.append(use);
      const title=caption(note),plain=note.body.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/^[#>*-]+\s*/gm,'').replace(/[*_]/g,'').replace(/\s+/g,' ').trim(),snippet=plain.startsWith(title)?plain.slice(title.length).trim():plain;
      button.append(glyph);if(note.account)button.append(text('small',note.account));button.append(text('strong',title));if(snippet)button.append(text('span',snippet.slice(0,240)));
      button.onclick=async()=>{setMode('main');await openNote(note.id);};list.append(button);
    }
    if(!list.children.length)list.append(text('p','No notes yet.','muted'));
  }
  for(const id of fields){$(id).addEventListener('input',saveDraft);$(id).addEventListener('change',saveDraft);}
  for(const id of ['reminder-hour','reminder-minute']){
    $(id).addEventListener('wheel',e=>{e.preventDefault();step(id,e.deltaY<0?1:-1);},{passive:false});
    $(id).addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();step(id,e.key==='ArrowUp'?1:-1);}});
  }
  function showTracking(){ $('recording').hidden=!showRecording;$('tracking-controls').setAttribute('aria-pressed',String(showRecording));if(state)renderClock(state);fit(); }
  $('tracking-controls').onclick=()=>{showRecording=!showRecording;localStorage.setItem('bat-recording-controls',String(showRecording));showTracking();};
  $('open-workspace').onclick=()=>setMode('main');
  $('pill-quit').onclick=()=>{document.querySelector('.window-menu').open=false;notify('host.quit');};
  document.querySelector('.window-menu').addEventListener('toggle',fit);
  $('move-grip').onclick=e=>{if(e.detail===0)notify('host.move');};
  for(const [id,command] of [['move-window','host.move'],['expand-window','host.expand'],['minimise-window','host.minimise']])$(id).onclick=()=>{document.querySelector('.window-menu').open=false;notify(command);};
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
    if(!$('reminder-dialog').hidden){e.preventDefault();closeReminder();return;}
    const menu=document.querySelector('.window-menu');
    if(menu.open){e.preventDefault();menu.open=false;menu.querySelector('summary').focus();}
  });
  const layoutObserver=new ResizeObserver(fit);layoutObserver.observe($('desktop-gadget'));layoutObserver.observe($('banner'));
  window.batWindow={moving:()=>movingReminder,setMode,openReminder,closeReminder,reminderDue,renderClock,renderRecentNotes,clearReminderDraft(){for(const id of ['reminder-day','reminder-hour','reminder-minute'])$(id).value='';localStorage.removeItem('bat-reminder-draft');}};
  setMode('main');showTracking();if(state){renderClock(state);renderRecentNotes(state);}
  if(window.chrome?.webview)notify('host.ready');
  else banner('This is the BAT development frame. Open it through the Windows host to save and record.');
})();

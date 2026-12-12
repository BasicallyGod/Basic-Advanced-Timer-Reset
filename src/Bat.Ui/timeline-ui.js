'use strict';
// Layout-review entries only. Authoritative time entry/credit stays behind W02.
(() => {
  const entries=[
    {id:'press',start:9,end:10.25,account:'Acme',title:'Press office'},
    {id:'launch',start:10.5,end:11.5,account:'Beacon',title:'Launch planning'},
    {id:'strategy',start:12,end:12.75,account:'Northstar',title:'Strategy'},
    {id:'copy',start:14,end:15.5,account:'Acme',title:'Approval copy'},
    {id:'admin',start:8.5,end:9,account:'Agency time',title:'Team planning'},
    {id:'media',start:10.25,end:10.75,account:'Acme',title:'Media engagement'},
    {id:'review',start:11.5,end:12,account:'Beacon',title:'Copy review'},
    {id:'lunch',start:12.75,end:13.25,account:'Agency time',title:'Internal catch-up',meeting:true,credit:'work'},
    {id:'research',start:13.25,end:14,account:'Northstar',title:'Audience research'},
    {id:'followup',start:15.5,end:16,account:'Beacon',title:'Press office'},
    {id:'tomorrow',start:16,end:17,account:'Acme',title:'Launch preparation'},
    {id:'call',start:14+5/60,end:14+50/60,account:'Acme',title:'Client call',meeting:true,credit:'reservation',repeat:'weekly'}
  ];
  let zoom=1,selected=null,from=8,to=18,entryReturn;
  const preferenceKey='bat-preview-meeting-treatment';
  function icon(name){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('icon');svg.setAttribute('aria-hidden','true');
    const use=document.createElementNS(svg.namespaceURI,'use');use.setAttribute('href','#i-'+name);svg.append(use);return svg;
  }
  function colour(account){
    const known={Acme:['#608265','#e2ebda'],Beacon:['#a87e48','#efe5d5'],Northstar:['#72819d','#e3e7ef'],'Agency time':['#8c8390','#e9e5e9']};
    if(known[account])return known[account];
    const colours=[['#608265','#e2ebda'],['#a87e48','#efe5d5'],['#72819d','#e3e7ef'],['#9a7384','#eee1e7'],['#658d92','#deeceb']];
    let hash=0;for(const letter of account)hash=(hash*31+letter.charCodeAt(0))>>>0;return colours[hash%colours.length];
  }
  function render(){
    const reminders=(state?.workspace.reminders||[]).map(reminder=>({reminder,date:new Date(reminder.due)})).filter(item=>item.date.toDateString()===new Date(state.now).toDateString()).sort((a,b)=>a.date-b.date);
    const reminderHours=reminders.map(({date})=>date.getHours()+date.getMinutes()/60);
    from=Math.min(8,...entries.map(e=>Math.floor(e.start)),...reminderHours.map(Math.floor));to=Math.max(18,...entries.map(e=>Math.ceil(e.end)),...reminderHours.map(Math.ceil));
    $('timeline').style.width=zoom*100+'%';$('axis').replaceChildren();
    const step=zoom>=3?.5:zoom>=1.5?1:2;
    for(let hour=from;hour<=to;hour+=step){const tick=text('span',time(hour));tick.style.left=(hour-from)/(to-from)*100+'%';$('axis').append(tick);}
    $('work-track').replaceChildren();$('reminder-track').replaceChildren();
    const rowEnds=[];
    for(const entry of [...entries].sort((a,b)=>a.start-b.start||a.end-b.end||a.id.localeCompare(b.id))){
      let row=rowEnds.findIndex(end=>end<=entry.start);if(row<0)row=rowEnds.length;rowEnds[row]=entry.end;
      const block=text('button','','block'+(entry.credit==='reservation'?' reservation':''));
      block.style.left=(entry.start-from)/(to-from)*100+'%';block.style.width=`calc(${(entry.end-entry.start)/(to-from)*100}% - 5px)`;block.style.top='calc(8px + '+row+' * var(--work-row-height))';
      const [edge,fill]=colour(entry.account);block.style.setProperty('--block-edge',edge);block.style.setProperty('--block-fill',fill);
      const heading=text('strong','');if(entry.meeting)heading.append(icon('meeting'));heading.append(document.createTextNode(entry.account));
      block.append(heading,text('small',entry.title||time(entry.start)+'–'+time(entry.end)));if(entry.repeat==='weekly')block.append(text('span','↻','repeat-mark'));
      const kind=entry.meeting?' · Meeting · '+(entry.credit==='reservation'?'Reservation':'Count as work'):'';
      block.setAttribute('aria-label',entry.account+(entry.title?' · '+entry.title:'')+' · '+time(entry.start)+'–'+time(entry.end)+kind+(entry.repeat==='weekly'?' · Weekly':'')+' · Preview');
      block.setAttribute('aria-pressed',String(selected===entry.id));
      block.onclick=()=>{selected=entry.id;$('selection').hidden=false;$('selection').textContent=entry.account+(entry.title?' · '+entry.title:'')+' · '+time(entry.start)+'–'+time(entry.end)+kind+(entry.repeat==='weekly'?' · Weekly':'');for(const other of $('work-track').querySelectorAll('.block'))other.setAttribute('aria-pressed',String(other===block));};
      $('work-track').append(block);
    }
    $('work-track').style.height='calc('+Math.max(1,rowEnds.length)+' * var(--work-row-height) + 16px)';
    const now=text('span','','now-line');now.id='timeline-now';now.setAttribute('aria-hidden','true');$('work-track').append(now);updateNow(state?.now);
    // Nearby reminder points share a compact marker, rather than forming another stack.
    const clusters=[],width=$('reminder-track').clientWidth||600;
    for(const item of reminders){const hour=item.date.getHours()+item.date.getMinutes()/60;if(hour<from||hour>to)continue;const position=(hour-from)/(to-from),last=clusters.at(-1);if(last&&(position-last.position)*width<19)last.items.push(item);else clusters.push({position,hour,items:[item]});}
    for(const cluster of clusters){
      const marker=text('button',cluster.items.length>1?String(cluster.items.length):'•','marker');marker.style.left=cluster.position*100+'%';
      marker.setAttribute('aria-label',cluster.items.length>1?cluster.items.length+' reminders near '+time(cluster.hour):cluster.items[0].reminder.action+' at '+time(cluster.hour));
      marker.onclick=()=>{allReminders=true;renderReminderQueue();const row=$('reminder-'+cluster.items[0].reminder.id);row?.classList.add('selected');row?.scrollIntoView({block:'nearest'});};$('reminder-track').append(marker);
    }
    $('timeline-zoom').setAttribute('aria-valuetext',zoom===1?'Whole day':zoom+' times zoom');$('zoom-out').disabled=zoom<=1;$('zoom-in').disabled=zoom>=4;
  }
  function updateNow(value){const line=$('timeline-now');if(!line||!value)return;const date=new Date(value),hour=date.getHours()+date.getMinutes()/60;line.hidden=hour<from||hour>to;line.style.left=(hour-from)/(to-from)*100+'%';}
  function setZoom(value){const scroll=$('timeline-scroll'),centre=(scroll.scrollLeft+scroll.clientWidth/2)/Math.max(1,$('timeline').scrollWidth);zoom=Math.max(1,Math.min(4,Number(value)));$('timeline-zoom').value=zoom;render();scroll.scrollLeft=Math.max(0,centre*$('timeline').scrollWidth-scroll.clientWidth/2);}
  $('timeline-zoom').oninput=e=>setZoom(e.target.value);$('zoom-out').onclick=()=>setZoom(zoom-.25);$('zoom-in').onclick=()=>setZoom(zoom+.25);
  $('timeline-scroll').addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();setZoom(zoom+(e.deltaY<0?.25:-.25));},{passive:false});
  function meetingOptions(){
    const meeting=$('entry-meeting').checked;$('meeting-options').hidden=!meeting;
    for(const radio of document.querySelectorAll('[name="meeting-credit"]'))radio.required=meeting;
    if(meeting&&!document.querySelector('[name="meeting-credit"]:checked')){let saved;try{saved=localStorage.getItem(preferenceKey);}catch{}if(['work','reservation'].includes(saved)){document.querySelector('[name="meeting-credit"][value="'+saved+'"]').checked=true;$('remember-meeting-choice').checked=true;}}
  }
  $('entry-meeting').onchange=meetingOptions;
  $('add-time').onclick=()=>{
    entryReturn=document.activeElement;$('entry-form').reset();$('entry-error').textContent='';meetingOptions();
    const date=new Date(state?.now||Date.now()),end=date.getHours()*60+date.getMinutes(),start=Math.max(0,end-30);
    $('entry-start').value=time(start/60);$('entry-end').value=time(end/60);$('entry-dialog').showModal();$('entry-description').focus();
  };
  function closeEntry(){ $('entry-dialog').close();entryReturn?.focus(); }
  $('cancel-entry').onclick=closeEntry;
  $('entry-dialog').addEventListener('cancel',e=>{e.preventDefault();closeEntry();});
  $('entry-form').onsubmit=e=>{
    e.preventDefault();const parse=value=>{const [h,m]=value.split(':').map(Number);return h+m/60;},start=parse($('entry-start').value),end=parse($('entry-end').value);
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start){$('entry-error').textContent='Choose an end after the start.';return;}
    const meeting=$('entry-meeting').checked,credit=meeting?document.querySelector('[name="meeting-credit"]:checked')?.value:'work';
    if(!credit){$('entry-error').textContent='Choose how this meeting counts.';return;}
    const entry={id:crypto.randomUUID(),account:$('entry-account').value,title:$('entry-description').value.trim(),start,end,meeting,credit,repeat:meeting?$('entry-repeat').value:'none'};
    entries.push(entry);selected=entry.id;
    if(meeting)try{if($('remember-meeting-choice').checked)localStorage.setItem(preferenceKey,credit);else localStorage.removeItem(preferenceKey);}catch{banner('The meeting preference could not be remembered.');}
    $('selection').hidden=false;$('selection').textContent=entry.account+(entry.title?' · '+entry.title:'')+' · '+time(start)+'–'+time(end)+(meeting?' · Meeting · '+(credit==='work'?'Count as work':'Reservation'):'')+(entry.repeat==='weekly'?' · Weekly':'');
    render();closeEntry();
  };
  window.batTimeline={render,updateNow};if(state)render();
})();

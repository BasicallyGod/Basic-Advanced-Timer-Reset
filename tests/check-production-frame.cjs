const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname;
  const mapped=name==='/vendor/editor.js'?'prototypes/vendor/toastui-editor-3.2.2.min.js':name==='/editor-rules.js'?'prototypes/src/editor-rules.js':'src/Bat.Ui/'+(name==='/'?'index.html':name.slice(1));
  const file=path.resolve(root,mapped);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
  res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'text/html');res.end(fs.readFileSync(file));
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
  try{
    const page=await browser.newPage({viewport:{width:1100,height:850}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      let receive;
      window.commands=JSON.parse(sessionStorage.getItem('test-commands')||'[]');window.failSave=false;window.quitResults=[];
      // Accounting is tested in C#. This mock supplies only bridge/layout fixtures.
      const fixture=[['press','Acme',540,615,'Press office',false],['beacon','Beacon',630,690,'Launch planning',false],['strategy','Northstar',720,765,'Strategy',false],['seed-call','Acme',845,890,'Client call',true]].map(([id,account,start,end,description,meeting])=>({id,revision:0,day:'2026-11-21',account,start,end,description,meeting,treatment:meeting?'reservation':'work',noteIds:[]}));
      function project(state){state.workspace.work??=structuredClone(fixture);state.ledger={rows:state.workspace.work.map(b=>({...b,start:b.start,end:b.end,grossMinutes:b.end-b.start,elapsedMinutes:0,creditedMinutes:0,editable:true})),days:[],weeks:[]};return state;}
      const snapshot=()=>project(JSON.parse(localStorage.getItem('test-host')||'null')||{workspace:{format:1,revision:0,notes:[],reminders:[],sessions:[],active:null,lastSeen:null},activeAccount:null,elapsedSeconds:0,now:'2026-11-21T10:45:00',notice:null});
      window.chrome={webview:{addEventListener:(name,handler)=>receive=handler,postMessage:async request=>{
        commands.push(request);sessionStorage.setItem('test-commands',JSON.stringify(commands));const state=snapshot();let ok=true,error=null;
        const p=request.payload;
        if(request.type==='host.ready'){receive({data:{type:'state',payload:state}});return;}
        if(request.type==='host.hide'){receive({data:{type:'windowMode',payload:'pill'}});return;}
        if(request.type==='host.quit'){receive({data:{type:'prepareQuit',payload:true}});return;}
        if(request.type==='host.quitReady'){quitResults.push(p.ok);return;}
        if(request.type==='note.create')state.workspace.notes.unshift({id:crypto.randomUUID(),revision:0,title:'',account:p.account,body:'',updated:new Date().toISOString()});
        if(request.type==='note.save'){
          const note=state.workspace.notes.find(n=>n.id===p.id);
          if(failSave){ok=false;error='Simulated disk failure';}
          else if(note.revision!==p.revision){ok=false;error='Stale revision';}
          else Object.assign(note,p,{revision:p.revision+1,updated:new Date().toISOString()});
        }
        if(request.type==='reminder.create')state.workspace.reminders.push({...p,id:crypto.randomUUID(),revision:0,done:false});
        if(request.type==='work.save'){
          if(failSave){ok=false;error='Simulated work failure';}else{window.testUndo={work:structuredClone(state.workspace.work)};const old=state.workspace.work.find(b=>b.id===p.id),value={...p,id:p.id||crypto.randomUUID(),revision:(old?.revision||0)+1,noteIds:old?.noteIds||[]};if(old)state.workspace.work.splice(state.workspace.work.indexOf(old),1,value);else state.workspace.work.push(value);if(p.meeting)state.workspace.meetingPreference=p.remember?p.treatment:null;state.canUndo=true;}
        }
        if(request.type==='work.link'){window.testUndo={work:structuredClone(state.workspace.work)};const b=state.workspace.work.find(b=>b.id===p.id);b.noteIds=[...new Set([...b.noteIds,p.noteId])];b.revision++;state.canUndo=true;}
        if(request.type==='reminder.update'){window.testUndo={reminders:structuredClone(state.workspace.reminders)};const r=state.workspace.reminders.find(r=>r.id===p.id);Object.assign(r,p,{revision:(r.revision||0)+1});state.canUndo=true;}
        if(request.type==='workspace.undo'){Object.assign(state.workspace,window.testUndo);state.canUndo=false;}
        project(state);
        if(request.type==='timer.toggle'){state.activeAccount=state.activeAccount?null:p.account;state.elapsedSeconds=state.activeAccount?12:0;}
        if(request.type.startsWith('host.') && !['host.focus','host.copy-week'].includes(request.type))return;
        localStorage.setItem('test-host',JSON.stringify(state));
        await new Promise(resolve=>setTimeout(resolve,20));
        receive({data:{type:'reply',payload:{requestId:request.requestId,ok,state,error}}});
      }}};
    });
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await page.getByRole('button',{name:'Show recording controls',exact:true}).click();await page.getByRole('button',{name:'Start recording',exact:true}).click();
    const layoutBefore=await page.evaluate(()=>commands.filter(c=>c.type==='host.layout').length);
    await page.getByRole('button',{name:'+ Reminder',exact:false}).click();
    await page.locator('#reminder-dialog').waitFor({state:'visible'});
    assert.equal(await page.locator('main').isVisible(),true,'Dashboard capture must retain its workspace');
    assert.equal(await page.evaluate(()=>commands.filter(c=>c.type==='host.layout').length),layoutBefore,'Dashboard reminder must not request compact geometry');
    await page.getByLabel('What needs your attention?').fill('Chase campaign approval');
    await page.locator('#reminder-form').getByLabel('Account',{exact:true}).selectOption('Beacon');
    const future=new Date(Date.now()+2*3600000),local=new Date(future.getTime()-future.getTimezoneOffset()*60000).toISOString();
    await page.locator('#reminder-day').fill(local.slice(0,10));await page.getByLabel('Reminder hour',{exact:true}).fill(local.slice(11,13));await page.getByLabel('Reminder minute',{exact:true}).fill(local.slice(14,16));
    await page.getByRole('button',{name:'Set reminder',exact:true}).click();
    await page.getByRole('button',{name:'Quick note',exact:false}).click();
    const writing=page.getByRole('textbox',{name:'Markdown note body'});
    await page.waitForFunction(()=>document.activeElement===document.querySelector('.toastui-editor-ww-container [contenteditable]'));
    await page.keyboard.insertText('Neighbourhood launch phrase');
    await page.getByLabel('Note account',{exact:true}).selectOption('Acme');
    await page.getByLabel('Note title',{exact:true}).fill('Client call');
    await page.waitForFunction(()=>document.getElementById('save-status').textContent==='Saved on this device');
    const firstId=await page.evaluate(()=>JSON.parse(localStorage.getItem('test-host')).workspace.notes[0].id);
    assert.equal(await page.getByRole('button',{name:'Pause recording',exact:true}).count(),1);
    await page.getByRole('button',{name:'Timesheets',exact:true}).click();
    assert.equal(await page.getByText('Chase campaign approval',{exact:true}).count(),1);
    await page.getByRole('button',{name:'Notes',exact:true}).click();
    await page.getByLabel('Search notes',{exact:true}).fill('Neighbourhood');
    await page.getByLabel('Filter notes by account').selectOption('Acme');
    await page.locator('.note-row').click();
    assert.equal(await writing.innerText(),'Neighbourhood launch phrase');
    await writing.click();await page.keyboard.press('End');await page.keyboard.insertText(' revised');
    await page.keyboard.press('Control+k');
    await page.getByLabel('Address',{exact:true}).fill('https://example.com/research');
    await page.getByLabel('Text',{exact:true}).fill('Campaign research');
    await page.getByRole('button',{name:'Apply',exact:true}).click();
    await page.waitForFunction(()=>document.getElementById('save-status').textContent==='Saved on this device');
    assert((await page.evaluate(()=>bat.snapshot().body)).includes('https://example.com/research'));
    await page.evaluate(()=>{failSave=true;});
    await writing.click();await page.keyboard.press('Control+End');await page.keyboard.insertText(' recovery draft');
    await page.getByRole('button',{name:'Retry save',exact:true}).waitFor();
    assert((await page.locator('#save-status').textContent()).includes('Not saved'));
    assert((await page.evaluate(id=>JSON.parse(localStorage.getItem('bat-draft:'+id)).body,firstId)).includes('recovery draft'));
    await page.evaluate(()=>{failSave=false;});await page.getByRole('button',{name:'Retry save',exact:true}).click();
    await page.waitForFunction(()=>document.getElementById('save-status').textContent==='Saved on this device');
    await page.reload();await page.getByRole('button',{name:'Notes',exact:true}).click();await page.locator('.note-row').click();
    assert((await writing.innerText()).includes('recovery draft'));
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('test-host')).workspace.notes[0].id),firstId);
    for(const width of [600,420]){
      await page.setViewportSize({width,height:800});
      assert.equal(await writing.isVisible(),true);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow at '+width);
      await page.getByRole('button',{name:'← Library',exact:true}).click();
      assert.equal(await page.getByLabel('Search notes',{exact:true}).isVisible(),true);
      await page.locator('.note-row').click();
    }
    await page.evaluate(()=>{failSave=true;});
    await writing.click();await page.keyboard.press('Control+End');await page.keyboard.insertText(' saved before quitting');
    await page.getByRole('button',{name:'Quit',exact:true}).click();
    await page.waitForFunction(()=>quitResults.length===1);
    assert.equal(await page.evaluate(()=>quitResults[0]),false,'failed save must prevent quitting');
    assert((await page.evaluate(id=>JSON.parse(localStorage.getItem('bat-draft:'+id)).body,firstId)).includes('saved before quitting'));
    await page.evaluate(()=>{failSave=false;});
    await page.getByRole('button',{name:'Quit',exact:true}).click();
    await page.waitForFunction(()=>quitResults.length===2);
    assert.equal(await page.evaluate(()=>quitResults[1]),true,'quit is acknowledged only after saving');
    assert((await page.evaluate(()=>JSON.parse(localStorage.getItem('test-host')).workspace.notes[0].body)).includes('saved before quitting'));
    const commands=await page.evaluate(()=>commands);
    assert(commands.filter(c=>c.type==='note.save').every(c=>c.payload.id===firstId));
    assert.equal(commands.filter(c=>c.type==='timer.toggle').length,1);
    // The borderless shell's replacement controls, compact mode and shared capture surface.
    await page.locator('.window-menu summary').click();await page.getByRole('button',{name:'Expand / restore',exact:true}).click();
    assert(await page.evaluate(()=>commands.some(c=>c.type==='host.expand')));
    await page.locator('#compact').click();
    assert.equal(await page.locator('main').isVisible(),false);assert.equal(await page.getByRole('button',{name:'Quit BAT',exact:true}).isVisible(),false,'Pill Quit belongs behind its menu');
    await page.locator('.window-menu summary').click();assert.equal(await page.getByRole('button',{name:'Quit BAT',exact:true}).isVisible(),true);await page.keyboard.press('Escape');
    assert(await page.evaluate(()=>{const bar=document.getElementById('app-header');return bar.scrollWidth<=bar.clientWidth;}),'compact controls must fit in one row');
    assert.match((await page.locator('#wall-clock').textContent()).trim(),/\d{2}:\d{2}:\d{2}/,'The live clock includes seconds');
    await page.locator('#quick-reminder').click();await page.getByLabel('What needs your attention?').fill('Keep this attached draft');
    const hourBefore=Number(await page.getByLabel('Reminder hour',{exact:true}).inputValue());
    await page.getByLabel('Reminder hour',{exact:true}).press('ArrowUp');assert.equal(Number(await page.getByLabel('Reminder hour',{exact:true}).inputValue()),(hourBefore+1)%24);
    await page.getByLabel('Reminder hour',{exact:true}).fill('23');await page.getByLabel('Reminder minute',{exact:true}).fill('59');const beforeMidnight=await page.locator('#reminder-day').inputValue();
    await page.getByLabel('Reminder minute',{exact:true}).hover();await page.mouse.wheel(0,-100);await page.waitForFunction(()=>document.getElementById('reminder-minute').value==='00');
    assert.equal(await page.getByLabel('Reminder hour',{exact:true}).inputValue(),'00');assert.notEqual(await page.locator('#reminder-day').inputValue(),beforeMidnight);
    await page.getByRole('button',{name:'Close reminder',exact:true}).click();await page.locator('#quick-reminder').click();assert.equal(await page.getByLabel('What needs your attention?').inputValue(),'Keep this attached draft');
    await page.locator('#quick-note').click();assert.equal(await page.locator('main').isVisible(),true);assert.equal(await page.locator('#reminder-dialog').isVisible(),false);
    await page.waitForFunction(()=>document.activeElement===document.querySelector('.toastui-editor-ww-container [contenteditable]'));await page.keyboard.insertText('Direct capture from the pill');
    await page.waitForFunction(()=>document.getElementById('save-status').textContent==='Saved on this device');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('test-host')).activeAccount),'Acme');
    await page.reload();await page.locator('#quick-reminder').click();await page.locator('#reminder-dialog').waitFor({state:'visible'});assert.equal(await page.getByLabel('What needs your attention?').inputValue(),'Keep this attached draft');
    // Keyboard routes must remain available after removing the native title bar.
    await page.keyboard.press('Escape');assert.equal(await page.locator('main').isVisible(),true);
    await page.locator('#quick-note').focus();await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.activeElement===document.querySelector('.toastui-editor-ww-container [contenteditable]'));
    await page.keyboard.insertText('Keyboard review note');await page.keyboard.press('F6');
    assert(await page.locator('#note-title').evaluate(el=>el===document.activeElement),'F6 must leave the editor');
    await page.keyboard.press('Tab');assert(await page.locator('#note-account').evaluate(el=>el===document.activeElement));
    await page.keyboard.press('F6');await page.waitForFunction(()=>document.activeElement===document.querySelector('.toastui-editor-ww-container [contenteditable]'));
    await page.locator('.window-menu summary').focus();await page.keyboard.press('Enter');await page.keyboard.press('Tab');
    await page.waitForFunction(()=>document.activeElement===document.getElementById('move-window'));
    assert(await page.locator('#move-window').evaluate(el=>el===document.activeElement));await page.keyboard.press('Enter');
    assert(await page.evaluate(()=>commands.some(c=>c.type==='host.move')));
    await page.locator('.window-menu summary').focus();await page.keyboard.press('Space');await page.keyboard.press('Escape');
    assert.equal(await page.locator('.window-menu').getAttribute('open'),null,'Escape must dismiss the window menu');
    await page.locator('.window-menu summary').focus();await page.keyboard.press('Space');
    await writing.focus();await page.keyboard.press('Control+k');await page.locator('#link-dialog').waitFor({state:'visible'});
    await page.keyboard.press('Escape');assert.equal(await page.locator('#link-dialog').isVisible(),false,'Escape must close the active dialog before a background menu');
    await page.waitForFunction(()=>document.activeElement===document.querySelector('.toastui-editor-ww-container [contenteditable]'));
    await page.keyboard.press('Escape');assert.equal(await page.locator('.window-menu').getAttribute('open'),null);
    await page.locator('#quick-reminder').focus();await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.activeElement===document.getElementById('reminder-action'));
    await page.keyboard.press('Shift+Tab');assert(await page.locator('#cancel-reminder').evaluate(el=>el===document.activeElement));
    await page.keyboard.press('Enter');await page.waitForFunction(()=>document.activeElement===document.getElementById('quick-reminder'));
    // A late reminder-focus reply must not reopen its drawer over a newer note capture.
    await page.evaluate(()=>{document.getElementById('quick-reminder').click();document.getElementById('quick-note').click();});
    await page.waitForFunction(()=>document.activeElement===document.querySelector('.toastui-editor-ww-container [contenteditable]'));
    assert.equal(await page.locator('#reminder-dialog').isVisible(),false);
    await page.locator('#quick-reminder').click();await page.locator('#reminder-dialog').waitFor({state:'visible'});
    assert.equal(await page.locator('#reminder-action').inputValue(),'Keep this attached draft');
    await page.keyboard.press('Escape');await page.locator('#compact').click();await page.locator('#quick-reminder').click();await page.locator('#reminder-dialog').waitFor({state:'visible'});
    await page.locator('#open-workspace').click();
    assert.equal(await page.locator('main').isVisible(),true);assert.equal(await page.locator('#reminder-dialog').isVisible(),false,'Opening the workspace must stow its drawer');
    await page.locator('#quick-reminder').click();await page.locator('#reminder-dialog').waitFor({state:'visible'});
    assert.equal(await page.locator('#reminder-action').inputValue(),'Keep this attached draft');
    await page.evaluate(()=>batFrame.receive({data:{type:'windowMode',payload:'main'}}));
    assert.equal(await page.locator('main').isVisible(),true);assert.equal(await page.locator('#reminder-dialog').isVisible(),false,'Native recovery must expose the workspace without a drawer above it');
    await page.locator('#quick-reminder').click();await page.locator('#reminder-dialog').waitFor({state:'visible'});
    assert.equal(await page.locator('#reminder-action').inputValue(),'Keep this attached draft');await page.keyboard.press('Escape');
    // The quiet frame keeps one work track, broad dragging and shared-axis zoom.
    await page.getByRole('button',{name:'Timesheets',exact:true}).click();
    assert.equal(await page.locator('#meeting-track,[data-range]').count(),0);
    assert(await page.evaluate(()=>{const bar=document.getElementById('window-drag-region');return bar.getBoundingClientRect().width>=innerWidth-20&&bar.getBoundingClientRect().height>=28&&getComputedStyle(bar).getPropertyValue('-webkit-app-region')==='drag';}));
    const meeting=page.getByRole('button',{name:/Acme · Client call.*Meeting.*Reservation/});await meeting.click();
    await page.getByRole('button',{name:'Zoom in',exact:true}).click();
    assert(await page.evaluate(()=>document.getElementById('timeline').scrollWidth>document.getElementById('timeline-scroll').clientWidth));
    assert.equal(await meeting.getAttribute('aria-pressed'),'true');
    await page.getByRole('button',{name:'Zoom out',exact:true}).click();
    await page.locator('#add-time').click();await page.locator('#entry-start').fill('17:10');await page.locator('#entry-end').fill('17:25');
    await page.getByRole('button',{name:'Save time',exact:true}).click();await page.locator('#entry-dialog').waitFor({state:'hidden'});
    assert.equal(await page.locator('#entry-dialog').isVisible(),false,'A blank description must not block time entry');
    assert.equal(await page.getByRole('button',{name:/Acme.*17:10–17:25/}).count(),1);
    // Meeting treatment is an explicit option, with a reversible remembered choice.
    await page.locator('#add-time').click();await page.locator('#entry-description').fill('Launch catch-up');
    await page.locator('#entry-start').fill('14:05');await page.locator('#entry-end').fill('14:35');
    await page.getByRole('checkbox',{name:'Meeting',exact:true}).check();
    assert.equal(await page.locator('[name="meeting-credit"]:checked').count(),0);
    await page.getByRole('radio',{name:'Reservation until logged',exact:true}).check();
    await page.getByRole('checkbox',{name:'Remember my choice',exact:true}).check();assert(await page.locator('#entry-repeat option[value=weekly]').isDisabled());
    await page.getByRole('button',{name:'Save time',exact:true}).click();await page.locator('#entry-dialog').waitFor({state:'hidden'});
    assert.equal(await page.getByRole('button',{name:/Launch catch-up.*Meeting.*Reservation/}).count(),1);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('test-host')).workspace.sessions.length),0,'Manual blocks must not forge Core session rows');
    await page.locator('#add-time').click();await page.getByRole('checkbox',{name:'Meeting',exact:true}).check();
    assert.equal(await page.getByRole('radio',{name:'Reservation until logged',exact:true}).isChecked(),true);
    assert.equal(await page.locator('#entry-repeat').inputValue(),'none','Remembering credit must not silently make another series');
    await page.locator('#entry-description').fill('Logged meeting');await page.locator('#entry-start').fill('15:10');await page.locator('#entry-end').fill('15:25');
    await page.getByRole('radio',{name:'Count as work',exact:true}).check();await page.getByRole('checkbox',{name:'Remember my choice',exact:true}).uncheck();
    await page.getByRole('button',{name:'Save time',exact:true}).click();await page.locator('#entry-dialog').waitFor({state:'hidden'});
    assert.equal(await page.getByRole('button',{name:/Logged meeting.*Meeting.*Count as work/}).count(),1);
    await page.locator('#add-time').click();await page.getByRole('checkbox',{name:'Meeting',exact:true}).check();
    assert.equal(await page.locator('[name="meeting-credit"]:checked').count(),0);await page.keyboard.press('Escape');
    // Saved blocks can be edited, converted and linked through one identity.
    const savedMeeting=await page.evaluate(()=>JSON.parse(localStorage.getItem('test-host')).workspace.work.find(b=>b.description==='Launch catch-up'));
    await page.getByRole('button',{name:/Launch catch-up.*Meeting.*Reservation/}).click();await page.locator('#link-work-note').click();await page.locator('#work-note-search').fill('Neighbourhood');await page.locator('.note-link-result').first().click();await page.locator('#work-note-dialog').waitFor({state:'hidden'});
    await page.locator('[data-open-work-note="'+firstId+'"]').click();await page.waitForFunction(()=>document.getElementById('note-title').value==='Client call');
    await page.locator('[data-note-work-id="'+savedMeeting.id+'"]').click();await page.locator('#edit-selected-work').click();await page.getByRole('checkbox',{name:'Meeting',exact:true}).uncheck();await page.getByRole('button',{name:'Save time',exact:true}).click();await page.locator('#entry-dialog').waitFor({state:'hidden'});await page.locator('#entry-dialog').waitFor({state:'hidden'});
    assert.equal(await page.evaluate(id=>JSON.parse(localStorage.getItem('test-host')).workspace.work.find(b=>b.id===id).noteIds[0],savedMeeting.id),firstId);
    await page.reload();await page.getByRole('button',{name:'Timesheets',exact:true}).click();assert.equal(await page.getByRole('button',{name:/Launch catch-up/}).count(),1,'Manual time survives a reload');
    await page.locator('#review-week').click();assert.equal(await page.locator('#week-review').isVisible(),true);await page.locator('#copy-week').click();await page.waitForFunction(()=>document.getElementById('week-status').textContent.includes('copied'));assert(await page.evaluate(()=>commands.some(c=>c.type==='host.copy-week')));await page.locator('#back-day').click();
    const reminderId=await page.locator('.reminder-row').first().getAttribute('id');await page.locator('#'+reminderId).getByRole('button',{name:'Move',exact:true}).click();await page.locator('#reminder-dialog').waitFor({state:'visible'});assert(await page.locator('#reminder-action').evaluate(el=>el.readOnly));await page.keyboard.press('Escape');
    await page.locator('#'+reminderId).getByRole('button',{name:'Done',exact:true}).click();await page.waitForFunction(id=>!document.getElementById(id),reminderId);await page.locator('#undo-work').click();await page.locator('#'+reminderId).waitFor();

    await page.evaluate(()=>{const snapshot=JSON.parse(localStorage.getItem('test-host'));snapshot.workspace.reminders.push({id:'late-review',action:'Late approval',account:'Acme',due:'2026-11-21T22:00:00'});batFrame.receive({data:{type:'state',payload:snapshot}});});
    assert.equal(await page.locator('#axis').textContent().then(value=>value.includes('22:00')),true,'Whole-day bounds must include late reminders');
    assert.equal(await page.getByRole('button',{name:'Late approval at 22:00',exact:true}).count(),1);
    for(const width of [1100,600,420]){
      await page.setViewportSize({width,height:720});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Quiet frame overflow at '+width);
      assert.equal(await page.getByRole('button',{name:'Quit',exact:true}).isVisible(),true);
      assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),'Dashboard must scroll within its content areas');
      if(width<700)assert(await page.locator('.reminder-surface').evaluate(el=>el.getBoundingClientRect().top<document.querySelector('.notes-peek').getBoundingClientRect().top));
      if(process.env.BAT_FRAME_SCREENSHOTS){fs.mkdirSync(path.join(root,'artifacts'),{recursive:true});await page.screenshot({path:path.join(root,'artifacts','quiet-frame-'+width+'.png')});}
    }
    // The writing surface fills the viewport and its floating tools stay inside it.
    await page.locator('#quick-note').click();await page.waitForFunction(()=>document.activeElement===document.querySelector('.toastui-editor-ww-container [contenteditable]')&&document.querySelector('.toastui-editor-ww-container [contenteditable]').classList.contains('is-empty'));
    await page.locator('#note-title').focus();assert(await writing.evaluate(el=>el.classList.contains('is-empty')));
    for(const width of [420,1100]){
      await page.setViewportSize({width,height:900});
      const bounds=await writing.boundingBox();assert(bounds.y+bounds.height>=800,'Blank writing area must reach the lower window');
      await page.locator('#format-toggle').click();const bar=await page.locator('#format-bar').boundingBox();assert(bar&&bar.y+bar.height<=900&&bar.y>760&&bar.x>=0,'Floating formatting must stay near the window bottom');
      await page.locator('#format-toggle').click();
    }
    await writing.click({position:{x:20,y:350}});await page.keyboard.insertText('Written on the blank page');
    assert.equal(await writing.evaluate(el=>el.classList.contains('is-empty')),false);
    assert(!(await page.evaluate(()=>bat.snapshot().body)).includes('A thought, a conversation'));
    await page.setViewportSize({width:420,height:720});await writing.focus();await page.keyboard.press('Control+End');await page.keyboard.insertText(('\nA little more room to write.').repeat(40));
    assert(await page.locator('.writing-pane').evaluate(el=>el.clientHeight>0&&el.scrollHeight>el.clientHeight&&el.getBoundingClientRect().bottom<=innerHeight+12),'Long narrow notes must scroll inside the writing pane');
    await page.evaluate(()=>batFrame.flush());
    if(process.env.BAT_FRAME_DEMO_DATA){
      const workspace=JSON.parse(fs.readFileSync(process.env.BAT_FRAME_DEMO_DATA,'utf8'));
      await page.evaluate(workspace=>{const snapshot={workspace,activeAccount:null,elapsedSeconds:0,now:new Date().toISOString(),notice:null};localStorage.setItem('test-host',JSON.stringify(snapshot));batFrame.receive({data:{type:'state',payload:snapshot}});batFrame.receive({data:{type:'sampleWorkspace',payload:true}});},workspace);
      await page.getByRole('button',{name:'Timesheets',exact:true}).click();
      for(const [width,height] of [[900,620],[1200,900],[420,720]]){await page.setViewportSize({width,height});await page.screenshot({path:path.join(root,'artifacts','character-dashboard-'+width+'.png')});}
      await page.setViewportSize({width:1100,height:850});await page.locator('.recent-note').first().click();await page.waitForFunction(()=>bat.snapshot().body.includes('A neighbourhood launch'));await page.screenshot({path:path.join(root,'artifacts','character-writing.png')});
      await page.locator('#compact').click();await page.setViewportSize({width:420,height:200});await page.screenshot({path:path.join(root,'artifacts','character-pill.png')});
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: complete frame capture, retrieval, links, failure/retry, restart identity, independent recording, save-gated quitting, attached drafts, time rollover, keyboard shell/editor/drawer routes, competing capture focus, shared meeting track, zoom, reversible meeting defaults, optional descriptions, in-place reminder capture, pill-menu Quit, full-height writing/floating tools and 600/420px layouts. Host is mocked; native evidence remains separate.');
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

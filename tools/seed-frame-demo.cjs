// Explicit, disposable development data only. Never seed an existing workspace.
const fs=require('node:fs'),path=require('node:path'),{randomUUID}=require('node:crypto');
const root=path.resolve(__dirname,'..','artifacts');
const destination=path.resolve(process.argv[2]||path.join(root,'frame-demo'));
const relative=path.relative(root,destination);
if(!relative||relative.startsWith('..')||path.isAbsolute(relative))throw Error('Choose a new directory under artifacts/.');
if(fs.existsSync(destination)&&fs.readdirSync(destination).length)throw Error('The demo directory must be empty. Existing data is never replaced.');
const now=new Date();
const notes=[
  ['Acme','Spring launch · client call','## The direction\n\nA neighbourhood launch, built around the people who live here.\n\n> “Make it something people can take part in, not just read about.”\n\n## Agreed today\n\n- Lead with the community story.\n- Bring two local voices into the first announcement.\n- Share the press release with Maya before Thursday.\n\n[Source material](https://example.com/launch-research)'],
  ['Beacon','The story behind the numbers','## A stronger opening\n\nThe useful story is how people changed their habits, rather than how many downloaded the report.\n\n- Ask the research team for a regional breakdown.\n- Find a case study with a clear before and after.\n- Keep the headline in plain English.'],
  ['Northstar','Campaign ideas · a place to start','## What if we made the question public?\n\nInvite people to share one small change they would make to their high street. Turn the answers into a travelling installation.\n\n## To explore\n\n- Community partners\n- A simple visual identity\n- A local media preview before the national launch'],
  ['Acme','Spokesperson briefing','## Three things to land\n\n1. Explain why the launch matters locally.\n2. Use the resident quote before the statistics.\n3. Give people a clear next step.\n\n**Remember:** the interview is a conversation. Leave room for the follow-up question.'],
  ['Agency time','Friday handoff','## Before the week ends\n\n- Review the short descriptions on the timeline.\n- Transfer account totals into the agency timesheet.\n- Pick up any reminders that still need a new time.']
].map(([account,title,body],i)=>({id:randomUUID(),revision:0,title,account,body,updated:new Date(now-i*45*60000).toISOString()}));
const reminders=[
  ['Acme','Chase approval on the launch quote',-25],
  ['Beacon','Send the revised media list',-5],
  ['Northstar','Ask Sam for the research breakdown',35],
  ['Acme','Share the first press release draft',75],
  ['Agency time','Prepare for the team catch-up',110],
  ['Beacon','Check the interview availability',170],
  ['Northstar','Pull together the campaign references',230],
  ['Acme','Book ten minutes for the spokesperson brief',285]
].map(([account,action,offset])=>({id:randomUUID(),account,action,due:new Date(+now+offset*60000).toISOString()}));
const day=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
const work=[['Agency time',510,540,'Team planning',false],['Acme',540,615,'Press office',false],['Acme',615,645,'Media engagement',false],['Beacon',630,690,'Launch planning',false],['Beacon',690,720,'Copy review',false],['Northstar',720,765,'Strategy',false],['Agency time',765,795,'Internal catch-up',true],['Northstar',795,840,'Audience research',false],['Acme',840,930,'Approval copy',false],['Acme',845,890,'Client call',true],['Beacon',930,960,'Press office',false],['Acme',960,1020,'Launch preparation',false]].map(([account,start,end,description,meeting])=>({id:randomUUID(),revision:0,day,account,start,end,description,meeting,treatment:description==='Client call'?'reservation':'work',noteIds:description==='Client call'?[notes[0].id]:[]}));
fs.mkdirSync(destination,{recursive:true});
fs.writeFileSync(path.join(destination,'workspace.dev.json'),JSON.stringify({format:1,revision:0,notes,reminders,work,sessions:[],active:null,lastSeen:null},null,2),{flag:'wx'});
fs.writeFileSync(path.join(destination,'demo-workspace'),'Fictional agency review data. Not a real timesheet.\n',{flag:'wx'});
console.log('Created fictional review notes and reminders in '+path.relative(path.resolve(__dirname,'..'),destination)+'. Twelve work/meeting records were added to this disposable workspace; no Core sessions were added.');

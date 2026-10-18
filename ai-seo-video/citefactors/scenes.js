// ---------- AI citation ranking factors (Cyrus Shepard's AI Citation Checklist) ----------
const LAST=S.length-1,BLUE=K.blue,GREEN=K.green,AMB=K.amber,PURP='#7c3aed',RED=K.red,ORG='#f38020';
function fw(i,w,n=0,fb=0){const ws=Array.isArray(w)?w:[w];for(const q of ws){const m=S[i].words.filter(o=>o.w.toLowerCase().replace(/[^a-z0-9.'-]/g,'')===q.toLowerCase());if(m[n]||m[0])return (m[n]||m[0]).t-S[i].start}return fb}
const NOSLIDE={};
const F=[null,
 ['URL Accessibility',9.5,'Page is available and crawlable during training/grounding'],
 ['Search Rank',9.4,'How the URL ranks for the exact query'],
 ['Fan-out Rank',9.3,'How the URL ranks for related fan-out queries'],
 ['Preview Control',9.2,'Preview controls, such as “nosnippet,” can influence visibility'],
 ['Query-Answer Match',9.2,'The page content closely matches the query (primary/fan-out)'],
 ['Intent-Format Match',9.0,'The page type matches the intent of the query, e.g., listicles for “best” queries'],
 ['Topic Cluster Ranking',8.9,'The degree that the site ranks for multiple queries (primary + fan-out)'],
 ['Answer Near the Top',8.8,'Important content placed near the top of the page is more likely to be cited'],
 ['AI-ready Structure',8.6,'Content is formatted so that AI can easily extract and understand information'],
 ['Factually Specific',8.3,'Pages and passages that showcase specific, verifiable facts'],
 ['Explicit Phrasing',8.1,'Specific claims over vague statements'],
 ['Cites Sources',8.0,'Facts are backed up with referenced sources'],
 ['Self-Contained Passages',8.0,'Important statements can stand alone without additional context'],
 ['Content Visibility',7.6,'Important information is in visible HTML text, not hidden'],
 ['Freshness',7.0,'How current the information is'],
 ['Brand / Entity Trust',6.8,'How much the AI engine knows about and trusts the brand/website'],
 ['Length',6.7,'The length, in word count, of the content'],
 ['Language',6.3,'The language of the content'],
 ['Entity Consistency',5.8,'The use of consistent names for products, brands, people, etc.'],
 ['Structured Data',5.6,'Page contains schema to identify entities and support content'],
 ['Known Source',5.4,'The URL is already known to the AI engine via its training data'],
 ['Domain Authority',5.0,'A link-based measure of website popularity'],
 ['LLMs.txt',2.0,'The website hosts an LLMs.txt file for AI engines']];
const cu=(v,t,t0,dec=0,dur=.9)=>(v*eio(pr(t,t0,dur))).toFixed(dec);
function src(s,px,py,a=1,al='left'){text('Source: '+s,px,py,22,K.sub,{w:600,a,al,max:3000})}
// factor header: rank + name, score bar, definition
function factor(i,t){const [n,sc,def]=F[i];const k=eo(pr(t,.05,.4));
  x.save();x.globalAlpha*=k;x.translate(0,(1-k)*24);rr(90,395,72,72,20,BLUE);text(String(i),126,432,40,'#fff',{al:'center',w:800});text(n,186,432,58,K.ink,{w:800,max:3000});x.restore();
  const b=eio(pr(t,.3,.9));text('Score',90,518,24,K.sub,{w:800,a:k});rr(180,506,640,24,12,'#e5e7eb');const scol=sc>=8?BLUE:sc>=5.5?AMB:RED;rr(180,506,640*sc/10*b,24,12,scol);text((sc*b).toFixed(1)+' / 10',990,519,30,scol,{al:'right',w:800,a:k});
  const d=eo(pr(t,.45,.45));if(d>0){const DL=wrap(def,27,700,840),bh=70+DL.length*34;x.save();x.globalAlpha*=d;rr(90,560,900,bh,20,'#fff',null,0,true);rr(90,560,8,bh,4,BLUE);text('DEFINITION',122,592,18,BLUE,{w:800,ls:2});
    DL.forEach((l,j)=>text(l,122,632+j*34,27,K.ink,{w:700,max:3000}));x.restore()}}
function page(cx,cy,w,h,a=1,o={}){if(a<=0)return;x.save();x.globalAlpha*=a;rr(cx-w/2,cy-h/2,w,h,18,'#fff',o.col??K.line,o.col?4:2,true);rr(cx-w/2,cy-h/2,w,34,[18,18,0,0],'#f1f5f9');
  [0,1,2].forEach(j=>{x.beginPath();x.arc(cx-w/2+22+j*18,cy-h/2+17,5,0,7);x.fillStyle=['#f87171','#fbbf24','#34d399'][j];x.fill()});
  if(o.title)text(o.title,cx-w/2+24,cy-h/2+64,o.ts??24,K.ink,{w:800,max:w-40});const n=o.lines??4;for(let j=0;j<n;j++)skel(cx-w/2+24,cy-h/2+(o.title?96:60)+j*30,(w-48)*(j%3===2?.6:.92),12,1,o.lineCol?.(j)??'#e5e7eb');x.restore()}
function botChip(n,cx,cy,col,a,ok){if(a<=0)return;x.save();x.globalAlpha*=a;x.translate(cx,cy);rr(-140,-34,280,68,34,'#fff',col,3,true);
  x.fillStyle=col;rr(-120,-16,34,30,8,col);x.fillStyle='#fff';x.beginPath();x.arc(-109,-1,4,0,7);x.arc(-97,-1,4,0,7);x.fill();text(n,-74,1,24,K.ink,{w:800,max:3000});x.restore()}


function arrow(x1,y1,x2,y2,col,p=1,lw=5){if(p<=0)return;const ex=lerp(x1,x2,p),ey=lerp(y1,y2,p),an=Math.atan2(y2-y1,x2-x1);x.save();x.strokeStyle=col;x.fillStyle=col;x.lineWidth=lw;x.lineCap='round';
  x.beginPath();x.moveTo(x1,y1);x.lineTo(ex,ey);x.stroke();x.translate(ex,ey);x.rotate(an);x.beginPath();x.moveTo(4,0);x.lineTo(-14,-10);x.lineTo(-14,10);x.closePath();x.fill();x.restore()}
function lock(cx,cy,s,col){x.save();x.translate(cx,cy);x.scale(s,s);x.strokeStyle=col;x.lineWidth=7;x.beginPath();x.arc(0,-16,18,Math.PI,0);x.stroke();rr(-28,-16,56,44,10,col);x.restore()}
// vague (x) vs specific (check) statement cards
function compare(bad,good,t,tb,tg,goodFirst=0,labs=['VAGUE','SPECIFIC']){const cards=[[bad,tb,RED,'#fef2f2',0],[good,tg,GREEN,'#f0fdf4',1]];if(goodFirst)cards.reverse();let py=780;
  cards.forEach(([s,tt,col,bg,ok])=>{const L=wrap(s,34,700,740),h=Math.max(150,L.length*46+80),a=eo(pr(t,tt,.45));if(a>0){x.save();x.globalAlpha*=a;x.translate((1-a)*-40,0);
    rr(90,py,900,h,24,bg,col,3,true);text(labs[ok],130,py+38,18,col,{w:800,ls:2});L.forEach((l,j)=>text(l,130,py+86+j*46,34,K.ink,{w:ok?800:700,max:3000}));x.restore();
    if(ok)checkMark(940,py+44,26,pr(t,tt+.2,.35));else crossBadge(940,py+44,pr(t,tt+.2,.35),24)}py+=h+40})}
const SC=[
// 0 HOOK
t=>{const L=wrap('What are the AI citation ranking factors?',72,800,900);L.forEach((l,j)=>{const k=eo(pr(t,.05+j*.1,.4));text(l,90,440+j*84+(1-k)*24,72,K.ink,{a:k,w:800,max:3000})});
  const q='what makes AI cite a page?',sh=Math.floor(cl((t-.5)/1)*q.length),a=eo(pr(t,.3,.4));if(a>0){x.save();x.globalAlpha*=a;rr(90,700,900,180,30,'#fff',null,0,true);sparkle(134,748,16,BLUE);text('AI answer',164,749,24,K.sub,{w:700});
    rr(120,786,840,64,32,'#f1f5f9');text(q.slice(0,sh),150,819,28,K.ink,{w:600,max:3000});x.restore()}
  [['your-site.com',1],['other-site.com',0],['example.org',0]].forEach(([s,hi],j)=>srcChip(s,120+j*290,930,pr(t,1.6+j*.15,.4),hi));
  callout("LET'S BREAK IT DOWN",540,1150,pr(t,fw(0,'break',0,3)-.1,.4),BLUE)},
// 1 URL ACCESSIBILITY
t=>{factor(1,t);const tc=fw(1,'crawlers',0,6),tn=fw(1,'not',0,8.5),tt=fw(1,'training',0,3),tg=fw(1,'grounding',0,4);
  page(800,1060,300,380,eo(pr(t,.6,.4)),{title:'your-site.com',lines:6,col:t>tn+.6?GREEN:null});
  chip('Training',800,830,pr(t,tt-.1,.35),PURP,'#f3e8ff',24);chip('Grounding',800,1290,pr(t,tg-.1,.35),BLUE,K.blueS,24);
  const on=t>tc+.2&&t<tn+.3,open=eio(pr(t,tn+.1,.6));
  const w=eo(pr(t,tc,.4));if(w>0){x.save();x.globalAlpha*=w;rr(90,760,420,92,22,'#fff',ORG,3,true);text('Cloudflare',122,790,24,ORG,{w:800});text('Block AI bots',122,826,22,K.ink,{w:700});
    rr(400,786,82,42,21,open>.5?'#cbd5e1':RED);x.beginPath();x.arc(open>.5?421:461,807,16,0,7);x.fillStyle='#fff';x.fill();x.restore();
    if(on){x.save();x.globalAlpha*=w;rr(585,880,12,360,6,RED);x.restore()}}
  [['OAI-SearchBot',940],['GPTBot',1060],['Google-Extended',1180]].forEach(([n,y],j)=>{const a=eo(pr(t,tc-.2+j*.15,.4));botChip(n,lerp(240,380,open),y,BLUE,a);
    if(on&&a>.9)crossBadge(392,y-30,1,16);if(open>.95)checkMark(530,y-30,16,pr(t,tn+.7+j*.1,.3))})},
// 2 SEARCH RANK (Ahrefs 38%)
t=>{factor(2,t);const t38=fw(2,'38',0,4.5);const a=eo(pr(t,.6,.4));if(a>0){x.save();x.globalAlpha*=a;rr(90,740,420,700,24,'#fff',null,0,true);text('Google results',120,780,24,K.sub,{w:800});
    for(let j=0;j<10;j++){const py=820+j*60,hl=t>t38&&j<10;rr(120,py,360,46,12,hl?K.blueS:'#f8fafc',hl?BLUE:K.line,hl?2:1);text(String(j+1),144,py+24,22,hl?BLUE:K.sub,{al:'center',w:800});skel(170,py+18,240-(j%3)*40,10,1,hl?'#93c5fd':'#e5e7eb')}x.restore()}
  const k=back(pr(t,t38-.1,.5));if(k>0){x.save();x.translate(760,980);x.scale(k,k);text(cu(38,t,t38-.1)+'%',0,0,130,BLUE,{al:'center',w:800});x.restore();
    const l=eo(pr(t,t38+.2,.4));['of AI Overview citations','come from Google’s top 10'].forEach((s,j)=>text(s,760,1070+j*38,28,K.ink,{al:'center',w:700,a:l}));src('Ahrefs',760,1160,l,'center')}},
// 3 FAN-OUT RANK
t=>{factor(3,t);const tf=fw(3,'fan-out',0,1.5),tr=fw(3,'ranking',0,4);const a=eo(pr(t,.6,.4));
  if(a>0){x.save();x.globalAlpha*=a;rr(240,740,600,80,40,'#fff',BLUE,3,true);sparkle(280,780,14,BLUE);text('best running shoes',310,781,30,K.ink,{w:800});x.restore()}
  const Q=['best running shoes for flat feet','running shoes for beginners','best trail running shoes','how to choose running shoes','running shoes vs walking shoes'];
  Q.forEach((q,j)=>{const p=eio(pr(t,tf-.1+j*.15,.5)),py=900+j*110;if(p<=0)return;x.save();x.strokeStyle='#bfdbfe';x.lineWidth=4;x.beginPath();x.moveTo(540,820);x.lineTo(540,820+(py+30-820)*p);x.stroke();x.restore()});
  Q.forEach((q,j)=>{const p=eio(pr(t,tf-.1+j*.15,.5)),py=900+j*110;if(p<=0)return;x.save();x.globalAlpha*=p;const win=[0,1,3].includes(j)&&t>tr;rr(150,py,780,64,32,win?'#f0fdf4':'#fff',win?GREEN:K.line,win?3:2);glassIcon(186,py+32);text(q,214,py+33,26,K.ink,{w:700});
    if(win){text('You rank',840,py+33,22,GREEN,{al:'right',w:800});checkMark(895,py+32,16,pr(t,tr+j*.1,.3))}x.restore()});
  chip('More fan-out rankings = more citations',540,1460,pr(t,tr+.8,.4),GREEN,'#f0fdf4',26)},
// 4 PREVIEW CONTROL
t=>{factor(4,t);const tn=fw(4,'no-snippet',0,2),td=fw(4,['data','no-snippet'],0,3.5),tl=fw(4,'lower',0,7);const a=eo(pr(t,.6,.4));
  if(a>0){x.save();x.globalAlpha*=a;rr(90,740,900,160,20,K.ink);text('<meta name="robots" content="nosnippet">',120,795,26,t>tn-.1?'#fca5a5':'#e2e8f0',{w:500,mono:1,max:3000});
    text('<p data-nosnippet>…</p>',120,850,26,t>td-.1?'#fca5a5':'#e2e8f0',{w:500,mono:1,max:3000});x.restore()}
  const blur=eio(pr(t,tn,1.2));page(300,1150,400,440,eo(pr(t,.8,.4)),{title:'Your page',lines:8,lineCol:j=>j<Math.round(8*blur)?'#fecaca':'#cbd5e1'});
  if(blur>.3)text('Hidden from snippets',300,1398,22,RED,{al:'center',w:800,a:blur});
  const ab=eo(pr(t,1.2,.4));if(ab>0){x.save();x.globalAlpha*=ab;rr(560,930,430,440,24,'#fff',null,0,true);sparkle(600,974,14,BLUE);text('AI answer',628,975,24,K.sub,{w:800});
    const n=Math.max(0,4-Math.round(4*blur));for(let j=0;j<4;j++)skel(600,1020+j*40,350*(j<n?1:.4),14,1,j<n?'#93c5fd':'#f1f5f9');text(n?'Quotes your page':'Nothing to quote',775,1230,26,n?BLUE:RED,{al:'center',w:800});x.restore()}
  chip('Restricting text can lower AI visibility',540,1458,pr(t,tl-.2,.4),RED,K.redS,24)},
// 5 QUERY-ANSWER MATCH
t=>{factor(5,t);const tq=fw(5,'question',0,1.5),ta=fw(5,'answer',0,2.5),tt=fw(5,'titles',0,3.5);const W='clean white sneakers';
  const rows=[['Question','how to clean white sneakers',tq-.2,BLUE],['Your title','How to Clean White Sneakers (Step by Step)',tt-.2,GREEN],['Subheading','What You Need to Clean White Sneakers',tt+.3,GREEN],['AI answer','To clean white sneakers, mix warm water and…',ta-.2,PURP]];
  rows.forEach(([lab,s,tt0,col],j)=>{const a=eo(pr(t,tt0,.4)),py=750+j*170;if(a<=0)return;x.save();x.globalAlpha*=a;x.translate((1-a)*-40,0);rr(90,py,900,140,22,'#fff',null,0,true);rr(90,py,8,140,4,col);
    text(lab.toUpperCase(),124,py+36,18,col,{w:800,ls:2});font(30,700);const i=s.toLowerCase().indexOf(W);const pre=s.slice(0,i),mid=s.slice(i,i+W.length),post=s.slice(i+W.length);
    const x0=124,w1=x.measureText(pre).width;font(30,800);const w2=x.measureText(mid).width;if(t>tt+.6)hl(x0+w1-4,py+68,w2+8,40,eo(pr(t,tt+.6+j*.1,.4)));
    text(pre,x0,py+90,30,K.ink,{w:700,max:3000});text(mid,x0+w1,py+90,30,K.ink,{w:800,max:3000});text(post.replace(/^ /,'\u00a0'),x0+w1+w2,py+90,30,K.ink,{w:700,max:3000});x.restore()})},
// 6 INTENT-FORMAT MATCH
t=>{factor(6,t);const tl=fw(6,'Listicles',0,3),ts=fw(6,'step-by-step',0,5);
  [['best running shoes','Top 10 Running Shoes',tl,'list'],['how to clean sneakers','How to Clean Sneakers',ts,'steps']].forEach(([q,title,tt,kind],j)=>{const py=790+j*340,a=eo(pr(t,tt-.4,.45));if(a<=0)return;x.save();x.globalAlpha*=a;
    rr(90,py+90,380,76,38,'#fff',BLUE,3,true);glassIcon(130,py+128);text(q,152,py+129,26,K.ink,{w:800,max:3000});arrow(485,py+128,565,py+128,K.sub,eio(pr(t,tt-.2,.4)),4);
    const b=eo(pr(t,tt,.4));x.globalAlpha*=b;rr(590,py,400,290,22,'#fff',GREEN,3,true);text(title,616,py+40,26,K.ink,{w:800,max:3000});
    for(let r=0;r<4;r++){const ry=py+86+r*50;if(kind==='list'){x.beginPath();x.arc(640,ry,18,0,7);x.fillStyle=GREEN;x.fill();text(String(r+1),640,ry+1,20,'#fff',{al:'center',w:800});skel(674,ry-7,260-(r%2)*50,14,1,'#d1fae5')}else{rr(616,ry-18,110,36,18,'#dcfce7');text('Step '+(r+1),671,ry,20,GREEN,{al:'center',w:800});skel(742,ry-7,200-(r%2)*40,14,1,'#e5e7eb')}}
    text(kind==='list'?'Listicle':'Step-by-step guide',790,py+318,24,GREEN,{al:'center',w:800});x.restore()})},
// 7 TOPIC CLUSTER RANKING
t=>{factor(7,t);const tr=fw(7,'ranks',0,2),tc=fw(7,'cited',0,4);const C=[540,1110];
  const hub=back(pr(t,.6,.5));if(hub>0){x.save();x.translate(C[0],C[1]);x.scale(hub,hub);x.beginPath();x.arc(0,0,105,0,7);x.fillStyle=BLUE;x.fill();text('Running',0,-16,30,'#fff',{al:'center',w:800});text('shoes',0,20,30,'#fff',{al:'center',w:800});x.restore()}
  const Q=['for flat feet','for beginners','trail shoes','best brands','how to choose','vs walking shoes','for wide feet','size guide'],win=[0,1,2,4,5,7];
  Q.forEach((q,i)=>{const an=-Math.PI/2+i*Math.PI*2/8,qx=C[0]+Math.cos(an)*335,qy=C[1]+Math.sin(an)*300,a=eo(pr(t,.9+i*.08,.35));if(a<=0)return;const on=win.includes(i)&&t>tr+i*.06;
    x.save();x.globalAlpha*=a;x.strokeStyle=on?'#86efac':'#e2e8f0';x.lineWidth=3;x.beginPath();x.moveTo(C[0]+Math.cos(an)*110,C[1]+Math.sin(an)*110);x.lineTo(qx-Math.cos(an)*60,qy-Math.sin(an)*30);x.stroke();
    font(22,800);const w=x.measureText(q).width+44;rr(qx-w/2,qy-30,w,60,30,on?'#f0fdf4':'#fff',on?GREEN:K.line,on?3:2);text(q,qx,qy+1,22,on?GREEN:K.ink,{al:'center',w:800,max:3000});x.restore()});
  chip('More rankings, more chances to be cited',540,1475,pr(t,tc-.3,.4),GREEN,'#f0fdf4',26)},
// 8 ANSWER NEAR THE TOP
t=>{factor(8,t);const tg=fw(8,'Gemini',0,2),tt=fw(8,'top',0,5);const a=eo(pr(t,.6,.4));if(a<=0)return;x.save();x.globalAlpha*=a;
  rr(150,740,460,740,22,'#fff',null,0,true);text('Your page',180,780,24,K.sub,{w:800});const rd=eio(pr(t,tg,.8));
  for(let j=0;j<14;j++){const py=815+j*46,top=j<5;skel(180,py,400-(j%3)*70,16,1,top&&rd>0?'#86efac':'#e5e7eb')}
  if(rd>0){x.save();x.globalAlpha*=rd;rr(160,800,440,236,14,null,GREEN,3);x.setLineDash([10,8]);x.strokeStyle=RED;x.lineWidth=3;x.beginPath();x.moveTo(150,1052);x.lineTo(610,1052);x.stroke();x.restore();
    text('Retrieval limit',600,1078,22,RED,{al:'right',w:800,a:rd});text('May never be read',380,1440,24,K.sub,{al:'center',w:800,a:rd})}
  x.restore();chip('Gemini',820,900,pr(t,tg-.1,.4),BLUE,K.blueS,30);arrow(730,905,620,905,BLUE,eio(pr(t,tg+.2,.4)),5);
  chip('Put key content here ↑',820,1000,pr(t,tt-.2,.4),GREEN,'#f0fdf4',24)},
// 9 AI-READY STRUCTURE
t=>{factor(9,t);const ts=fw(9,'sections',0,1.5),th=fw(9,'headings',0,3.5),te=fw(9,'extract',0,6);
  const a=eo(pr(t,.6,.4));if(a>0){x.save();x.globalAlpha*=a;rr(90,760,400,560,22,'#fff',null,0,true);text('Wall of text',120,800,24,RED,{w:800});for(let j=0;j<15;j++)skel(120,830+j*30,340-(j%4)*25,12,1,'#e5e7eb');x.restore()}
  arrow(505,1040,575,1040,K.sub,eio(pr(t,th-.4,.4)),5);
  const b=eo(pr(t,th-.2,.45));if(b>0){x.save();x.globalAlpha*=b;rr(590,760,400,560,22,'#fff',GREEN,3,true);text('Structured',620,800,24,GREEN,{w:800});
    rr(620,830,220,22,6,'#1e293b');for(let j=0;j<2;j++)skel(620,870+j*28,330,12,1,'#e5e7eb');
    rr(620,950,200,22,6,'#1e293b');for(let j=0;j<3;j++){x.beginPath();x.arc(628,996+j*30,5,0,7);x.fillStyle=GREEN;x.fill();skel(644,990+j*30,300-j*40,12,1,'#e5e7eb')}
    rr(620,1100,180,22,6,'#1e293b');for(let r=0;r<3;r++)for(let c=0;c<3;c++)rr(620+c*112,1140+r*42,104,34,6,r?'#f1f5f9':'#dbeafe');x.restore()}
  const e=eo(pr(t,te-.3,.4));if(e>0){x.save();x.globalAlpha*=e;rr(606,940,368,140,14,null,BLUE,4);x.restore();chip('Easy to extract',790,1380,e,BLUE,K.blueS,26)}},
// 10 FACTUALLY SPECIFIC
t=>{factor(10,t);compare('Adults need a lot of protein','Experts recommend 0.8 grams of protein per kilogram of body weight.',t,fw(10,'Not',0,1.5)-.1,fw(10,'But',0,3)-.1)},
// 11 EXPLICIT PHRASING
t=>{factor(11,t);compare('Some people prefer magnesium glycinate, while others use citrate or threonate…','Magnesium glycinate is the best choice for sleep.',t,fw(11,'hedged',0,2)-.2,fw(11,'example',0,3)-.1,0,['HEDGED','DEFINITIVE'])},
// 12 CITES SOURCES
t=>{factor(12,t);const tb=fw(12,'backed',0,1),tj=fw(12,'justify',0,4);const a=eo(pr(t,tb-.2,.45));
  if(a>0){x.save();x.globalAlpha*=a;rr(90,760,900,170,22,'#fff',null,0,true);text('Experts recommend 0.8 grams of protein per',130,820,30,K.ink,{w:700});text('kilogram of body weight.',130,862,30,K.ink,{w:700});
    font(30,700);const w=x.measureText('kilogram of body weight.').width;rr(136+w,840,48,40,10,K.blueS,BLUE,2);text('[1]',160+w,861,20,BLUE,{al:'center',w:800});x.restore()}
  const s=eo(pr(t,tb+.6,.45));if(s>0){x.save();x.globalAlpha*=s;rr(90,960,900,90,18,'#f8fafc',BLUE,2);text('[1]  Source: referenced study',130,1006,26,BLUE,{w:800});x.restore()}
  const j=eo(pr(t,tj-.3,.45));if(j>0){x.save();x.globalAlpha*=j;rr(90,1090,900,300,24,'#fff',null,0,true);sparkle(134,1138,16,BLUE);text('AI answer',164,1139,24,K.sub,{w:800});
    for(let r=0;r<3;r++)skel(130,1190+r*40,780-(r===2?260:0),14,1,'#dbeafe');srcChip('your-site.com',130,1320,1,true);x.restore();checkMark(940,1340,22,pr(t,tj,.35))}},
// 13 SELF-CONTAINED PASSAGES
t=>{factor(13,t);compare('This ingredient has better evidence','Magnesium glycinate is supported by 137 scientific studies for heart health',t,fw(13,'Not',0,1.5)-.1,fw(13,'But',0,3.5)-.1,0,['NEEDS CONTEXT','STANDS ALONE'])},
// 14 CONTENT VISIBILITY
t=>{factor(14,t);const th=fw(14,'hidden',0,3),tv=fw(14,'visible',0,1);const a=eo(pr(t,.6,.4));if(a<=0)return;x.save();x.globalAlpha*=a;
  [['Hidden',90,RED],['Visible HTML text',560,GREEN]].forEach(([n,px,col],c)=>{rr(px,760,430,560,22,'#fff',col,3,true);text(n,px+30,800,24,col,{w:800});
    ['Overview','Specs','FAQ'].forEach((tb,k)=>{rr(px+30+k*124,830,116,48,12,k===0?'#eef2ff':'#f8fafc',K.line,2);text(tb,px+88+k*124,855,20,K.ink,{al:'center',w:700})});
    if(!c){rr(px+30,900,370,280,14,'#f8fafc');x.save();x.setLineDash([8,8]);rr(px+30,900,370,280,14,null,'#cbd5e1',2);x.restore();lock(px+215,1020,1.2,K.mute);text('Loads with JavaScript',px+215,1110,22,K.sub,{al:'center',w:700})}
    else{for(let j=0;j<7;j++)skel(px+30,910+j*38,360-(j%3)*50,14,1,'#bbf7d0')}});x.restore();
  botChip('AI crawler',305,1400,BLUE,eo(pr(t,th-.3,.4)));if(t>th)crossBadge(430,1370,pr(t,th,.35),18);botChip('AI crawler',775,1400,BLUE,eo(pr(t,th-.3,.4)));if(t>th)checkMark(905,1372,16,pr(t,th+.2,.35))},
// 15 FRESHNESS
t=>{factor(15,t);const ts=fw(15,'sports',0,3),tb=fw(15,'British',0,5);
  [['A recent sports match','Needs fresh data','Updated today',ts,GREEN],['A British history question','Freshness matters less','Published 2019',tb,K.sub]].forEach(([q,need,tag,tt,col],j)=>{const a=eo(pr(t,tt-.3,.45)),py=770+j*350;if(a<=0)return;
    x.save();x.globalAlpha*=a;x.translate((1-a)*-40,0);rr(90,py,900,300,24,'#fff',col,3,true);text(q,130,py+60,34,K.ink,{w:800});text(need,130,py+120,28,col,{w:800});
    page(780,py+208,280,150,1,{lines:3});chip(tag,780,py+82,1,col,j?'#f8fafc':'#f0fdf4',22);x.restore()})},
// 16 BRAND / ENTITY TRUST
t=>{factor(16,t);const tm=fw(16,'Mayo',0,3);const a=eo(pr(t,.6,.4));if(a>0){x.save();x.globalAlpha*=a;rr(140,760,800,90,45,'#fff',BLUE,3,true);sparkle(186,805,16,BLUE);text('A health question',214,806,30,K.ink,{w:800});x.restore()}
  [['Mayo Clinic','Known & trusted',GREEN,1],['Anonymous health blog','Unknown source',K.sub,0]].forEach(([n,sub,col,ok],j)=>{const b=eo(pr(t,tm-.2+j*.4,.45)),px=90+j*470;if(b<=0)return;x.save();x.globalAlpha*=b;
    rr(px,920,430,400,24,'#fff',col,ok?4:2,true);x.beginPath();x.arc(px+215,1050,70,0,7);x.fillStyle=ok?'#dcfce7':'#f1f5f9';x.fill();text(ok?'✓':'?',px+215,1052,70,col,{al:'center',w:800});
    text(n,px+215,1180,30,K.ink,{al:'center',w:800,max:3000});text(sub,px+215,1225,24,col,{al:'center',w:700});x.restore()});
  chip('AI cites sources it trusts',540,1410,pr(t,tm+1.2,.4),GREEN,'#f0fdf4',26)},
// 17 LENGTH
t=>{factor(17,t);const ti=fw(17,'inconsistent',0,3);const a=eo(pr(t,.6,.4));if(a<=0)return;x.save();x.globalAlpha*=a;
  [['Short',180,160],['Medium',260,420],['Long',360,680]].forEach(([n,h,px],j)=>{const g=eio(pr(t,.8+j*.2,.6));rr(px+60,1360-h*g,180,h*g,16,'#fff',BLUE,3,true);for(let r=0;r<Math.floor(h*g/40);r++)skel(px+80,1380-h*g+r*40,140,10,1,'#dbeafe');text(n,px+150,1400,26,K.ink,{al:'center',w:800})});
  x.restore();const s=pr(t,ti-.2,.5);if(s>0)stamp('MIXED RESULTS',700,860,s,AMB,-.08,40)},
// 18 LANGUAGE
t=>{factor(18,t);const tf=fw(18,'French',0,4),tc=fw(18,'citations',0,6);const a=eo(pr(t,tf-1.1,.45));if(a>0){x.save();x.globalAlpha*=a;rr(90,760,900,170,26,'#fff',BLUE,3,true);
    rr(120,790,90,44,22,BLUE);text('FR',165,812,24,'#fff',{al:'center',w:800});text('Asked in France',230,813,24,K.sub,{w:700});text('Quelles sont les meilleures chaussures de course ?',120,880,28,K.ink,{w:700,max:3000});x.restore()}
  ['site-a.fr','site-b.fr','site-c.fr'].forEach((d,j)=>{const b=eo(pr(t,tc-.2+j*.15,.4));if(b<=0)return;x.save();x.globalAlpha*=b;rr(140+j*280,1010,240,200,22,'#fff',GREEN,3,true);rr(200+j*280,1050,120,40,20,GREEN);text('FR',260+j*280,1071,22,'#fff',{al:'center',w:800});text(d,260+j*280,1150,26,K.ink,{al:'center',w:800});x.restore()});
  chip('Same language, more likely cited',540,1310,pr(t,tc+.6,.4),GREEN,'#f0fdf4',26)},
// 19 ENTITY CONSISTENCY
t=>{factor(19,t);compare('Zyppy makes SEO software. My software helps marketers rank.','Zyppy makes SEO software which helps marketers rank.',t,fw(19,'not',0,3)-.1,fw(19,'Zyppy',0,2)-.1,1,['INCONSISTENT','CONSISTENT'])},
// 20 STRUCTURED DATA
t=>{factor(20,t);const td=fw(20,'debated',0,1),tl=fw(20,'positive',0,4);const a=eo(pr(t,.6,.4));
  if(a>0){x.save();x.globalAlpha*=a;rr(90,760,900,330,22,K.ink);['<script type="application/ld+json">','{ "@type": "Product",','  "name": "Trail Runner 2",','  "brand": "Brand A" }','<\/script>'].forEach((l,j)=>text(l,124,812+j*56,28,j===0||j===4?'#93c5fd':'#e2e8f0',{w:500,mono:1,max:3000}));x.restore()}
  chip('Debated',300,1160,pr(t,td-.1,.4),K.sub,'#f8fafc',28);chip('Small but consistent + link',700,1160,pr(t,tl-.2,.4),GREEN,'#f0fdf4',28)},
// 21 KNOWN SOURCE
t=>{factor(21,t);const tt=fw(21,'training',0,2),tn=fw(21,'longer',0,6);const a=eo(pr(t,tt-.3,.45));
  if(a>0){x.save();x.globalAlpha*=a;rr(90,770,420,250,120,'#f3e8ff',PURP,3);text('AI training data',300,830,26,PURP,{al:'center',w:800});rr(130,880,340,60,30,'#fff',PURP,2);text('example.com/old-page',300,911,22,K.ink,{al:'center',w:700,mono:1});x.restore()}
  const c=eo(pr(t,tt+.8,.45));if(c>0){x.save();x.globalAlpha*=c;rr(570,770,420,250,24,'#fff',null,0,true);sparkle(610,814,14,BLUE);text('AI answer',638,815,24,K.sub,{w:800});for(let r=0;r<2;r++)skel(610,860+r*36,320,12,1,'#dbeafe');srcChip('example.com/old-page',610,950,1,true);x.restore()}
  arrow(515,895,565,895,K.sub,c,4);const n=eo(pr(t,tn-.4,.45));if(n>0){x.save();x.globalAlpha*=n;rr(290,1090,500,320,24,'#fff',RED,3,true);text('404',540,1210,96,RED,{al:'center',w:800});text('Page not found',540,1300,30,K.ink,{al:'center',w:800});x.restore()}},
// 22 DOMAIN AUTHORITY
t=>{factor(22,t);const tw=fw(22,'weak',0,4);const a=eo(pr(t,.6,.4));if(a<=0)return;x.save();x.globalAlpha*=a;
  const v=eio(pr(t,.8,1.2));x.lineWidth=28;x.lineCap='round';x.strokeStyle='#e5e7eb';x.beginPath();x.arc(320,1180,200,Math.PI,0);x.stroke();x.strokeStyle=BLUE;x.beginPath();x.arc(320,1180,200,Math.PI,Math.PI+Math.PI*.9*v);x.stroke();
  text(String(Math.round(90*v)),320,1150,80,BLUE,{al:'center',w:800});text('Domain Authority',320,1230,26,K.sub,{al:'center',w:800});
  rr(640,1060,320,200,24,'#fff',null,0,true);text('AI citations',800,1120,28,K.ink,{al:'center',w:800});text('?',800,1200,60,K.mute,{al:'center',w:800});
  x.save();x.setLineDash([8,10]);x.strokeStyle=K.mute;x.lineWidth=4;x.beginPath();x.moveTo(530,1160);x.lineTo(630,1160);x.stroke();x.restore();x.restore();
  chip('Often a weak relationship',540,1390,pr(t,tw-.2,.4),AMB,'#fffbeb',28)},
// 23 LLMS.TXT
t=>{factor(23,t);const te=fw(23,'evidence',0,1.5);const a=eo(pr(t,.6,.4));if(a>0){x.save();x.globalAlpha*=a;rr(330,780,420,540,24,'#fff',K.line,2,true);rr(330,780,420,90,[24,24,0,0],'#f1f5f9');text('llms.txt',540,826,34,K.ink,{al:'center',w:800,mono:1});
    for(let j=0;j<8;j++)skel(370,910+j*46,340-(j%3)*60,14,1,'#e5e7eb');x.restore()}stamp('NO CREDIBLE EVIDENCE',540,1050,pr(t,te-.2,.5),RED,-.1,44)},
// 24 TAKEAWAY
t=>{const L=wrap('So what matters most?',72,800,900);L.forEach((l,j)=>{const k=eo(pr(t,.05+j*.1,.4));text(l,90,440+j*84+(1-k)*24,72,K.ink,{a:k,w:800,max:3000})});
  const ts=fw(24,'SEO',0,1.5);const b=eo(pr(t,ts-.3,.45));if(b>0){x.save();x.globalAlpha*=b;rr(90,560,900,110,30,K.ink);text('Most factors are traditional SEO',540,616,38,'#fff',{al:'center',w:800});x.restore()}
  [['Relevance','relevance',BLUE],['Trust','trust',GREEN],['Topical authority','topical',PURP],['Extractability','extractability',AMB]].forEach(([n,w,col],j)=>{const tt=fw(24,w,0,3+j*.6),k=back(pr(t,tt-.15,.45)),px=90+(j%2)*460,py=730+Math.floor(j/2)*300;if(k<=0)return;
    x.save();x.translate(px+215,py+125);x.scale(k,k);rr(-215,-125,430,250,28,'#fff',col,4,true);text(n,0,0,36,col,{al:'center',w:800});x.restore()})},
// 25 OUTRO
t=>{const k=eo(pr(t,0,.35));x.save();x.globalAlpha*=k;const b=back(pr(t,0,.45));x.save();x.translate(540,820);x.scale(b,b);x.beginPath();x.arc(0,0,170,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=8;x.strokeStyle=K.blue;x.stroke();
  x.save();x.beginPath();x.arc(0,0,164,0,7);x.clip();const im=IMG.me;if(im&&im.width)x.drawImage(im,-164,-164,328,328);x.restore();x.restore();
  text('Zakariya',540,1080,72,K.ink,{al:'center',w:800});text('SEO & GEO',540,1150,32,K.sub,{al:'center',w:700});
  callout('FOLLOW FOR MORE SEO & GEO EXPLAINERS',540,1290,pr(t,.3,.35),K.blue);x.restore()},
];
function glassIcon(cx,cy){x.save();x.strokeStyle=K.sub;x.lineWidth=3;x.beginPath();x.arc(cx-3,cy-3,9,0,7);x.stroke();x.beginPath();x.moveTo(cx+4,cy+4);x.lineTo(cx+11,cy+11);x.stroke();x.restore()}
const endCard=(si,lt)=>si===LAST;
function chromeTop(si,lt){if(endCard(si,lt))return;tagPill('AI CITATION FACTORS',90,330,1,BLUE);
  if(si>=1&&si<=23){text(si+' / 23',990,330,30,BLUE,{al:'right',w:800});rr(760,356,230,6,3,'#e5e7eb');rr(760,356,230*si/23,6,3,BLUE)}}

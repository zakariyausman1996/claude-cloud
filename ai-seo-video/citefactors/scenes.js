// ---------- AI citation ranking factors (Cyrus Shepard's AI Citation Checklist) ----------
const LAST=S.length-1,BLUE=K.blue,GREEN=K.green,AMB=K.amber,PURP='#7c3aed',RED=K.red,ORG='#f38020';
function fw(i,w,n=0,fb=0){const ws=Array.isArray(w)?w:[w];for(const q of ws){const m=S[i].words.filter(o=>o.w.toLowerCase().replace(/[^a-z0-9.'-]/g,'')===q.toLowerCase());if(m[n]||m[0])return (m[n]||m[0]).t-S[i].start}return fb}
const NOSLIDE={};
const F=[null,
 ['URL Accessibility',9.5,'Page is available and crawlable during training/grounding'],
 ['Search Rank',9.4,'How the URL ranks for the exact query'],
 ['Fan-out Rank',9.3,'How the URL ranks for related fan-out queries'],
 ['Preview Control',9.2,'Preview controls, such as “nosnippet,” can influence visibility'],
 ['Query-Answer Match',9.2,'The page content closely matches the query (primary/fan-out)']];
const cu=(v,t,t0,dec=0,dur=.9)=>(v*eio(pr(t,t0,dur))).toFixed(dec);
function src(s,px,py,a=1,al='left'){text('Source: '+s,px,py,22,K.sub,{w:600,a,al,max:3000})}
// factor header: rank + name, score bar, definition
function factor(i,t){const [n,sc,def]=F[i];const k=eo(pr(t,.05,.4));
  x.save();x.globalAlpha*=k;x.translate(0,(1-k)*24);rr(90,395,72,72,20,BLUE);text(String(i),126,432,40,'#fff',{al:'center',w:800});text(n,186,432,58,K.ink,{w:800,max:3000});x.restore();
  const b=eio(pr(t,.3,.9));text('Score',90,518,24,K.sub,{w:800,a:k});rr(180,506,640,24,12,'#e5e7eb');rr(180,506,640*sc/10*b,24,12,BLUE);text((sc*b).toFixed(1)+' / 10',990,519,30,BLUE,{al:'right',w:800,a:k});
  const d=eo(pr(t,.45,.45));if(d>0){x.save();x.globalAlpha*=d;rr(90,560,900,110,20,'#fff',null,0,true);rr(90,560,8,110,4,BLUE);text('DEFINITION',122,592,18,BLUE,{w:800,ls:2});
    text(def,122,632,27,K.ink,{w:700,max:840});x.restore()}}
function page(cx,cy,w,h,a=1,o={}){if(a<=0)return;x.save();x.globalAlpha*=a;rr(cx-w/2,cy-h/2,w,h,18,'#fff',o.col??K.line,o.col?4:2,true);rr(cx-w/2,cy-h/2,w,34,[18,18,0,0],'#f1f5f9');
  [0,1,2].forEach(j=>{x.beginPath();x.arc(cx-w/2+22+j*18,cy-h/2+17,5,0,7);x.fillStyle=['#f87171','#fbbf24','#34d399'][j];x.fill()});
  if(o.title)text(o.title,cx-w/2+24,cy-h/2+64,o.ts??24,K.ink,{w:800,max:w-40});const n=o.lines??4;for(let j=0;j<n;j++)skel(cx-w/2+24,cy-h/2+(o.title?96:60)+j*30,(w-48)*(j%3===2?.6:.92),12,1,o.lineCol?.(j)??'#e5e7eb');x.restore()}
function botChip(n,cx,cy,col,a,ok){if(a<=0)return;x.save();x.globalAlpha*=a;x.translate(cx,cy);rr(-140,-34,280,68,34,'#fff',col,3,true);
  x.fillStyle=col;rr(-120,-16,34,30,8,col);x.fillStyle='#fff';x.beginPath();x.arc(-109,-1,4,0,7);x.arc(-97,-1,4,0,7);x.fill();text(n,-74,1,24,K.ink,{w:800,max:3000});x.restore()}

const SC=[
// 0 HOOK
t=>{const L=wrap('What are the AI citation ranking factors?',72,800,900);L.forEach((l,j)=>{const k=eo(pr(t,.05+j*.1,.4));text(l,90,440+j*84+(1-k)*24,72,K.ink,{a:k,w:800,max:3000})});
  const q='what gets a page cited by AI?',sh=Math.floor(cl((t-.5)/1)*q.length),a=eo(pr(t,.3,.4));if(a>0){x.save();x.globalAlpha*=a;rr(90,700,900,180,30,'#fff',null,0,true);sparkle(134,748,16,BLUE);text('AI answer',164,749,24,K.sub,{w:700});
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
  Q.forEach((q,j)=>{const p=eio(pr(t,tf-.1+j*.15,.5)),py=900+j*110;if(p<=0)return;x.save();x.strokeStyle='#bfdbfe';x.lineWidth=4;x.beginPath();x.moveTo(540,820);x.lineTo(540,820+(py+30-820)*p);x.stroke();x.restore();
    x.save();x.globalAlpha*=p;const win=[0,1,3].includes(j)&&t>tr;rr(150,py,780,64,32,win?'#f0fdf4':'#fff',win?GREEN:K.line,win?3:2);glassIcon(186,py+32);text(q,214,py+33,26,K.ink,{w:700});
    if(win){text('You rank',840,py+33,22,GREEN,{al:'right',w:800});checkMark(895,py+32,16,pr(t,tr+j*.1,.3))}x.restore()});
  chip('More fan-out rankings = more citations',540,1460,pr(t,tr+.8,.4),GREEN,'#f0fdf4',26)},
// 4 PREVIEW CONTROL
t=>{factor(4,t);const tn=fw(4,'no-snippet',0,2),td=fw(4,['data','no-snippet'],0,3.5),tl=fw(4,'lower',0,7);const a=eo(pr(t,.6,.4));
  if(a>0){x.save();x.globalAlpha*=a;rr(90,740,900,160,20,K.ink);text('<meta name="robots" content="nosnippet">',120,795,26,t>tn-.1?'#fca5a5':'#e2e8f0',{w:500,mono:1,max:3000});
    text('<p data-nosnippet>…</p>',120,850,26,t>td-.1?'#fca5a5':'#e2e8f0',{w:500,mono:1,max:3000});x.restore()}
  const blur=eio(pr(t,tn,1.2));page(300,1180,400,440,eo(pr(t,.8,.4)),{title:'Your page',lines:8,lineCol:j=>j<Math.round(8*blur)?'#fecaca':'#cbd5e1'});
  if(blur>.3)text('Hidden from snippets',300,1428,22,RED,{al:'center',w:800,a:blur});
  const ab=eo(pr(t,1.2,.4));if(ab>0){x.save();x.globalAlpha*=ab;rr(560,960,430,440,24,'#fff',null,0,true);sparkle(600,1004,14,BLUE);text('AI answer',628,1005,24,K.sub,{w:800});
    const n=Math.max(0,4-Math.round(4*blur));for(let j=0;j<4;j++)skel(600,1050+j*40,350*(j<n?1:.4),14,1,j<n?'#93c5fd':'#f1f5f9');text(n?'Quotes your page':'Nothing to quote',775,1260,26,n?BLUE:RED,{al:'center',w:800});x.restore()}
  chip('Restricting text can lower AI visibility',540,1492,pr(t,tl-.2,.4),RED,K.redS,24)},
// 5 QUERY-ANSWER MATCH
t=>{factor(5,t);const tq=fw(5,'question',0,1.5),ta=fw(5,'answer',0,2.5),tt=fw(5,'titles',0,3.5);const W='clean white sneakers';
  const rows=[['Question','how to clean white sneakers',tq-.2,BLUE],['Your title','How to Clean White Sneakers (Step by Step)',tt-.2,GREEN],['Subheading','What You Need to Clean White Sneakers',tt+.3,GREEN],['AI answer','To clean white sneakers, mix warm water and…',ta-.2,PURP]];
  rows.forEach(([lab,s,tt0,col],j)=>{const a=eo(pr(t,tt0,.4)),py=750+j*170;if(a<=0)return;x.save();x.globalAlpha*=a;x.translate((1-a)*-40,0);rr(90,py,900,140,22,'#fff',null,0,true);rr(90,py,8,140,4,col);
    text(lab.toUpperCase(),124,py+36,18,col,{w:800,ls:2});font(30,700);const i=s.toLowerCase().indexOf(W);const pre=s.slice(0,i),mid=s.slice(i,i+W.length),post=s.slice(i+W.length);
    const x0=124,w1=x.measureText(pre).width;font(30,800);const w2=x.measureText(mid).width;if(t>tt+.6)hl(x0+w1-4,py+68,w2+8,40,eo(pr(t,tt+.6+j*.1,.4)));
    text(pre,x0,py+90,30,K.ink,{w:700,max:3000});text(mid,x0+w1,py+90,30,K.ink,{w:800,max:3000});text(post,x0+w1+w2,py+90,30,K.ink,{w:700,max:3000});x.restore()})},
// 6 OUTRO
t=>{const k=eo(pr(t,0,.35));x.save();x.globalAlpha*=k;const b=back(pr(t,0,.45));x.save();x.translate(540,820);x.scale(b,b);x.beginPath();x.arc(0,0,170,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=8;x.strokeStyle=K.blue;x.stroke();
  x.save();x.beginPath();x.arc(0,0,164,0,7);x.clip();const im=IMG.me;if(im&&im.width)x.drawImage(im,-164,-164,328,328);x.restore();x.restore();
  text('Zakariya',540,1080,72,K.ink,{al:'center',w:800});text('SEO & GEO',540,1150,32,K.sub,{al:'center',w:700});
  callout('FOLLOW FOR MORE SEO & GEO EXPLAINERS',540,1290,pr(t,.3,.35),K.blue);x.restore()},
];
function glassIcon(cx,cy){x.save();x.strokeStyle=K.sub;x.lineWidth=3;x.beginPath();x.arc(cx-3,cy-3,9,0,7);x.stroke();x.beginPath();x.moveTo(cx+4,cy+4);x.lineTo(cx+11,cy+11);x.stroke();x.restore()}
const endCard=(si,lt)=>si===LAST;
function chromeTop(si,lt){if(endCard(si,lt))return;tagPill('AI CITATION FACTORS',90,330,1,BLUE);
  const n=S.length-1;for(let i=0;i<n;i++){const px=990-(n-i)*44+8,f=si>i?1:si<i?0:cl(lt/S[si].dur);rr(px,324,36,8,4,'#d1d5db');if(f>0)rr(px,324,36*f,8,4,BLUE)}}

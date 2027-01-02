/* 점괘 글을 고친 뒤 실제 Haiku 답을 여러 개 받아 읽어 본다. 저장소 폴더에서 node tools/taste.cjs. Claude Code에 로그인된 컴퓨터에서만 되고 API 키는 쓰지 않는다. */
const W=process.cwd()+'/web/',F=require(W+'fortune.js'),L=require(W+'words.js'),{execFile}=require('child_process'),HERE=require('fs').mkdtempSync(require('os').tmpdir()+'/taste-'); // 개인 설정(늘 한국어로 답하기 등)이 섞이지 않게 빈 폴더에서 부른다
const D=(part)=>({m:1,d:2,week:L.t.day.week[6],off:true,part,last:''});
const list=[['ko','all',2],['ko','all',12],['ko','love',3],['ko','love',5],['ko','money',9],['ko','money',1],['ko','health',1],['ko','health',8],['ko','all',0,2],['ko','love',7,3],['en','all',4],['ja','love',5],['zh-Hans','money',6],['zh-Hant','health',10]];
const jobs=list.map(([l,id,tone,part],i)=>{L.use(l);const v=.2+i*.03,r={seed:7919*(i+3),girth:6.283,wax:{left:v,front:v,back:v,leftSide:v,rightSide:v,top:v+.1,bottom:v-.1},pieces:{total:90+i*20,tiny:40,stuck:10,largestFallen:.05},crack:{longest:{length:1+i*.2,bend:1.1+i*.1,angleDeg:i*45}}};
const day=part===undefined?null:D(part);return{l,id,tone,day,text:F.prompt(r,{id:'sheep',name:'적양'},{topic:F.topicOf(id),tone,day})}});
const one=j=>new Promise(ok=>{const c=execFile('claude',['-p','--model','claude-haiku-5-5','--system-prompt','JSON만 답해.','--tools','','--setting-sources','project'],{cwd:HERE,encoding:'utf8',timeout:180000,env:{...process.env,MAX_THINKING_TOKENS:'0'}},(e,o)=>ok(e?'실패 '+e.message.slice(0,200):o));c.stdin.end(j.text)});
(async()=>{const out=[];let n=0;await Promise.all([1,2,3,4].map(async()=>{while(n<jobs.length){const i=n++;out[i]=await one(jobs[i])}}));
jobs.forEach((j,i)=>{L.use(j.l);let k='통과';try{F.check(out[i],null,3,false,!!j.day)}catch(e){k='걸림 '+(e.why||e.code)}console.log('##',j.l,j.id,j.tone,j.day?'오늘':'2027',k,'\n'+out[i].trim()+'\n')})})();

// 간체 언어 파일을 번체(대만 말투)로 바꾼다: node hant.js   글자는 opencc가 바꾸고, 아래 표로 대만과 홍콩에서 쓰는 말과 말장난을 고친다. zh-Hans.js를 고치면 다시 돌린다.
const fs=require('fs'),O=require('opencc-js'),L=__dirname+'/../web/lang/';let s=O.Converter({from:'cn',to:'twp'})(fs.readFileSync(L+'zh-Hans.js','utf8'));const miss=[];
const r=(a,b)=>{if(!s.includes(a))miss.push(a);s=s.split(a).join(b);};
const SW=process.argv[2]==='show';if(SW){console.log(s);process.exit();}
module.exports={r,miss};
const T=JSON.parse(fs.readFileSync(__dirname+'/hant.json','utf8'));for(const [a,b] of T)r(a,b);
fs.writeFileSync(L+'zh-Hant.js',s);console.log('번체 파일 만듦',s.length,'못 찾은 것',miss);

import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
let m,G;
const E=c=>({e:c}),DV=E('#DIV/0!'),VL=E('#VALUE!'),RF=E('#REF!'),NA=E('#N/A'),NM=E('#NUM!'),NP=E('#NAME?');
const K=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const D=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const N=v=>v?.e?v:typeof v!='string'?+v:(m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v))?(m[2]?m[1]/100:+m[1]):VL;
const S=v=>typeof v=='string'?v:v?.e?v:v==null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
const B=v=>typeof v=='boolean'?v:v?.e?v:v==null?false:typeof v=='number'?v!==0:(v=v.toUpperCase())=='TRUE'||v=='FALSE'?v=='TRUE':VL;
const R=(a,b)=>{a=a??D(b);b=b??D(a);const x=K(a),y=K(b);if(x!=y)return x<y?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
const Q=x=>isFinite(x)?x:NM;
const J=(a,l,h)=>a.length<l||a.length>h;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
const ts=[];let i=0;
TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]==v;
const LV=[['=','<>','<','>','<=','>='],['&'],['+','-'],['*','/'],['^']];
const ex=l=>{let a=l<5?ex(l+1):pct();while(l<5&&ts[i]&&LV[l].includes(ts[i][5]))a=['b',ts[i++][5],a,ex(l+1)];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at),h=['g',[p[0],p[1],q[0],q[1]],p===q];G.push(h);return h;}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:NP];for(i++;!op(')');op(',')&&i++)a.push(ex(0));i++;return['f',w,a];}
const e=ex(0);i++;return e;
};
const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
return ex(0);
}
function workbook(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={f:ref,c,r};
if(s[0]=='='){G=[];x.ast=parse(s.slice(1));x.g=G;order.push(x);}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
const suc=(f,o)=>{for(const n of f.g){const a=n[1];for(let r=a[1];r<=a[3];r++)for(let c=a[0];c<=a[2];c++){const y=cells.get(r*32+c);if(y?.ast)o.push(y);}}};
const circ=new Set();
for(const f of cells.values()){
if(!f.ast)continue;
const seen=new Set(),st=[];
suc(f,st);
while(st.length){const v=st.pop();if(v===f){circ.add(f);break;}if(seen.has(v))continue;seen.add(v);suc(v,st);}
}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(circ.has(x))return E('#CIRC!');x.v??=ev(x.ast)??0;return x.v;};
const rect=n=>n[0]=='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const nums=a=>{const o=[];for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const w=q?v:N(v);if(w?.e)return w;if(typeof w=='number')o.push(w);}}return o;};
const H=(a,f)=>{const x=nums(a);return x?.e?x:f(x);};
const Z=a=>{const v=N(ev(a));return v?.e?v:Math.trunc(v);};
const look=(v,l,t)=>{let f=-1;for(const[k,x]of l.entries()){if(x==null||x?.e||typeof x!=typeof v)continue;const o=R(x,v);if(t==0){if(o==0)return k;}else if(t==1?o<=0:o>=0)f=k;else break;}return f;};
const side=(a,l)=>{if(J(a,1,2))return VL;const t=S(ev(a[0]));if(t?.e)return t;const n=a.length==2?Z(a[1]):1;if(n?.e)return n;if(n<0)return VL;return l?t.slice(0,n):n==0?'':t.slice(-n);};
const part=(a,k)=>{if(J(a,1,1))return VL;const n=Z(a[0]);if(n?.e)return n;if(n<61||n>2958465)return NM;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const F={
SUM:a=>H(a,x=>Q(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>H(a,x=>x.length?Q(x.reduce((s,y)=>s+y,0)/x.length):DV),
MIN:a=>H(a,x=>x.length?Math.min(...x):0),
MAX:a=>H(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)])n+=typeof v=='number'||!q&&(typeof v=='boolean'||typeof v=='string'&&!N(v)?.e)?1:0;}return n;},
IF:a=>{if(J(a,2,3))return VL;const c=B(ev(a[0]));if(c?.e)return c;if(c)return ev(a[1]);return a.length==3?ev(a[2]):false;},
VLOOKUP:a=>{if(J(a,3,4))return VL;const v=ev(a[0]);if(v?.e)return v;if(v==null)return NA;const q=rect(a[1]);if(!q)return VL;const c=Z(a[2]);if(c?.e)return c;const p=a.length<4||B(ev(a[3]));if(p?.e)return p;if(c<1)return VL;if(c>q[2]-q[0]+1)return RF;const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);if(k<0)return NA;return get(q[0]+c-1,q[1]+k);},
INDEX:a=>{if(J(a,2,3))return VL;const q=rect(a[0]);if(!q)return VL;let r=Z(a[1]);if(r?.e)return r;let c=1;if(a.length==3){c=Z(a[2]);if(c?.e)return c;}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)return VL;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return RF;return get(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(J(a,2,3))return VL;const v=ev(a[0]);if(v?.e)return v;if(v==null)return NA;const q=rect(a[1]);if(!q)return VL;let t=1;if(a.length==3){t=Z(a[2]);if(t?.e)return t;t=Math.sign(t);}if(q[1]!=q[3]&&q[0]!=q[2])return NA;const k=look(v,all(q),t);return k<0?NA:k+1;},
CONCAT:a=>{let s='';for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const t=S(v);if(t?.e)return t;s+=t;}}return s;},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(J(a,1,1))return VL;const t=S(ev(a[0]));return t?.e?t:t.length;},
DATE:a=>{if(J(a,3,3))return VL;const p=a.map(Z);for(const x of p)if(x?.e)return x;const[y,o,d]=p;if(y<1900||y>9999)return NM;const t=y*12+o-1,yy=Math.floor(t/12);const s=Date.UTC(yy,t-yy*12,d)/864e5+25569;if(s<61||s>2958465)return NM;return s;},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function bin(o,x,y){
if(o=='&'){const s=S(x),t=S(y);return s?.e?s:t?.e?t:s+t;}
if('=<>'.includes(o[0])){if(x?.e)return x;if(y?.e)return y;const r=R(x,y);return o.includes(r<0?'<':r>0?'>':'=')||o=='<>'&&r!=0;}
const u=N(x);if(u?.e)return u;
const w=N(y);if(w?.e)return w;
if(o=='+')return Q(u+w);
if(o=='-')return Q(u-w);
if(o=='*')return Q(u*w);
if(o=='/')return w==0?DV:Q(u/w);
if(u==0)return w==0?NM:w<0?DV:0;
const p=u**w;
return p!=p?NM:Q(p);
}
function ev(n){
const[k,a,b,c]=n;
if(k=='l')return a;
if(k=='g')return b?get(a[0],a[1]):VL;
if(k=='n'){let x=ev(b);return a=='+'?x:(x=N(x))?.e?x:x==0?0:-x;}
if(k=='p'){const x=N(ev(a));return x?.e?x:x/100;}
if(k=='f')return F[a]?F[a](b):NP;
return bin(a,ev(b),ev(c));
}
const fmt=v=>v?.e?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):v==null?'0':''+(v||0);
return order.map(x=>x.f+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){
fs.mkdirSync(O+'/'+id,{recursive:true});
fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}

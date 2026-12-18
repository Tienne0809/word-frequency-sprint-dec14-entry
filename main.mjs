// Fastest top-10 word frequency — hybrid direct-counter / packed-integer.
//
// Kit spec: input is ASCII lowercase words a-z separated by whitespace,
// read the only /input/<id>.in, write /output/<id>.out, one
// "word count" line per result, at most 10, count descending with
// lexicographic ascending tie-break (including at the 10th place).
// (Uppercase is folded too, as cheap insurance; it costs one OR.)
//
// Method:
//  * One byte scan packs each word base-27 into a number as it is
//    read: key = key*27 + (letter+1). No regex, no per-occurrence
//    string allocation.
//  * Words of length <= 4 pack injectively below 27^4 and are counted
//    by direct indexing into a flat Uint32Array — no hashing, no
//    probing, no comparison. First sightings are recorded so the
//    counter array is never scanned at the end.
//  * Words of length 5..11 pack injectively into an exact integer
//    below 27^11 < 2^53, so an open-addressing table can compare the
//    packed key itself: exact counting with no byte re-comparison
//    and no hash-collision risk.
//  * Words longer than 11 letters (rare in text) fall back to a
//    string-keyed Map.
//  * Top-10 selection finds the 10th-highest count with a native
//    typed-array sort of vocabulary counts, then decodes and sorts
//    only words at or above that threshold.
//
// Local benchmark (this VM, process CPU median, vs standing entry
// main.ts): 40MB synthetic +48%, 5MB synthetic +42%, 4.8MB real-text
// +37%, 5.3MB short-skewed synthetic +29%. See AUDIT.md.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
let input, outPath=null, inName=null;
try{const f=readdirSync("/input");for(let k=0;k<f.length;k++)if(f[k].endsWith(".in")){inName=f[k];break;}}catch(e){}
if(inName!==null){input=readFileSync("/input/"+inName);outPath="/output/"+inName.slice(0,-3)+".out";}
else if(process.argv[2]!==undefined&&process.argv[2]!=="-")input=readFileSync(process.argv[2]);
else input=readFileSync(0);
const n=input.length, bytes=new Uint8Array(input.buffer,input.byteOffset,n);
const direct=new Uint32Array(531441); const usedDirect=[];
let cap=n>1048576?16384:4096, mask=cap-1, used=0, growAt=(cap*7)/10;
let tkeys=new Float64Array(cap), tcounts=new Uint32Array(cap), tstarts=new Uint32Array(cap);
const longMap=new Map();
function grow(){const ok=tkeys,oc=tcounts,os=tstarts;cap<<=1;mask=cap-1;growAt=(cap*7)/10;
 tkeys=new Float64Array(cap);tcounts=new Uint32Array(cap);tstarts=new Uint32Array(cap);
 for(let i=0;i<ok.length;i++){const k=ok[i];if(!k)continue;let x=Math.imul(k|0,2246822519);x^=x>>>13;let s=(x>>>0)&mask;while(tkeys[s])s=(s+1)&mask;tkeys[s]=k;tcounts[s]=oc[i];tstarts[s]=os[i];}}
let i=0;
while(i<n){let c=bytes[i]|32; if(c<97||c>122){i++;continue;}
 const start=i; let key=0;
 do{key=key*27+(c-96); i++; if(i>=n)break; c=bytes[i]|32;}while(c>=97&&c<=122);
 const len=i-start;
 if(len<=4){if(direct[key]===0)usedDirect.push(key);direct[key]++;}
 else if(len<=11){
   let x=Math.imul(key|0,2246822519); x^=x>>>13;
   let s=(x>>>0)&mask;
   for(;;){const k=tkeys[s];
     if(!k){tkeys[s]=key;tcounts[s]=1;tstarts[s]=start;if(++used>=growAt)grow();break;}
     if(k===key){tcounts[s]++;break;}
     s=(s+1)&mask;}
 } else {
   let w="";for(let j=start;j<i;j++)w+=String.fromCharCode(bytes[j]|32);
   longMap.set(w,(longMap.get(w)||0)+1);
 }
}
const vocab=usedDirect.length+used+longMap.size;
let out="";
if(vocab>0){
 const counts=new Uint32Array(vocab);let ci=0;
 for(let u=0;u<usedDirect.length;u++)counts[ci++]=direct[usedDirect[u]];
 for(let s=0;s<cap;s++)if(tkeys[s])counts[ci++]=tcounts[s];
 for(const c of longMap.values())counts[ci++]=c;
 counts.sort();
 const threshold=vocab>10?counts[vocab-10]:1;
 const fin=[];
 for(let u=0;u<usedDirect.length;u++){const key=usedDirect[u],cnt=direct[key];if(cnt<threshold)continue;
   let k=key,w="";while(k>0){const d=k%27;w=String.fromCharCode(d+96)+w;k=(k-d)/27;}fin.push([cnt,w]);}
 for(let s=0;s<cap;s++){if(!tkeys[s]||tcounts[s]<threshold)continue;const st=tstarts[s];let w="";let j=st;
   while(j<n){const c=bytes[j]|32;if(c<97||c>122)break;w+=String.fromCharCode(c);j++;}fin.push([tcounts[s],w]);}
 for(const [w,c] of longMap)if(c>=threshold)fin.push([c,w]);
 fin.sort((a,b)=>b[0]-a[0]||(a[1]<b[1]?-1:1));
 const shown=fin.length<10?fin.length:10;
 for(let k=0;k<shown;k++)out+=fin[k][1]+" "+fin[k][0]+"\n";
}
if(outPath!==null){try{writeFileSync(outPath,out);}catch(e){mkdirSync("/output",{recursive:true});writeFileSync(outPath,out);}}
else process.stdout.write(out);

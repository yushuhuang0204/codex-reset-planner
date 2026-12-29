// Original reset-arrow + planning-check icon. No external artwork or dependencies.
import fs from 'node:fs';
import {deflateSync} from 'node:zlib';
const size=256,raw=Buffer.alloc((size*4+1)*size);
const distance=(x,y,ax,ay,bx,by)=>{const t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));return Math.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay))};
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const i=y*(size*4+1)+1+x*4,dx=x-128,dy=y-128,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
 const bg=Math.hypot(Math.max(Math.abs(dx)-88,0),Math.max(Math.abs(dy)-88,0))<=32;
 const ring=Math.abs(r-78)<12 && !(a>-.95&&a<-.15);
 const arrow=distance(x,y,184,48,194,82)<11||distance(x,y,194,82,158,77)<11;
 const check=distance(x,y,91,130,117,154)<10||distance(x,y,117,154,161,107)<10;
 const c=ring||arrow||check?[181,232,173]:[23,36,31];raw.set([...c,bg?255:0],i);
}
function crc(b){let c=0xffffffff;for(const n of b){c^=n;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function chunk(t,b){const type=Buffer.from(t),out=Buffer.alloc(b.length+12);out.writeUInt32BE(b.length);type.copy(out,4);b.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([type,b])),b.length+8);return out}
const ih=Buffer.alloc(13);ih.writeUInt32BE(size);ih.writeUInt32BE(size,4);ih[8]=8;ih[9]=6;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
fs.mkdirSync('assets',{recursive:true});fs.writeFileSync('assets/app-icon.png',png);
const ico=Buffer.alloc(22);ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4);ico.writeUInt16LE(1,10);ico.writeUInt16LE(32,12);ico.writeUInt32LE(png.length,14);ico.writeUInt32LE(22,18);fs.writeFileSync('assets/app-icon.ico',Buffer.concat([ico,png]));

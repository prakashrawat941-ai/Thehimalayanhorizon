// Fixed QR Model 2, version 3-L, byte mode, mask 0; UUID only. No network or personal data.
export function digitalIdQr(reference){
 if(typeof reference!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(reference))throw Error('Invalid ID reference');
 const bits=[];
 const append=(n,len)=>{for(let i=len-1;i>=0;i--)bits.push((n>>>i)&1);};
 append(4,4);append(36,8);for(const ch of reference)append(ch.charCodeAt(0),8);
 append(0,4);while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
 for(let i=0;data.length<55;i++)data.push(i%2?17:236);
 const mul=(x,y)=>{let z=0;while(y){if(y&1)z^=x;y>>>=1;x<<=1;if(x&256)x^=285;}return z;};
 let poly=[1],root=1;for(let i=0;i<15;i++){const next=Array(poly.length+1).fill(0);poly.forEach((p,j)=>{next[j]^=p;next[j+1]^=mul(p,root);});poly=next;root=mul(root,2);}
 const rem=[...data,...Array(15).fill(0)];for(let i=0;i<55;i++){const factor=rem[i];for(let j=0;j<poly.length;j++)rem[i+j]^=mul(poly[j],factor);}
 const stream=[...data,...rem.slice(55)].flatMap(n=>Array.from({length:8},(_,i)=>(n>>>(7-i))&1));
 const size=29,m=Array.from({length:size},()=>Array(size).fill(null));
 const set=(x,y,v)=>{if(x>=0&&x<size&&y>=0&&y<size)m[y][x]=Boolean(v);};
 for(const [cx,cy] of [[3,3],[25,3],[3,25]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4);}
 for(let i=8;i<size-8;i++){set(i,6,i%2===0);set(6,i,i%2===0);}
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(22+x,22+y,Math.max(Math.abs(x),Math.abs(y))!==1);
 const fmt=0x77c4,bit=i=>(fmt>>>i)&1;
 for(let i=0;i<6;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));
 for(let i=0;i<8;i++)set(size-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,size-15+i,bit(i));set(8,size-8,1);
 let pos=0,up=true;for(let right=size-1;right>=1;right-=2){if(right===6)right--;for(let k=0;k<size;k++){const y=up?size-1-k:k;for(let j=0;j<2;j++){const x=right-j;if(m[y][x]!==null)continue;set(x,y,(stream[pos++]||0)^((x+y)%2===0?1:0));}}up=!up;}
 if(pos!==567)throw Error('QR layout invariant failed');
 return m;
}

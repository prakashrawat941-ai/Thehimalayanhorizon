import {digitalIdQr} from './digital-id-qr.mjs';
import {cardImagePdf} from './digital-id-pdf.mjs';

// Export locally only after the caller has rechecked the current issued reference.
export async function downloadVerifiedId(identity,reference,checkedAt){
 const matrix=digitalIdQr(reference),canvas=document.createElement('canvas');
 const width=1000,padding=56,maxWidth=width-2*padding;
 canvas.width=width;canvas.height=100;
 const measure=canvas.getContext('2d');
 if(!measure)throw Error('Card rendering unavailable');
 const font='36px sans-serif';
 measure.font=font;
 function wrap(value){
  const text=String(value??'—').replace(/[\r\n\t]/g,' ').trim()||'—';
  const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),s=>s.segment):Array.from(text);
  const lines=[];let line='';
  for(const ch of chars){if(line&&measure.measureText(line+ch).width>maxWidth){lines.push(line);line='';}line+=ch;}
  if(line)lines.push(line);
  return lines;
 }
 const fields=[['Name',identity?.full_name],['Designation',identity?.designation],['Employee ID',identity?.employee_id],['Office',identity?.office_label],['Internal verification reference',reference],['Last verified (UTC)',checkedAt]].map(([label,value])=>({label,lines:wrap(value)}));
 const height=240+fields.reduce((n,f)=>n+64+f.lines.length*48,0)+480;
 if(height>4096)throw Error('Card too long to export safely');
 canvas.height=height;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Card rendering unavailable');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);
 ctx.fillStyle='#102b50';ctx.fillRect(0,0,width,185);
 ctx.fillStyle='#fff';ctx.font='bold 42px sans-serif';ctx.fillText('THE HIMALAYAS GROUP',padding,75,maxWidth);
 ctx.font='26px sans-serif';ctx.fillText('ISSUED CORPORATE ID / INTERNAL USE',padding,132,maxWidth);
 let y=235;
 for(const f of fields){
  ctx.fillStyle='#52647d';ctx.font='25px sans-serif';ctx.fillText(f.label,padding,y);
  y+=48;ctx.fillStyle='#102b50';ctx.font=font;
  for(const line of f.lines){ctx.fillText(line,padding,y);y+=48;}y+=16;
 }
 const cell=9,qrSize=(matrix.length+8)*cell,x=Math.floor((width-qrSize)/2),top=y;
 ctx.fillStyle='#fff';ctx.fillRect(x,top,qrSize,qrSize);
 ctx.fillStyle='#000';matrix.forEach((row,j)=>row.forEach((on,i)=>{if(on)ctx.fillRect(x+(i+4)*cell,top+(j+4)*cell,cell,cell);}));
 ctx.font='24px sans-serif';ctx.fillStyle='#102b50';ctx.textAlign='center';
 ctx.fillText('Scan reference in Founder internal verifier.',width/2,top+qrSize+38,maxWidth);
 ctx.fillText('Saved copy does not prove current validity.',width/2,top+qrSize+74,maxWidth);
 const jpg=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Card image unavailable')),'image/jpeg',0.98));
 const bytes=cardImagePdf(new Uint8Array(await jpg.arrayBuffer()),canvas.width,canvas.height);
 const blob=new Blob([bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='THG-Digital-ID.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}

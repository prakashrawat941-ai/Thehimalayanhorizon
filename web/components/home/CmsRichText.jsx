// Safe limited rich text: React escapes all text. No raw HTML.
export function CmsRichText({text=''}){
 const inline=s=>s.split(/(\*\*[^*]+\*\*|_[^_]+_)/).map((x,i)=>x.startsWith('**')&&x.endsWith('**')?<strong key={i}>{x.slice(2,-2)}</strong>:x.startsWith('_')&&x.endsWith('_')?<em key={i}>{x.slice(1,-1)}</em>:x);
 return <div className="hc-rich">{String(text).split('\n').filter(Boolean).map((s,i)=>s.startsWith('## ')?<h3 key={i}>{inline(s.slice(3))}</h3>:<p key={i}>{inline(s)}</p>)}</div>;
}

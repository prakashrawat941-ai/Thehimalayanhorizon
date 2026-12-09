import {safeLink} from '@/lib/cms/homepage.mjs';
// Escaped structured text. Never inject HTML.
export function CmsRichText({text=''}){
 const inline=s=>s.split(/(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\([^)]+\))/).map((x,i)=>{const m=x.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m&&safeLink(m[2])?<a key={i} href={m[2]}>{m[1]}</a>:x.startsWith('**')&&x.endsWith('**')?<strong key={i}>{x.slice(2,-2)}</strong>:x.startsWith('_')&&x.endsWith('_')?<em key={i}>{x.slice(1,-1)}</em>:x;});
 const lines=String(text).split('\n');const result=[];let group=[];const flush=()=>{if(group.length){result.push(<ul key={'list-'+result.length}>{group.map((s,i)=><li key={i}>{inline(s)}</li>)}</ul>);group=[];}};
 for(const line of lines){if(line.startsWith('- ')){group.push(line.slice(2));continue;}flush();if(!line)continue;result.push(line.startsWith('## ')?<h3 key={result.length}>{inline(line.slice(3))}</h3>:line.startsWith('> ')?<blockquote key={result.length}>{inline(line.slice(2))}</blockquote>:<p key={result.length}>{inline(line)}</p>);}
 flush();return <div className="hc-rich">{result}</div>;
}

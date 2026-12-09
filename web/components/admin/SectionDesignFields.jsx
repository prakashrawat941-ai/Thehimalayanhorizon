'use client';
import {useState} from 'react';
import {CULTURE_CARDS,SERVICE_CARDS} from '@/lib/cms/sections.mjs';
import {HomepageMediaUploader} from './HomepageMediaUploader';
import {safeMedia} from '@/lib/cms/homepage.mjs';
export function SectionDesignFields({kind,value,onChange,disabled}){
 const [busy,setBusy]=useState(false);const set=(k,v)=>onChange({...value,[k]:v});const text=(k,label)=><label key={k} className="field">{label}<input className="input" value={value[k]||''} onChange={e=>set(k,e.target.value)}/></label>;
 const cards=Array.isArray(value.cards)?value.cards:kind==='culture'?CULTURE_CARDS:kind==='services'?SERVICE_CARDS:null;
 const patch=(i,k,v)=>set('cards',cards.map((c,n)=>n===i?{...c,[k]:v}:c));
 return <fieldset disabled={disabled||busy} className="hc-fields"><legend>Section design</legend>
 {kind==='hero'?<>{[['heading','Main heading (English)'],['heading_hi','Main heading (Hindi)'],['eyebrow','Eyebrow'],['eyebrow_hi','Eyebrow (Hindi)'],['byline','Byline'],['byline_hi','Byline (Hindi)'],['secondary_label','Second button label'],['secondary_label_hi','Second button label (Hindi)'],['secondary_url','Second button URL'],['video_url','Background video URL (MP4/WebM)']].map(([k,l])=>text(k,l))}<HomepageMediaUploader kind="story" busy={busy} setBusy={setBusy} onUpload={(url,type)=>{if(type==='video')set('video_url',url)}}/><p>Upload a public video for the hero; the section image is its poster. Clear the URL to restore the image.</p>{value.video_url&&safeMedia(value.video_url)?<video src={value.video_url} controls muted preload="metadata" style={{maxWidth:'100%'}}/>:null}</>:null}
 {kind==='villages'?text('heading','Village headline'):null}
 {cards?<><p>Manage cards in order. Existing bundled photos remain unless replaced.</p>{cards.map((c,i)=><section className="hc-preview" key={i}><strong>Card {i+1}</strong>{['title','title_hi','subtitle','subtitle_hi','image_url','href'].map(k=><label key={k} className="field">{k.replaceAll('_',' ')}<input className="input" value={c[k]||''} onChange={e=>patch(i,k,e.target.value)}/></label>)}<HomepageMediaUploader kind="gallery" busy={busy} setBusy={setBusy} onUpload={url=>patch(i,'image_url',url)}/>{c.image_url&&safeMedia(c.image_url)?<img src={c.image_url} alt={c.title}/>:null}<div className="row-actions"><button type="button" className="btn btn-ghost" disabled={!i} onClick={()=>{const next=[...cards];[next[i-1],next[i]]=[next[i],next[i-1]];set('cards',next)}}>Move up</button><button type="button" className="btn btn-ghost" onClick={()=>set('cards',cards.filter((_,n)=>n!==i))}>Remove card</button></div></section>)}<button type="button" className="btn btn-ghost" disabled={cards.length>=24} onClick={()=>set('cards',[...cards,{title:'New card',href:'/destinations'}])}>Add card</button></>:null}
 {!cards&&!['hero','villages'].includes(kind)?<p>Use title, subtitle, visibility, order and linked content modules above.</p>:null}</fieldset>
}

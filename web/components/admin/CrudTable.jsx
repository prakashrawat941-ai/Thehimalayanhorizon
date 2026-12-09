'use client';
import { useState } from 'react';
import { catalogueMatches,catalogueFields } from '@/lib/cms/location-match.mjs';
import { SectionDesignFields } from './SectionDesignFields';
import { sectionDataIssue } from '@/lib/cms/sections.mjs';
import { validateCmsRow, matchingLocations } from '@/lib/admin-cms.mjs';
import { useRouter } from 'next/navigation';
import { browserDb } from '@/lib/supabase/client';

/**
 * Simple editor for a content table (admin only; the database checks it too).
 * fields: [{ name, label, type: text|textarea|number|bool|select|list|json|image, options, required }]
 */
export function CrudTable({ lang, table, rows, fields, titleField, subField, defaults = {}, idField = 'id', userId, previewOnly = false, autoNew = false }) {
  const L = (en, hi) => (lang === 'hi' ? hi : en);
  const router = useRouter();
  const [edit, setEdit] = useState(autoNew && !previewOnly ? {} : null); // row being edited (or {} for new)
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [mediaBusy,setMediaBusy]=useState(false);
  const toForm = (r) => Object.fromEntries(fields.map((f) => [f.name,
    f.type === 'list' ? (r[f.name] || []).join(', ') : f.type === 'sectionData' ? (r[f.name]||{}) : f.type === 'json' ? JSON.stringify(r[f.name] ?? (f.empty ?? null), null, 2) : r[f.name] ?? (f.type === 'bool' ? false : '')]));
  const [v, setV] = useState(()=>autoNew && !previewOnly ? toForm(defaults) : {});
  const [query,setQuery]=useState('');
  const [statusFilter,setStatusFilter]=useState('all');
  const [matches,setMatches]=useState([]);
  const [message,setMessage]=useState('');
  const open = (r) => { setErr(''); setMessage(''); setMatches([]); setEdit(r); setV(toForm(r?.[idField] ? r : defaults)); };
  const visibleRows=rows.filter(r=>(statusFilter==='all'||(statusFilter==='published'?r.is_published===true:r.is_published===false))&&[r[titleField],r.slug,r.district].some(x=>String(x??'').toLowerCase().includes(query.toLowerCase())));
  async function findPlaces(){
    if(table!=='locations'||previewOnly||busy)return;
    const name=String(v.name||'').trim();
    if(name.length<2||name.length>120)return setErr('Enter a location name of 2–120 characters.');
    setBusy(true);setErr('');setMatches([]);
    try{
      const db=browserDb(),catalogue=[];
      for(let offset=0;offset<10000;offset+=200){
        const {data,error}=await db.from('places').select('id,name,name_hi,district,region,kind,lat,lng,aliases,location_id,is_active').eq('is_active',true).order('id').range(offset,offset+199);
        if(error)throw error;catalogue.push(...(data||[]));if(!data||data.length<200)break;
      }
      const found=catalogueMatches(catalogue,name,v.district);
      setMatches(found);setMessage(found.length?'Catalogue matches found. Review approximate coordinates and details before saving.':'No catalogue match. Enter verified details manually.');
    }catch(e){setErr(e.message||'Could not search places.');}finally{setBusy(false);}
  }
  function useMatch(m){
    if(m.location_id){
      const existing=rows.find(r=>r.id===m.location_id);
      if(!existing){setErr('This place is already linked to an existing location. Reload the catalogue before editing.');return;}
      open(existing);
      if(existing.lat==null&&existing.lng==null){const next=catalogueFields(m);setV(old=>({...old,lat:next.lat??'',lng:next.lng??''}));}
      setMessage('Opened the existing location. Review its details and save to update it.');return;
    }
    if(edit?.[idField]){setErr('Use catalogue autofill for a new draft, or edit this existing record manually.');return;}
    setV(prev=>({...prev,...catalogueFields(m)}));setMatches([]);setMessage('Catalogue details filled. Review and complete the draft before publishing.');
  }
  async function upload(name, file) {
    if (!file || previewOnly) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) return setErr(L('JPG, PNG or WebP under 5 MB.', 'JPG, PNG या WebP, 5 MB से कम।'));
    const db = browserDb();
    const path = `${userId}/cms-${Date.now()}.${file.type.split('/')[1].replace('jpeg', 'jpg')}`;
    const { error } = await db.storage.from('media').upload(path, file, { upsert: false, contentType: file.type, cacheControl: '31536000' });
    if (error) return setErr(error.message);
    setV((c) => ({ ...c, [name]: db.storage.from('media').getPublicUrl(path).data.publicUrl }));
  }
  async function save() {
    if(previewOnly || busy||mediaBusy)return;
    setErr('');setMessage('');
    const row = {};
    for (const f of fields) {
      let val = v[f.name];
      if (f.type === 'number') val = val === '' || val == null ? (f.numberDefault??null) : Number(val);
      else if (f.type === 'list') val = String(val || '').split(',').map((s) => s.trim()).filter(Boolean);
      else if (f.type === 'json') { try { val = val === '' ? (f.empty??null) : JSON.parse(val); } catch { return setErr(`${f.label}: ${L('not valid JSON', 'सही JSON नहीं')}`); } }
      else if (f.type === 'bool') val = !!val;
      // keepEmpty: the column is NOT NULL with '' as default, so a blank field saves as '' instead of null.
      else if (typeof val === 'string') val = val.trim() === '' ? (f.keepEmpty ? '' : null) : val.trim();
      if (f.required && (val == null || val === '')) return setErr(`${f.label}: ${L('required', 'ज़रूरी')}`);
      if (f.name === 'slug' && val && !/^[a-z0-9-]{2,80}$/.test(val)) return setErr(L('Slug: lowercase letters, numbers and dashes only.', 'स्लग: सिर्फ़ छोटे अक्षर, अंक और डैश।'));
      if(f.type==='number'&&val!==null&&!Number.isFinite(val))return setErr(f.label+': invalid number');
      row[f.name] = val;
    }
    if(table==='home_sections'){if(row.kind!=='text'&&rows.some(r=>r.kind===row.kind&&r.id!==edit?.id))return setErr('This section already exists. Edit its existing record.');const issue=sectionDataIssue(row.kind,row.data);if(issue)return setErr(issue);}
    const issue=validateCmsRow(table,row,edit,rows,idField);if(issue)return setErr(issue);
    if(row.is_published===true && edit?.is_published!==true && !window.confirm(L('Publish this item to the public website?','इस आइटम को सार्वजनिक करें?')))return;
    setBusy(true);
    try {const db=browserDb();const q=edit?.[idField]?db.from(table).update(row).eq(idField,edit[idField]):db.from(table).insert(row);const {data,error}=await q.select(idField).single();if(error||!data)throw error||new Error('No record was saved.');setEdit(null);setMessage(L('Saved successfully.','सेव हो गया।'));router.refresh();}catch(e){setErr(e.message||'Could not save');}finally{setBusy(false);}
  }
  async function remove() {
    if(previewOnly||busy)return;
    if(table==='locations'||table==='themes'||table==='itineraries'||(table==='home_sections'&&edit.kind!=='text'))return setErr('Unpublish this item instead of deleting linked records.');
    if (!window.confirm(L('Delete this item? This cannot be undone.', 'यह आइटम हटाएँ? यह वापस नहीं होगा।'))) return;
    setBusy(true);
    const { error } = await browserDb().from(table).delete().eq(idField, edit[idField]).select(idField).single();
    setBusy(false);
    if (error) return setErr(error.message);
    setEdit(null); router.refresh();
  }
  const input = (f) => {
    if(f.type==='sectionData')return <SectionDesignFields kind={v.kind} value={v[f.name]||{}} onChange={data=>setV(old=>({...old,[f.name]:data}))} disabled={previewOnly||busy} busy={mediaBusy} setBusy={setMediaBusy}/>;
    const val = v[f.name] ?? '';
    const on = (e) => setV({ ...v, [f.name]: f.type === 'bool' ? e.target.checked : e.target.value });
    if (f.type === 'bool') return <label className="check"><input type="checkbox" checked={!!val} onChange={on} /> {f.label}</label>;
    const control = f.type === 'textarea' || f.type === 'json' ? <textarea className="input mono-area" rows={f.type === 'json' ? 8 : 4} value={val} onChange={on} />
      : f.type === 'select' ? <select className="input" value={val} onChange={on}>{f.options.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
        : <input className="input" type={f.type === 'number' ? 'number' : 'text'} step="any" value={val} onChange={on} />;
    return (
      <label className="field"><span className="field-label">{f.label}{f.required ? ' *' : ''}</span>{control}
        {f.type === 'image' ? <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(f.name, e.target.files?.[0])} /> : null}
        {f.hint ? <small className="muted">{f.hint}</small> : null}</label>
    );
  };
  return (
    <div className="stack">
      {message ? <p role="status" className="muted">{message}</p> : null}
      {previewOnly ? <p className="muted">{L('Read-only preview. No changes can be saved.','केवल प्रीव्यू। बदलाव सेव नहीं होंगे।')}</p> : null}
      {edit ? (
        <section className="ds-panel stack">
          <h2>{edit[idField] ? L('Edit', 'बदलें') : L('Add new', 'नया जोड़ें')}</h2>
          {table==='locations'&&!previewOnly?<div className="stack"><div className="row-actions"><button type="button" className="btn btn-ghost" disabled={busy} onClick={findPlaces}>{L('Find matching places','मिलती जगह खोजें')}</button></div>{matchingLocations(rows,v,edit?.[idField]).map(r=><p key={r.id} className="soft-note warn">{L('Existing location: ','मौजूदा जगह: ')}{r.name} · {r.district}</p>)}{matches.map((m,i)=><button type="button" className="btn btn-ghost" key={i} disabled={busy||mediaBusy} onClick={()=>useMatch(m)}>{m.name} · {m.district}{m.location_id?' — edit existing location':' — use details'}</button>)}</div>:null}
          <fieldset disabled={previewOnly||busy} style={{border:0,padding:0,minWidth:0}}><div className="form-grid">{fields.map((f) => <div key={f.name} className={f.wide || f.type === 'textarea' || f.type === 'json' ? 'span-2' : ''}>{input(f)}</div>)}</div></fieldset>
          {err ? <p className="form-err" role="alert">{err}</p> : null}
          <div className="row-actions">
            <button type="button" className="btn" disabled={busy||previewOnly||mediaBusy} onClick={save}>{L('Save', 'सेव करें')}</button>
            <button type="button" className="btn btn-ghost" disabled={busy||mediaBusy} onClick={() => setEdit(null)}>{L('Cancel', 'रद्द')}</button>
            {edit[idField] && !previewOnly && !['locations','themes','itineraries'].includes(table) && (table!=='home_sections'||edit.kind==='text') ? <button type="button" className="btn btn-ghost" disabled={busy} onClick={remove}>{L('Delete', 'हटाएँ')}</button> : null}
          </div>
        </section>
      ) : !previewOnly ? <button type="button" className="btn" onClick={() => open({})}>+ {L('Add new', 'नया जोड़ें')}</button> : null}
      <section className="ds-panel">
        <div className="form-grid"><label className="field">{L('Search records','रिकॉर्ड खोजें')}<input className="input" value={query} onChange={e=>setQuery(e.target.value)}/></label>{['locations','themes','itineraries'].includes(table)?<label className="field">{L('Publication status','प्रकाशन स्थिति')}<select className="input" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">All</option><option value="published">Published</option><option value="draft">Draft / hidden</option></select></label>:null}</div>
        <div className="ds-rows">{visibleRows.map((r) => (
          <button key={r[idField]} type="button" className="ds-row row-btn" disabled={busy||mediaBusy} onClick={() => open(r)}>
            <span className="grow"><strong>{r[titleField] || '—'}</strong><span>{subField ? subField.map((k) => r[k]).filter((x) => x != null && x !== '').join(' · ') : ''}</span></span>
            {'is_published' in r ? <span className={`badge badge-${r.is_published ? 'approved' : 'draft'}`}>{r.is_published ? L('Published', 'प्रकाशित') : L('Hidden', 'छिपा')}</span> : null}
            {'enabled' in r ? <span className={`badge badge-${r.enabled ? 'approved' : 'draft'}`}>{r.enabled ? L('On', 'चालू') : L('Off', 'बंद')}</span> : null}
          </button>
        ))}</div>
        {!visibleRows.length ? <p className="muted">{L('Nothing yet.', 'अभी कुछ नहीं।')}</p> : null}
      </section>
    </div>
  );
}

'use client';
import {useEffect,useRef,useState} from 'react';
export function InstallTravelApp({lang='en'}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const prompt=useRef(null);
 const [available,setAvailable]=useState(false),[installed,setInstalled]=useState(false),[busy,setBusy]=useState(false),[help,setHelp]=useState(false);
 useEffect(()=>{
  const standalone=matchMedia('(display-mode: standalone)');
  const sync=()=>setInstalled(standalone.matches||navigator.standalone===true);
  const onPrompt=e=>{e.preventDefault();prompt.current=e;setAvailable(true);};
  const onInstalled=()=>{prompt.current=null;setAvailable(false);setInstalled(true);};
  sync();standalone.addEventListener('change',sync);
  window.addEventListener('beforeinstallprompt',onPrompt);window.addEventListener('appinstalled',onInstalled);
  return ()=>{standalone.removeEventListener('change',sync);window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);};
 },[]);
 async function install(){
  if(busy)return;
  if(!prompt.current){setHelp(v=>!v);return;}
  const event=prompt.current;prompt.current=null;setAvailable(false);setBusy(true);
  try{await event.prompt();const choice=await event.userChoice;if(choice?.outcome!=='accepted')setHelp(true);}
  catch{setHelp(true);}finally{setBusy(false);}
 }
 if(installed)return null;
 return <section className="rf-install" aria-label={L('Install travel app','यात्रा ऐप इंस्टॉल करें')}>
  <div className="rf-install-copy"><strong>{L('Take Ghumo Pahad with you','घूमो पहाड़ अपने साथ रखें')}</strong><p>{L('Open your mountain journey straight from your home screen.','होम स्क्रीन से सीधे अपनी पहाड़ी यात्रा खोलें।')}</p></div>
  <button type="button" className="btn" onClick={install} disabled={busy}>{available?L('Install app','ऐप इंस्टॉल करें'):L('Add to home screen','होम स्क्रीन पर जोड़ें')}</button>
  {help&&<p role="status">{L('On Android, open your browser menu and choose Install app or Add to Home screen if available. On iPhone, open in Safari, tap Share, then Add to Home Screen.','Android पर ब्राउज़र मेनू से उपलब्ध होने पर Install app या Add to Home screen चुनें। iPhone पर Safari में Share दबाकर Add to Home Screen चुनें।')}</p>}
 </section>;
}

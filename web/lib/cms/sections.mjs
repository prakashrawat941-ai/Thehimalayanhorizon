import {safeMedia,safeLink} from './homepage.mjs';
export const CULTURE_CARDS=[
 {photo:'thali',title:'Pahadi kitchens',title_hi:'पहाड़ी रसोई',subtitle:'Mandua roti, bhatt and local greens',subtitle_hi:'मंडुए की रोटी, भट्ट और पहाड़ी साग'},
 {photo:'aipan',title:'Aipan art',title_hi:'ऐपण कला',subtitle:'Kumaon’s red-and-white folk art',subtitle_hi:'कुमाऊँ की लाल-सफ़ेद लोक कला'},
 {photo:'doli',title:'Devta doli and fairs',title_hi:'देवता की डोली और मेले',subtitle:'Village festivals and processions',subtitle_hi:'गाँव के त्योहार और यात्राएँ'},
 {photo:'bells',title:'Temple traditions',title_hi:'मंदिर परंपराएँ',subtitle:'Bells, prayers and old shrines',subtitle_hi:'घंटियाँ, प्रार्थना और पुराने मंदिर'},
 {photo:'aipanPlate',title:'Aipan crafts',title_hi:'ऐपण हस्तकला',subtitle:'Painted by local artists',subtitle_hi:'स्थानीय कलाकारों की बनाई'},
 {photo:'walk',title:'Village walks',title_hi:'गाँव की सैर',subtitle:'Paths, fields and old houses',subtitle_hi:'पगडंडियाँ, खेत और पुराने घर'}
];
export const SERVICE_CARDS=[
 {title:'Instant Cab',title_hi:'इंस्टेंट कैब',href:'/cab',icon:'car',tone:'blue'},
 {title:'Trip Planner',title_hi:'ट्रिप प्लानर',href:'/plan',icon:'map',tone:'green'},
 {title:'Homestays',title_hi:'होमस्टे',href:'/homestays',icon:'house',tone:'amber'},
 {title:'Workation Stays',title_hi:'वर्केशन स्टे',href:'/workspaces',icon:'desk',tone:'violet'},
 {title:'Packages',title_hi:'पैकेज',href:'/itineraries',icon:'mountain',tone:'blue'}
];
export const SECTION_KINDS=['hero','themes','destinations','villages','itineraries','stays','workspaces','cabs','partner_cta','text','trust','season','map','sample_plan','today_rides','stories','services','campaigns','updates','features','gallery','install','culture','why','season_guide','closing','reviews'];
export function sectionDataIssue(kind,d){
 if(!d||typeof d!=='object'||Array.isArray(d))return 'Section settings must be an object.';
 if(d.video_url&&(!safeMedia(d.video_url)||! /\.(mp4|webm)(\?|$)/i.test(d.video_url)))return 'Use a valid MP4 or WebM video URL.';
 if(d.cards!==undefined){if(!Array.isArray(d.cards)||d.cards.length>24)return 'Use no more than 24 cards.';for(const card of d.cards){if(!card||typeof card.title!=='string'||!card.title.trim())return 'Each card needs a title.';if(card.image_url&&!safeMedia(card.image_url))return 'Invalid card image.';if(card.href&&!safeLink(card.href))return 'Invalid card destination.';}}
 for(const k of ['secondary_url','primary_url'])if(d[k]&&!safeLink(d[k]))return 'Invalid button URL.';
 return null;
}
export function uniqueSections(rows){const seen=new Set();return [...rows].sort((a,b)=>a.position-b.position||String(a.id).localeCompare(String(b.id))).filter(r=>r.enabled!==false&&(r.kind==='text'||(!seen.has(r.kind)&&seen.add(r.kind))));}

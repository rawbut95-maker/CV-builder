(() => {
'use strict';
const $=s=>document.querySelector(s),root=$('#cvRoot'),loading=$('#cvLoading'),error=$('#cvError');let data=null,certIndex=0,attachments=[],lang='ar',db=null;
function initFirebase(){const c=window.FIREBASE_CONFIG;if(!c?.apiKey||!c?.projectId)throw Error('Firebase configuration is missing.');if(!firebase.apps.length)firebase.initializeApp(c);db=firebase.firestore()}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function safeTel(s){return String(s||'').replace(/[^\d+]/g,'')}
function section(title,body){return `<section class="cv-section"><h2>${esc(title)}</h2>${body}</section>`}
function svg(name){const p={phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.8L8.1 11a16 16 0 0 0 4.9 4.9l1.7-1.9a2 2 0 0 1 1.8-.6l2.8.5a2 2 0 0 1 1.7 2z"/>',wa:'<path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20l.9-4.7a8.5 8.5 0 1 1 16.6-3.5z"/><path d="M8.5 8.2c.3-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.3 1.6 2.2 2.1.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.4-1.1.6-1.8.5-1-.1-2.3-.7-3.7-1.9-1.2-1.1-2-2.4-2.2-3.4-.2-.9.1-1.7.5-2.2z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'};return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p[name]}</svg>`}
function render(){const ar=lang==='ar';document.documentElement.lang=lang;document.documentElement.dir=ar?'rtl':'ltr';document.title=(data.name||'CV')+' | CV';$('#translateCvLabel').textContent=ar?'ترجمة إلى الإنجليزية':'Translate to Arabic';$('#pdfLabel').textContent=ar?'تحميل PDF':'Download PDF';const h=ar?['الملخص المهني','التعليم','الشهادات والدورات','الخبرات العملية','المهارات','اللغات']:['PROFESSIONAL SUMMARY','EDUCATION','CERTIFICATIONS & TRAINING','WORK EXPERIENCE','SKILLS','LANGUAGES'];
let html=`<header class="cv-header"><div><h1 class="cv-name">${esc(data.name)}</h1><div class="cv-title">${esc(data.title)}</div><div class="cv-location">${esc(data.location||'')}</div><div class="cv-contact">${data.phone?`<a href="tel:${esc(safeTel(data.phone))}">${esc(data.phone)}</a>`:''}${data.email?`<a href="mailto:${esc(data.email)}">${esc(data.email)}</a>`:''}${data.whatsapp?`<a href="https://wa.me/${String(data.whatsapp).replace(/\D/g,'')}">WhatsApp</a>`:''}</div></div>${data.photoUrl?`<img class="cv-photo" src="${esc(data.photoUrl)}" alt="Profile photo">`:''}</header>`;
if(data.summary)html+=section(h[0],`<p>${esc(data.summary).replace(/\n/g,'<br>')}</p>`);attachments=[];
if(data.education?.length)html+=section(h[1],data.education.map(x=>{let b='';if(x.imageUrl){const i=attachments.push({imageUrl:x.imageUrl,label:`${x.degree|| (ar?'الشهادة الجامعية':'Degree certificate')}${x.institution?' · '+x.institution:''}`})-1;b=` <a class="cert-button pdf-attachment-link" href="#pdf-attachment-${i}" data-attachment="${i}">${ar?'انقر لمشاهدة الشهادة الجامعية':'View degree certificate'}</a>`}return `<div class="cv-entry"><strong>${esc(x.degree)}</strong>${x.institution?' · '+esc(x.institution):''}${x.year?' · '+esc(x.year):''}${x.details?'<br>'+esc(x.details):''}${b}</div>`}).join(''));
if(data.certificates?.length)html+=section(h[2],data.certificates.map(x=>{let b='';if(x.imageUrl){const i=attachments.push({imageUrl:x.imageUrl,label:`${x.name|| (ar?'الشهادة أو الدورة':'Certificate')}${x.issuer?' · '+x.issuer:''}`})-1;b=` <a class="cert-button pdf-attachment-link" href="#pdf-attachment-${i}" data-attachment="${i}">${ar?'انقر لمشاهدة الشهادة':'Click to view'}</a>`}return `<div class="cv-entry"><strong>${esc(x.name)}</strong>${x.issuer?' · '+esc(x.issuer):''}${x.date?' · '+esc(x.date):''}${b}</div>`}).join(''));
if(data.experience?.length)html+=section(h[3],data.experience.map(x=>{let b='';if(x.imageUrl){const i=attachments.push({imageUrl:x.imageUrl,label:`${x.employer|| (ar?'شهادة الخبرة':'Experience evidence')}${x.position?' · '+x.position:''}`})-1;b=` <a class="cert-button pdf-attachment-link" href="#pdf-attachment-${i}" data-attachment="${i}">${ar?'انقر لمشاهدة شهادة الخبرة':'View experience certificate'}</a>`}return `<div class="cv-entry"><strong>${esc(x.position)}</strong>${x.employer?' · '+esc(x.employer):''}${x.period?' · '+esc(x.period):''}${x.details?'<br>'+esc(x.details):''}${b}</div>`}).join(''));
if(data.skills?.length)html+=section(h[4],`<ul class="cv-list">${data.skills.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);if(data.languages)html+=section(h[5],`<p>${esc(data.languages).replace(/\n/g,'<br>')}</p>`);root.innerHTML=html;
// Build a print-only appendix: every uploaded proof gets its own PDF page.
const appendix=$('#pdfAppendix');
if(appendix){
  appendix.innerHTML=attachments.map((item,i)=>`<section class="pdf-attachment-page" id="pdf-attachment-${i}"><h2>${esc(item.label|| (ar?'مرفق السيرة الذاتية':'CV attachment'))}</h2><img class="pdf-attachment-image" src="${esc(item.imageUrl)}" alt="${esc(item.label||'CV attachment')}"></section>`).join('');
}
const nav=document.createElement('nav');nav.className='cv-contacts-float';nav.setAttribute('aria-label',ar?'طرق التواصل':'Contact methods');if(data.phone)nav.insertAdjacentHTML('beforeend',`<a href="tel:${esc(safeTel(data.phone))}" aria-label="Call">${svg('phone')}</a>`);if(data.whatsapp){const n=String(data.whatsapp).replace(/\D/g,'');if(n)nav.insertAdjacentHTML('beforeend',`<a href="https://wa.me/${n}" target="_blank" rel="noopener" aria-label="WhatsApp">${svg('wa')}</a>`)}if(data.email)nav.insertAdjacentHTML('beforeend',`<a href="mailto:${esc(data.email)}" aria-label="Email">${svg('mail')}</a>`);document.querySelector('.cv-contacts-float')?.remove();document.body.append(nav);root.classList.remove('hidden');loading.classList.add('hidden')}
async function init(){try{const slug=new URLSearchParams(location.search).get('slug');if(!slug)throw Error('CV link is missing a profile identifier.');initFirebase();const snap=await db.collection('cvs').where('slug','==',slug).where('published','==',true).limit(1).get();if(snap.empty)throw Error('This CV is unavailable or has been deleted.');const row=snap.docs[0].data();data=row.data;if(!data)throw Error('CV data is missing.');lang=data.cvLanguage==='en'?'en':'ar';render()}catch(e){loading.classList.add('hidden');error.textContent=e.message+' / تعذر تحميل السيرة الذاتية.';error.classList.remove('hidden')}}
async function downloadProfessionalPdf(){
  const button=$('#pdfBtn');
  if(!data)return;
  const oldText=button.textContent;
  button.disabled=true;
  button.textContent=lang==='ar'?'جارٍ تجهيز PDF…':'Preparing PDF…';
  try{
    // Wait for all certificate scans and the profile photo before opening print preview.
    const images=[...document.querySelectorAll('#cvRoot img, #pdfAppendix img')];
    await Promise.all(images.map(img=>{
      if(img.complete&&img.naturalWidth>0)return Promise.resolve();
      return new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});});
    }));
    if(document.fonts?.ready)await document.fonts.ready;
    window.print();
  }catch(err){alert(lang==='ar'?'تعذر تجهيز ملف PDF. حاول مرة أخرى.':'Could not prepare the PDF. Please try again.');}
  finally{button.disabled=false;button.textContent=oldText;}
}
$('#pdfBtn').onclick=downloadProfessionalPdf;
$('#translateCvBtn').onclick=()=>{if(!data)return;const target=lang==='ar'?'en':'ar';const translateUrl=`https://translate.google.com/translate?sl=auto&tl=${target}&u=${encodeURIComponent(location.href)}`;window.open(translateUrl,'_blank','noopener,noreferrer')};
function openAttachment(i){if(!attachments.length)return;certIndex=(i+attachments.length)%attachments.length;$('#modalPhoto').src=attachments[certIndex].imageUrl;$('#modalPhoto').alt=attachments[certIndex].label||'Certificate';$('#certModal').classList.remove('hidden')}$('#closeModal').onclick=()=>$('#certModal').classList.add('hidden');$('#prevCert').onclick=()=>openAttachment(certIndex-1);$('#nextCert').onclick=()=>openAttachment(certIndex+1);root.addEventListener('click',e=>{const b=e.target.closest('[data-attachment]');if(b){e.preventDefault();openAttachment(Number(b.dataset.attachment))}});$('#certModal').addEventListener('click',e=>{if(e.target.id==='certModal')$('#certModal').classList.add('hidden')});document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#certModal').classList.add('hidden')});
// Keep floating controls available during interaction; hide them after three seconds of inactivity.
let idleTimer;function revealTools(){document.body.classList.remove('cv-idle');clearTimeout(idleTimer);idleTimer=setTimeout(()=>document.body.classList.add('cv-idle'),3000)}['pointermove','touchstart','scroll','keydown','click'].forEach(ev=>window.addEventListener(ev,revealTools,{passive:true}));revealTools();init();
})();

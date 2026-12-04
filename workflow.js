(() => {
'use strict';
const $=s=>document.querySelector(s);
const pendingSlugs=new Set();
let paymentData=null,deferredInstall=null;
const key='cvStudioPreferredLanguage';
const translations={
 ar:{install:'تحميل التطبيق',login:'تسجيل الدخول',signup:'إنشاء حساب',logout:'تسجيل الخروج',welcome:'أنشئ سيرتك الذاتية الاحترافية',intro:'أنشئ صفحة CV خاصة بك، أرفق شهاداتك، وشارك رابطك أو حمّل PDF.',builderTitle:'منشئ سيرتك الذاتية',builderIntro:'أنشئ عدة سير ذاتية واحفظ كل واحدة برابط مستقل.',myCvs:'سيرتي الذاتية',myCvsHelp:'يمكنك إنشاء أكثر من سيرة وتعديلها أو معاينتها أو حذفها.',newCv:'+ إنشاء CV جديدة',loadingCvs:'جارٍ تحميل السير الذاتية...',cvEditor:'بيانات السيرة الذاتية',personal:'المعلومات الشخصية',fullName:'الاسم الكامل',title:'المسمى الوظيفي',location:'الموقع',phone:'رقم الهاتف',email:'البريد الإلكتروني',whatsapp:'رقم واتساب (مع رمز الدولة)',summary:'الملخص المهني',profilePhoto:'الصورة الشخصية (اختيارية)',noPhoto:'لا توجد صورة مختارة',education:'التعليم',certs:'الشهادات والدورات',experience:'الخبرات العملية',skills:'المهارات',languages:'اللغات',languagesHint:'اكتب اللغات ومستواها، كل لغة في سطر',save:'حفظ وطلب نشر السيرة الذاتية',preview:'معاينة السيرة الحالية',clearEditor:'تفريغ النموذج / سيرة جديدة',chooseCvLanguage:'اختر اللغة التي تريد أن تظهر بها سيرتك الذاتية',languageHelp:'ستظهر عناوين السيرة وأقسامها باللغة التي تختارها.',authNote:'يتطلب الموقع تفعيل Firebase Authentication وCloud Firestore فقط.'},
 en:{install:'Install app',login:'Sign in',signup:'Create account',logout:'Sign out',welcome:'Build your professional CV',intro:'Create your CV page, attach certificates, share your link or download a PDF.',builderTitle:'CV Builder',builderIntro:'Create multiple CVs and keep a separate link for each one.',myCvs:'My CVs',myCvsHelp:'Create, edit, preview or delete multiple CVs.',newCv:'+ Create a new CV',loadingCvs:'Loading your CVs...',cvEditor:'CV details',personal:'Personal information',fullName:'Full name',title:'Professional title',location:'Location',phone:'Phone number',email:'Email address',whatsapp:'WhatsApp number (with country code)',summary:'Professional summary',profilePhoto:'Profile photo (optional)',noPhoto:'No photo selected',education:'Education',certs:'Certificates & training',experience:'Work experience',skills:'Skills',languages:'Languages',languagesHint:'Enter languages and proficiency, one per line',save:'Save and request CV publication',preview:'Preview current CV',clearEditor:'Clear form / New CV',chooseCvLanguage:'Choose the language for your CV',languageHelp:'CV headings and sections use your selected language.',authNote:'Enable Firebase Authentication and Cloud Firestore.'}
};
function applyUiLanguage(lang){
 const d=translations[lang]||translations.ar;
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(d[k])el.textContent=d[k]});
 const authSubmit=$('#authSubmit');if(authSubmit)authSubmit.textContent=($('#signupTab')?.classList.contains('active'))?d.signup:d.login;
 const install=$('#installAppBtn');if(install)install.textContent=d.install;
 const selector=$('#uiLanguage');if(selector)selector.value=lang;
}
const initial=localStorage.getItem(key)==='en'?'en':'ar';
applyUiLanguage(initial);
$('#uiLanguage')?.addEventListener('change',e=>{localStorage.setItem(key,e.target.value);applyUiLanguage(e.target.value);syncAppLanguageToUi($('#cvLanguageChoice')?.value||e.target.value);});
let syncingLanguage=false;
const cvLangSelect=$('#cvLanguageChoice');
if(cvLangSelect){
 document.addEventListener('change',e=>{
  if(e.target===cvLangSelect&&!syncingLanguage){
   const chosen=cvLangSelect.value;
   e.stopImmediatePropagation();
   setTimeout(()=>syncAppLanguageToUi(chosen),0);
  }
 },true);
}
function syncAppLanguageToUi(keepCvValue){
 if(!cvLangSelect||syncingLanguage)return;
 syncingLanguage=true;
 const wanted=localStorage.getItem(key)==='en'?'en':'ar';
 cvLangSelect.value=wanted;
 cvLangSelect.dispatchEvent(new Event('change',{bubbles:true}));
 cvLangSelect.value=keepCvValue||cvLangSelect.value;
 syncingLanguage=false;
}
const langObserver=new MutationObserver(()=>{
 if(syncingLanguage)return;
 const wanted=localStorage.getItem(key)==='en'?'en':'ar';
 if(document.documentElement.lang!==wanted){
  const cvValue=cvLangSelect?.value||wanted;
  syncAppLanguageToUi(cvValue);
  applyUiLanguage(wanted);
 }
});
langObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});

$('#installAppBtn')?.addEventListener('click',async()=>{
 if(deferredInstall){deferredInstall.prompt();try{await deferredInstall.userChoice;}finally{deferredInstall=null;}return;}
 const ua=navigator.userAgent||'';
 const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const isStandalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const overlay=$('#installOverlay'),body=$('#installInstructions');
 if(isStandalone){body.textContent='التطبيق مثبت بالفعل على جهازك.';}
 else if(isIOS){body.innerHTML='<p>لتثبيت التطبيق على iPhone أو iPad:</p><ol><li>اضغط زر المشاركة <strong>Share</strong> في Safari.</li><li>اختر <strong>Add to Home Screen / إضافة إلى الشاشة الرئيسية</strong>.</li><li>اضغط <strong>Add / إضافة</strong>.</li></ol><p class="tiny muted">هذه خطوة يفرضها نظام iOS؛ لا يسمح Safari لموقع ويب بتثبيت نفسه تلقائياً.</p>';}
 else{body.innerHTML='<p>متصفحك لا يعرض نافذة التثبيت حالياً. افتح الموقع في Chrome أو متصفح يدعم تثبيت تطبيقات الويب، ثم جرّب الزر مرة أخرى.</p>';}
 overlay.classList.remove('hidden');
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;});
$('#installClose')?.addEventListener('click',()=>$('#installOverlay').classList.add('hidden'));
$('#installOverlay')?.addEventListener('click',e=>{if(e.target.id==='installOverlay')e.currentTarget.classList.add('hidden');});
$('#paymentClose')?.addEventListener('click',()=>$('#paymentOverlay').classList.add('hidden'));
$('#paymentOverlay')?.addEventListener('click',e=>{if(e.target.id==='paymentOverlay')e.currentTarget.classList.add('hidden');});
$('#copyCliqBtn')?.addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText('TAFAQ');$('#copyCliqBtn').innerHTML='تم نسخ TAFAQ ✓';}
 catch(_){$('#paymentMsg').textContent='اسم حساب كليك: TAFAQ';}
});
function openPayment(){paymentData=null;$('#senderAccountName').value='';$('#paymentMsg').textContent='';$('#paymentOverlay').classList.remove('hidden');}
$('#cvForm')?.addEventListener('submit',e=>{
 if(paymentData){return;}
 e.preventDefault();e.stopImmediatePropagation();openPayment();
},true);
$('#paymentForm')?.addEventListener('submit',e=>{
 e.preventDefault();
 const sender=$('#senderAccountName').value.trim();
 if(!sender){$('#senderAccountName').focus();return;}
 paymentData={provider:'CliQ',recipient:'TAFAQ',senderName:sender,amountJOD:3.54,amountUSD:5,currency:'JOD'};
 $('#paymentOverlay').classList.add('hidden');
 const form=$('#cvForm');
 form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
},true);

// Gate all first-time publication writes. The browser never publishes directly.
try{
 const proto=firebase.firestore.DocumentReference.prototype;
 if(!proto.__cvWorkflowPatched){
  const originalSet=proto.set;
  proto.set=function(data,options){
   let gated=false;
   if(this.path&&this.path.startsWith('cvs/')&&data&&data.published===true){
    if(!paymentData) return Promise.reject(new Error('يجب إدخال بيانات التحويل أولاً.'));
    data.published=false;
    data.status='pending_review';
    data.payment={...paymentData,submittedAt:firebase.firestore.FieldValue.serverTimestamp()};
    data.submittedAt=firebase.firestore.FieldValue.serverTimestamp();
    pendingSlugs.add(data.slug);gated=true;
   }
   const result=originalSet.call(this,data,options);
   if(gated)return result.then(value=>{
    paymentData=null;
    const m=$('#builderMsg');
    if(m)m.textContent='تم استلام طلبك وإرساله للإدارة. ستظهر حالة المراجعة وموعد الجاهزية هنا بعد اعتماد الطلب.';
    const s=$('#saveStatus');if(s)s.textContent='بانتظار موافقة الإدارة';
    setTimeout(refreshStatuses,700);
    return value;
   });
   return result;
  };
  proto.__cvWorkflowPatched=true;
 }
}catch(err){console.error('CV workflow initialization failed',err);}

function formatAmman(timestamp){
 if(!timestamp)return '';
 const date=timestamp.toDate?timestamp.toDate():new Date(timestamp);
 return new Intl.DateTimeFormat('ar-JO',{timeZone:'Asia/Amman',hour:'numeric',minute:'2-digit',hour12:true,year:'numeric',month:'short',day:'numeric'}).format(date);
}
async function refreshStatuses(){
 try{
  const user=firebase.auth().currentUser;if(!user)return;
  const snap=await firebase.firestore().collection('cvs').where('ownerId','==',user.uid).get();
  const bySlug=new Map();
  snap.forEach(doc=>{const v=doc.data();if(v.slug)bySlug.set(v.slug,v);});
  document.querySelectorAll('.cv-manager-card').forEach(card=>{
   const meta=card.querySelector('.cv-manager-info small');if(!meta)return;
   if(!meta.dataset.slug)meta.dataset.slug=(meta.textContent.split('·').pop()||'').trim();
   const slug=meta.dataset.slug;const row=bySlug.get(slug);if(!row)return;
   meta.dataset.status=row.status|| (row.published===true?'published':'draft');
   let label='';
   if(row.status==='pending_review')label=' · بانتظار مراجعة الإدارة';
   else if(row.status==='approved'&&row.readyAt)label=' · جاهزة للاستلام: '+formatAmman(row.readyAt);
   else if(row.status==='rejected')label=' · مرفوضة: '+(row.adminNote||'راجع الإدارة');
   else if(row.published===true)label=' · منشورة';
   meta.textContent=meta.textContent.replace(/ · (بانتظار مراجعة الإدارة|جاهزة للاستلام:.*|مرفوضة:.*|منشورة)$/,'')+label;
   const buttons=card.querySelectorAll('button');
   if(row.status==='pending_review'||row.status==='rejected'){
    buttons.forEach(b=>{if(['Preview','معاينة','بانتظار الموافقة'].includes(b.textContent.trim())||b.title==='تظهر السيرة بعد موافقة الإدارة'){b.disabled=true;b.title='تظهر السيرة بعد موافقة الإدارة';b.textContent='بانتظار الموافقة';}});
   }else{
    buttons.forEach(b=>{if(b.title==='تظهر السيرة بعد موافقة الإدارة'||b.textContent.trim()==='بانتظار الموافقة'){b.disabled=false;b.title='';b.textContent=localStorage.getItem(key)==='en'?'Preview':'معاينة';}});
   }
   if(card.classList.contains('selected')&&row.data?.photoUrl&&!$('#photoInput')?.files?.length){
    const box=$('#photoPreview');
    if(box&&!box.querySelector('img')){box.innerHTML='';const img=document.createElement('img');img.className='photo-live-preview';img.alt='الصورة الشخصية المحفوظة';img.src=row.data.photoUrl;const cap=document.createElement('span');cap.textContent='الصورة الشخصية الحالية';box.append(img,cap);}
   }
  });
 }catch(e){console.warn('Could not refresh CV statuses',e);}
}
const observer=new MutationObserver(()=>{if(firebase.auth().currentUser)setTimeout(refreshStatuses,250);});
const list=$('#cvList');if(list)observer.observe(list,{childList:true,subtree:true});
document.addEventListener('click',e=>{
 const btn=e.target.closest('#previewBtn,.cv-manager-actions button');
 if(!btn)return;
 if(btn.id==='previewBtn'){
  const selected=document.querySelector('#cvList .cv-manager-card.selected .cv-manager-info small');
  if(selected&&(selected.dataset.status==='pending_review'||selected.dataset.status==='rejected')){
   e.preventDefault();e.stopImmediatePropagation();alert('السيرة غير متاحة للعامة قبل موافقة الإدارة.');return;
  }
 }
 if(btn.textContent.trim()==='معاينة السيرة الحالية'&&!document.querySelector('#cvList .cv-manager-card'))return;
 if(btn.disabled)return;
 const card=btn.closest('.cv-manager-card');
 if(card&&btn.textContent.trim()==='معاينة'){
  const meta=card.querySelector('.cv-manager-info small')?.textContent||'';
  if(meta.includes('بانتظار مراجعة الإدارة')||meta.includes('مرفوضة')){e.preventDefault();e.stopImmediatePropagation();alert('السيرة غير متاحة للعامة قبل موافقة الإدارة.');}
 }
},true);

// Live personal-photo preview, without uploading the image.
$('#photoInput')?.addEventListener('change',e=>{
 const file=e.target.files?.[0],box=$('#photoPreview');if(!box)return;
 box.innerHTML='';
 if(!file){box.textContent='لا توجد صورة مختارة';return;}
 if(!file.type.startsWith('image/')){box.textContent='الملف ليس صورة صالحة.';return;}
 const img=document.createElement('img');img.className='photo-live-preview';img.alt='معاينة الصورة الشخصية';
 img.src=URL.createObjectURL(file);img.onload=()=>URL.revokeObjectURL(img.src);
 const caption=document.createElement('span');caption.textContent=file.name;
 box.append(img,caption);
});
document.addEventListener('DOMContentLoaded',()=>setTimeout(refreshStatuses,900));
setInterval(refreshStatuses,30000);
})();
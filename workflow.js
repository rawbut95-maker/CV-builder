(() => {
'use strict';
const $=s=>document.querySelector(s);
const pendingSlugs=new Set();
let paymentData=null,deferredInstall=null;
const key='cvStudioPreferredLanguage';
const translations={
 ar:{install:'تحميل التطبيق',paymentTitle:'رسوم مراجعة ونشر السيرة الذاتية',paymentIntro:'حوّل المبلغ عبر كليك إلى حساب TAFAQ، ثم اكتب اسم صاحب الحساب الذي أُجري التحويل منه.',cliqAccount:'كليك · TAFAQ',copyAccount:'نسخ اسم الحساب',senderNameLabel:'اسم صاحب الحساب المُحوِّل',senderNamePlaceholder:'اكتب الاسم كما يظهر في حساب كليك',paymentNote:'لن تُنشر سيرتك للعامة قبل مراجعة التحويل والموافقة من الإدارة.',paymentSubmit:'تأكيد التحويل ورفع الطلب للإدارة',installTitle:'تثبيت CV Studio',login:'تسجيل الدخول',signup:'إنشاء حساب',logout:'تسجيل الخروج',welcome:'أنشئ سيرتك الذاتية الاحترافية',intro:'أنشئ صفحة CV خاصة بك، أرفق شهاداتك، وشارك رابطك أو حمّل PDF.',builderTitle:'منشئ سيرتك الذاتية',builderIntro:'أنشئ عدة سير ذاتية واحفظ كل واحدة برابط مستقل.',myCvs:'سيرتي الذاتية',myCvsHelp:'يمكنك إنشاء أكثر من سيرة وتعديلها أو معاينتها أو حذفها.',newCv:'+ إنشاء CV جديدة',loadingCvs:'جارٍ تحميل السير الذاتية...',cvEditor:'بيانات السيرة الذاتية',personal:'المعلومات الشخصية',fullName:'الاسم الكامل',title:'المسمى الوظيفي',location:'الموقع',phone:'رقم الهاتف',email:'البريد الإلكتروني',whatsapp:'رقم واتساب (مع رمز الدولة)',summary:'الملخص المهني',profilePhoto:'الصورة الشخصية (اختيارية)',noPhoto:'لا توجد صورة مختارة',education:'التعليم',certs:'الشهادات والدورات',experience:'الخبرات العملية',skills:'المهارات',languages:'اللغات',languagesHint:'اكتب اللغات ومستواها، كل لغة في سطر',save:'حفظ وطلب نشر السيرة الذاتية',preview:'معاينة السيرة الحالية',clearEditor:'تفريغ النموذج / سيرة جديدة',chooseCvLanguage:'اختر اللغة التي تريد أن تظهر بها سيرتك الذاتية',languageHelp:'ستظهر عناوين السيرة وأقسامها باللغة التي تختارها.',authNote:'يتطلب الموقع تفعيل Firebase Authentication وCloud Firestore فقط.'},
 en:{install:'Install app',paymentTitle:'CV review and publication fee',paymentIntro:'Transfer the amount via CliQ to TAFAQ, then enter the name shown on the account used for the transfer.',cliqAccount:'CliQ · TAFAQ',copyAccount:'Copy account name',senderNameLabel:'Name on the sending account',senderNamePlaceholder:'Enter the name exactly as shown in CliQ',paymentNote:'Your CV will not be public until the payment and request are reviewed and approved.',paymentSubmit:'Confirm transfer and submit request',installTitle:'Install CV Studio',login:'Sign in',signup:'Create account',logout:'Sign out',welcome:'Build your professional CV',intro:'Create your CV page, attach certificates, share your link or download a PDF.',builderTitle:'CV Builder',builderIntro:'Create multiple CVs and keep a separate link for each one.',myCvs:'My CVs',myCvsHelp:'Create, edit, preview or delete multiple CVs.',newCv:'+ Create a new CV',loadingCvs:'Loading your CVs...',cvEditor:'CV details',personal:'Personal information',fullName:'Full name',title:'Professional title',location:'Location',phone:'Phone number',email:'Email address',whatsapp:'WhatsApp number (with country code)',summary:'Professional summary',profilePhoto:'Profile photo (optional)',noPhoto:'No photo selected',education:'Education',certs:'Certificates & training',experience:'Work experience',skills:'Skills',languages:'Languages',languagesHint:'Enter languages and proficiency, one per line',save:'Save and request CV publication',preview:'Preview current CV',clearEditor:'Clear form / New CV',chooseCvLanguage:'Choose the language for your CV',languageHelp:'CV headings and sections use your selected language.',authNote:'Enable Firebase Authentication and Cloud Firestore.'}
};
function applyUiLanguage(lang){
 const d=translations[lang]||translations.ar;
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 if(window.setCvStudioUiLanguage)window.setCvStudioUiLanguage(lang);
 document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(d[k])el.textContent=d[k]});
 document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{const k=el.dataset.i18nPlaceholder;if(d[k])el.placeholder=d[k]});
 const authSubmit=$('#authSubmit');if(authSubmit)authSubmit.textContent=($('#signupTab')?.classList.contains('active'))?d.signup:d.login;
 const install=$('#installAppBtn');if(install)install.textContent=d.install;
 const selector=$('#uiLanguage');if(selector)selector.value=lang;
}
const initial=localStorage.getItem(key)==='en'?'en':'ar';
applyUiLanguage(initial);
$('#uiLanguage')?.addEventListener('change',e=>{const lang=e.target.value==='en'?'en':'ar';localStorage.setItem(key,lang);applyUiLanguage(lang);setTimeout(refreshStatuses,0);});

function isInstalled(){return window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true;}
function updateInstallButton(){const btn=$('#installAppBtn');if(btn)btn.classList.toggle('hidden',isInstalled());}
updateInstallButton();
window.addEventListener('appinstalled',()=>{deferredInstall=null;updateInstallButton();});
window.addEventListener('pageshow',updateInstallButton);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateInstallButton();});

$('#installAppBtn')?.addEventListener('click',async()=>{
 if(deferredInstall){const promptEvent=deferredInstall;deferredInstall=null;await promptEvent.prompt();const choice=await promptEvent.userChoice;if(choice?.outcome==='accepted')updateInstallButton();return;}
 const ua=navigator.userAgent||'';
 const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const isStandalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const overlay=$('#installOverlay'),body=$('#installInstructions');
 if(isStandalone){body.textContent='التطبيق مثبت بالفعل على جهازك.';}
 else if(isIOS){body.innerHTML='<p>لتثبيت التطبيق على iPhone أو iPad:</p><ol><li>اضغط زر المشاركة <strong>Share</strong> في Safari.</li><li>اختر <strong>Add to Home Screen / إضافة إلى الشاشة الرئيسية</strong>.</li><li>اضغط <strong>Add / إضافة</strong>.</li></ol><p class="tiny muted">هذه خطوة يفرضها نظام iOS؛ لا يسمح Safari لموقع ويب بتثبيت نفسه تلقائياً.</p>';}
 else{body.innerHTML='<p>متصفحك لا يعرض نافذة التثبيت حالياً. افتح الموقع في Chrome أو متصفح يدعم تثبيت تطبيقات الويب، ثم جرّب الزر مرة أخرى.</p>';}
 overlay.classList.remove('hidden');
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;updateInstallButton();});
$('#requestReceivedClose')?.addEventListener('click',()=>$('#requestReceivedPopup')?.classList.add('hidden'));
$('#requestReceivedPopup')?.addEventListener('click',e=>{if(e.target.id==='requestReceivedPopup')e.currentTarget.classList.add('hidden');});
$('#customerApprovalClose')?.addEventListener('click',()=>$('#customerApprovalPopup')?.classList.add('hidden'));
$('#customerApprovalPopup')?.addEventListener('click',e=>{if(e.target.id==='customerApprovalPopup')e.currentTarget.classList.add('hidden');});
$('#installClose')?.addEventListener('click',()=>$('#installOverlay').classList.add('hidden'));
$('#installOverlay')?.addEventListener('click',e=>{if(e.target.id==='installOverlay')e.currentTarget.classList.add('hidden');});
$('#paymentClose')?.addEventListener('click',()=>$('#paymentOverlay').classList.add('hidden'));
$('#paymentOverlay')?.addEventListener('click',e=>{if(e.target.id==='paymentOverlay')e.currentTarget.classList.add('hidden');});
$('#copyCliqBtn')?.addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText('TAFAQ');$('#copyCliqBtn').innerHTML='تم نسخ TAFAQ ✓';}
 catch(_){$('#paymentMsg').textContent='اسم حساب كليك: TAFAQ';}
});
function nextPickupTime(now=new Date()){const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));const y=+parts.year,mo=+parts.month,d=+parts.day,h=+parts.hour,mi=+parts.minute,se=+parts.second,offset=Date.UTC(y,mo-1,d,h,mi,se)-now.getTime(),current=h*60+mi,slots=[600,840,1080,1320];let target=slots.find(x=>x>current),dayOffset=0;if(target===undefined){target=slots[0];dayOffset=1;}return new Date(Date.UTC(y,mo-1,d+dayOffset,Math.floor(target/60),target%60)-offset);}
function openPayment(){paymentData=null;$('#senderAccountName').value='';$('#paymentMsg').textContent='';$('#paymentOverlay').classList.remove('hidden');}
$('#cvForm')?.addEventListener('submit',e=>{
 if(paymentData){return;}
 e.preventDefault();e.stopImmediatePropagation();openPayment();
},true);
$('#paymentForm')?.addEventListener('submit',e=>{
 e.preventDefault();
 const sender=$('#senderAccountName').value.trim();
 if(!sender){$('#senderAccountName').focus();return;}
 paymentData={provider:'CliQ',recipient:'TAFAQ',senderName:sender,amountJOD:3.54,amountUSD:5,currency:'JOD',estimatedReadyAt:firebase.firestore.Timestamp.fromDate(nextPickupTime())};
 const pickupTime=$('#pickupTimeText');
 if(pickupTime)pickupTime.textContent=formatAmman(paymentData.estimatedReadyAt);
 const pickupMessage=$('#pickupConfirmMessage');
 if(pickupMessage)pickupMessage.textContent=localStorage.getItem(key)==='en'
  ?'Your CV is scheduled for delivery at the date and time shown above. Please confirm this appointment. After confirming, your request will be sent for review and you can wait for your CV.'
  :'موعد استلام سيرتك الذاتية المحدد هو الموعد والتاريخ الموضحان أعلاه. يرجى تأكيد الموعد، وبعدها سيُرسل طلبك للمراجعة وتنتظر تجهيز سيرتك الذاتية.';
 $('#paymentOverlay').classList.add('hidden');
 $('#pickupConfirmOverlay').classList.remove('hidden');
},true);

$('#pickupConfirmBack')?.addEventListener('click',()=>{
 $('#pickupConfirmOverlay').classList.add('hidden');
 paymentData=null;
 $('#paymentOverlay').classList.remove('hidden');
});
$('#pickupConfirmBtn')?.addEventListener('click',()=>{
 if(!paymentData)return;
 $('#pickupConfirmBtn').disabled=true;
 $('#pickupConfirmOverlay').classList.add('hidden');
 const form=$('#cvForm');
 form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
 setTimeout(()=>{const btn=$('#pickupConfirmBtn');if(btn)btn.disabled=false;},500);
});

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
    data.estimatedReadyAt=paymentData.estimatedReadyAt;
    data.submittedAt=firebase.firestore.FieldValue.serverTimestamp();
    pendingSlugs.add(data.slug);gated=true;
   }
   const result=originalSet.call(this,data,options);
   if(gated)return result.then(value=>{
    paymentData=null;
    const receipt=$('#requestReceivedPopup'),receiptTitle=$('#requestReceivedTitle'),receiptMessage=$('#requestReceivedMessage');
    const en=localStorage.getItem(key)==='en';
    if(receiptTitle)receiptTitle.textContent=en?'Request received':'تم استلام طلبك';
    if(receiptMessage)receiptMessage.textContent=en?'Your payment details have been submitted successfully. Your CV is now awaiting administration approval. The estimated delivery appointment is shown below. Thank you for your patience.':'تم استلام طلبك بعد تأكيد الدفع بنجاح. طلبك الآن بانتظار موافقة الإدارة، وموعد استلام السيرة موضح أدناه. نعتذر على التأخير، شكراً لانتظارك.';
    const receiptTime=$('#requestReceivedTime');if(receiptTime)receiptTime.textContent=formatAmman(paymentData?.estimatedReadyAt||data.estimatedReadyAt);
    receipt?.classList.remove('hidden');
    const m=$('#builderMsg');if(m)m.textContent='';
    const s=$('#saveStatus');if(s)s.textContent=en?'Awaiting administration approval':'بانتظار موافقة الإدارة';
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
 const lang=localStorage.getItem(key)==='en'?'en':'ar';
 return new Intl.DateTimeFormat(lang==='en'?'en-JO':'ar-JO',{timeZone:'Asia/Amman',hour:'numeric',minute:'2-digit',hour12:true,year:'numeric',month:'short',day:'numeric'}).format(date);
}
function showCustomerStatus(row,slug){
 const box=$('#customerStatusNotice');if(!box)return;
 const en=localStorage.getItem(key)==='en';
 if(row.status!=='approved')$('#customerApprovalPopup')?.classList.add('hidden');
 box.classList.add('hidden');box.classList.remove('is-pending','is-ready','is-rejected');
 if(row.status==='pending_review'){
  box.classList.add('is-pending');
  box.textContent=en
   ?'Your request has been received and is under review. Thank you for confirming the delivery appointment.'
   :'تم استلام طلبك، وهو الآن قيد مراجعة الإدارة. شكراً لتأكيدك موعد الاستلام.';
 }else if(row.status==='approved'){
  box.classList.add('is-ready');
  box.textContent=en?'We apologize for the delay. Thank you for waiting.':'نعتذر على التأخير، شكراً لانتظارك.';
  const approvedKey='cvStudioApprovalNotice_'+slug;
  const approvalVersion=row.approvedAt?.toMillis?.()||row.readyAt?.toMillis?.()||'approved';
  if(slug&&localStorage.getItem(approvedKey)!==String(approvalVersion)){
   localStorage.setItem(approvedKey,String(approvalVersion));
   const popup=$('#customerApprovalPopup'),heading=$('#customerApprovalTitle'),message=$('#customerApprovalMessage');
   if(heading)heading.textContent=en?'Your request has been approved':'تم اعتماد طلبك';
   if(message)message.textContent=en?'We apologize for the delay. Thank you for waiting.':'نعتذر على التأخير، شكراً لانتظارك.';
   popup?.classList.remove('hidden');
  }
 }else if(row.status==='rejected'){
  box.classList.add('is-rejected');
  box.textContent=(en?'Your CV needs an update: ':'تحتاج سيرتك الذاتية إلى تعديل: ')+(row.adminNote|| (en?'Please edit and submit it again.':'يرجى تعديلها وإرسالها مجدداً.'));
 }else box.classList.add('hidden');
}
async function refreshStatuses(){
 try{
  const user=firebase.auth().currentUser;if(!user)return;
  const snap=await firebase.firestore().collection('cvs').where('ownerId','==',user.uid).get();
  const bySlug=new Map();snap.forEach(doc=>{const v=doc.data();if(v.slug)bySlug.set(v.slug,v);});
  let selectedRow=null;
  document.querySelectorAll('.cv-manager-card').forEach(card=>{
   const meta=card.querySelector('.cv-manager-info small');if(!meta)return;
   const slug=meta.dataset.slug||(meta.textContent.split('·').pop()||'').trim();meta.dataset.slug=slug;
   const row=bySlug.get(slug);if(!row)return;
   const previous=meta.dataset.status;meta.dataset.status=row.status||(row.published===true?'published':'draft');
   const en=localStorage.getItem(key)==='en';
   const base=(row.data?.cvLanguage==='en'?'English':'العربية')+' · '+slug;
   let statusText='';
   if(row.status==='pending_review')statusText=en?' · Awaiting review':' · قيد مراجعة الطلب';
   else if(row.status==='approved')statusText=en?' · Approved':' · تمت الموافقة';
   else if(row.status==='rejected')statusText=en?' · Needs changes':' · يحتاج إلى تعديل';
   else if(row.published===true)statusText=en?' · Published':' · منشورة';
   meta.textContent=base+statusText;
   const preview=card.querySelector('[data-action="preview"]');
   if(preview){
    if(row.status==='pending_review'){
     preview.disabled=true;preview.textContent=en?'CV being processed':'بانتظار إتمام السيرة الذاتية';preview.title=en?'Available after review':'ستصبح المعاينة متاحة بعد مراجعة الطلب';
    }else if(row.status==='rejected'){
     preview.disabled=true;preview.textContent=en?'Update required':'تحتاج إلى تعديل';preview.title=en?'Edit the CV and submit again':'عدّل السيرة ثم أرسلها مجدداً';
    }else{
     preview.disabled=false;preview.textContent=en?'Preview CV':'معاينة السيرة الذاتية';preview.title='';
    }
   }
   if(card.classList.contains('selected')){selectedRow=row;showCustomerStatus(row,slug);}
   if(card.classList.contains('selected')&&row.data?.photoUrl&&!$('#photoInput')?.files?.length){
    const box=$('#photoPreview');if(box&&!box.querySelector('img')){box.innerHTML='';const img=document.createElement('img');img.className='photo-live-preview';img.alt=en?'Saved profile photo':'الصورة الشخصية المحفوظة';img.src=row.data.photoUrl;const cap=document.createElement('span');cap.textContent=en?'Current profile photo':'الصورة الشخصية الحالية';box.append(img,cap);}
   }
   
  });
  if(selectedRow){
   const selectedMeta=document.querySelector('#cvList .cv-manager-card.selected .cv-manager-info small');
   showCustomerStatus(selectedRow,selectedMeta?.dataset.slug||'');
   const mainPreview=$('#previewBtn'),en=localStorage.getItem(key)==='en';
   if(mainPreview){
    if(selectedRow.status==='pending_review'){mainPreview.disabled=true;mainPreview.textContent=en?'CV being processed':'بانتظار إتمام السيرة الذاتية';}
    else if(selectedRow.status==='rejected'){mainPreview.disabled=true;mainPreview.textContent=en?'Update required':'تحتاج إلى تعديل';}
    else{mainPreview.disabled=false;mainPreview.textContent=en?'Preview CV':'معاينة السيرة الذاتية';}
   }
  }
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
   e.preventDefault();e.stopImmediatePropagation();alert(localStorage.getItem(key)==='en'?'The CV preview will be available after the request is approved.':'ستتوفر معاينة السيرة الذاتية بعد اعتماد الطلب.');return;
  }
 }
 if(btn.textContent.trim()==='معاينة السيرة الحالية'&&!document.querySelector('#cvList .cv-manager-card'))return;
 if(btn.disabled)return;
 const card=btn.closest('.cv-manager-card');
 if(card&&btn.dataset.action==='preview'){
  const meta=card.querySelector('.cv-manager-info small')?.textContent||'';
  if(meta.includes('قيد مراجعة الطلب')||meta.includes('Awaiting review')||meta.includes('يحتاج إلى تعديل')||meta.includes('Needs changes')){e.preventDefault();e.stopImmediatePropagation();alert(localStorage.getItem(key)==='en'?'The CV preview will be available after the request is approved.':'ستتوفر معاينة السيرة الذاتية بعد اعتماد الطلب.');}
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
(() => {
'use strict';
const $=s=>document.querySelector(s);
let auth,db;
function msg(el,s,bad=false){el.textContent=s;el.classList.toggle('error',bad);}
function init(){if(!window.FIREBASE_CONFIG)throw Error('Firebase config missing');if(!firebase.apps.length)firebase.initializeApp(FIREBASE_CONFIG);auth=firebase.auth();db=firebase.firestore();}
function nextPickupTime(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 const y=+parts.year,mo=+parts.month,d=+parts.day,h=+parts.hour,mi=+parts.minute,se=+parts.second;
 const localAsUTC=Date.UTC(y,mo-1,d,h,mi,se),offset=localAsUTC-now.getTime();
 const current=h*60+mi,slots=[12*60,17*60,22*60];
 let target=slots.find(x=>x>current),dayOffset=0;
 if(target===undefined){target=slots[0];dayOffset=1;}
 const targetUTC=Date.UTC(y,mo-1,d+dayOffset,Math.floor(target/60),target%60)-offset;
 return new Date(targetUTC);
}
function fmt(date){return new Intl.DateTimeFormat('ar-JO',{timeZone:'Asia/Amman',hour:'numeric',minute:'2-digit',hour12:true,weekday:'long',day:'numeric',month:'long'}).format(date);}
async function checkAdmin(user){
 const doc=await db.collection('admins').doc(user.uid).get();
 if(!doc.exists)throw Error('هذا الحساب غير مخوّل للوصول إلى لوحة الإدارة. أضف UID الحساب إلى admins في Firestore.');
 $('#adminLogin').classList.add('hidden');$('#adminPanel').classList.remove('hidden');$('#adminLogout').classList.remove('hidden');await loadRequests();
}
async function loadRequests(){
 const box=$('#adminRequests');box.innerHTML='<p class="muted">جارٍ تحميل الطلبات...</p>';
 try{
  const snap=await db.collection('cvs').where('status','==','pending_review').get();
  if(snap.empty){box.innerHTML='<p class="muted">لا توجد طلبات معلّقة حالياً.</p>';return;}
  box.innerHTML='';
  snap.forEach(doc=>{
   const v=doc.data(),p=v.payment||{},card=document.createElement('article');card.className='admin-request';
   const h=document.createElement('h2');h.textContent=v.fullName||v.data?.name||'سيرة بدون اسم';
   const info=document.createElement('div');info.className='admin-request-info';
   const lines=[['معرّف صاحب الحساب',v.ownerId||'—'],['البريد الإلكتروني في السيرة',v.data?.email||'—'],['رقم الهاتف في السيرة',v.data?.phone||'—'],['اسم صاحب حساب كليك المحوِّل',p.senderName||'غير مدخل'],['الحساب المستلم',p.recipient||'TAFAQ'],['المبلغ',`${p.amountJOD||3.54} د.أ (${p.amountUSD||5} USD)`],['المسمى الوظيفي',v.data?.title||'—']];
   lines.forEach(([k,val])=>{const row=document.createElement('p');const b=document.createElement('strong');b.textContent=k+': ';const span=document.createElement('span');span.textContent=val;row.append(b,span);info.append(row);});
   const cvDetails=document.createElement('details');cvDetails.className='admin-cv-details';
   const summary=document.createElement('summary');summary.textContent='عرض تفاصيل السيرة الذاتية';cvDetails.append(summary);
   const d=v.data||{};const detailLines=[['الملخص المهني',d.summary],['التعليم',(d.education||[]).map(x=>[x.degree,x.institution,x.year,x.details].filter(Boolean).join(' · ')).join(' | ')],['الشهادات والدورات',(d.certificates||[]).map(x=>[x.name,x.issuer,x.date].filter(Boolean).join(' · ')).join(' | ')],['الخبرات العملية',(d.experience||[]).map(x=>[x.position,x.employer,x.period,x.details].filter(Boolean).join(' · ')).join(' | ')],['المهارات',(d.skills||[]).join('، ')],['اللغات',d.languages]];
   detailLines.forEach(([label,value])=>{if(!value)return;const row=document.createElement('p');const strong=document.createElement('strong');strong.textContent=label+': ';const span=document.createElement('span');span.textContent=value;row.append(strong,span);cvDetails.append(row);});
   const actions=document.createElement('div');actions.className='admin-actions';
   const approve=document.createElement('button');approve.className='primary';approve.textContent='موافقة ونشر السيرة';
   approve.onclick=async()=>{approve.disabled=true;try{const readyAt=nextPickupTime(new Date());await db.collection('cvs').doc(doc.id).update({published:true,status:'approved',approvedAt:firebase.firestore.FieldValue.serverTimestamp(),readyAt:firebase.firestore.Timestamp.fromDate(readyAt),adminNote:''});await loadRequests();}catch(e){approve.disabled=false;alert('تعذر اعتماد الطلب: '+e.message);}};
   const reject=document.createElement('button');reject.className='danger';reject.textContent='رفض الطلب';
   reject.onclick=async()=>{const note=prompt('سبب الرفض (اختياري):','');if(note===null)return;reject.disabled=true;try{await db.collection('cvs').doc(doc.id).update({published:false,status:'rejected',adminNote:note,reviewedAt:firebase.firestore.FieldValue.serverTimestamp()});await loadRequests();}catch(e){reject.disabled=false;alert('تعذر رفض الطلب: '+e.message);}};
   actions.append(approve,reject);card.append(h,info,cvDetails,actions);box.append(card);
  });
 }catch(e){box.textContent='تعذر تحميل الطلبات: '+e.message;}
}
try{init();}catch(e){msg($('#adminLoginMsg'),e.message,true);}
$('#adminLoginForm').onsubmit=async e=>{e.preventDefault();try{const c=await auth.signInWithEmailAndPassword($('#adminEmail').value.trim(),$('#adminPassword').value);await checkAdmin(c.user);}catch(err){msg($('#adminLoginMsg'),err.message,true);}};
$('#adminLogout').onclick=()=>auth.signOut();
$('#refreshAdmin').onclick=loadRequests;
auth?.onAuthStateChanged(async user=>{if(!user){$('#adminLogin').classList.remove('hidden');$('#adminPanel').classList.add('hidden');$('#adminLogout').classList.add('hidden');return;}try{await checkAdmin(user);}catch(e){msg($('#adminLoginMsg'),e.message,true);await auth.signOut();}});
})();
(() => {
const $=s=>document.querySelector(s), cfg=window.CV_CONFIG||{};
const root=$("#cvRoot"),loading=$("#cvLoading"),error=$("#cvError");
let data=null,certIndex=0,certs=[],lang="en";
function client(){if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||cfg.supabaseUrl.includes("YOUR-PROJECT"))throw Error("CV platform is not configured yet.");return window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey)}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function linkFor(url,label){return url?`<a href="${esc(url)}">${esc(label)}</a>`:esc(label)}
function section(title,body){return `<section class="cv-section"><h2>${esc(title)}</h2>${body}</section>`}
function render(){
const ar=lang==="ar";document.documentElement.lang=lang;document.documentElement.dir=ar?"rtl":"ltr";
document.title=(data.name||"CV")+" | CV";
const h=ar?["الملخص المهني","التعليم","الشهادات والدورات","الخبرات العملية","المهارات","اللغات"]:["PROFESSIONAL SUMMARY","EDUCATION","CERTIFICATIONS & TRAINING","WORK EXPERIENCE","SKILLS","LANGUAGES"];
let html=`<header class="cv-header"><div><h1 class="cv-name">${esc(data.name)}</h1><div class="cv-title">${esc(data.title)}</div><div class="cv-location">${esc(data.location||"")}</div><div class="cv-contact">${data.phone?linkFor("tel:"+data.phone,data.phone):""}${data.email?linkFor("mailto:"+data.email,data.email):""}</div></div>${data.photoUrl?`<img class="cv-photo" src="${esc(data.photoUrl)}" alt="Profile photo">`:""}</header>`;
if(data.summary)html+=section(h[0],`<p>${esc(data.summary).replace(/\n/g,"<br>")}</p>`);
if(data.education?.length)html+=section(h[1],data.education.map(x=>`<div class="cv-entry"><strong>${esc(x.degree)}</strong>${x.institution?" · "+esc(x.institution):""}${x.year?" · "+esc(x.year):""}${x.details?"<br>"+esc(x.details):""}</div>`).join(""));
certs=data.certificates||[];
if(certs.length)html+=section(h[2],certs.map((x,i)=>`<div class="cv-entry"><strong>${esc(x.name)}</strong>${x.issuer?" · "+esc(x.issuer):""}${x.date?" · "+esc(x.date):""}${x.imageUrl?` <button class="cert-button" data-cert="${i}">${ar?"انقر لمشاهدة الشهادة":"Click to view"}</button>`:""}</div>`).join(""));
if(data.experience?.length)html+=section(h[3],data.experience.map(x=>`<div class="cv-entry"><strong>${esc(x.position)}</strong>${x.employer?" · "+esc(x.employer):""}${x.period?" · "+esc(x.period):""}${x.details?"<br>"+esc(x.details):""}</div>`).join(""));
if(data.skills?.length)html+=section(h[4],`<ul class="cv-list">${data.skills.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`);
if(data.languages)html+=section(h[5],`<p>${esc(data.languages).replace(/\n/g,"<br>")}</p>`);
root.innerHTML=html;
const contacts=document.createElement("nav");contacts.className="cv-contacts-float";
if(data.phone)contacts.innerHTML+=`<a href="tel:${esc(data.phone)}" aria-label="Call">☎</a>`;
if(data.whatsapp)contacts.innerHTML+=`<a href="https://wa.me/${esc(data.whatsapp.replace(/\D/g,""))}" target="_blank" rel="noopener" aria-label="WhatsApp">◉</a>`;
if(data.email)contacts.innerHTML+=`<a href="mailto:${esc(data.email)}" aria-label="Email">✉</a>`;
document.querySelector(".cv-contacts-float")?.remove();document.body.append(contacts);
root.classList.remove("hidden");loading.classList.add("hidden");
}
async function init(){try{const slug=new URLSearchParams(location.search).get("slug");if(!slug)throw Error("CV link is missing a profile identifier.");const sb=client();const {data:row,error:e}=await sb.from("cvs").select("data,full_name,published").eq("slug",slug).eq("published",true).single();if(e)throw e;if(!row)throw Error("This CV is unavailable.");data=row.data;render()}catch(e){loading.classList.add("hidden");error.textContent=e.message+" / تعذر تحميل السيرة الذاتية.";error.classList.remove("hidden")}}
$("#cvLang").onclick=()=>{lang=lang==="en"?"ar":"en";$("#cvLang").textContent=lang==="en"?"العربية":"English";$("#pdfBtn").textContent=lang==="en"?"Download PDF":"تحميل PDF";if(data)render()};
$("#pdfBtn").onclick=()=>window.print();
function openCert(i){certIndex=(i+certs.length)%certs.length;$("#modalPhoto").src=certs[certIndex].imageUrl;$("#certModal").classList.remove("hidden")}
$("#closeModal").onclick=()=>$("#certModal").classList.add("hidden");$("#prevCert").onclick=()=>openCert(certIndex-1);$("#nextCert").onclick=()=>openCert(certIndex+1);
root.addEventListener("click",e=>{const b=e.target.closest("[data-cert]");if(b)openCert(Number(b.dataset.cert))});
$("#certModal").addEventListener("click",e=>{if(e.target.id==="certModal")$("#certModal").classList.add("hidden")});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#certModal").classList.add("hidden")});
init();
})();
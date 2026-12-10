var I8=new Set(["asshole","assholes","bastard","bastards","bitch","bitches","bitching","bullshit","cunt","cunts","fuck","fucked","fucker","fuckers","fucking","fucks","motherfucker","motherfuckers","motherfucking","shit","shits","shitting","shitty"]);function i5(a){return(a.normalize("NFKC").replace(/\p{Cf}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).some(h=>I8.has(h))}function o5(a){for(let w of document.querySelectorAll("[data-review-text]"))w.addEventListener("click",()=>{let{reviewEndpoint:M,reviewLibrary:d,reviewAuthor:u}=w.dataset;if(!M||!d||!u)return;let q=new URLSearchParams({action:"read",kind:"review",library:d,author:u});fetch(M,{method:"POST",body:q,keepalive:!0}).catch(()=>{})},{signal:a});let c=document.getElementById("review-list");if(!c)return;let s=document.querySelector("[data-review-vote-notice]"),h=s?.querySelector("[data-review-vote-title]"),i=s?.querySelector("[data-review-vote-copy]");if(s&&h&&i){let w,M=()=>{window.clearTimeout(w),s.hidden=!0};s.querySelector("[data-dismiss-review-vote]")?.addEventListener("click",M,{signal:a}),a.addEventListener("abort",M,{once:!0});for(let d of c.querySelectorAll("[data-review-vote-hint]"))d.addEventListener("click",()=>{M();let u=d.dataset.reviewVoteHint==="own";s.hidden=!1,h.textContent=u?"That\u2019s your review":"Sign in to vote",i.textContent=u?"You can vote on other people\u2019s reviews.":"Use your Discord account to like or dislike a review.",w=window.setTimeout(M,4500)},{signal:a})}let n=Array.from(c.querySelectorAll("[data-review-row]")),r=[...n].sort((w,M)=>(M.dataset.reviewPosted??"").localeCompare(w.dataset.reviewPosted??"")||w.id.localeCompare(M.id)),m=document.querySelectorAll("[data-review-order]"),p=document.querySelector("[data-review-vote-error]"),z=new URL(location.href).searchParams.get("review_sort")==="popular"?"popular":"latest";function f(){let w=z==="latest"?r:[...r].sort((M,d)=>Number(d.dataset.reviewLikes)-Number(M.dataset.reviewLikes)||Number(M.dataset.reviewDislikes)-Number(d.dataset.reviewDislikes));for(let[M,d]of w.entries()){let u=c?.children[M];if(u!==d){let q=d.contains(document.activeElement)?document.activeElement:null;c?.insertBefore(d,u??null),q instanceof HTMLElement&&q.focus({preventScroll:!0})}}}for(let w of m)w.addEventListener("click",M=>{if(!(M.button!==0||M.ctrlKey||M.metaKey||M.shiftKey||M.altKey)){M.preventDefault(),M.stopPropagation(),z=w.dataset.reviewOrder==="popular"?"popular":"latest";for(let d of m)d===w?d.setAttribute("aria-current","true"):d.removeAttribute("aria-current");history.replaceState(history.state,"",w.href),f()}},{signal:a});for(let w of n){let g=function(){let _=d.likes+ +(u===1)-+(d.value===1),j=d.dislikes+ +(u===-1)-+(d.value===-1);w.dataset.reviewLikes=String(_),w.dataset.reviewDislikes=String(j);for(let I of M.querySelectorAll('button[name="vote"]')){let C=I.value==="1",U=C?_:j;I.setAttribute("aria-pressed",String(Number(I.value)===u)),I.setAttribute("aria-label",`${C?"Like":"Dislike"} review (${U})`);let a1=I.querySelector("[data-vote-count]");a1&&(a1.textContent=String(U))}z==="popular"&&f()},M=w.querySelector("[data-review-vote]");if(!M)continue;let d={likes:Number(w.dataset.reviewLikes),dislikes:Number(w.dataset.reviewDislikes),value:Number(M.dataset.reviewVote)},u=d.value,q=!1;async function k(_){if(!q){q=!0;try{for(;u!==d.value;){let j=new FormData(_);j.set("vote",String(u));let I=await fetch(_.getAttribute("action")??location.href,{method:"POST",body:j,headers:{Accept:"application/json"},redirect:"error"});if(!I.ok)throw new Error("Vote failed");d=await I.json(),a.aborted||g()}}catch{u=d.value,a.aborted||(g(),p&&(p.textContent="Your vote couldn\u2019t be saved. Try again.",p.hidden=!1))}finally{q=!1}}}M.addEventListener("submit",_=>{if(!(_.submitter instanceof HTMLButtonElement))return;_.preventDefault();let j=Number(_.submitter.value);u=u===j?0:j,p&&(p.hidden=!0),g(),k(M)},{signal:a})}}function T3(a){try{return localStorage.getItem(a)}catch{return null}}function r5(a,c){try{localStorage.setItem(a,c)}catch{}}function n5(a,c,s=""){let h=document.body.dataset.catalogBase;if(!h)return;let i=`${h}/review/events`,n=new URLSearchParams({event:a,kind:c,library:s});navigator.sendBeacon?.(i,n)||fetch(i,{method:"POST",body:n,keepalive:!0}).catch(()=>{})}function m5(a){for(let g of document.querySelectorAll("[data-review-embeds]"))g.addEventListener("click",()=>n5("embeds_clicked","site"),{signal:a});let c=document.querySelector("[data-review-prompt]");if(!c||window.top!==window.self)return;let s=c.querySelector(".site-review-invite"),h=s.querySelector("[data-review-open]"),i=c.querySelector("dialog"),n=c.dataset.reviewPrompt??"site",r=g=>n5(g,n,c.dataset.reviewLibrary),m=new URLSearchParams(location.search).get("review-preview"),p=c.hasAttribute("data-review-preview-enabled")&&(n==="repository"?m==="repository":m==="card"||m==="split"),z=`catalog-review-${n}-off`,f="catalog-review-last-shown",w=()=>T3(z)||n==="repository"&&document.documentElement.dataset.catalogReviews==="off",M=null,d;function u(){s.contains(document.activeElement)&&M&&M!==document.body&&M.focus({preventScroll:!0}),s.hidden=!0}if(s.querySelector("[data-review-dismiss]")?.addEventListener("click",()=>{r("dismissed"),u()},{signal:a}),s.querySelector("[data-review-opt-out]")?.addEventListener("click",()=>{r5(z,"1"),r("opted_out"),u()},{signal:a}),window.addEventListener("storage",g=>{g.key===z&&g.newValue&&u()},{signal:a}),i?(h.addEventListener("click",g=>{g.metaKey||g.ctrlKey||g.altKey||g.shiftKey||typeof i.showModal=="function"&&(g.preventDefault(),i.showModal(),r("opened"))},{signal:a}),i.querySelector("[data-review-close]")?.addEventListener("click",()=>i.close(),{signal:a}),i.addEventListener("close",()=>{r("closed"),s.hidden||h.focus({preventScroll:!0})},{signal:a})):h.addEventListener("click",()=>r("repository_clicked"),{signal:a}),!s.hidden||w()||!p&&(Date.now()-Number(T3(f))<6048e5||Math.random()>=.15))return;function q(){if(!(!c?.isConnected||w()||!p&&Date.now()-Number(T3(f))<6048e5)){if(document.visibilityState!=="visible"||[...document.querySelectorAll('dialog:modal, [role="dialog"]:not(dialog)[aria-modal="true"]')].some(g=>g.getClientRects().length>0)||document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')){d=window.setTimeout(q,4e3);return}M=document.activeElement instanceof HTMLElement?document.activeElement:null,s.hidden=!1,r("shown"),c.querySelector("[data-review-announcement]").textContent=h.textContent,p||r5(f,String(Date.now()))}}d=window.setTimeout(q,p?250:22e3),a.addEventListener("abort",()=>window.clearTimeout(d),{once:!0})}function Y3(a,c){let h=(typeof a.source=="function"?a.source:()=>a.source)()??window,i=Math.max(1,a.threshold??16),n=new AbortController,r=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let f=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,f.scrollHeight-innerHeight))},m=!1,p=r(),z=0;return h.addEventListener("scroll",()=>{z||(z=requestAnimationFrame(()=>{z=0;let f=r();if(m){if(p=Math.max(p,f),p-f<i&&f>0)return;m=!1}else{if(p=Math.min(p,f),f-p<i)return;m=!0}p=f,c(m)}))},{passive:!0,signal:n.signal}),()=>{n.abort(),cancelAnimationFrame(z)}}var N3=new WeakMap;function R8(){N3=new WeakMap}function G8(a){let c=N3.get(a);if(c)return c;c=[];for(let s=a.parentElement;s&&s!==document.body;s=s.parentElement){let h=getComputedStyle(s);(h.overflowX!=="visible"||h.overflowY!=="visible")&&c.push(s)}return N3.set(a,c),c}function j8(a,c){let s=a.getBoundingClientRect(),h=s.width*s.height,i=0,n=0,r=!1;if(!h)return{tone:"light",busy:!1};for(let m of c){if(a.contains(m))continue;let p=(m.getAttribute("data-navbar-backdrop")??"").split(/\s+/),z=m.getBoundingClientRect(),f=Math.max(z.left,s.left),w=Math.min(z.right,s.right),M=Math.max(z.top,s.top),d=Math.min(z.bottom,s.bottom);if(w<=f||d<=M)continue;for(let q of G8(m)){if(q.contains(a))continue;let g=q.getBoundingClientRect();if(f=Math.max(f,g.left),w=Math.min(w,g.right),M=Math.max(M,g.top),d=Math.min(d,g.bottom),w<=f||d<=M)break}if(w<=f||d<=M)continue;let u=(w-f)*(d-M)/h;p.includes("dark")&&(i+=u),p.includes("light")&&(n+=u),p.includes("busy")&&u>.18&&(r=!0)}return{tone:i>=.5&&i>n?"dark":"light",busy:r}}function N8(a,c,s){let h,i,n,r={tone:"light",busy:!1},m=null,p,z=0;function f(){let u=i?.adaptiveTint,q=typeof u=="object"?u.busy??34:34,g=u&&r.busy?Math.min(h??60,q):h;g!==m&&(m=g,a.classList.toggle("lg-navbar--custom-tint",g!==void 0),a.classList.toggle("lg-navbar--clear",g===100),s?.setTransparency(g),g===void 0?a.style.removeProperty("--lg-nav-tint"):a.style.setProperty("--lg-nav-tint",String(1-g/100)))}function w(){let u=i?.regions??"[data-navbar-backdrop]";return typeof u=="string"?document.querySelectorAll(u):u()}function M(){if(!i&&!n){a.hasAttribute("data-lg-navbar-backdrop")&&a.removeAttribute("data-lg-navbar-backdrop"),a.classList.remove("lg-navbar--busy"),r={tone:"light",busy:!1},f();return}let u=i?j8(a,w()):{tone:"light",busy:!1};r={tone:n?.tone??u.tone,busy:n?.busy??u.busy},a.getAttribute("data-lg-navbar-backdrop")!==r.tone&&a.setAttribute("data-lg-navbar-backdrop",r.tone),a.classList.toggle("lg-navbar--busy",r.busy),f()}function d(){z||(z=c.frame(()=>{z=0,M()}))}return{setTransparency(u){if(u!==void 0&&(!Number.isFinite(u)||u<0||u>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=u,f()},setContrast(u){if(i=u===!0?{}:u||void 0,a.classList.toggle("lg-navbar--no-halo",i?.halo===!1),a.classList.toggle("lg-navbar--no-glow",i?.glow===!1),p?.abort(),p=void 0,i){p=new AbortController;let q={passive:!0,capture:!0,signal:p.signal};addEventListener("scroll",d,q),addEventListener("resize",()=>{R8(),d()},q)}M()},setBackdrop(u){n=u&&(u.tone!==void 0||u.busy!==void 0)?{...u}:void 0,M()},update:M,destroy(){p?.abort()}}}var O8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,o2=new Set,v5=!1;function W8(a){o2.add(a),!(v5||typeof document>"u")&&(v5=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let c of[...o2])c()}))}function T1(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/s)**2,m=4*Math.PI*h/s,p=a,z=0,f=a,w=0,M=0,d=()=>{cancelAnimationFrame(w),u()},u=()=>{o2.delete(d),p=f,z=0,w=0,c(p),n?.(p)},q=g=>{let k=Math.min((g-M)/1e3,.1);M=g;let _=Math.max(4,Math.ceil(k*240));for(let j=0;j<_;j++){let I=k/_;z+=(-r*(p-f)-m*z)*I,p+=z*I}if(Math.abs(z)<i*10&&Math.abs(p-f)<i){u();return}c(p),w=requestAnimationFrame(q)};return{to(g,k){if(f=g,O8()){cancelAnimationFrame(w),u();return}k!==void 0&&(z=k),w||(M=performance.now(),w=requestAnimationFrame(q),W8(d))},set(g){o2.delete(d),cancelAnimationFrame(w),w=0,p=f=g,z=0,c(p)},stop(){o2.delete(d),cancelAnimationFrame(w),w=0,z=0},get value(){return p},get target(){return f},get moving(){return w!==0}}}var K8=.55;function g5(a,c,s=K8){if(c<=0||a===0)return 0;let h=(1-1/(s*Math.abs(a)/c+1))*c;return a<0?-h:h}function u5(a,c,s,h){return a>s?s+g5(a-s,h):a<c?c-g5(c-a,h):a}var Y8=0;function U8(a){let c=new Map;function s(i,n,r,m){if(!a()){m?.();return}let p=T1(n,z=>{i.style.scale=String(Math.max(0,z))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{i.style.removeProperty("scale"),m?.()}});p.set(n),p.to(r)}function h(i,n){let r=c.get(i),m=n&&!("count"in n&&n.count<=0)?n:null;if(r&&(r.text.remove(),r.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",r.describedBy),c.delete(i),!m)){let M=r.badge;s(M,1,0,()=>M.remove())}if(!m)return;let p=r?.badge??document.createElement("span"),z=p.textContent+(p.dataset.kind??"")+(p.dataset.tone??"");p.className="lg-navbar__badge",p.setAttribute("aria-hidden","true"),delete p.dataset.tone;let f=document.createElement("span");if(f.className="lg-navbar__sr",f.id=`lg-navbar-badge-${++Y8}`,"count"in m){let M=m.max??99;p.dataset.kind="count",p.textContent=m.count>M?`${M}+`:String(m.count),f.textContent=m.label??`${m.count} new`}else"dot"in m?(p.dataset.kind="dot",p.textContent="",f.textContent=m.label??"New"):(p.dataset.kind="status",p.dataset.tone=m.status,p.textContent="",f.textContent=m.label);let w=i.getAttribute("aria-describedby");r||i.append(p),i.append(f),i.setAttribute("aria-describedby",[w,f.id].filter(Boolean).join(" ")),c.set(i,{badge:p,text:f,describedBy:w}),r?z!==p.textContent+(p.dataset.kind??"")+(p.dataset.tone??"")&&s(p,1.35,1):s(p,0,1)}return{entries:c,set:h,forget:i=>{c.delete(i)},destroy(){for(let[i,n]of c)n.badge.remove(),n.text.remove(),n.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",n.describedBy);c.clear()}}}var w5=":scope > button, :scope > a[href]",O3="data-navbar-context",J8="M5 12h.01M12 12h.01M19 12h.01",Q8="M12 5h.01M12 12h.01M12 19h.01",T2=":scope > [data-navbar-section]",$1=a=>[...a.querySelectorAll(w5)],P3=a=>a.hasAttribute("data-navbar-action"),_3=a=>!a.closest("[data-navbar-no-swipe]"),C1=a=>!a.hidden&&!(a instanceof HTMLButtonElement&&a.disabled)&&!a.closest("[inert]")&&a.getClientRects().length>0&&!(a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")),l0=a=>{let c=Number(a.getAttribute("data-navbar-row"));return Number.isFinite(c)&&c>0?c:void 0},G1=a=>parseFloat(a)||0;function W3(a){let c="http://www.w3.org/2000/svg",s=document.createElementNS(c,"svg");for(let[i,n]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))s.setAttribute(i,n);s.setAttribute("data-navbar-icon","");let h=document.createElementNS(c,"path");return h.setAttribute("d",a),s.append(h),s}function p5(a){if(a)return a===!0?{style:"menu"}:typeof a=="string"?{style:a}:a}function X8(a,c,s){let h;function i(r,m={}){h&&n(!1),s.closePopovers();let p=a.contains(document.activeElement),z=m.placement??"replace",f=z instanceof HTMLElement?z:void 0;if(f&&(!a.contains(f)||f===a))throw new Error("The placement must be a section or item of this navbar.");let w=f!==void 0&&!f.hasAttribute("data-navbar-section"),M=r.map(k=>({node:k,className:k.className,style:k.getAttribute("style")})),d;if(m.back){let k=m.back===!0?{}:m.back;d=document.createElement("button"),d.type="button",d.className="lg-navbar__back";for(let I of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])d.setAttribute(I,I==="data-navbar-overflow"?"never":"");let _=k.icon?k.icon.cloneNode(!0):W3("M15 5l-7 7 7 7");_.setAttribute("data-navbar-icon",""),_.setAttribute("aria-hidden","true");let j=document.createElement("span");j.setAttribute("data-navbar-label",""),j.textContent=k.label??"Back",d.append(_,j)}let u=[],q=d?[d,...r]:[...r];if(w)u.push(...q);else{let k;for(let _ of q){if(_.hasAttribute("data-navbar-section")){k=void 0,u.push(_);continue}k||(k=document.createElement("div"),k.setAttribute("data-navbar-section",""),k.setAttribute("data-navbar-generated",""),u.push(k)),k.append(_)}}let g=m.look;for(let k of u)if(k.setAttribute(O3,""),m.className&&k.classList.add(...m.className.split(/\s+/).filter(Boolean)),!!g){for(let[_,j]of Object.entries(c)){let I=g.colors?.[_];I&&k.style.setProperty(j,I)}g.background!==void 0&&CSS.supports("background",g.background)&&k.style.setProperty("--lg-nav-background",g.background),g.transparency!==void 0&&k.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,g.transparency))/100))}if(h={inserted:u,restore:M,back:d,replace:z==="replace",hidden:f,onBack:m.onBack,current:s.items().find(k=>k.getAttribute("aria-current")==="page"),label:a.getAttribute("aria-label")},z==="replace")a.append(...u),a.classList.add("lg-navbar--context"),a.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),a.style.removeProperty("--_lg-rows-width");else if(z==="start"){let k=[...a.children].find(_=>_.matches("[data-navbar-section], button, a[href]"));for(let _ of u)a.insertBefore(_,k??null)}else z==="end"?a.append(...u):f&&(f.after(...u),f.setAttribute("data-navbar-context-hidden",""));m.label&&a.setAttribute("aria-label",m.label),s.sync(),p&&(d??s.items().find(k=>u.some(_=>_.contains(k))&&C1(k)))?.focus({preventScroll:!0})}function n(r=!0){if(!h)return;let{inserted:m,restore:p,current:z,label:f,hidden:w,back:M}=h,d=m.some(u=>u.contains(document.activeElement));for(let u of m){for(let q of u.querySelectorAll('[aria-current="page"]'))q.removeAttribute("aria-current");u.getAttribute("aria-current")==="page"&&u.removeAttribute("aria-current"),u.remove()}M?.remove();for(let{node:u,className:q,style:g}of p)u.remove(),u.removeAttribute(O3),u.className=q,g===null?u.removeAttribute("style"):u.setAttribute("style",g);w?.removeAttribute("data-navbar-context-hidden"),h=void 0,a.classList.remove("lg-navbar--context"),f===null?a.removeAttribute("aria-label"):a.setAttribute("aria-label",f),z?.isConnected&&s.markCurrent(z),s.sync(),r&&d&&(z&&C1(z)?z:s.lastMore()??s.items().find(C1))?.focus({preventScroll:!0})}return{get state(){return h},show:i,hide:n}}var I3=new Map;function $8(a,c,s,h,i,n){let r=c.group?I3.get(c.group)??new Set:void 0,m={itemAt:s,enabled:h,hooks:n};r&&c.group&&(c.swipe!==!1&&a.classList.add("lg-navbar--hover-group"),r.add(m),I3.set(c.group,r));function p(V,x){let Q=s(V);if(Q||!x||!r)return Q;for(let F of r){if(F===m||!F.enabled())continue;let R=F.itemAt(V);if(R)return R}}let z=matchMedia("(prefers-reduced-motion: reduce)"),f,w,M,d,u,q,g=!1,k=0,_=0,j;function I(V){let x=V&&r&&!s(V)?[...r].find(Q=>Q!==m&&Q.enabled()&&Q.itemAt(V)):void 0;j&&j!==x&&j.hooks?.handoff(void 0),x&&x.hooks?.handoff(V),!!x!=!!j&&n?.away(!!x),j=x}function C(V){I(void 0),clearTimeout(u),d=void 0;let x=q;if(q=void 0,!!g&&(g=!1,V&&!c.keep)){for(let{scroller:Q,x:F,y:R}of x??[])Q.scrollTo({left:F,top:R,behavior:z.matches?"instant":"smooth"});c.onPreviewEnd?.()}}function U(V,x){if(c.onPreview){g=!0,c.onPreview(V);return}if(!(V instanceof HTMLAnchorElement))return;let Q=new URL(V.href),F=new URL(location.href);if(!Q.hash||Q.origin!==F.origin||Q.pathname!==F.pathname||Q.search!==F.search)return;let R;try{R=decodeURIComponent(Q.hash.slice(1))}catch{return}let v1=document.getElementById(R);if(v1){q??=[{scroller:window,x:scrollX,y:scrollY}];for(let L=v1.parentElement;L&&L!==document.scrollingElement;L=L.parentElement)!q.some(({scroller:S})=>S===L)&&(L.scrollHeight>L.clientHeight||L.scrollWidth>L.clientWidth)&&q.push({scroller:L,x:L.scrollLeft,y:L.scrollTop});g=!0,v1.scrollIntoView({block:"start",behavior:x||z.matches?"instant":"smooth"})}}function a1(V,x=!1){k=V.clientX,_=V.clientY;let Q=h()?p(document.elementFromPoint(k,_),x):void 0;if(!Q){C(!0);return}if(x&&I(Q),d===Q)return;clearTimeout(u),d=Q;let F=Number.isFinite(c.delay)?Math.max(0,c.delay??0):0,R=()=>{h()&&p(document.elementFromPoint(k,_),x)===Q&&U(Q,x)};F?u=setTimeout(R,F):R()}let t1=V=>{V.pointerType!=="touch"&&!V.buttons&&a1(V)};return a.addEventListener("pointerover",t1,{signal:i}),a.addEventListener("pointermove",t1,{signal:i}),a.addEventListener("pointerleave",()=>{!f&&!M&&C(!0)},{signal:i}),a.addEventListener("pointerdown",V=>{C(!1),c.swipe!==!1&&V.pointerType==="touch"&&V.isPrimary&&(w=V.pointerId),c.swipe!==!1&&V.pointerType!=="touch"&&V.isPrimary&&V.button===0&&V.target instanceof Element&&s(V.target)&&(f={id:V.pointerId,x:V.clientX,y:V.clientY})},{signal:i}),window.addEventListener("pointermove",V=>{f?.id===V.pointerId&&Math.hypot(f.x-V.clientX,f.y-V.clientY)>=8&&a1(V,!0)},{signal:i,passive:!0}),window.addEventListener("pointerup",V=>{if(f?.id!==V.pointerId&&!(M&&w===V.pointerId))return;let x=document.elementFromPoint(V.clientX,V.clientY),Q=s(x),F=h()?p(x,!0):void 0,R=f??M;f=void 0,F&&!Q&&R&&Math.hypot(V.clientX-R.x,V.clientY-R.y)>=8?(M=void 0,V.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:V.pointerId})),F.click(),C(!1)):V.pointerType!=="touch"&&C(!Q)},{capture:!0,signal:i}),window.addEventListener("pointercancel",V=>{f?.id===V.pointerId&&(f=void 0,C(!0))},{signal:i}),a.addEventListener("touchstart",V=>{if(c.swipe===!1||!h()||V.touches.length!==1||!(V.target instanceof Element)||!s(V.target))return;let x=V.touches[0];M={id:x.identifier,x:x.clientX,y:x.clientY}},{signal:i,passive:!0}),a.addEventListener("touchmove",V=>{let x=V.touches.length===1?V.touches[0]:void 0;M&&x?.identifier===M.id&&Math.hypot(x.clientX-M.x,x.clientY-M.y)>=8&&a1(x,!0)},{signal:i,passive:!0}),a.addEventListener("touchend",V=>{if(!M)return;let x=[...V.changedTouches].find(L=>L.identifier===M?.id);if(!x)return;let Q=M;M=void 0;let F=document.elementFromPoint(x.clientX,x.clientY),R=s(F),v1=h()?p(F,!0):void 0;v1&&!R&&Math.hypot(x.clientX-Q.x,x.clientY-Q.y)>=8?(w!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:w})),V.cancelable&&V.preventDefault(),v1.click(),C(!1)):C(!R),w=void 0},{signal:i}),a.addEventListener("touchcancel",()=>{M&&(M=void 0,C(!0))},{signal:i}),window.addEventListener("wheel",()=>C(!1),{signal:i,passive:!0}),a.addEventListener("click",()=>C(!1),{signal:i,capture:!0}),()=>{f=M=void 0,C(!1),r&&c.group&&(a.classList.remove("lg-navbar--hover-group"),r.delete(m),r.size||I3.delete(c.group))}}function t9(a,c,s,h,i){function n(z){let f=z.closest(".lg-popover");return[...(f??a).querySelectorAll("button, a[href]")].filter(M=>M.closest("[inert]")||M.hidden||!M.getClientRects().length||M instanceof HTMLButtonElement&&M.disabled?!1:!!f||!M.closest(".lg-popover"))}function r(z,f){let w=z.map(d=>({control:d,box:d.getBoundingClientRect()}));w.sort((d,u)=>d.box.top-u.box.top);let M=[];for(let d of w){let u=M.at(-1),q=d.box.top+d.box.height/2;u&&q<u[0].box.bottom?u.push(d):M.push([d])}return M.map(d=>d.sort((u,q)=>f?q.box.left-u.box.left:u.box.left-q.box.left).map(({control:u})=>u))}a.addEventListener("keydown",z=>{if(h.keyboardNavigation===!1||z.altKey||z.ctrlKey||z.metaKey||z.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(z.key))return;let f=z.target instanceof HTMLElement?z.target.closest("button, a[href]"):null;if(!f||!a.contains(f))return;let w=n(f);if(!w.includes(f))return;let M=getComputedStyle(a).direction==="rtl",u=!!f.closest(".lg-popover")||i.vertical(),q=u?[w]:r(w,M),g=q.flat(),k;if(z.key==="Home")k=g[0];else if(z.key==="End")k=g.at(-1);else if(u){let _=z.key==="ArrowDown"?1:z.key==="ArrowUp"?-1:0;if(!_)return;k=g[(g.indexOf(f)+_+g.length)%g.length]}else if(z.key==="ArrowLeft"||z.key==="ArrowRight"){let _=z.key==="ArrowRight"!==M;k=g[(g.indexOf(f)+(_?1:-1)+g.length)%g.length]}else{let _=q.findIndex(U=>U.includes(f)),j=q[_+(z.key==="ArrowDown"?1:-1)];if(!j)return;let I=f.getBoundingClientRect(),C=I.left+I.width/2;k=j.reduce((U,a1)=>{let t1=V=>{let x=V.getBoundingClientRect();return Math.abs(x.left+x.width/2-C)};return t1(a1)<t1(U)?a1:U})}!k||k===f||(z.preventDefault(),k.focus())},{signal:c});let m;function p(z){m||(m=document.createElement("span"),m.className="lg-navbar__sr",m.setAttribute("role","status"),m.setAttribute("aria-live","polite"),a.append(m),s.add(()=>m?.remove())),m.textContent="",s.frame(()=>{m&&(m.textContent=z)})}a.addEventListener("keydown",z=>{if(!h.reorderable||!z.altKey)return;let f=i.buttonAt(z);if(!f)return;let w=!i.vertical()&&getComputedStyle(a).direction==="rtl",M=z.key===(i.vertical()?"ArrowUp":"ArrowLeft")?-1:z.key===(i.vertical()?"ArrowDown":"ArrowRight")?1:0,d=w?-M:M,u=i.reorderPeers(f),q=u[u.indexOf(f)+d];if(!d||!q)return;z.preventDefault(),i.moveTo(f,q);let g=i.reorderPeers(f),k=g.indexOf(f)+1;p(h.reorderAnnouncement?.(f,k,g.length)??`Moved ${f.getAttribute("aria-label")||f.textContent?.trim()||"item"} to position ${k} of ${g.length}`)},{signal:c})}function a9(a){let c=[],s=new Set,h=a.aborted,i=()=>{h=!0;for(let n of s)cancelAnimationFrame(n);s.clear();for(let n of c.splice(0).reverse())try{n()}catch(r){queueMicrotask(()=>{throw r})}};return h||a.addEventListener("abort",i,{once:!0}),{add(n){return h?n():c.push(n),n},frame(n){if(h)return 0;let r=requestAnimationFrame(m=>{s.delete(r),n(m)});return s.add(r),r},observe(n){return h?n.disconnect():c.push(()=>n.disconnect()),n},get disposed(){return h}}}function K3(a,c){let s=typeof a=="function"?a(c):typeof a=="object"?Object.entries(a).filter(([h])=>Number(h)<=c).sort(([h],[i])=>Number(i)-Number(h))[0]?.[1]:a;return s===void 0||Number.isNaN(s)?1/0:Math.max(0,Math.floor(s))}function c9(a,c){let s=a?.trim();if(!s)return 1/0;if(!s.includes(":"))return K3(Number(s),c);let h={};for(let i of s.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(i[1])]=i[2]==="none"?1/0:Number(i[2]);return K3(h,c)}var e9=0,s9=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,l9='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function d5(a,c,s={}){let h=new AbortController,{signal:i}=h,n=s.container??a.closest(".lg-navbar")??document.body,r=n===document.body,m=document.createElement("div");m.className=`lg-popover${s.className?` ${s.className}`:""}`,m.id=`lg-popover-${++e9}`,m.hidden=!0,m.setAttribute("role","group");let p=s.label??a.getAttribute("aria-label")??a.textContent?.trim();p&&m.setAttribute("aria-label",p),r&&(m.style.position="fixed");let z=document.createElement("div");if(z.className="lg-popover__body",m.append(z),s.pointer!==!1){let F=document.createElement("span");F.className="lg-popover__pointer",F.setAttribute("aria-hidden","true"),m.append(F)}n.append(m);let f={controls:a.getAttribute("aria-controls"),expanded:a.getAttribute("aria-expanded"),popup:a.getAttribute("aria-haspopup")};a.setAttribute("aria-controls",m.id),a.setAttribute("aria-expanded","false");let w=!1,M=0;function d(F){z.replaceChildren(...F instanceof Node?[F]:F),w&&q()}d(c);function u(){if(s.boundary)return s.boundary.getBoundingClientRect();let F=window.visualViewport,R=F?.offsetLeft??0,v1=F?.offsetTop??0,L=R+(F?.width??document.documentElement.clientWidth),S=v1+(F?.height??innerHeight);for(let P=n.parentElement;P&&P!==document.body;P=P.parentElement){if(getComputedStyle(P).overflow==="visible")continue;let J=P.getBoundingClientRect();R=Math.max(R,J.left),v1=Math.max(v1,J.top),L=Math.min(L,J.right),S=Math.min(S,J.bottom)}return new DOMRect(R,v1,Math.max(0,L-R),Math.max(0,S-v1))}function q(){if(!w)return;let F=u(),R=a.getBoundingClientRect(),L=((typeof s.anchor=="function"?s.anchor():s.anchor)??a).getBoundingClientRect(),S=s.gap??10,P=8,J=L.top-F.top-P,H=F.bottom-L.bottom-P;z.style.maxHeight=`${Math.max(120,Math.max(J,H)-S-10)}px`,m.style.setProperty("--_lg-popover-room",`${Math.max(120,F.width-2*P)}px`);let O=m.offsetWidth,o1=m.offsetHeight,y=s.placement==="below"?"below":s.placement==="above"||R.top+R.height/2>F.top+F.height/2?"above":"below";y==="above"&&J<o1+S&&H>J?y="below":y==="below"&&H<o1+S&&J>H&&(y="above");let T=R.left+R.width/2,N=Math.max(F.left+P,Math.min(T-O/2,F.right-P-O)),K=y==="above"?L.top-S-o1:L.bottom+S,c1=0,E=0;if(!r){let X=n.getBoundingClientRect();c1=X.left+n.clientLeft-n.scrollLeft,E=X.top+n.clientTop-n.scrollTop}m.style.left=`${Math.round(N-c1)}px`,m.style.top=`${Math.round(K-E)}px`,m.dataset.side=y;let B=parseFloat(getComputedStyle(m).borderTopLeftRadius)||12,Y=Math.min(O/2,Math.max(10,Math.min(B,o1/2)));m.style.setProperty("--lg-popover-pointer-x",`${Math.max(Y,Math.min(O-Y,T-N))}px`)}function g(){M||(M=requestAnimationFrame(()=>{M=0,q()}))}let k,_,j=()=>typeof s.spring=="function"?s.spring():!!s.spring;function I(F){let R=j();if(!k||_!==R){let v1=k?.value??0;k?.stop(),_=R,k=T1(v1,L=>{let S=m.dataset.side==="below"?-6:6;m.style.opacity=String(Math.max(0,Math.min(1,L))),m.style.transform=`translateY(${(S*(1-L)).toFixed(2)}px) scale(${(.9+.1*L).toFixed(4)})`},{response:R?.34:.26,dampingRatio:R?.72:1,precision:.002,onRest:L=>{if(L<.5)return C();m.style.removeProperty("opacity"),m.style.removeProperty("transform")}})}m.hidden=!1,m.style.pointerEvents=F?"":"none",F?m.removeAttribute("inert"):m.setAttribute("inert",""),k.moving||k.set(k.value),k.to(F?1:0)}function C(){k?.stop();for(let F of["opacity","transform","pointer-events"])m.style.removeProperty(F);m.removeAttribute("inert"),m.hidden=!0}function U(F){if(s9()){C(),k=void 0,m.hidden=!F;return}I(F)}function a1({focus:F=!1}={}){i.aborted||(w||(w=!0,a.setAttribute("aria-expanded","true"),m.hidden=!1,q(),U(!0),s.onOpen?.()),F&&m.querySelector(l9)?.focus({preventScroll:!0}))}function t1({restoreFocus:F,reason:R="api"}={}){if(!w)return;let v1=m.contains(document.activeElement);w=!1,a.setAttribute("aria-expanded","false"),U(!1),(F??v1)&&a.focus({preventScroll:!0}),s.onClose?.(R)}function V(F){w?t1({reason:"trigger"}):a1(F)}s.bindTrigger!==!1&&a.addEventListener("click",F=>V({focus:F.detail===0}),{signal:i});let x;document.addEventListener("pointerdown",F=>{!w||!(F.target instanceof Node)||m.contains(F.target)||a.contains(F.target)||(s.closeOnScroll||F.pointerType==="mouse"?t1({reason:"outside"}):x={id:F.pointerId,x:F.clientX,y:F.clientY})},{capture:!0,signal:i}),document.addEventListener("pointermove",F=>{x?.id===F.pointerId&&Math.hypot(F.clientX-x.x,F.clientY-x.y)>10&&(x=void 0)},{capture:!0,passive:!0,signal:i}),document.addEventListener("pointercancel",()=>{x=void 0},{capture:!0,signal:i}),document.addEventListener("pointerup",F=>{x?.id===F.pointerId&&(x=void 0,w&&t1({reason:"outside"}))},{capture:!0,signal:i}),addEventListener("scroll",F=>{x&&(x=void 0),s.closeOnScroll&&w&&!(F.target instanceof Node&&m.contains(F.target))&&t1({reason:"scroll"})},{passive:!0,capture:!0,signal:i}),document.addEventListener("keydown",F=>{if(!w||F.key!=="Escape")return;let R=m.contains(document.activeElement)||a===document.activeElement;t1({reason:"escape",restoreFocus:R})},{signal:i}),m.addEventListener("focusout",F=>{let R=F.relatedTarget;w&&R instanceof Node&&!m.contains(R)&&!a.contains(R)&&t1({reason:"outside",restoreFocus:!1})},{signal:i}),m.addEventListener("click",F=>{if(s.closeOnSelect===!1||!(F.target instanceof Element))return;let R=F.target.closest("button, a[href]");R&&m.contains(R)&&t1({reason:"selection",restoreFocus:F.detail===0})},{signal:i}),addEventListener("resize",g,{passive:!0,signal:i}),addEventListener("scroll",g,{passive:!0,capture:!0,signal:i});let Q=new ResizeObserver(g);return Q.observe(m),Q.observe(a),{element:m,body:z,trigger:a,get open(){return w},show:a1,hide:t1,toggle:V,position:q,setContent:d,destroy(){h.abort(),Q.disconnect(),cancelAnimationFrame(M),k?.stop(),m.remove();for(let[F,R]of[["aria-controls",f.controls],["aria-expanded",f.expanded],["aria-haspopup",f.popup]])R===null?a.removeAttribute(F):a.setAttribute(F,R)}}}var h9="http://www.w3.org/2000/svg",i9=0;function h0(a,c){let s=document.createElementNS(h9,a);for(let[h,i]of Object.entries(c))s.setAttribute(h,String(i));return s}var o9=1.5,z5=1,r9=.5,G0=128,R3=a=>(1-(1-a)**4)**.25;function n9(){let a=new Float64Array(G0+1),c=1/G0;for(let s=0;s<=G0;s++){let h=Math.min(1,Math.max(c/4,s*c)),i=Math.max(0,h-c/4),n=Math.min(1,h+c/4),r=(R3(n)-R3(i))/(n-i)*z5,m=Math.atan(r),p=Math.asin(Math.sin(m)/o9);a[s]=Math.tan(m-p)*(R3(h)*z5+r9)}return a[G0]=0,a}var P2;function M5(a){P2??=n9();let c=Math.min(1,Math.max(0,a))*G0,s=Math.min(G0-1,Math.floor(c));return P2[s]+(P2[s+1]-P2[s])*(c-s)}function f5(a,c){if(c==="clear"){let h=Math.max(6,Math.min(48,a*.95));return{rim:h,scale:Math.ceil(h*1.05),kind:c}}if(c==="fold")return{rim:Math.max(6,a*.7),scale:Math.round(a*3),kind:c};let s=Math.max(6,a*.8);return{rim:s,scale:Math.ceil(2*s*M5(0))+1,kind:c}}function m9(a,c,s,h){let i=new Uint8ClampedArray(a*c*4),n=Math.max(4,Math.min(s,a/2,c/2)),{rim:r,scale:m}=f5(n,h),p=(d,u)=>Math.sign(d)*Math.max(0,Math.abs(d)-u),z=a/2-n,f=c/2-n,w=Math.max(0,Math.ceil(n-.5)),M=(d,u,q,g)=>{let k=(u*a+d)*4;i[k]=q,i[k+1]=g,i[k+2]=128,i[k+3]=255};for(let d=0;d<Math.ceil(c/2);d++){let u=d+.5-c/2,q=p(u,f),g=c-1-d;for(let k=0;k<Math.ceil(a/2);k++){if(k>w){let x=(d*a+w)*4,Q=(g*a+w)*4;M(k,d,i[x],i[x+1]),M(a-1-k,d,i[x],i[x+1]),M(k,g,i[Q],i[Q+1]),M(a-1-k,g,i[Q],i[Q+1]);continue}let _=k+.5-a/2,j=p(_,z),I=Math.hypot(j,q),C;if(h==="clear"){let x=Math.min(r,Math.max(0,n-I));C=x-r*(x/r)**4}else if(h==="fold"){let x=Math.min(1,Math.max(0,(I-n+r)/r));C=-(1-Math.sqrt(1-x*x))*m/2}else C=-M5((n-I)/r)*r;let U=C*255/m/(I||1),a1=j*U,t1=q*U,V=x=>Math.min(255,Math.max(0,x));M(k,d,V(128+a1),V(128+t1)),M(a-1-k,d,V(128-a1),V(128+t1)),M(k,g,V(128+a1),V(128-t1)),M(a-1-k,g,V(128-a1),V(128-t1))}}return i}var Z0=new Map,v9=24;function g9(a,c,s,h){let i=`${a}x${c}r${s}${h}`,n=Z0.get(i);if(n)return Z0.delete(i),Z0.set(i,n),n;let r=u9(a,c,s,h);return r&&(Z0.set(i,r),Z0.size>v9&&Z0.delete(Z0.keys().next().value)),r}function u9(a,c,s,h){let i=document.createElement("canvas");i.width=a,i.height=c;let n=i.getContext("2d");if(!n)return null;let r=n.createImageData(a,c);return r.data.set(m9(a,c,s,h)),n.putImageData(r,0,0),i.toDataURL()}function p9(a,c){let s=(i,n)=>h0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:i,result:n});if(c)return[s(a,"bent")];let h=(i,n,r)=>h0("feColorMatrix",{in:n,type:"matrix",result:r,values:[0,1,2].map(m=>[0,1,2,3,4].map(p=>m===i&&p===m?1:0).join(" ")).concat("0 0 0 1 0").join(" ")});return[s(a*(1-b5),"red"),h(0,"red","r"),s(a,"green"),h(1,"green","g"),s(a*(1+b5),"blue"),h(2,"blue","b"),h0("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),h0("feBlend",{in:"rg",in2:"b",mode:"screen"})]}var b5=.06,G3="--lg-nav-refraction-filter",j3="--lg-nav-blur";function d9(){return navigator.userAgentData?.brands?.some(({brand:c})=>c==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function z9(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&d9())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function b9(a,c,s){let h=s??"[data-navbar-refract]",i=h0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),n=new Map,r=matchMedia("(prefers-reduced-transparency: reduce)"),m=new AbortController,p,z=0;function f(y){let T=`lg-navbar-refraction-${++i9}`,N=c==="copy"?"objectBoundingBox":"userSpaceOnUse",K=h0("filter",{id:T,filterUnits:N,primitiveUnits:N,"color-interpolation-filters":"sRGB"});i.append(K),O.observe(y);let c1={filter:K,version:0,width:0,height:0,radius:0,clear:!1};if(c==="copy"){c1.copy=document.createElement("span"),c1.copy.className="lg-navbar__refraction-copy",c1.copy.setAttribute("aria-hidden","true");let E=document.createElement("span");E.className="lg-navbar__refraction-lens";let B=document.createElement("span");B.className="lg-navbar__refraction-frame",E.append(B),c1.copy.append(E),y.prepend(c1.copy),j(c1.copy)}return c1}let w=y=>!!y&&y!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(y);function M(y){for(let T=y;T;T=T.parentElement){let N=getComputedStyle(T).backgroundColor;if(w(N))return N}return"canvas"}function d(y){for(let T=y;T;T=T.parentElement){let N=getComputedStyle(T).position;if(N==="fixed")return!0;if(N==="sticky")return!1}return!1}function u(){return[...typeof h=="string"?document.querySelectorAll(h):h()].filter(T=>!a.contains(T)&&(s!==void 0||T.getAttribute("data-navbar-refract")==="scroll"||d(T)))}let q=y=>y.firstElementChild,g=y=>q(y).firstElementChild;function k(y){if(!y.copy||!y.version)return;let T=y.flipped&&y.twin?y.twin:y.filter;q(y.copy).style.filter=`url(#${T.id})`}let _=new Map;function j(y){let T=[];for(let N of u()){let K=N.cloneNode(!0);K.removeAttribute("id");for(let c1 of K.querySelectorAll("[id]"))c1.removeAttribute("id");K.inert=!0,w(getComputedStyle(N).backgroundColor)||(K.style.backgroundColor=M(N)),T.push([N,K])}g(y).replaceChildren(...T.map(([,N])=>N)),_.set(y,T)}function I(){C=0;for(let[y,T]of n){if(!T.copy)continue;let N=y.getBoundingClientRect();T.flipped=!T.flipped,k(T);for(let[K,c1]of _.get(T.copy)??[]){let E=K.getBoundingClientRect(),B=c1.style;B.setProperty("position","absolute","important"),B.setProperty("inset","auto","important"),B.setProperty("margin","0","important"),B.setProperty("box-sizing","border-box","important"),B.left="0",B.top="0",B.width=`${E.width}px`,B.height=`${E.height}px`;let Y=E.left-N.left,X=E.top-N.top;B.translate=`${Y}px ${X}px`;let e1=K.firstElementChild,n1=c1.firstElementChild;if(e1&&n1){let g1=e1.getBoundingClientRect(),V1=n1.getBoundingClientRect();Y+=g1.left-V1.left,X+=g1.top-V1.top,(Y!==E.left-N.left||X!==E.top-N.top)&&(B.translate=`${Y}px ${X}px`)}}}}let C=0;function U(){C||(C=requestAnimationFrame(I))}function a1(){z=0;let y=p===void 0?!r.matches:p>0,T=p===100;for(let[N,K]of n){if(!y||K.copy&&!_.get(K.copy)?.length){N.style.removeProperty(G3),N.style.removeProperty(j3),K.copy&&q(K.copy).style.removeProperty("filter");continue}let c1=N.getBoundingClientRect(),E=Math.round(c1.width),B=Math.round(c1.height);if(E<8||B<8)continue;let Y=Math.round(Math.min(parseFloat(getComputedStyle(N).borderTopLeftRadius)||1/0,E/2,B/2));if(E!==K.width||B!==K.height||Y!==K.radius||T!==K.clear){let X=T?"clear":K.copy?"fold":"lens",e1=g9(E,B,Y,X);if(!e1)continue;K.width=E,K.height=B,K.radius=Y,K.clear=T;let n1=f5(Y,X).scale;if(K.copy)H(K,e1,E,B,n1);else{let g1=Math.ceil(Y*1.7);for(let[V1,d1]of Object.entries({x:-g1,y:-g1,width:E+2*g1,height:B+2*g1}))K.filter.setAttribute(V1,String(d1));K.filter.replaceChildren(h0("feImage",{href:e1,x:0,y:0,width:E,height:B,preserveAspectRatio:"none",result:"rim"}),...p9(n1,T))}}K.copy?k(K):N.style.setProperty(G3,`url(#${K.filter.id})`),N.style.setProperty(j3,"0px")}}function t1(y){if(y instanceof HTMLImageElement||y instanceof HTMLVideoElement||y instanceof HTMLCanvasElement||y instanceof SVGSVGElement||y instanceof HTMLIFrameElement)return!0;for(let T of y.childNodes)if(T.nodeType===Node.TEXT_NODE&&T.textContent?.trim())return!0;return getComputedStyle(y).backgroundImage!=="none"}let V=new Map;function x(y){let T=V.get(y);if(T===void 0){let N=new Image;new URL(y,location.href).origin!==location.origin&&(N.crossOrigin="anonymous"),N.src=y,V.set(y,N.decode().then(()=>{let K=document.createElement("canvas");K.width=K.height=8;let c1=K.getContext("2d",{willReadFrequently:!0});if(!c1)throw new Error("no canvas");c1.drawImage(N,0,0,8,8);let E=c1.getImageData(0,0,8,8).data,B=0,Y=0,X=0,e1=0;for(let n1=0;n1<E.length;n1+=4){let g1=E[n1+3]/255;B+=E[n1]*g1,Y+=E[n1+1]*g1,X+=E[n1+2]*g1,e1+=g1}V.set(y,e1?[B/e1,Y/e1,X/e1]:null),S()}).catch(()=>{V.set(y,null)}));return}return T instanceof Promise?void 0:T}function Q(y){return y instanceof HTMLImageElement?y.currentSrc||y.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(y).backgroundImage)?.[1]}function F(y){let T=y.getBoundingClientRect();if(!T.width||!T.height)return{busy:!1};let N=!1,K=0,c1=0,E=0,B=0;for(let Y of[.2,.5,.8])for(let X=0;X<7;X++){let e1=T.left+T.width*(X+.5)/7,n1=T.top+T.height*Y;for(let g1 of document.elementsFromPoint(e1,n1)){if(a.contains(g1)||g1===document.documentElement||g1===document.body||!t1(g1))continue;N=!0;let V1=Q(g1),d1=V1?x(V1):void 0;d1&&(K+=d1[0],c1+=d1[1],E+=d1[2],B++);break}}return B>=5?{busy:N,color:[K/B,c1/B,E/B]}:{busy:N}}let R=(y,T,N)=>y.map(K=>Math.round(K+(T-K)*N)).join(" "),v1=0;function L(){v1=0;for(let y of n.keys()){let{busy:T,color:N}=F(y);if(y.classList.toggle("lg-navbar__glass--busy",T),N)y.style.setProperty("--lg-nav-rim",`rgb(${R(N,255,.45)} / .8)`),y.style.setProperty("--lg-nav-highlight",`rgb(${R(N,255,.7)} / .95)`),y.style.setProperty("--lg-nav-shadow",`rgb(${R(N,0,.35)} / .38)`);else for(let K of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])y.style.removeProperty(K)}}function S(){v1||(v1=requestAnimationFrame(L))}let P=!1;function J(){if(document.hidden){P=!0;return}z||(z=requestAnimationFrame(a1)),U(),S()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(z),cancelAnimationFrame(C),cancelAnimationFrame(v1),(z||C||v1)&&(P=!0),z=C=v1=0):P&&(P=!1,J())},{signal:m.signal});async function H(y,T,N,K,c1){let E=new Image;E.src=T;try{await E.decode()}catch{return}if(y.width!==N||y.height!==K||!y.copy)return;let B=Math.min(N,K),Y=B/N,X=B/K;for(let[n1,g1]of Object.entries({x:0,y:0,width:1,height:1}))y.filter.setAttribute(n1,String(g1));y.filter.replaceChildren(h0("feImage",{href:T,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),h0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${Y} 0 0 0 ${(1-Y)/2} 0 ${X} 0 0 ${(1-X)/2} 0 0 1 0 0 0 0 0 1 0`}),h0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:c1/B})),y.filter.id=`${y.filter.id.replace(/-v\d+$/,"")}-v${++y.version}`,y.twin?.remove(),y.twin=y.filter.cloneNode(!0),y.twin.id=`${y.filter.id}-b`,y.filter.after(y.twin);let e1=()=>k(y);e1(),setTimeout(e1,60),setTimeout(e1,250)}let O=new ResizeObserver(J);r.addEventListener("change",J,{signal:m.signal}),addEventListener("scroll",S,{capture:!0,passive:!0,signal:m.signal}),c==="copy"&&(addEventListener("scroll",I,{capture:!0,passive:!0,signal:m.signal}),O.observe(document.documentElement),addEventListener("resize",U,{passive:!0,signal:m.signal})),a.after(i);function o1(y,T){O.unobserve(y),T.filter.remove(),T.twin?.remove(),y.style.removeProperty(G3),y.style.removeProperty(j3),y.classList.remove("lg-navbar__glass--busy");for(let N of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])y.style.removeProperty(N);T.copy&&(_.delete(T.copy),T.copy.remove()),n.delete(y)}return{sync(y){for(let[T,N]of n)y.includes(T)||o1(T,N);for(let T of y)n.has(T)||n.set(T,f(T));J()},refreshSources(){for(let y of n.values())y.copy&&j(y.copy);J()},setTransparency(y){p=y,J()},destroy(){m.abort(),O.disconnect(),cancelAnimationFrame(z),cancelAnimationFrame(C),cancelAnimationFrame(v1);for(let[y,T]of n)o1(y,T);i.remove()}}}function w9(){let a=new Map;return{sync(c){for(let[s,h]of a)c.includes(s)||(h.remove(),a.delete(s));for(let s of c){let h=a.get(s);h||(h=document.createElement("span"),h.className="lg-navbar__rim",h.setAttribute("aria-hidden","true"),a.set(s,h)),h.parentElement!==s&&s.prepend(h)}},destroy(){for(let c of a.values())c.remove();a.clear()}}}function M9(a){if(a.dataset.navbarKey!==void 0)return`key:${a.dataset.navbarKey}`;if(a.id)return`id:${a.id}`;let c=a.getAttribute("data-navbar-row");if(a.hasAttribute("data-navbar-section")&&c)return`row:${c}`;let s=a.getAttribute("href");if(s!==null)return`href:${s}`}function f9(a,c,s,h){let i=[...a].filter(r=>r.tagName===c.tagName),n=s(c);return i.find(r=>r===c)??(n===void 0?i.find(r=>s(r)===void 0&&h(r,c)):i.find(r=>s(r)===n))}function C9(a,c){if(!c||c==="none"||c==="auto"||c==="match-element"||!CSS.supports("view-transition-name",c))return;let s=["view-transition-name","view-transition-class"],h=s.map(n=>[a.style.getPropertyValue(n),a.style.getPropertyPriority(n)]);a.style.setProperty("view-transition-name",c),a.style.setProperty("view-transition-class","lg-navbar-live");let i=document.createElement("style");{let n=CSS.escape(c);i.textContent=`
      ::view-transition-group(${n}) { animation: none; }
      ::view-transition-image-pair(${n}) { isolation: auto; }
      ::view-transition-old(${n}) { display: none; }
      ::view-transition-new(${n}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(i)}return()=>{i.remove(),s.forEach((n,r)=>a.style.setProperty(n,...h[r]))}}var x9={distance:30,ratio:1.5,duration:0,delay:0},L9=["up","down","left","right"],H9=a=>a==="left"||a==="right"?"x":"y",A9={up:0,right:90,down:180,left:-90};function _2(a,c){let s=new AbortController,{signal:h}=s,i=a9(h),n=new WeakMap;for(let t of[a,...a.querySelectorAll("*")])n.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let r=document.createElement("span");r.className="lg-navbar__lens",r.setAttribute("aria-hidden","true"),a.classList.add("lg-navbar"),a.prepend(r);let m=C9(a,c.viewTransitionName);m&&i.add(m);let p=z9(),z=p&&(p!=="copy"||c.refractionSources!==!1)?b9(a,p,c.refractionSources||void 0):void 0,f=w9(),w=N8(a,i,z),M=U8(()=>P0("badges")),d=c.position,u=!1,q,g,k=!1,_=-1/0,j=c.layout??"row",I=c.maxRows,C=p5(c.overflow),U=!1,a1=new Set,t1=new Map,V=c.enabled??(()=>!0),x=()=>d==="left"||d==="right",Q=t=>!U1.state?.replace||!!t.closest(`[${O3}]`),F=()=>[a,...a.querySelectorAll(T2)].filter(t=>t===a||Q(t)),R=()=>[...F().flatMap($1),...j1().flatMap(t=>$1(t.host))].filter(Q),v1=()=>R().filter(t=>C1(t)&&!P3(t)),L=0,S=matchMedia("(prefers-reduced-motion: reduce)"),P=T1(0,t=>{r.style.translate=x()?`0 ${t}px`:`${t}px 0`,p1&&p2(),y(t)},{response:.38,dampingRatio:.92,onRest:Y1}),J=.12,H,O=0,o1=T1(0,t=>{if(Math.abs(t)<.001){r.style.removeProperty("transform");return}let e=1+t,l=1-t*.5;r.style.transform=x()?`scale(${l}, ${e})`:`scale(${e}, ${l})`},{response:.3,dampingRatio:.7,precision:.001});i.add(()=>{clearTimeout(O),o1.set(0)});function y(t){if(!J||S.matches||r.hidden)return;let e=performance.now();if(H&&e-H.time<8)return;if(H){let o=Math.abs(t-H.offset)/((e-H.time)/1e3),v=Math.min(J,o/1500*J);o1.set(o1.value+(v-o1.value)*.4)}let l=H?e-H.time:0;H={offset:t,time:e},clearTimeout(O),O=window.setTimeout(()=>{H=void 0,o1.to(0)},Math.max(80,l*1.5))}let T=()=>{let t=N.value,e=K.value;Math.abs(t-1)<.001&&Math.abs(e-1)<.001?r.style.removeProperty("scale"):r.style.scale=`${t.toFixed(4)} ${e.toFixed(4)}`},N=T1(1,T,{response:.32,dampingRatio:.72,precision:.001}),K=T1(1,T,{response:.32,dampingRatio:.72,precision:.001}),c1=(t,e)=>{let l=getComputedStyle(r).getPropertyValue(t).trim().split(/\s+/).map(Number);return!l.length||l.some(o=>!Number.isFinite(o)||o<=0)?e:[l[0],l[1]??l[0]]},E="",B=()=>{let t=a.classList.contains("lg-navbar--dragging")?"drag":a.classList.contains("lg-navbar--pressed")?"press":"rest";if(t===E)return;E=t;let[e,l]=t==="drag"?c1("--lg-nav-lens-drag-scale",[1.22,1.38]):t==="press"?c1("--lg-nav-lens-press-scale",[1.08,1.05]):[1,1];if(S.matches){N.set(1),K.set(1);return}N.to(e),K.to(l)},Y=new MutationObserver(B);Y.observe(a,{attributes:!0,attributeFilter:["class"]}),i.add(()=>{Y.disconnect(),N.set(1),K.set(1),r.style.removeProperty("scale")});let X,e1=0,n1=()=>a.getBoundingClientRect().top+a.clientTop,g1=()=>e1+(X===void 0?0:n1()-X),V1=t=>{r.style.top=`${t-g1()}px`},d1=T1(0,t=>{V1(t),p1&&p2()},{response:.38,dampingRatio:.9,onRest:Y1});function Y1(){!g?.dragging&&!P.moving&&!d1.moving&&a0()}let p1,j0="inset(0 100% 0 0)",N0=t=>t?getComputedStyle(t).color:"",S1=t=>({label:N0(t?.querySelector("[data-navbar-label]")),icon:N0(t?.querySelector("[data-navbar-icon]"))}),b0=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function E0(){return R().filter(t=>C1(t)&&!U2(t))}function b4(t,e){if(!e.getClientRects().length)return;let l=[e.style.translate,e.style.scale,t.style.scale];e.style.translate="none",e.style.scale="none",t.style.scale="none";let o=e.getBoundingClientRect(),v=t.getBoundingClientRect();[e.style.translate,e.style.scale,t.style.scale]=l;for(let A of[e,t])A.getAttribute("style")||A.removeAttribute("style");let b=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(o.left-v.left)/b-t.clientLeft,top:(o.top-v.top)/b-t.clientTop,width:o.width/b,height:o.height/b}}function w4(t,e,l,o){let v=t.map(A=>{let D=A===r1?void 0:A.querySelector("[data-navbar-label]")??void 0,G=A.querySelector("[data-navbar-icon]")??void 0;return{item:A,label:D,icon:G,labelPlace:D&&b4(A,D),iconPlace:G&&b4(A,G)}}),b=(A,D,G,s1)=>{if(!D)return;let Z;return G&&(Z=D.cloneNode(!0),Z.removeAttribute("id"),Z.querySelectorAll("[id]").forEach(i1=>i1.removeAttribute("id")),Z.setAttribute("aria-hidden","true"),Z.classList.add("lg-navbar__ink"),Z.style.left=`${G.left}px`,Z.style.top=`${G.top}px`,Z.style.width=`${G.width}px`,Z.style.height=`${G.height}px`,Z.style.color=s1,Z.style.clipPath=j0,A.append(Z)),{element:D,copy:Z,painted:""}};return v.map(({item:A,label:D,icon:G,labelPlace:s1,iconPlace:Z})=>({item:A,label:b(A,D,s1,e.label),icon:b(A,G,Z,e.icon),base:o&&!b0(A)?l:S1(A)}))}function B0(){if(p1||r.hidden)return;let t=E0(),e=t.find(b0),l=S1(e),o=l;if(e){let v=e.hasAttribute("class");e.classList.add("lg-navbar__preview"),o=S1(e),e.classList.remove("lg-navbar__preview"),v||e.removeAttribute("class")}p1={tabs:w4(t,o,l,!!e),accent:o,unselected:l},a.classList.add("lg-navbar--inking")}function M4(t,e,l){if((l?Math.min(t.right,e.right)-Math.max(t.left,e.left):Math.min(t.bottom,e.bottom)-Math.max(t.top,e.top))<=0)return;let v=l?e.top:e.left,b=l?e.height:e.width;if(!b)return;let A=((l?t.top:t.left)-v)/b,D=((l?t.bottom:t.right)-v)/b,G=Math.max(0,Math.min(1,A)),s1=Math.max(0,Math.min(1,D));return s1>G?[G,s1]:void 0}function p2(){if(!p1)return;if(r.hidden||a.classList.contains("lg-navbar--lens-away")){for(let o of p1.tabs)f4(o,void 0,void 0);return}let t=r.getBoundingClientRect(),e=x(),l=p1.tabs.map(o=>({label:o.label?.element.getBoundingClientRect(),icon:o.icon?.element.getBoundingClientRect()}));p1.tabs.forEach((o,v)=>{let b=l[v];f4(o,b.label&&M4(t,b.label,e),b.icon&&M4(t,b.icon,e))})}function f4(t,e,l){C4(t.label,t.base.label,e),C4(t.icon,t.base.icon,l)}function C4(t,e,l){if(!t||(t.element.style.color!==e&&t.element.style.setProperty("color",e),!t.copy))return;let[o,v]=l??[0,0],b=D=>`${(D*100).toFixed(2)}%`,A=v<=o?j0:x()?`inset(${b(o)} 0 ${b(1-v)} 0)`:`inset(0 ${b(1-v)} 0 ${b(o)})`;A!==t.painted&&(t.painted=A,t.copy.style.clipPath=A)}function Y7(t,...e){if(t instanceof HTMLElement||t instanceof SVGElement){for(let l of e)t.style.removeProperty(l);t.getAttribute("style")===""&&t.removeAttribute("style")}}function x4(){if(!p1)return;let t=E0(),e=p1.tabs.filter(o=>t.includes(o.item));for(let o of p1.tabs)e.includes(o)||L4(o);let l=t.filter(o=>!e.some(v=>v.item===o));p1.tabs=[...e,...w4(l,p1.accent,p1.unselected,!0)],p2()}function L4(t){for(let e of[t.label,t.icon])e&&(Y7(e.element,"color"),e.copy?.remove())}function a0(){if(p1){for(let t of p1.tabs)L4(t);p1=void 0,a.classList.remove("lg-navbar--inking")}}let O0,D0=[];function D1(t){let e=a.getBoundingClientRect(),l=t.getBoundingClientRect(),o=v0.get(t),v=o?.spring.value??0;return{left:l.left-e.left-a.clientLeft+a.scrollLeft-(o?.dx??0)*v,top:l.top-e.top-a.clientTop+a.scrollTop-(o?.dy??0)*v,width:l.width,height:l.height}}function w0(t){let e=D1(t);return x()?{start:e.top,size:e.height}:{start:e.left,size:e.width}}function q0(t,e,l=!1){let o=D1(t),v=x()?o.width:e??o.width,b=x()?e??o.height:o.height;r.style.width=`${v}px`,r.style.height=`${b}px`,r.style.left=x()?`${o.left}px`:"0";let A=(x()?0:o.top)+g1();l&&!r.hidden?(Math.abs(d1.target-A)>.05&&d1.to(A),V1(d1.value)):d1.set(A),L=x()?b:v,r.hidden=!1}function U7(){for(let t of R()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let e=t.querySelector("[data-navbar-label]")?.textContent?.trim();e&&(t.setAttribute("aria-label",e),a1.add(t))}}let M0=new Map,j1=()=>[...M0.values()],B1=t=>t&&j1().find(e=>e.button===t||e.host.contains(t)),U2=t=>!!(B1(t)?.host.matches(".lg-navbar__overflow--menu")&&B1(t)?.host.contains(t)),c0=t=>B1(t)?.button===t,J2=()=>j1().find(t=>t.popover.open),d2=()=>j1().forEach(t=>t.popover.hide()),W0=t=>{let e=f0(t);return l0(e===a?t:e)??1},f0=t=>q1.get(t)??t.parentElement??a,q1=new Map,Q2=new Map,X2=new Map,K0=new WeakMap,z2=[];function J7(t){let e=M0.get(t);if(e)return e;let l=C??{},o=l.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let $ of["data-navbar-action","data-navbar-generated"])v.setAttribute($,"");v.setAttribute("data-navbar-overflow","never");let b=l.trigger==="dots",A=l.icon?l.icon.cloneNode(!0):W3(b?Q8:J8);(b||l.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",l.label??"More")),A.setAttribute("data-navbar-icon",""),A.setAttribute("aria-hidden","true");let D=document.createElement("span");D.setAttribute("data-navbar-label",""),D.textContent=l.label??"More";let G=document.createElement("span");G.className="lg-navbar__badge",G.dataset.kind="dot",G.setAttribute("aria-hidden","true"),G.hidden=!0,v.append(A,D,G);let s1=document.createElement("div");s1.className=`lg-navbar__overflow lg-navbar__overflow--${o}`,o==="expand"&&s1.classList.add(`lg-navbar__overflow--${l.surface??"shared"}`);let Z=d5(v,s1,{container:a,label:l.label??"More",className:`lg-navbar__popover lg-navbar__popover--${o}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:o==="expand"?12:10,...l.boundary?{boundary:l.boundary}:{},spring:()=>P0("popovers"),get closeOnScroll(){return C?.closeOnScroll??!1},onOpen:()=>f1(),onClose:()=>f1()}),i1={button:v,dot:G,host:s1,popover:Z};return M0.set(t,i1),i1}function $2(t){for(let[e,l]of M0)if(!(t!==void 0&&t!==e)){for(let o of $1(l.host))t3(o);M0.delete(e),l.popover.destroy(),p0(l.button),l.button.remove()}}function b2(){let t=e=>{let l=new Set($1(e).filter(o=>!c0(o)&&Q(o)));return[...e.childNodes].flatMap(o=>{let v=X2.get(o);return v&&Q(v)?[v]:l.has(o)?[o]:e===a&&o instanceof HTMLElement&&o.hasAttribute("data-navbar-section")?t(o):[]})};return t(a)}function t3(t){let e=Q2.get(t);e?.parentNode?e.replaceWith(t):(q1.get(t)??a).append(t),e&&X2.delete(e),Q2.delete(t),q1.delete(t)}function H4(){for(let t of j1())for(let e of $1(t.host))t3(e)}function a3(t){let e=getComputedStyle(t),l=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,k1.value)):1,o=0;for(let b of t.children){if(b.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let A=b.getBoundingClientRect().width/l;o=Math.max(o,A,b instanceof HTMLElement?b.scrollWidth:0)}let v=o+G1(e.paddingLeft)+G1(e.paddingRight)+G1(e.borderLeftWidth)+G1(e.borderRightWidth);return Math.ceil(Math.max(G1(e.minWidth),v)*100)/100}let c3=t=>[a.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function A4(t){if(!Q7(t))return 0;let e=K0.get(t),l=e&&e.key===c3(t)?e.width:void 0;if(t.parentElement&&!B1(t)?.host.contains(t)){if(U)return l??a3(t);let o=a3(t);return K0.set(t,{key:c3(t),width:o}),o}return l}function Q7(t){return t.hidden||!q1.has(t)&&t.closest("[hidden]")||q1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:B1(t)?.host.contains(t)||t.getClientRects().length>0}function X7(){if(d==="top"||d==="bottom"){let l=getComputedStyle(a),o=G1(l.getPropertyValue("--lg-nav-offset"))||12;return $7(l.position).clientWidth-2*o}let t=a.parentElement;if(!t)return 1/0;let e=getComputedStyle(t);return t.clientWidth-G1(e.paddingLeft)-G1(e.paddingRight)}function $7(t){if(t!=="fixed")return a.offsetParent??document.documentElement;for(let e=a.parentElement;e&&e!==document.body;e=e.parentElement){let l=getComputedStyle(e);if(l.transform!=="none"||l.filter!=="none"||l.backdropFilter!=="none"||/paint|layout|strict|content/.test(l.contain)||l.containerType!=="normal")return e}return document.documentElement}let e3=t=>{let e=getComputedStyle(t);return{pad:G1(e.paddingLeft)+G1(e.paddingRight)+G1(e.borderLeftWidth)+G1(e.borderRightWidth),gap:G1(e.columnGap)}};function s3(t,e,l,o,v,b=!1){if(v)return t.length?[t]:[];let A=[],D=[],G=o,s1=t[0]?.row;for(let Z of t){let i1=(D.length?l:0)+Z.width,$=D.length>0&&Z.row!==void 0&&Z.row!==s1;D.length&&($||!b&&G+i1>e+.5)&&(A.push(D),D=[],G=o),Z.row!==void 0&&(s1=Z.row),G+=(D.length?l:0)+Z.width,D.push(Z)}return D.length&&A.push(D),A}let l3=(t,e,l)=>l+t.reduce((o,v)=>o+v.width,0)+e*Math.max(0,t.length-1),Y0=()=>!x()&&j!=="row",h3=()=>C?.style==="scroll"&&!Y0(),t8=()=>!x()&&C!==void 0&&C.style!=="scroll",a8=()=>F().length>1,w2=new Set,T0=[],N1=[];function y4(){for(let t of w2)t.style.removeProperty("order");w2=new Set,T0.splice(0).forEach(t=>t.remove());for(let t of N1.filter(e=>e.parentElement===a))t.remove(),N1.splice(N1.indexOf(t),1);a.style.removeProperty("--_lg-rows-width"),a.style.removeProperty("--_lg-equal-width")}let i3=new Set;function V4(){for(let t of i3)t.style.removeProperty("--_lg-section-equal-width");i3.clear()}function c8(){if(a.classList.toggle("lg-navbar--scroll-overflow",h3()),U1.state)return;let t=Y0(),e=t&&j==="rows"&&t2().some(l1=>l0(l1)!==void 0),l=a8(),o=e&&!l,v=t8(),b=v&&e,A=v&&t&&j==="rows"&&C?.perRow===!0;a.classList.toggle("lg-navbar--multirow",t),a.classList.toggle("lg-navbar--wrap",t&&j==="wrap"),a.classList.toggle("lg-navbar--split",o),S8(),V4();let D=[...u0.keys()].filter(l1=>l1.classList.contains("lg-navbar__collapse-hidden"));D.forEach(l1=>l1.classList.remove("lg-navbar__collapse-hidden"));let G=b2(),s1=G.map(A4);s1.some(l1=>l1===void 0)&&(H4(),G=b2(),s1=G.map(A4));let Z=s1.map(l1=>l1??0),i1=a.classList.contains("lg-navbar--equal")||g0,$=i1?Math.max(0,...Z):0;i1&&t?(Z=Z.map(l1=>l1?$:0),a.style.setProperty("--_lg-equal-width",`${$}px`)):a.style.removeProperty("--_lg-equal-width");let W=new Map(G.map((l1,z1)=>[l1,Z[z1]??0])),h1=G.filter(l1=>(W.get(l1)??0)>0),u1=A?[...new Set(h1.map(W0))].sort((l1,z1)=>l1-z1):v?[0]:[];for(let l1 of M0.keys())u1.includes(l1)||$2(l1);let m1=X7(),b1=e3(a),J1=v?I??(t?1/0:1):1/0;function x1(l1){return e?W0(l1):t?l0(f0(l1)===a?l1:f0(l1)):void 0}function n0(l1,z1,_1,k0=0,s2=0){let Q1=[],z0=new Map;for(let L1 of l1){let E1=f0(L1),I1=W.get(L1)??0;if(E1===a)Q1.push({element:L1,width:I1,row:x1(L1)});else{let R1=z0.get(E1)??[];R1.push(I1),z0.set(E1,R1)}}let D2=l1.at(-1),q2=A?s2:r1?a2():D2&&x1(D2);z1&&_1===a?Q1.push({element:z1.button,width:k0,row:q2}):z1&&_1&&z0.set(_1,[...z0.get(_1)??[],k0]);let s0=new Map;for(let L1 of F().slice(1)){let E1=z0.get(L1);if(!E1?.length)continue;let I1=e3(L1),R1=I1.pad+I1.gap*(E1.length-1),X1=L1.hasAttribute("data-navbar-equal")&&!x(),K1=X1?Math.max(...E1):0;X1&&s0.set(L1,{count:E1.length,overhead:R1,natural:K1}),Q1.push({element:L1,width:R1+(X1?K1*E1.length:E1.reduce((M1,W1)=>M1+W1,0)),row:e?l0(L1)??1:t?l0(L1):void 0})}let l2=new Map;for(let L1 of Q1){let E1=L1.row??1;l2.set(E1,[...l2.get(E1)??[],L1])}for(let L1 of l2.values()){let I1=b1.pad+b1.gap*Math.max(0,L1.length-1),R1=0;for(let K1 of L1){let M1=s0.get(K1.element);M1?(I1+=M1.overhead,R1+=M1.natural*M1.count):I1+=K1.width}let X1=R1?Math.min(1,Math.max(0,(m1-I1)/R1)):1;for(let K1 of L1){let M1=s0.get(K1.element);if(!M1)continue;let W1=Math.max(1,M1.natural*X1);K1.width=M1.overhead+M1.count*W1,K1.equalItemWidth=W1}}return Q1.sort((L1,E1)=>(L1.row??1)-(E1.row??1))}let P8=l1=>{let z1=s3(l1,m1,b1.gap,b1.pad,!t,b);return z1.length<=J1&&z1.every(_1=>l3(_1,b1.gap,b1.pad)<=m1+.5)},q3=[],E2=[];v||E2.push(...n0(h1));for(let l1 of u1){let z1=J7(l1),_1=A?h1.filter(M1=>W0(M1)===l1):h1,k0=_1.at(-1)?f0(_1.at(-1)):a;z1.button.parentElement!==k0&&!z1.button.parentElement?.isConnected&&k0.append(z1.button),A&&k0===a?z1.button.dataset.navbarRow=String(l1):delete z1.button.dataset.navbarRow;let s2=Math.max(l8(z1),$),Q1=_1.filter(M1=>M1.getAttribute("data-navbar-overflow")!=="never"),z0=w1&&e&&!A?[...Q1].sort((M1,W1)=>Number(y0(M1))-Number(y0(W1))):Q1,D2=e8(A?C?.rowLimits?.[l1]??C?.maxVisible:C?.maxVisible),q2=new Map,s0=new Set(z0.filter(M1=>{let W1=f0(M1),h2=q2.get(W1)??0;return h2>=s8(W1)?!1:(q2.set(W1,h2+1),!0)}).slice(0,D2)),l2=new Set(_1.filter(M1=>!Q1.includes(M1))),L1=()=>_1.filter(M1=>l2.has(M1)||s0.has(M1)),E1=r1?.parentElement??void 0,I1=!A&&E1?E1:k0,R1,X1;for(;X1=s0.size<Q1.length,R1=n0(L1(),X1?z1:void 0,I1,s2,l1),!P8(R1);){!X1&&s0.size&&(R1=n0(L1(),z1,I1,s2,l1));let W1=s3(R1,m1,b1.gap,b1.pad,!t,b).find(i2=>l3(i2,b1.gap,b1.pad)>m1+.5)?.[0]?.row,h2=z0.findLast(i2=>s0.has(i2)&&(W1===void 0||x1(i2)===W1));if(!h2)break;s0.delete(h2)}let K1=Q1.filter(M1=>!s0.has(M1));E2.push(...n0(L1(),X1?z1:void 0,I1,s2,l1)),q3.push(X1?{entry:z1,away:K1,host:I1}:{entry:z1,away:K1})}for(let[l1]of q1)q3.find(({away:_1})=>_1.includes(l1))?.entry.host.contains(l1)||t3(l1);D.forEach(l1=>l1.classList.add("lg-navbar__collapse-hidden"));for(let l1 of q3)h8(l1.entry,l1.away,l1.host);let B2=G.filter(l1=>q1.has(l1));(B2.length!==z2.length||B2.some((l1,z1)=>z2[z1]!==l1))&&(z2=B2,c.onOverflowChange?.([...B2]));for(let{element:l1,equalItemWidth:z1}of E2)z1!==void 0&&(i3.add(l1),l1.style.setProperty("--_lg-section-equal-width",`${z1}px`));let _8=E2.filter(({element:l1,row:z1})=>!(k1.value===0&&e0(l1,z1)));t?i8(s3(_8,m1,b1.gap,b1.pad,!1,b),b1,o):y4(),A0()}function e8(t){return K3(t,window.innerWidth)}function s8(t){return t===a?1/0:c9(t.dataset.navbarMaxVisible,window.innerWidth)}function l8({button:t}){let e=t.hidden;t.hidden=!1;let l=K0.get(t),o=c3(t),v=U&&l?.key===o?l.width:a3(t);return U||K0.set(t,{key:o,width:v}),t.hidden=e,v}function h8(t,e,l){let o=document.activeElement,{button:v,host:b,popover:A}=t;for(let[D,G]of e.entries()){if(!b.contains(G)){_0(G);let s1=document.createComment("navbar overflow");q1.set(G,f0(G)),G.before(s1),Q2.set(G,s1),X2.set(s1,G)}b.children[D]!==G&&b.insertBefore(G,b.children[D]??null)}v.hidden=!l,l&&(v.parentElement!==l||v.nextElementSibling)&&l.append(v),(!l||Z1&&e0(l))&&A.open&&A.hide(),o instanceof HTMLElement&&o!==document.activeElement&&o.isConnected&&b.contains(o)&&(A.open?o:v).focus({preventScroll:!0}),t.dot.hidden=!e.some(D=>M.entries.has(D))}function i8(t,e,l){let o=Math.max(0,...t.map(b=>l3(b,e.gap,e.pad)));a.style.setProperty("--_lg-rows-width",`${Math.ceil(o+1)}px`);let v=new Set;t.forEach((b,A)=>{for(let D of b)v.add(D.element),D.element.style.order!==String(A*2)&&(D.element.style.order=String(A*2))});for(let b of w2)v.has(b)||b.style.removeProperty("order");for(w2=v;T0.length<t.length-1;){let b=document.createElement("span");b.className="lg-navbar__break",b.setAttribute("aria-hidden","true"),a.append(b),T0.push(b)}T0.splice(Math.max(0,t.length-1)).forEach(b=>b.remove()),T0.forEach((b,A)=>{b.style.order=String(A*2+1)}),A2=t,A0(),W4(l?t:[],e.pad/2)}function o3(t,e,l){let o=N1.filter(v=>v.parentElement===e);for(;o.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),e.insertBefore(v,e===a?r.nextSibling:e.firstChild),N1.push(v),o.push(v)}for(let v of o.splice(t.length))v.remove(),N1.splice(N1.indexOf(v),1);t.forEach((v,b)=>{let A=o[b];if(!A)return;let D=v.map($=>e===a?D1($):{left:$.offsetLeft,top:$.offsetTop,width:$.offsetWidth,height:$.offsetHeight}),G=Math.min(...D.map($=>$.left))-l,s1=Math.min(...D.map($=>$.top))-l,Z=Math.max(...D.map($=>$.left+$.width))+l,i1=Math.max(...D.map($=>$.top+$.height))+l;Object.assign(A.style,{left:`${G}px`,top:`${s1}px`,width:`${Z-G}px`,height:`${i1-s1}px`})})}function o8(t){let e=$1(a).filter(C1),l=t&&e.length>0&&!a.classList.contains("lg-navbar--multirow");a.classList.toggle("lg-navbar--mixed",l);for(let o of $1(a))o.removeAttribute("data-lg-navbar-run");if(!l){if(!a.classList.contains("lg-navbar--split"))for(let o of N1.filter(v=>v.parentElement===a))o.remove(),N1.splice(N1.indexOf(o),1);return}e[0]?.setAttribute("data-lg-navbar-run",e.length===1?"only":"start"),e.length>1&&e[e.length-1]?.setAttribute("data-lg-navbar-run","end"),o3([e],a,4)}function r8({focus:t=!1,row:e}={}){let l=e===void 0?j1().findLast(({button:o})=>C1(o)):M0.get(e);l&&r3(l,t)}function r3(t,e=!1){if(C1(t.button)){for(let l of j1())l!==t&&l.popover.hide();t.popover.show({focus:e})}}let n3={reflow:!1,popovers:!1,tap:!1,badges:!1},k4=!1,P0=t=>n3[t]&&!S.matches;function Z4(t){let e=t===!0,l=typeof t=="object"?t:{};n3={reflow:e||!!l.reflow,popovers:e||!!l.popovers,tap:e||!!l.tap,badges:e||!!l.badges},a.classList.toggle("lg-navbar--anim-tap",n3.tap)}let v0=new Map,n8=()=>k4&&P0("reflow")&&!g?.dragging&&!a.classList.contains("lg-navbar--compacting")&&V();function m3(){let t=new Map;for(let e of R())!B1(e)?.host.contains(e)&&C1(e)&&t.set(e,e.getBoundingClientRect());return t}function v3(t){for(let e of R()){if(B1(e)?.host.contains(e)||!C1(e))continue;let l=e.getBoundingClientRect(),o=v0.get(e),v=o?.spring.value??0,b=l.left-(o?o.dx*v:0),A=l.top-(o?o.dy*v:0),D=t.get(e),G=D?D.left-b:0,s1=D?D.top-A:10;if(D&&Math.abs(G)<.5&&Math.abs(s1)<.5)continue;let Z=o??{dx:0,dy:0,entering:!D,translate:e.style.translate,opacity:e.style.opacity,spring:T1(0,i1=>{let $=v0.get(e);$&&(e.style.translate=`${($.dx*i1).toFixed(2)}px ${($.dy*i1).toFixed(2)}px`,$.entering&&(e.style.opacity=String(Math.min(1,Math.max(0,1-i1)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>_0(e)})};Z.dx=G,Z.dy=s1,v0.set(e,Z),Z.spring.set(1),Z.spring.to(0)}}let U0=new Map;function F4(t,e){if(!e||S.matches||!V())return;J0(t);let l=t.cloneNode(!0);for(let G of[l,...l.querySelectorAll("[id]")])G.removeAttribute("id");for(let{name:G}of[...l.attributes])(G.startsWith("data-")||G==="aria-current")&&l.removeAttribute(G);let{left:o,top:v}=a.getBoundingClientRect(),b=getComputedStyle(t);Object.assign(l.style,{position:"absolute",left:`${e.left-o-a.clientLeft}px`,top:`${e.top-v-a.clientTop}px`,width:`${e.width}px`,height:`${e.height}px`,boxSizing:"border-box",color:b.color,pointerEvents:"none",order:"",translate:"none",display:b.display,justifyItems:b.justifyItems,alignContent:b.alignContent,gap:b.gap,padding:b.padding,background:"transparent",border:"0",font:b.font}),l.inert=!0,l.setAttribute("aria-hidden","true"),l.setAttribute("data-navbar-generated","");let A=document.createElement("span");A.style.display="contents",A.append(l),a.append(A);let D=T1(1,G=>{l.style.opacity=String(G),l.style.translate=`0 ${(1-G)*8}px`},{precision:.002,onRest:()=>J0(t)});U0.set(t,{overlay:A,motion:D}),D.to(0)}function J0(t){let e=U0.get(t);e&&(e.motion.stop(),e.overlay.remove(),U0.delete(t))}function _0(t){let e=v0.get(t);e&&(e.spring.stop(),t.style.translate=e.translate,t.style.opacity=e.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),v0.delete(t))}function m8(t){if(!R().includes(t))throw new Error("The button does not belong to this navbar.")}let g3=new WeakSet;function v8(t,e){if(m8(t),g3.add(t),t.hidden===e)return;e||J0(t);let l=!S.matches&&V()&&!g?.dragging&&!k1.moving?m3():void 0;e&&(F4(t,l?.get(t)),t.contains(document.activeElement)&&R().find(v=>v!==t&&a.contains(v)&&C1(v))?.focus({preventScroll:!0}),t1.get(t)?.hide(),_0(t)),t.hidden=e,r0(!1),l&&v3(l)}let u3=!1;function g8(t,e={}){let{key:l,animate:o=!0}=e;if(h.aborted||t===a||a.contains(t))return;U1.hide(!1);let v=document.activeElement,b=o&&!S.matches&&V()?m3():void 0,A=v instanceof HTMLElement&&a.contains(v);d2(),H4(),a0(),u3=!0;try{u8(t,l,b),e.layout!==void 0&&(j=e.layout),e.maxRows!==void 0&&(I=e.maxRows??void 0),e.collapsible!==void 0&&B8(e.collapsible)}finally{u3=!1}r0(!b),b&&v3(b),A&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:V3()??r1??j1().at(-1)?.button)?.focus({preventScroll:!0})}function u8(t,e,l){let o=new Set(R().filter(W=>W!==r1&&!c0(W)));for(let W of o)_0(W);let v=F().slice(1),b=t.ownerDocument!==document||!t.isConnected,A=W=>e?.(W)??M9(W),D=(W,h1)=>f9(W,h1,A,i1);function G(W,h1,u1){if(W!==h1){for(let{name:m1}of[...W.attributes])!u1.has(m1)&&!h1.hasAttribute(m1)&&W.removeAttribute(m1);for(let{name:m1,value:b1}of h1.attributes)!u1.has(m1)&&W.getAttribute(m1)!==b1&&W.setAttribute(m1,b1)}}let s1=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],Z="lg-navbar__glass--busy",i1=(W,h1)=>{let u1=W.cloneNode(!0);if(u1.style.removeProperty("order"),u1.removeAttribute("data-lg-navbar-run"),u1.getAttribute("style")===""&&u1.removeAttribute("style"),W instanceof HTMLButtonElement||W instanceof HTMLAnchorElement){a1.has(W)&&u1.removeAttribute("aria-label");for(let m1 of u1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))m1.remove()}if(W.hasAttribute("data-navbar-section")){u1.classList.remove(Z),!u1.className&&!h1.hasAttribute("class")&&u1.removeAttribute("class");for(let m1 of s1)h1.style.getPropertyValue(m1)||u1.style.removeProperty(m1);return u1.getAttribute("style")||u1.removeAttribute("style"),u1.cloneNode(!1).isEqualNode(h1.cloneNode(!1))}return u1.isEqualNode(h1)};function $(W){let h1=D(o,W);if(!h1){let x1=b?W:W.cloneNode(!0);return x1.getAttribute("data-navbar-hidden")==="false"&&(x1.hidden=!1),x1}o.delete(h1),p0(h1),a1.delete(h1)&&h1.removeAttribute("aria-label");let u1=M.entries.get(h1),m1=new Set(["data-lg-navbar-run"]);u1&&m1.add("aria-describedby"),t1.has(h1)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(x1=>m1.add(x1));let b1=W.getAttribute("data-navbar-hidden");(W.hidden||b1==="false")&&g3.delete(h1),g3.has(h1)&&m1.add("hidden"),G(h1,W,m1),b1==="false"&&(h1.hidden=!1);let J1=Array.from(h1.childNodes).filter(x1=>x1!==u1?.badge&&x1!==u1?.text);if(J1.length!==W.childNodes.length||J1.some((x1,n0)=>!x1.isEqualNode(W.childNodes[n0]))){for(let x1 of J1)x1.parentNode?.removeChild(x1);h1.prepend(...Array.from(W.childNodes,x1=>x1.cloneNode(!0)))}return K0.delete(h1),h1}for(let W of t.querySelectorAll(`${T2}, ${w5}`)){if(!W.hasAttribute("data-navbar-section")){a.append($(W));continue}let h1=D(v,W),u1=h1??(b?W:W.cloneNode(!1));if(h1){v.splice(v.indexOf(h1),1),p0(h1);let b1=h1.classList.contains(Z),J1=s1.map(x1=>[x1,h1.style.getPropertyValue(x1)]);G(h1,W,new Set),b1&&h1.classList.add(Z);for(let[x1,n0]of J1)n0&&!h1.style.getPropertyValue(x1)&&h1.style.setProperty(x1,n0)}let m1=u1===W?null:u1.querySelector(":scope > [data-navbar-generated]");for(let b1 of $1(W)){let J1=$(b1);u1!==W?u1.insertBefore(J1,m1):J1!==b1&&b1.replaceWith(J1)}a.append(u1)}for(let W of o){F4(W,l?.get(W)),t1.get(W)?.destroy();let h1=M.entries.get(W);h1&&(h1.badge.remove(),h1.text.remove(),h1.describedBy===null?W.removeAttribute("aria-describedby"):W.setAttribute("aria-describedby",h1.describedBy),M.forget(W)),a1.delete(W)&&W.removeAttribute("aria-label"),p0(W),W.remove(),q1.delete(W),x0.get(W)?.stop(),x0.delete(W),V0.get(W)?.stop(),V0.delete(W)}v.forEach(W=>{p0(W),W.remove()})}let M2=!1;function f1(t=!1){if(u3||h.aborted||M2)return;let e=n8()&&!k1.moving?m3():void 0;r0(e?!1:t),e&&v3(e)}function r0(t){if(!(h.aborted||M2)){M2=!0;try{p8(t)}finally{M2=!1}}}function p8(t){p1&&!P.moving&&!d1.moving&&!g?.dragging&&a0();let e=V();a.classList.toggle("lg-navbar--enabled",e),U7();let l=F().slice(1);a.classList.toggle("lg-navbar--sectioned",l.length>0),U&&a.classList.contains("lg-navbar--compacting")||c8(),o8(l.length>0);let o=a.classList.contains("lg-navbar--split"),v=l.length?l:o?N1.filter(s1=>s1.parentElement===a):[a],b=J2();if(b&&(b.host.classList.contains("lg-navbar__overflow--individual")&&o3($1(b.host).map(s1=>[s1]),b.host,0),b.host.classList.contains("lg-navbar__overflow--shared")?v.push(b.host):b.host.classList.contains("lg-navbar__overflow--individual")&&v.push(...N1.filter(s1=>s1.parentElement===b.host))),z?.sync(e?v:[]),f.sync(e?v:[]),A8(),a.classList.toggle("lg-navbar--free",S4()),w.update(),O4())return;let A=V3();if(!A){r.hidden=!0,P.stop(),d1.stop(),a0();return}q0(A,void 0,!t&&e);let{start:D}=w0(A),G=O0&&performance.now()-O0.at<600?O0.value:void 0;O0=void 0,t||!e?(g?.dragging||a0(),P.set(D)):((Math.abs(P.value-D)>.5||P.moving||d1.moving)&&B0(),(Math.abs(P.target-D)>.05||!P.moving&&Math.abs(P.value-D)>.05||G!==void 0)&&P.to(D,G))}function S4(){return x()||u?!1:a.classList.contains("lg-navbar--multirow")||j1().some(({button:t})=>!t.hidden)||t1.size>0}function Q0(t){let e=t.target instanceof Element?t.target.closest("button, a[href]"):null;return e&&R().includes(e)&&C1(e)?e:null}function C0(t){let e=a.getBoundingClientRect();return{x:t.clientX-e.left-a.clientLeft,y:t.clientY-e.top-a.clientTop}}function E4(t){let e=C0(t);return x()?e.y:e.x}function f2(t){return t.parentElement?$1(t.parentElement):[]}function B4(t){if(t.length===0)return;let e=t[0].parentElement,l=f2(t[0]).filter(b=>!c0(b));if(!e||t.length!==l.length||new Set(t).size!==t.length||t.some(b=>!l.includes(b)||!R().includes(b)))throw new Error("Pass every button in one navbar section exactly once.");let o=document.activeElement;l.map(b=>{let A=document.createComment("navbar reorder");return b.before(A),A}).forEach((b,A)=>b.replaceWith(t[A])),(o instanceof HTMLButtonElement||o instanceof HTMLAnchorElement)&&t.includes(o)&&o.focus({preventScroll:!0}),c.onReorder?.([...t],e),f1(!0)}function D4(t,e){if(t===e)return;let l=f2(t).filter(v=>!c0(v)),o=l.indexOf(e);o<0||(l.splice(l.indexOf(t),1),l.splice(o,0,t),B4(l))}let x0=new Map;function d8(t){let e=x0.get(t);return e||(e=T1(0,l=>{Math.abs(l)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",l.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),x0.set(t,e)),e}function C2(){for(let t of x0.values())t.to(0)}let x2=new Map;function z8(t){if(!P0("tap"))return;let e=t.querySelector("[data-navbar-icon]");if(!e)return;let l=x2.get(e);l||(l=T1(0,o=>{Math.abs(o)<.001?e.style.removeProperty("--_lg-bounce"):e.style.setProperty("--_lg-bounce",o.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),x2.set(e,l)),l.set(1),l.to(0)}function p3(t){t.getAttribute("aria-current")!=="page"&&z8(t);for(let e of a.querySelectorAll('[aria-current="page"]'))e.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function b8(t){c.autoSelect!==!1&&p3(t),c.onSelect?.(t)}function q4(t,{keyboard:e=!1,swipe:l=!1,keepOpen:o=!1}={}){if(t===r1){Y4();return}let v=B1(t);if(v?.button===t){!o&&v.popover.open?v.popover.hide({reason:"trigger"}):r3(v,e);return}let b=U1.state;if(b?.back&&t===b.back){let{onBack:G}=b;U1.hide(e),G?.();return}let A=t1.get(t);if(A){o?A.show():A.toggle({focus:e});return}let D=v?.host.contains(t);P3(t)?c.onAction?.(t):l&&t instanceof HTMLAnchorElement?t.click():b8(t),D&&v?.popover.hide({reason:"selection",restoreFocus:e})}let L2=null;function d3(){let t=typeof c.doubleTap=="object"?c.doubleTap.scroller:void 0;((typeof t=="function"?t():t)??window).scrollTo({top:0,behavior:S.matches?"auto":"smooth"})}function w8(t){if(c.doubleTap===!1||t===r1||B1(t)?.button===t||t1.has(t)||U1.state?.back===t)return;let e=performance.now(),l=typeof c.doubleTap=="object"&&c.doubleTap.interval||350;if(L2?.item===t&&e-L2.time<=l){L2=null;let v=t.dataset.navbarDoubleTap||typeof c.doubleTap=="object"&&c.doubleTap.action||"top";v==="top"?d3():typeof v=="function"?v(t,d3):v!=="none"&&c.onItemDoubleTap?.(t,d3)}else L2={item:t,time:e}}function T4(t,e){let l=t.map(({start:o,size:v})=>o+v/2);if(e<=l[0])return t[0].size;for(let o=1;o<t.length;o++)if(e<=l[o]){let v=(e-l[o-1])/(l[o]-l[o-1]||1);return t[o-1].size+(t[o].size-t[o-1].size)*v}return t[t.length-1].size}function M8(t){if(t.length<2)return 0;let e=t[0],l=t[t.length-1],o=(l.time-e.time)/1e3;return o>0?(l.position-e.position)/o:0}function X0(){return g?.draggedItem?f2(g.draggedItem).filter(t=>C1(t)&&!c0(t)):R().filter(t=>C1(t)&&(_3(t)||t===r1))}function P4(t,e){return t.reduce((l,o)=>{let{start:v,size:b}=w0(o);if(!l)return o;let A=w0(l);return Math.abs(v+b/2-e)<Math.abs(A.start+A.size/2-e)?o:l},void 0)}function _4(t,e){let l,o=1/0;for(let v of t){let b=D1(v),A=Math.max(b.left-e.x,0,e.x-b.left-b.width),D=Math.max(b.top-e.y,0,e.y-b.top-b.height),G=A*A+D*D*1.4;G<o&&(l=v,o=G)}return l}let f8=(t,e)=>{let l=D1(t);return x()?e.y>=l.top&&e.y<=l.top+l.height:e.x>=l.left&&e.x<=l.left+l.width},L0=(t,e,l)=>{let o=D1(t);return e.x>=o.left-l&&e.x<=o.left+o.width+l&&e.y>=o.top-l&&e.y<=o.top+o.height+l};function C8(t){let e=t.getAttribute("data-navbar-item-swipe");if(e===null)return[];let l=e.split(/\s+/).filter(Boolean);return l.length?L9.filter(o=>l.includes(o)):x()?["left","right"]:["up","down"]}function z3(t,e,l){let{distance:o,ratio:v,duration:b,delay:A}={...x9,...c.itemSwipe},D=t.clientX-e.x,G=t.clientY-e.y,s1=l.axis??(Math.abs(D)>Math.abs(G)?"x":"y"),[Z,i1]=s1==="x"?[D,G]:[G,D],$=s1==="x"?Z<0?"left":"right":Z<0?"up":"down",W=l.movedAt??l.pressedAt,h1=W-l.pressedAt>=A&&(b<=0||performance.now()-W<=b)&&Math.abs(Z)>=o&&Math.abs(Z)>=Math.abs(i1)*v&&l.directions.includes($),u1=Math.abs(Z);return{direction:$,distance:u1,progress:Math.min(1,u1/(o||1)),ready:h1}}let O1;function x8(t,e){if(!c.itemSwipe?.indicator)return;if(!e){O1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}O1||(O1=document.createElement("span"),O1.className="lg-navbar__swipe-hint",O1.setAttribute("aria-hidden","true"),a.append(O1));let l=D1(t),o=6,v={up:{x:l.left+l.width/2,y:l.top-o},down:{x:l.left+l.width/2,y:l.top+l.height+o},left:{x:l.left-o,y:l.top+l.height/2},right:{x:l.left+l.width+o,y:l.top+l.height/2}}[e.direction],b=10+22*e.progress;O1.style.setProperty("--_lg-hint-x",`${v.x}px`),O1.style.setProperty("--_lg-hint-y",`${v.y}px`),O1.style.setProperty("--_lg-hint-length",`${b}px`),O1.style.setProperty("--_lg-hint-angle",`${A9[e.direction]}deg`),O1.classList.add("lg-navbar__swipe-hint--on"),O1.classList.toggle("lg-navbar__swipe-hint--ready",e.ready)}function b3(t,e){x8(t,e),c.onItemSwipeProgress?.(t,e)}function w3(t,e=!1){if(!g||g.id!==t.pointerId)return;let{dragging:l,draggedItem:o,free:v,openedOverflow:b,collapseBeforePreview:A,swipe:D,origin:G}=g;if(D?.active){g=void 0,a.classList.remove("lg-navbar--pressed"),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),_=performance.now();let $=e?void 0:z3(t,G,D);$?.ready&&c.onItemSwipe?.(D.item,$.direction),b3(D.item,null);return}let s1=C0(t),Z=l&&!e?v?M3(X0(),s1):P4(X0(),E4(t)):void 0;Z&&(c0(Z)||Z===r1)&&!L0(Z,s1,4)&&(Z=void 0),Z&&B1(Z)?.host.contains(Z)&&!L0(Z,s1,4)&&(Z=void 0),g=void 0,l&&(O0={value:M8(D0),at:performance.now()}),D0=[],a.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),B3=!1,R().forEach($=>$.classList.remove("lg-navbar__preview")),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),l&&(k=!0);let i1=A!==void 0&&Z!==void 0&&(Z===r1||A&&y0(Z)&&L0(Z,s1,4));A!==void 0&&(i1?E8(Z1):(V2(A),Z&&y0(Z)&&A&&(Z=void 0))),Z&&!(i1&&Z===r1)&&(o?D4(o,Z):q4(Z,{swipe:!0,keepOpen:b?.button===Z})),b&&Z!==b.button&&!(Z&&b.host.contains(Z))&&b.popover.hide({reason:"selection"}),f1(),q!==void 0&&Z3(q)}a.addEventListener("dragstart",t=>{V()&&Q0(t)&&t.preventDefault()},{signal:h}),a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;k=!1,_=-1/0;let e=Q0(t);if(!e||!V())return;let l=u||_3(e)&&!h3(),o=u?[]:C8(e);!l&&!o.length||(g={id:t.pointerId,start:x()?t.clientY:t.clientX,crossStart:x()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:S4(),dragging:!1,draggedItem:u?e:null,lens:l,...o.length?{swipe:{item:e,directions:o,active:!1,pressedAt:performance.now()}}:{}},l&&a.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!g||g.id!==t.pointerId)return;let{swipe:e}=g;if(e&&!g.dragging){if(e.active){b3(e.item,z3(t,g.origin,e));return}let i1=Math.abs(t.clientX-g.origin.x),$=Math.abs(t.clientY-g.origin.y),W=i1>$?"x":"y";if(Math.max(i1,$)>=6&&e.directions.some(h1=>H9(h1)===W)){e.active=!0,e.axis=W,e.movedAt=performance.now();try{a.setPointerCapture(t.pointerId)}catch{}a.classList.remove("lg-navbar--pressed"),C2(),b3(e.item,z3(t,g.origin,e));return}}if(!g.lens)return;let l=X0(),o=l.some(c0);if(l.length<2&&!o)return;if(!g.dragging){if(g.free){if(Math.hypot(t.clientX-g.origin.x,t.clientY-g.origin.y)<6)return}else{let i1=Math.abs((x()?t.clientY:t.clientX)-g.start),$=Math.abs((x()?t.clientX:t.clientY)-g.crossStart);if(i1<6||i1<$)return}g.dragging=!0;try{a.setPointerCapture(t.pointerId)}catch{}B0(),C2(),a.classList.add("lg-navbar--dragging")}if(B3)return;if(g.free)return H8(t,l);let v=E4(t),b=P4(l,v);if(!b)return;D0=[...D0.filter(i1=>t.timeStamp-i1.time<100),{position:v,time:t.timeStamp}],l=l.filter(i1=>!B1(i1)?.host.contains(i1));let A=l.map(w0).sort((i1,$)=>i1.start-$.start),D=T4(A,v),G=v-D/2,s1=A[0].start,Z=A[A.length-1].start+A[A.length-1].size-D;q0(b,D),P.set(u5(G,s1,Z,D)),R().forEach(i1=>i1.classList.toggle("lg-navbar__preview",i1===b))},{passive:!0,signal:h});function M3(t,e){let l=J2();if(l&&!L0(l.host,e,12)){let o=t.filter(v=>!l.host.contains(v));if(o.length)return _4(o,e)}return _4(t,e)}function L8(t){if(!r1)return!1;let e=D1(r1);return t2().some(l=>{if(!e0(l)||!l.getClientRects().length)return!1;let o=D1(l);return L0(l,t,12)?!0:o.top<e.top&&t.y>=o.top&&t.y<=e.top+e.height/3&&t.x>=Math.min(o.left,e.left)-12&&t.x<=Math.max(o.left+o.width,e.left+e.width)+12})}function H8(t,e){if(!g)return;let l=C0(t),o=M3(e,l);if(!o)return;let v=r1&&o===r1&&L0(r1,l,4);if(v&&g.collapseBeforePreview===void 0)g.collapseBeforePreview=Z1,V2(!Z1),e=X0(),l=C0(t);else if(!v&&g.collapseBeforePreview!==void 0&&!(g.collapseBeforePreview&&L8(l))){let b1=g.collapseBeforePreview;if(delete g.collapseBeforePreview,V2(b1),e=X0(),l=C0(t),o=M3(e,l),!o)return}let b=B1(o),A=b?.button===o&&f8(o,l),D=g.openedOverflow,G=D?.host.contains(o)&&L0(D.host,l,12);A&&!b.popover.open?(r3(b),b.popover.open&&(g.openedOverflow=b),x4()):D?.popover.open&&!A&&!G&&(D.popover.hide({reason:"selection"}),x4()),D0=[...D0.filter(m1=>t.timeStamp-m1.time<100),{position:l.x,time:t.timeStamp}],R().forEach(m1=>m1.classList.toggle("lg-navbar__preview",m1===o));let s1=U2(o);if(a.classList.toggle("lg-navbar--lens-away",s1),s1)return;let Z=D1(o),$=e.filter(m1=>B1(m1)?.host.contains(m1)!==b?.host.contains(o)?!1:Math.abs(D1(m1).top-Z.top)<4).map(m1=>({start:D1(m1).left,size:D1(m1).width})).sort((m1,b1)=>m1.start-b1.start),W=T4($,l.x),h1=$[0].start,u1=$[$.length-1].start+$[$.length-1].size-W;q0(o,W),P.set(u5(l.x-W/2,h1,u1,W))}a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!P0("tap"))return;let e=Q0(t);e&&d8(e).to(1)},{signal:h}),window.addEventListener("pointerup",C2,{signal:h}),window.addEventListener("pointercancel",C2,{signal:h}),window.addEventListener("pointerup",t=>w3(t),{signal:h}),window.addEventListener("pointercancel",t=>w3(t,!0),{signal:h}),a.addEventListener("lostpointercapture",t=>{t.target===a&&w3(t,!0)},{signal:h}),a.addEventListener("click",t=>{t.detail===0||performance.now()-_>1e3||(_=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),a.addEventListener("click",t=>{if(k&&t.detail>0){k=!1,t.stopPropagation();return}let e=Q0(t);!e||u||(q4(e,{keyboard:t.detail===0}),t.detail>0&&w8(e),f1())},{signal:h}),a.addEventListener("focusin",t=>{if(!h3()||!(t.target instanceof HTMLElement))return;let e=t.target.getBoundingClientRect(),l=a.getBoundingClientRect();x()?a.scrollTop+=Math.min(0,e.top-l.top)+Math.max(0,e.bottom-l.bottom):a.scrollLeft+=Math.min(0,e.left-l.left)+Math.max(0,e.right-l.right)},{signal:h}),t9(a,h,i,c,{vertical:x,buttonAt:Q0,reorderPeers:t=>f2(t).filter(e=>C1(e)&&!c0(e)),moveTo:D4});function I4(t){d=t,t?a.dataset.lgNavbarPosition=t:delete a.dataset.lgNavbarPosition,a.classList.toggle("lg-navbar--vertical",x()),f1(!0)}let g0=!1,I0="natural";function A8(){a.classList.toggle("lg-navbar--equal",g0),a.classList.toggle("lg-navbar--equal-truncate",g0&&I0==="truncate"),a.classList.toggle("lg-navbar--equal-grow",g0&&I0==="grow"),g0&&I0==="natural"&&!a.classList.contains("lg-navbar--multirow")&&R().some(t=>C1(t)&&!B1(t)?.host.contains(t)&&!y8(t))&&a.classList.remove("lg-navbar--equal")}function y8(t){let e=getComputedStyle(t),l=t.getBoundingClientRect().width-parseFloat(e.paddingLeft)-parseFloat(e.paddingRight);return[...t.children].every(o=>o.classList.contains("lg-navbar__badge")||o.classList.contains("lg-navbar__sr")||o.getBoundingClientRect().width<=l+1)}function V8(t,e=I0){g0=t,I0=e,f1(!0)}function k8(t){a.classList.toggle("lg-navbar--no-labels",!t),f1(!0)}function R4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?a.style.removeProperty("--lg-nav-background"):a.style.setProperty("--lg-nav-background",t)}function G4({style:t,accent:e,background:l,radius:o,blur:v,pressScale:b,dragScale:A,stretch:D}={}){function G(i1){if(i1===void 0)return;let $=typeof i1=="number"?[i1]:i1;if($.some(W=>!Number.isFinite(W)||W<=0))throw new RangeError("Lens scales must be positive finite numbers.");return $.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");if(D!==void 0&&(!Number.isFinite(D)||D<0||D>.5))throw new RangeError("Lens stretch must be between 0 and 0.5.");J=D??.12,J||o1.set(0);let s1=G(b),Z=G(A);t?r.dataset.navbarLens=t:delete r.dataset.navbarLens;for(let[i1,$]of[["--lg-nav-lens-accent",e],["--lg-nav-lens-background",l],["--lg-nav-lens-radius",o],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",s1],["--lg-nav-lens-drag-scale",Z]])$===void 0?r.style.removeProperty(i1):r.style.setProperty(i1,$)}let f3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},U1=X8(a,f3,{items:R,closePopovers:()=>{d2();for(let t of t1.values())t.hide()},markCurrent:p3,sync:()=>f1(!0),lastMore:()=>j1().at(-1)?.button}),Z8=new Map(Object.values(f3).map(t=>[t,{value:a.style.getPropertyValue(t),priority:a.style.getPropertyPriority(t)}]));function C3(t={}){for(let[e,l]of Object.entries(f3)){let o=t[e];if(o)a.style.setProperty(l,o);else{let v=Z8.get(l);v?.value?a.style.setProperty(l,v.value,v.priority):a.style.removeProperty(l)}}j4()}function j4(){p1&&(a0(),B0(),p2())}let w1=c.collapsible===!0?{}:c.collapsible||void 0,Z1=w1?.initial==="collapsed",H0=Z1,$0=!1,x3=!1,H2,L3=T1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{x3=!1,f1()}}),A2=[],r1,H3,u0=new Map,N4=0,A3=!1,k1=T1(Z1?0:1,()=>{A3||(A0(),a.classList.contains("lg-navbar--split")&&W4(A2,e3(a).pad/2),O4()||X4(!0))},{response:.4,dampingRatio:1,...w1?.spring,precision:.001,onRest:y2});function y2(){if(e1=g1(),X=void 0,H2&&g?.collapseBeforePreview===void 0){let{value:t}=H2;H2=void 0,Q4(t)}else r0(S.matches);g?.collapseBeforePreview!==void 0||!$0||($0=!1,c.onCollapseEnd?.(H0))}let y3=[];function F8(){let t=b2().filter(e=>e.getAttribute("aria-current")==="page");return c.warnOnMultipleCurrent&&t.length>1&&(t.length!==y3.length||t.some((e,l)=>e!==y3[l]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',a),y3=t,t.reduce((e,l)=>!e||j==="rows"&&W0(l)>W0(e)?l:e,void 0)}function V3(){let t=F8(),e=B1(t);for(let{button:b}of j1())b.toggleAttribute("data-navbar-overflow-current",e?.button===b);let l=J2();if(l&&C1(l.button))return l.button;let o=r1 instanceof HTMLButtonElement||r1 instanceof HTMLAnchorElement?r1:void 0;if(x3&&o&&a.contains(o)&&C1(o))return o;if(t&&y0(t)&&(Z1||!C1(e?.button??t))){let b=e?.button??t;return!Z1&&k1.value>.35&&b.getClientRects().length&&!b.hidden?b:b2().find(A=>A.hasAttribute("data-navbar-collapsed-current")&&!y0(A)&&C1(A)&&!q1.has(A))??(o&&a.contains(o)&&C1(o)?o:void 0)??(e&&C1(e.button)?e.button:void 0)??v1().find(A=>!y0(A)&&!q1.has(A))}let v=e?.button??t;return v&&C1(v)?v:void 0}function O4(){if(!g?.dragging||g.collapseBeforePreview===void 0)return!1;let t=R().find(e=>e.classList.contains("lg-navbar__preview")&&C1(e));if(t&&!B1(t)?.host.contains(t)&&(q0(t,L),t===r1)){let{start:e,size:l}=w0(t);P.set(e+(l-L)/2)}return!0}function W4(t,e){if(o3(t.map(v=>v.map(({element:b})=>b)),a,e),!w1)return;let l=N1.filter(v=>v.parentElement===a),o=a2();t.forEach((v,b)=>{let A=v.every(({element:D,row:G})=>e0(D,G,o));l[b]?.style.setProperty("opacity",A?String(k1.value):"1")})}function t2(){let t=[...q1.keys()].filter(e=>q1.get(e)===a);return[...a.querySelectorAll(T2),...$1(a),...t].filter(e=>e!==r1&&!c0(e))}function a2(){return Math.max(1,...t2().map(t=>l0(t)??1))}function e0(t,e=l0(t)??1,l=a2()){return!!(w1&&Y0()&&j==="rows"&&t!==r1&&(!c0(t)||C?.perRow===!0)&&!t.contains(r1??null)&&(w1.rows?.includes(e)??e<l))}function S8(){if(!w1||!r1?.hasAttribute("data-navbar-generated"))return;let t=a2(),e=[...a.querySelectorAll(T2)].reverse().find(o=>!o.hidden&&(l0(o)??1)===t)??a,l=j1().find(({button:o})=>o.parentElement===e)?.button??null;(r1.parentElement!==e||e!==a&&r1.nextElementSibling!==l)&&e.insertBefore(r1,l),e===a?r1.dataset.navbarRow=String(t):delete r1.dataset.navbarRow,r1.hidden=!Y0()||j!=="rows"||!t2().some(o=>e0(o,l0(o)??1,t))}function p0(t){let e=u0.get(t);e&&(t.inert=e.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),u0.delete(t))}function A0(t=!1){let e=Math.min(1,Math.max(0,k1.value)),l=e>0&&e<1,o=!!(w1&&Y0()&&j==="rows"&&!U1.state),v=a2(),b=o?[...t2(),...j1().filter(({button:Z})=>Z.parentElement===a&&!Z.hidden).map(({button:Z})=>Z)].filter(Z=>!B1(Z)?.host.contains(Z)&&e0(Z,l0(Z)??1,v)):[];for(let Z of u0.keys())(!b.includes(Z)||!l&&!Z1&&e===1)&&p0(Z);if(!o){a.classList.remove("lg-navbar--collapsing");return}l&&!a.classList.contains("lg-navbar--collapsing")&&(N4=G1(getComputedStyle(a).rowGap)*2),a.classList.toggle("lg-navbar--collapsing",l),a.style.setProperty("--_lg-collapse-progress",String(e));let A=e>0&&b.some(Z=>t||!Z.style.getPropertyValue("--_lg-collapse-height")),D=w1?.anchor,G=typeof D=="string"?a.querySelector(D):D,s1=A?(G??r1)?.getBoundingClientRect():void 0;for(let Z of b)if(!(!Z1&&e===1)){if(u0.has(Z)||u0.set(Z,{inert:Z.inert}),(t||!Z.style.getPropertyValue("--_lg-collapse-height"))&&e>0){Z.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let i1=getComputedStyle(Z),$=Z.getBoundingClientRect();if(Z.style.setProperty("--_lg-collapse-height",`${$.height}px`),Z.style.removeProperty("--_lg-collapse-x"),Z.style.removeProperty("--_lg-collapse-y"),s1){Z.style.setProperty("--_lg-collapse-x",`${s1.left+(s1.width-$.width)/2-$.left}px`);let W=Math.sign(s1.top-$.top)*Math.min(20,Math.abs(s1.top-$.top));Z.style.setProperty("--_lg-collapse-y",`${W}px`)}Z.style.setProperty("--_lg-collapse-padding",i1.paddingTop)}Z.inert=!0,Z.classList.toggle("lg-navbar__collapse-hidden",e===0),Z.classList.toggle("lg-navbar__collapse-unit",l)}T0.forEach((Z,i1)=>{let W=[A2[i1],A2[i1+1]].some(h1=>h1?.every(({element:u1,row:m1})=>e0(u1,m1,v)));l?Z.style.height=`${N4*(W?e:1)}px`:Z.style.removeProperty("height")})}function y0(t){let e=q1.get(t)??t.closest("[data-navbar-section]");return e0(e&&e!==a?e:t)}function K4(t){if(!w1||h.aborted)return;g&&delete g.collapseBeforePreview;let e=H0!==t;e&&($0=!0),H0=t,V2(t),e&&c.onCollapse?.(t),k1.moving||y2()}function E8(t){H0!==t&&($0=!0,H0=t,c.onCollapse?.(t)),k1.moving||y2()}function Y4(){!S.matches&&V()&&(x3=!0,L3.set(0),L3.to(1)),K4(!Z1),f1()}function V2(t){if(!(!w1||t===Z1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let e=document.activeElement,l=R().find(v=>v===e||v.contains(e)),o=l&&(q1.get(l)??l.closest("[data-navbar-section]")??l);o&&e0(o)&&(r1??v1().find(v=>!e0(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(Z1=t,d2(),k2(),S.matches||!V()||j!=="rows"||x())k1.set(t?0:1),r0(!0);else{if(X??=n1(),!t&&k1.value===0){for(let e of u0.keys())p0(e);A3=!0,k1.set(1e-4),A3=!1,r0(!1),A0(!0)}else k1.moving||A0(!0);k1.to(t?0:1)}}}function k2(){if(!r1||!w1||(r1.setAttribute("aria-expanded",String(!Z1)),!r1.classList.contains("lg-navbar__collapse-toggle")))return;let t=Z1?w1.showLabel??"Show":w1.hideLabel??"Hide";r1.setAttribute("aria-label",t);let e=r1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");e&&(e.textContent=t);let l=r1.querySelector(".lg-navbar__collapse-sizing");l&&(l.dataset.label=Z1?w1.hideLabel??"Hide":w1.showLabel??"Show")}function U4(){if(!(!w1||w1.toggle===!1)){if(w1.toggle instanceof HTMLElement){r1=w1.toggle;let t=r1,e=new AbortController,l=["data-navbar-action","data-navbar-overflow","aria-expanded"],o=l.map(v=>t.getAttribute(v));H3=()=>{e.abort(),l.forEach((v,b)=>{let A=o[b];A===null?t.removeAttribute(v):t.setAttribute(v,A)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),Y4()},{signal:e.signal})}else{let t=document.createElement("button");r1=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let e=W3("M6 9l6 6 6-6");e.setAttribute("data-navbar-icon",""),e.setAttribute("aria-hidden","true");let l=document.createElement("span");l.setAttribute("data-navbar-label","");let o=l.cloneNode();o.className="lg-navbar__collapse-sizing",o.setAttribute("aria-hidden","true"),t.append(e,l,o)}r1.setAttribute("data-navbar-action",""),r1.setAttribute("data-navbar-overflow","never"),k2()}}function J4(){r1?.hasAttribute("data-navbar-generated")&&r1.remove(),H3?.(),H3=void 0,r1=void 0}function B8(t){let e=w1;w1=t===!0?{}:t||void 0,(!e||!w1||(e.toggle??"auto")!==(w1.toggle??"auto"))&&(J4(),U4());let l=w1?e?H0:w1.initial==="collapsed":!1;(!w1||!e)&&(Z1=H0=l,$0=!1,k1.set(l?0:1)),k2(),A0(!0)}function Q4(t){let e=p5(t);(e?.style!==C?.style||e?.surface!==C?.surface||e?.trigger!==C?.trigger||e?.label!==C?.label||e?.icon!==C?.icon||e?.moreLabel!==C?.moreLabel||e?.boundary!==C?.boundary)&&$2(),C=e,f1(!1)}let Z2,F2=new Set,R0=T1(0,t=>{a.style.setProperty("--_lg-compact",t.toFixed(4)),X4()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>k3(t>.5)});function X4(t=!1){let e=V3();if(g?.dragging)return;if(!e?.getClientRects().length){r.hidden=!0;return}q0(e,void 0,t&&!S.matches);let l=w0(e).start;t&&!S.matches?Math.abs(l-P.target)>.05&&(B0(),P.to(l)):(P.set(l),a0())}function k3(t){a.classList.toggle("lg-navbar--compact",t),a.classList.remove("lg-navbar--compacting"),a.style.removeProperty("--_lg-compact");for(let e of F2)e.style.removeProperty("--_lg-label-w"),e.style.removeProperty("--_lg-label-h");F2.clear(),f1(!0),k1.moving&&A0(!0)}function Z3(t){if(g?.dragging){q=t;return}if(q=void 0,t!==U){if(U=t,c.onCompactChange?.(t),S.matches||!V()){R0.set(t?1:0),k3(t);return}a.classList.contains("lg-navbar--compacting")||(R0.set(t?0:1),a.style.setProperty("--_lg-compact",t?"0":"1")),a.classList.add("lg-navbar--compacting"),a.classList.remove("lg-navbar--compact");for(let e of a.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))F2.add(e),e.style.setProperty("--_lg-label-w",`${e.scrollWidth+1}px`),e.style.setProperty("--_lg-label-h",`${e.scrollHeight}px`);R0.to(t?1:0),t||f1(!0)}}function $4(t){Z2?.(),Z2=void 0,a.classList.toggle("lg-navbar--compactable",!!t),t&&(Z2=Y3(t===!0?{}:t,Z3))}let d0,V0=new Map,t5,c2=0;function D8(t){let e=V0.get(t);return e||(e=T1(0,l=>{l<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",l.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),V0.set(t,e)),e}function a5(){if(c2=0,!d0)return;let t=t5,e=d0.range;for(let l of R()){let o=0,v=U2(l);if(t&&C1(l)&&!v){let A=D1(l),D=t.x-(A.left+A.width/2),G=t.y-(A.top+A.height/2),s1=x()?Math.abs(G):Math.abs(D),Z=Math.max(0,x()?Math.abs(D)-A.width/2:Math.abs(G)-A.height/2),i1=Math.hypot(s1,Z*1.5),$=!!g?.dragging&&Z>0;o=i1<e&&!$?(1+Math.cos(Math.PI*i1/e))/2:0}let b=V0.get(l);(o>0||b&&b.target!==0)&&D8(l).to(o)}}function e2(t){if(!(!d0||S.matches)){if(t5=t,!t){a5();return}c2||(c2=i.frame(a5))}}function F3(){cancelAnimationFrame(c2),c2=0;for(let[t,e]of V0)e.stop(),t.style.removeProperty("--_lg-magnify");V0.clear()}function c5(t){let e=t===!0?{}:t||void 0;d0=e?{scale:e.scale??1.4,lift:e.lift??10,range:e.range??110}:void 0,a.classList.toggle("lg-navbar--magnify",!!d0),d0?(a.style.setProperty("--_lg-magnify-scale",String(d0.scale)),a.style.setProperty("--_lg-magnify-lift",`${d0.lift}px`)):(a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),F3())}a.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!g&&e2(C0(t))},{signal:h,passive:!0}),a.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!g&&e2(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!g||g.id!==t.pointerId)return;let e=C0(t);if(g.dragging&&!r.hidden&&!a.classList.contains("lg-navbar--lens-away")){let l=D1(r);x()?e.x=l.left+l.width/2:e.y=l.top+l.height/2}e2(e)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&e2(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>e2(void 0),{signal:h}),S.addEventListener("change",()=>{if(S.matches){F3(),k1.moving&&(k1.set(Z1?0:1),y2()),R0.moving&&(R0.stop(),k3(U)),(P.moving||d1.moving)&&r0(!0);for(let t of v0.keys())_0(t);for(let t of U0.keys())J0(t)}},{signal:h});let e5=!1,S3=0,S2,s5=i.observe(new ResizeObserver(()=>{h.aborted||S3||(S3=i.frame(()=>{S3=0,!g?.dragging&&!k1.moving&&!a.classList.contains("lg-navbar--compacting")&&(e5?f1(!0):r0(!0)),e5=!0;let{width:t,height:e}=a.getBoundingClientRect();(!S2||S2.width!==t||S2.height!==e)&&(S2={width:t,height:e},c.onResize?.({width:t,height:e}))}))}));s5.observe(a),a.parentElement&&s5.observe(a.parentElement);let E3=0;addEventListener("resize",()=>{E3||(E3=i.frame(()=>{E3=0,(g0||C||j!=="row")&&!g?.dragging&&f1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>f1(!0),{signal:h}),g0=c.equalWidth??!1,I0=c.equalWidthOverflow??"natural",U=c.compact??!1,a.classList.toggle("lg-navbar--compact",U),a.classList.toggle("lg-navbar--no-labels",!(c.labels??!0)),R4(c.background),w.setTransparency(c.transparency),C3(c.colors);let B3=!1,D3;function q8(t){t!==D3&&(D3?.classList.remove("lg-navbar__preview"),D3=t,t?(a.classList.add("lg-navbar--dragging"),B0(),q0(t),P.to(w0(t).start),t.classList.add("lg-navbar__preview")):(a.classList.remove("lg-navbar--dragging"),a0(),f1()))}function T8(t){if(B3=t,a.classList.toggle("lg-navbar--lens-away",t),t){for(let e of R())e.classList.remove("lg-navbar__preview");a0()}else g?.dragging&&B0()}let l5=c.hoverNavigation&&$8(a,c.hoverNavigation===!0?{}:c.hoverNavigation,t=>{let e=t?.closest("button, a[href]");return e&&R().includes(e)&&C1(e)&&!P3(e)&&_3(e)&&!e.closest("[data-navbar-no-hover]")?e:void 0},()=>V()&&!u,h,{handoff:q8,away:T8});G4(c.lens),w.setContrast(c.contrast),$4(c.scrollCompact),c5(c.magnify),Z4(c.animations);let h5=Z1;return h5&&(Z1=!1,k1.set(1)),U4(),I4(d),h5&&(Z1=!0,k2(),k1.set(0),r0(!0)),k4=!0,{sync:()=>f1(),setPosition:I4,setLabels:k8,setEqualWidth:V8,setBackground:R4,setTransparency:w.setTransparency,refreshRefraction:()=>z?.refreshSources(),setColors:C3,refreshColors:j4,setLens:G4,setCollapsed:K4,get collapsed(){return g?.collapseBeforePreview??Z1},setItemHidden:v8,update:g8,setItemVisibility(t,{icon:e,label:l}){if(!R().includes(t))throw new Error("The button does not belong to this navbar.");e!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!e),l!==void 0&&t.toggleAttribute("data-navbar-hide-label",!l),f1(!0)},setReorderMode(t){u=!!(c.reorderable&&t),a.classList.toggle("lg-navbar--reordering",u),f1(!0)},reorder:B4,select(t){if(!R().includes(t))throw new Error("The button does not belong to this navbar.");p3(t),f1()},setLayout(t,e){j=t,I=e,f1(!0)},setOverflow(t){k1.moving?H2={value:t}:Q4(t)},get overflowItems(){return[...z2]},openOverflow:r8,closeOverflow(){d2()},setBadge(t,e){if(!R().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");M.set(t,e),f1(!0)},setCompact:Z3,setScrollCompact:$4,get compact(){return U},setContrast:w.setContrast,setBackdrop:w.setBackdrop,showContextActions:(t,e)=>U1.show(t,e),hideContextActions:()=>U1.hide(),get contextActive(){return U1.state!==void 0},setMagnify:c5,setAnimations:Z4,createPopover(t,e,l={}){if(!R().includes(t))throw new Error("The button does not belong to this navbar.");t1.get(t)?.destroy();let o=d5(t,e,{container:a,anchor:t.parentElement??a,spring:()=>P0("popovers"),...l,bindTrigger:!1,className:`lg-navbar__popover${l.className?` ${l.className}`:""}`}),v=o.destroy,b=Object.assign(Object.create(o),{destroy(){v(),t1.get(t)===b&&t1.delete(t),f1(!0)}});return t1.set(t,b),f1(!0),b},destroy(){l5&&l5(),U1.hide(!1);for(let t of[...t1.values()])t.destroy();M.destroy(),a0();for(let t of v0.keys())_0(t);for(let t of U0.keys())J0(t);for(let[t,e]of x0)e.stop(),t.style.removeProperty("--_lg-press");x0.clear();for(let[t,e]of x2)e.stop(),t.style.removeProperty("--_lg-bounce");x2.clear(),s.abort(),k1.stop(),d1.stop(),P.stop();for(let t of u0.keys())p0(t);a.style.removeProperty("--_lg-collapse-progress"),L3.stop(),J4(),w.destroy(),Z2?.(),R0.stop();for(let t of F2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");a.style.removeProperty("--_lg-compact"),F3(),a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),$2(),y4(),V4(),z?.destroy(),f.destroy(),P.stop(),g&&a.hasPointerCapture(g.id)&&a.releasePointerCapture(g.id),R().forEach(t=>t.classList.remove("lg-navbar__preview")),a1.forEach(t=>t.removeAttribute("aria-label")),delete a.dataset.lgNavbarPosition,a.removeAttribute("data-lg-navbar-backdrop"),a.style.removeProperty("--lg-nav-background"),a.style.removeProperty("--lg-nav-tint"),C3();for(let t of[...a.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&a.classList.remove(t);r.remove(),O1?.remove();for(let t of[a,...a.querySelectorAll("*")]){let e=n.get(t);for(let l of["class","style"])!e?.[l]&&t.getAttribute(l)?.trim()===""&&t.removeAttribute(l)}}}}var C5=`/* Theme defaults, each behind its public variable. Pages that opt into dark mode (color-scheme) get dark glass. */
.lg-navbar {
  --_lg-surface: rgb(245 249 255 / .78);
  --_lg-opaque: #f5f9ff;
  --_lg-rim: rgb(255 255 255 / .6);
  --_lg-highlight: rgb(255 255 255 / .9);
  --_lg-shadow: rgb(22 37 56 / .24);
  --_lg-accent: #2152a5;
  --_lg-ink: #1b2a40;
  --_lg-depth: rgb(0 0 0 / .12);
  /* The light's direction (--lg-nav-light-angle) as a unit vector. */
  --_lg-lx: .57;
  --_lg-ly: .82;
}
@supports (color: light-dark(red, red)) {
  .lg-navbar {
    --_lg-surface: light-dark(rgb(245 249 255 / .78), rgb(30 34 44 / .72));
    --_lg-opaque: light-dark(#f5f9ff, #1e222c);
    --_lg-rim: light-dark(rgb(255 255 255 / .6), rgb(255 255 255 / .22));
    --_lg-highlight: light-dark(rgb(255 255 255 / .9), rgb(255 255 255 / .42));
    --_lg-shadow: light-dark(rgb(22 37 56 / .24), rgb(0 0 0 / .5));
    --_lg-accent: light-dark(#2152a5, #8fc1ff);
    --_lg-ink: light-dark(#1b2a40, #e8eef8);
    --_lg-depth: light-dark(rgb(0 0 0 / .12), rgb(0 0 0 / .3));
  }
}
@supports (width: calc(1px * sin(1deg))) {
  .lg-navbar {
    --_lg-lx: calc(-1 * sin(var(--lg-nav-light-angle, -35deg)));
    --_lg-ly: cos(var(--lg-nav-light-angle, -35deg));
  }
}
.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 4px;
  gap: 1px;
  background: none;
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
/* The glass: the bent, frosted backdrop in a thin rim, lifted by a contact and an ambient shadow, plus a closer one
   over busy content. */
.lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
.lg-navbar--enabled > [data-navbar-section]::before,
.lg-navbar--enabled .lg-navbar__surface::before,
.lg-navbar--enabled .lg-navbar__overflow--shared::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  border: 1px solid var(--lg-nav-rim, var(--_lg-rim));
  border-radius: 999px;
  box-shadow:
    0 1px 2px -1px var(--lg-nav-shadow, var(--_lg-shadow)),
    0 10px 28px var(--lg-nav-shadow, var(--_lg-shadow)),
    0 4px 14px -2px color-mix(in srgb, var(--lg-nav-shadow, var(--_lg-shadow)) calc(70% * var(--_lg-busy, 0)), transparent);
  -webkit-backdrop-filter: blur(calc(16px * var(--lg-nav-tint, .4))) saturate(calc(1 + .55 * var(--lg-nav-tint, .4)));
  backdrop-filter: var(--lg-nav-refraction-filter, blur(0px)) blur(calc(var(--lg-nav-blur, 16px) * var(--lg-nav-tint, .4))) saturate(calc(1 + .55 * var(--lg-nav-tint, .4)));
  pointer-events: none;
}
.lg-navbar--busy, .lg-navbar__glass--busy { --_lg-busy: 1; }
/* The lit rim, above the tint: a specular arc on the edge facing the light, a fainter one opposite, a sheen and a
   shade for thickness, and (::before) the rim line, bright facing and opposite the light. Hard-edged shadows only:
   large blurred ones cost Firefox frames while the lens moves over them. */
.lg-navbar__rim {
  display: block;
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  pointer-events: none;
  --_lg-spec: var(--lg-nav-highlight, var(--_lg-highlight));
  box-shadow:
    inset calc(var(--_lg-lx) * 2px) calc(var(--_lg-ly) * 2px) 0 -.5px var(--_lg-spec),
    inset calc(var(--_lg-lx) * -1.5px) calc(var(--_lg-ly) * -1.5px) 0 -.5px color-mix(in srgb, var(--_lg-spec) 50%, transparent);
  background:
    linear-gradient(calc(var(--lg-nav-light-angle, -35deg) + 180deg),
      color-mix(in srgb, var(--_lg-spec) 22%, transparent), transparent 35%,
      transparent 60%, var(--lg-nav-depth, var(--_lg-depth)));
}
.lg-navbar__rim::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: conic-gradient(from var(--lg-nav-light-angle, -35deg),
    var(--_lg-spec), color-mix(in srgb, var(--_lg-spec) 10%, transparent) 25%,
    color-mix(in srgb, var(--_lg-spec) 55%, transparent) 50%,
    color-mix(in srgb, var(--_lg-spec) 10%, transparent) 75%, var(--_lg-spec));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.lg-navbar--enabled:not(.lg-navbar--sectioned)::after,
.lg-navbar--enabled > [data-navbar-section]::after,
.lg-navbar--enabled .lg-navbar__surface::after,
.lg-navbar--enabled .lg-navbar__overflow--shared::after {
  content: "";
  position: absolute;
  inset: 1px;
  z-index: 0;
  border-radius: 999px;
  background: var(--lg-nav-background, var(--lg-nav-tint-surface, var(--lg-nav-surface, var(--_lg-surface))));
  opacity: var(--lg-nav-tint, 1);
  pointer-events: none;
}
.lg-navbar--custom-tint { --lg-nav-tint-surface: var(--lg-nav-opaque, var(--_lg-opaque)); }
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 2px;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: var(--lg-nav-muted, inherit);
  min-height: 49px;
  align-content: center;
  border-radius: 999px;
  padding: 5px 10px;
  flex-shrink: 0;
  white-space: nowrap;
  line-height: 1.15;
  font-family: inherit;
  font-size: .67rem;
  font-weight: 600;
  text-decoration: none;
}
.lg-navbar--enabled svg { width: 22px; height: 22px; }
.lg-navbar__lens { display: none; }
.lg-navbar--enabled { touch-action: pan-y; user-select: none; }
.lg-navbar.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[aria-current="page"]::before { opacity: 0; }
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { z-index: 2; }
.lg-navbar--enabled .lg-navbar__lens:not([hidden]) {
  display: block;
  position: absolute;
  left: 0;
  /* Above the rims; the items come later, so they stay above it. */
  z-index: 2;
  pointer-events: none;
  --_lg-lens-icon-color: var(--lg-nav-icon-accent, var(--lg-nav-accent, var(--_lg-accent)));
  --_lg-lens-accent: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 85%, white));
  --_lg-lens-rim: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 75%, var(--lg-nav-highlight, white)));
  --_lg-lens-drag-rim: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 70%, white));
  /* At rest: a soft pill with a faint ring and the bar's specular arcs. */
  --_lg-lens-ring: var(--lg-nav-lens-accent, color-mix(in srgb, var(--_lg-lens-rim) 55%, transparent));
  --_lg-lens-spec: var(--lg-nav-highlight, var(--_lg-highlight));
  --_lg-lens-arcs: inset calc(var(--_lg-lx) * 1px) calc(var(--_lg-ly) * 1px) 1px -.5px var(--_lg-lens-spec),
    inset calc(var(--_lg-lx) * -1px) calc(var(--_lg-ly) * -1px) 1px -.5px color-mix(in srgb, var(--_lg-lens-spec) 45%, transparent),
    inset 0 0 0 var(--_lg-lens-rim-width, 1px) var(--_lg-lens-ring);
  border-radius: var(--lg-nav-lens-radius, 999px);
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill,
    color-mix(in srgb, var(--_lg-lens-accent) calc(45% * var(--lg-nav-tint, .4)), transparent)));
  box-shadow: var(--_lg-lens-arcs),
    0 1px 3px -1px var(--lg-nav-shadow, var(--_lg-shadow)),
    0 3px 10px -4px var(--lg-nav-shadow, var(--_lg-shadow));
  /* Its zoom (\`scale\`) is a spring driven from script; only the shadow fades. */
  transition: box-shadow .2s var(--lg-nav-ease, ease);
}
.lg-navbar--enabled.lg-navbar--pressed .lg-navbar__lens {
  scale: var(--lg-nav-lens-press-scale, 1.08 1.05);
  box-shadow: var(--_lg-lens-arcs),
    0 2px 5px -1px var(--lg-nav-shadow, var(--_lg-shadow)),
    0 6px 16px -4px var(--lg-nav-shadow, var(--_lg-shadow));
}
.lg-navbar--enabled.lg-navbar--dragging .lg-navbar__lens {
  /* iOS: while dragged, the lens swells past the bar into a clear bubble with lit, faintly coloured edges. Its glow is
     a gradient: blurred shadows redraw at every scale while it stretches. */
  scale: var(--lg-nav-lens-drag-scale, 1.22 1.38);
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill,
    radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / .2), transparent 60%),
    radial-gradient(closest-side, transparent 72%, rgb(255 255 255 / .22)),
    color-mix(in srgb, var(--_lg-lens-accent) 14%, transparent)));
  box-shadow:
    inset calc(var(--_lg-lx) * 2px) calc(var(--_lg-ly) * 2px) 1px -1px rgb(255 255 255 / .9),
    inset calc(var(--_lg-lx) * -2px) calc(var(--_lg-ly) * -2px) 1px -1px rgb(255 255 255 / .55),
    inset 0 0 0 var(--_lg-lens-rim-width, 1px) color-mix(in srgb, var(--_lg-lens-drag-rim) 60%, transparent),
    inset calc(var(--_lg-ly) * 2.5px) calc(var(--_lg-lx) * -2.5px) 2px -1.5px rgb(255 90 180 / .45),
    inset calc(var(--_lg-ly) * -2.5px) calc(var(--_lg-lx) * 2.5px) 2px -1.5px rgb(60 200 255 / .5),
    0 10px 24px -7px var(--lg-nav-shadow, var(--_lg-shadow));
  -webkit-backdrop-filter: blur(var(--lg-nav-lens-blur, 1.5px)) saturate(1.6) brightness(1.08);
  backdrop-filter: blur(var(--lg-nav-lens-blur, 1.5px)) saturate(1.6) brightness(1.08);
}
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] .lg-navbar__lens:not([hidden]) {
  --_lg-lens-icon-color: var(--lg-nav-icon-accent, var(--lg-nav-on-dark-accent, var(--lg-nav-accent, #a9d1ff)));
}
.lg-navbar__lens[data-navbar-lens="tinted"] {
  --_lg-lens-fill: color-mix(in srgb, var(--_lg-lens-accent) 27%, transparent);
}
.lg-navbar__lens[data-navbar-lens="outline"] {
  --_lg-lens-fill: transparent;
  --_lg-lens-rim-width: 2px;
  --_lg-lens-ring: var(--_lg-lens-rim);
}
@media (prefers-reduced-transparency: reduce) {
  .lg-navbar--enabled.lg-navbar--dragging .lg-navbar__lens {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar__lens[data-navbar-lens="tinted"] {
    --_lg-lens-fill: color-mix(in srgb, var(--_lg-lens-accent) 24%, var(--lg-nav-tint-surface, var(--lg-nav-opaque, var(--_lg-opaque))));
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-navbar--enabled .lg-navbar__lens:not([hidden]) { scale: 1; transition: none; }
}

:where(.lg-navbar) {
  position: relative;
  font-family: var(--lg-nav-font, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif);
}
.lg-navbar--sectioned {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
.lg-navbar > [data-navbar-section] {
  position: relative;
  border-radius: 999px;
  display: flex;
  align-items: stretch;
  gap: 1px;
  padding: 4px;
}
.lg-navbar > [data-navbar-section] > :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { min-width: 49px; }
.lg-navbar--vertical, .lg-navbar--vertical > [data-navbar-section] { flex-direction: column; }
.lg-navbar--enabled.lg-navbar--vertical { touch-action: pan-x; }
.lg-navbar[data-lg-navbar-position] {
  position: fixed;
  z-index: var(--lg-nav-z, 900);
  display: flex;
}
.lg-navbar[data-lg-navbar-position="top"], .lg-navbar[data-lg-navbar-position="bottom"] {
  left: 50%;
  translate: -50% 0;
  width: max-content;
  justify-content: center;
  max-width: calc(100% - 2 * var(--lg-nav-offset, 12px));
}
.lg-navbar[data-lg-navbar-position="top"] { top: max(var(--lg-nav-offset, 12px), env(safe-area-inset-top)); }
.lg-navbar[data-lg-navbar-position="bottom"] { bottom: max(var(--lg-nav-offset, 12px), env(safe-area-inset-bottom)); }
.lg-navbar[data-lg-navbar-position="left"], .lg-navbar[data-lg-navbar-position="right"] { top: 50%; translate: 0 -50%; }
.lg-navbar[data-lg-navbar-position="left"] { left: max(var(--lg-nav-offset, 12px), env(safe-area-inset-left)); }
.lg-navbar[data-lg-navbar-position="right"] { right: max(var(--lg-nav-offset, 12px), env(safe-area-inset-right)); }
.lg-navbar--no-labels [data-navbar-label],
.lg-navbar [data-navbar-hide-label] [data-navbar-label],
.lg-navbar [data-navbar-hide-icon] [data-navbar-icon] { display: none; }
.lg-navbar :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[hidden],
.lg-navbar :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[data-navbar-hide-icon][data-navbar-hide-label] { display: none !important; }
.lg-navbar--reordering :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { cursor: grab; }
.lg-navbar--reordering.lg-navbar--dragging :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { cursor: grabbing; }
@media (prefers-reduced-transparency: reduce) {
  .lg-navbar--enabled:not(.lg-navbar--custom-tint, .lg-navbar--sectioned)::before,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) > [data-navbar-section]::before,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) :is(.lg-navbar__surface, .lg-navbar__overflow--shared)::before {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar--enabled:not(.lg-navbar--custom-tint, .lg-navbar--sectioned)::after,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) > [data-navbar-section]::after,
  .lg-navbar--enabled:not(.lg-navbar--custom-tint) :is(.lg-navbar__surface, .lg-navbar__overflow--shared)::after {
    background: var(--lg-nav-opaque, var(--_lg-opaque));
    opacity: 1;
  }
}

.lg-navbar--clear.lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
.lg-navbar--clear.lg-navbar--enabled > [data-navbar-section]::before,
.lg-navbar--clear.lg-navbar--enabled .lg-navbar__surface::before,
.lg-navbar--clear.lg-navbar--enabled .lg-navbar__overflow--shared::before {
  -webkit-backdrop-filter: none;
  backdrop-filter: var(--lg-nav-refraction-filter, none);
}
.lg-navbar--clear.lg-navbar--enabled .lg-navbar__lens:not([hidden]) {
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill, none));
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

/* Equal width: every item takes the widest item's size, so the lens is the same everywhere. The script drops the
   class when a label would no longer fit (setEqualWidth). */
.lg-navbar--equal:not(.lg-navbar--sectioned),
.lg-navbar--equal > [data-navbar-section],
.lg-navbar > [data-navbar-section][data-navbar-equal] {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
}
.lg-navbar--equal.lg-navbar--vertical:not(.lg-navbar--sectioned),
.lg-navbar--equal.lg-navbar--vertical > [data-navbar-section] {
  grid-auto-flow: row;
  grid-auto-rows: minmax(0, 1fr);
  grid-auto-columns: auto;
}
/* Too long to fit: cut labels off with an ellipsis, or let the bar grow to the widest item times the count. */
.lg-navbar--equal-truncate :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { min-width: 0; max-width: 100%; grid-template-columns: minmax(0, 1fr); }
.lg-navbar--equal-truncate > [data-navbar-section] { min-width: 0; }
/* Size an unpinned truncate bar to its content as well. */
.lg-navbar.lg-navbar--equal-truncate { width: max-content; }
.lg-navbar--equal-truncate [data-navbar-label] { display: block; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.lg-navbar.lg-navbar--equal-grow, .lg-navbar.lg-navbar--equal-grow[data-lg-navbar-position], .lg-navbar--equal-grow > [data-navbar-section] { max-width: none; }
.lg-navbar--equal-grow > [data-navbar-section] { flex-shrink: 0; }
.lg-navbar--equal-grow:not(.lg-navbar--sectioned), .lg-navbar--equal-grow > [data-navbar-section] { grid-auto-columns: minmax(max-content, 1fr); }
.lg-navbar--equal-grow.lg-navbar--vertical:not(.lg-navbar--sectioned), .lg-navbar--equal-grow.lg-navbar--vertical > [data-navbar-section] { grid-auto-rows: minmax(max-content, 1fr); }

/* Recolor the actual glyphs so the lens never paints a second icon or label. */
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) {
  --_lg-item-icon: var(--lg-nav-icon-color, inherit);
  --_lg-item-label: var(--lg-nav-label-color, inherit);
}
.lg-navbar--enabled:not(.lg-navbar--dragging) :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[aria-current="page"],
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *).lg-navbar__preview {
  color: var(--lg-nav-accent, var(--_lg-accent));
  --_lg-item-icon: var(--lg-nav-icon-accent, inherit);
  --_lg-item-label: var(--lg-nav-label-accent, inherit);
}
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-icon] { color: var(--_lg-item-icon); }
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-label] { color: var(--_lg-item-label); }

/* Keep glyphs legible over a changing backdrop without recoloring them. */
.lg-navbar--enabled :is([data-navbar-label], [data-navbar-icon]) {
  --_lg-contrast-edge: white;
  --_lg-contrast-soft: rgb(0 0 0 / .55);
}
@supports (color: oklch(from red clamp(0, calc((.58 - l) * 100), 1) 0 0)) {
  .lg-navbar--enabled :is([data-navbar-label], [data-navbar-icon]) {
    --_lg-contrast-edge: oklch(from currentColor clamp(0, calc((.58 - l) * 100), 1) 0 0);
    --_lg-contrast-soft: color-mix(in srgb, var(--_lg-contrast-edge) 55%, transparent);
  }
}
@supports (color: contrast-color(red)) {
  .lg-navbar--enabled :is([data-navbar-label], [data-navbar-icon]) {
    --_lg-contrast-edge: contrast-color(currentColor);
  }
}
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-label] {
  text-shadow:
    -.55px 0 var(--_lg-contrast-edge), .55px 0 var(--_lg-contrast-edge),
    0 -.55px var(--_lg-contrast-edge), 0 .55px var(--_lg-contrast-edge),
    0 0 2px var(--_lg-contrast-soft);
}
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-icon] {
  filter: drop-shadow(0 0 .6px var(--_lg-contrast-edge))
    drop-shadow(0 0 .85px var(--_lg-contrast-soft));
}

/* Link tabs: no native drag ghost while swiping (the script also cancels dragstart). */
.lg-navbar--enabled a:where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { -webkit-user-drag: none; }

.lg-navbar__refraction-assets { position: absolute; width: 0; height: 0; pointer-events: none; }

/* ---- 0.6: rows, overflow, popovers, badges, compact, context actions and adaptive contrast ---- */

/* Multi-row layouts. The script sets the width to the widest row and places explicit row breaks. */
.lg-navbar.lg-navbar--multirow,
.lg-navbar.lg-navbar--multirow[data-lg-navbar-position] {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-content: center;
  box-sizing: border-box;
  width: var(--_lg-rows-width, max-content);
  max-width: none;
}
/* The widest row sets the navbar box. Let gestures beside shorter rows reach the page. */
.lg-navbar.lg-navbar--enabled.lg-navbar--multirow { pointer-events: none; }
.lg-navbar--enabled.lg-navbar--multirow > :is(button, a, .lg-popover),
.lg-navbar--enabled.lg-navbar--multirow > [data-navbar-section] > :is(button, a) {
  pointer-events: auto;
}
.lg-navbar--multirow > .lg-navbar__break { flex-basis: 100%; height: 0; }
.lg-navbar.lg-navbar--enabled.lg-navbar--wrap:not(.lg-navbar--sectioned) {
  padding: 6px;
  row-gap: 2px;
  border-radius: var(--lg-nav-wrap-radius, 30px);
}
.lg-navbar--wrap:not(.lg-navbar--sectioned)::before,
.lg-navbar--wrap:not(.lg-navbar--sectioned)::after { border-radius: inherit !important; }
.lg-navbar.lg-navbar--enabled.lg-navbar--split { row-gap: calc(8px + 2 * 4px); }
.lg-navbar.lg-navbar--split::before, .lg-navbar.lg-navbar--split::after { display: none; }
.lg-navbar--sectioned.lg-navbar--multirow { row-gap: 8px; }
.lg-navbar__surface {
  position: absolute;
  z-index: 0;
  border-radius: 999px;
  pointer-events: none;
}
.lg-navbar__surface::before, .lg-navbar__surface::after { border-radius: inherit !important; }
.lg-navbar--multirow.lg-navbar--equal :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *) {
  box-sizing: border-box;
  width: var(--_lg-equal-width, auto);
}
.lg-navbar--equal.lg-navbar--multirow > [data-navbar-section] { display: flex; }
/* Gestures that move between rows need vertical movement too. */
.lg-navbar--enabled.lg-navbar--free { touch-action: none; }
/* A paired hover bar can also receive a swipe along the cross axis. */
.lg-navbar--enabled.lg-navbar--hover-group :is(button, a[href]) { touch-action: none; }
/* An item with its own swipe keeps the page from scrolling when the swipe starts on it. */
.lg-navbar--enabled [data-navbar-item-swipe] { touch-action: none; }
/* itemSwipe.indicator: a line with an arrowhead from the item toward the swipe, drawn pointing up and rotated. */
.lg-navbar__swipe-hint {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
  width: 3px;
  height: var(--_lg-hint-length, 10px);
  margin-left: -1.5px;
  border-radius: 2px;
  color: var(--lg-nav-icon-accent, var(--lg-nav-accent, var(--_lg-accent)));
  background: currentColor;
  pointer-events: none;
  opacity: 0;
  transform-origin: 50% 100%;
  transform: translate(var(--_lg-hint-x, 0), calc(var(--_lg-hint-y, 0) - 100%)) rotate(var(--_lg-hint-angle, 0deg));
  /* A thin light halo keeps it visible over dark or busy backdrops. */
  filter: drop-shadow(0 0 1.5px rgb(255 255 255 / .85));
  transition: opacity .2s;
}
.lg-navbar__swipe-hint::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  width: 9px;
  height: 9px;
  border: solid currentColor;
  border-width: 3px 0 0 3px;
  border-radius: 2px 0 0;
  transform: translate(-50%, 1px) rotate(45deg);
}
.lg-navbar__swipe-hint--on { opacity: .4; transition-duration: .08s; }
.lg-navbar__swipe-hint--ready { opacity: 1; }
@media (forced-colors: active) { .lg-navbar__swipe-hint { color: CanvasText; } }
.lg-navbar--lens-away .lg-navbar__lens { visibility: hidden; }

/* More */
.lg-navbar--enabled .lg-navbar__more[data-navbar-overflow-current] { color: var(--lg-nav-accent, var(--_lg-accent)); }

/* Anchored popovers */
.lg-popover {
  position: absolute;
  z-index: var(--lg-popover-z, 20);
  box-sizing: border-box;
  min-width: 150px;
  width: max-content;
  max-width: min(280px, var(--_lg-popover-room, calc(100vw - 16px)));
  padding: 4px;
  border: 1px solid var(--lg-nav-rim, var(--_lg-rim));
  border-radius: var(--lg-popover-radius, 16px);
  background: var(--lg-popover-background, var(--lg-nav-opaque, var(--_lg-opaque)));
  color: var(--lg-popover-color, var(--lg-nav-muted, var(--_lg-ink)));
  box-shadow: 0 10px 28px var(--lg-nav-shadow, var(--_lg-shadow));
  font-family: var(--lg-nav-font, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif);
  font-size: .9rem;
  user-select: none;
  transform-origin: var(--lg-popover-pointer-x, 50%) 100%;
}
.lg-popover[data-side="below"] { transform-origin: var(--lg-popover-pointer-x, 50%) 0; }
.lg-popover[hidden] { display: none; }
.lg-popover__pointer {
  position: absolute;
  left: var(--lg-popover-pointer-x, 50%);
  top: 100%;
  width: 11px;
  height: 11px;
  margin-top: -6px;
  translate: -50% 0;
  rotate: 45deg;
  background: inherit;
  border: inherit;
  border-top-color: transparent;
  border-left-color: transparent;
  border-radius: 0 0 3px 0;
  pointer-events: none;
}
.lg-popover[data-side="below"] .lg-popover__pointer { top: auto; bottom: 100%; margin: 0 0 -6px; rotate: 225deg; }
.lg-popover__body { position: relative; overflow-y: auto; overscroll-behavior: contain; border-radius: inherit; }
.lg-navbar__popover--expand .lg-popover__body { overflow: visible; }

/* The More menu: the real items, laid out as rows. */
.lg-navbar__overflow--menu { display: grid; gap: 1px; }
.lg-navbar__overflow--menu > :is(button, a) {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  box-sizing: border-box;
  padding: 6px 10px;
  border: 0;
  border-radius: 11px;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 560;
  text-align: start;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  -webkit-user-drag: none;
}
.lg-navbar__overflow--menu svg { width: 19px; height: 19px; flex-shrink: 0; }
.lg-navbar__overflow--menu [data-navbar-label] { display: inline !important; }
.lg-navbar__overflow--menu > :is(button, a):is(:hover, :focus-visible, .lg-navbar__preview),
.lg-navbar__overflow--menu > :is(button, a)[aria-current="page"] {
  background: color-mix(in srgb, var(--lg-nav-accent, var(--_lg-accent)) 13%, transparent);
  color: var(--lg-nav-accent, var(--_lg-accent));
}
.lg-navbar__overflow--menu > :is(button, a)[hidden],
.lg-navbar__overflow > :is(button, a)[data-navbar-hide-icon][data-navbar-hide-label] { display: none; }
.lg-navbar__overflow--menu .lg-navbar__badge { position: static; margin-inline-start: auto; }

/* The expanding row: icons in a shared pill or each in its own glass circle. */
.lg-navbar__popover--expand {
  /* No stacking layer of its own: the lens has to travel over this row's glass, as it does over the bar's. */
  z-index: auto;
  min-width: 0;
  /* Size to the icons, not to the narrower bar it's positioned in; wrap only past the room available. */
  width: max-content;
  max-width: var(--_lg-popover-room, calc(100vw - 16px));
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: none;
  box-shadow: none;
  font-size: inherit;
}
.lg-navbar__popover--expand .lg-popover__pointer {
  background: var(--lg-nav-surface, var(--_lg-surface));
  border: 1px solid var(--lg-nav-rim, var(--_lg-rim));
  border-top-color: transparent;
  border-left-color: transparent;
  margin-top: -5px;
}
.lg-navbar__overflow--expand { position: static; display: flex; flex-wrap: wrap; justify-content: center; gap: 1px; }
/* One row reads as a pill; when the icons wrap, the corners stay round around every row. */
.lg-navbar__overflow--shared { position: relative; padding: 4px; border-radius: 30px; }
.lg-navbar__overflow--shared::before, .lg-navbar__overflow--shared::after { border-radius: inherit !important; }
.lg-navbar__overflow--individual { gap: 8px; }
.lg-navbar__overflow--expand > :is(button, a):has([data-navbar-icon]) [data-navbar-label] { display: none; }
.lg-navbar__overflow--expand > :is(button, a) { min-width: 49px; }

/* Badges */
.lg-navbar__badge {
  position: absolute;
  z-index: 3;
  top: 3px;
  inset-inline-end: 4px;
  box-sizing: border-box;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--lg-nav-badge, #d92d4c);
  color: var(--lg-nav-badge-color, #fff);
  font-size: 10.5px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
  text-shadow: none !important;
  pointer-events: none;
}
.lg-navbar__badge[hidden] { display: none; }
.lg-navbar__badge:is([data-kind="dot"], [data-kind="status"]) { min-width: 0; width: 9px; height: 9px; padding: 0; top: 7px; inset-inline-end: 9px; }
.lg-navbar__badge[data-tone="info"] { background: var(--lg-nav-badge-info, #2f7bf5); }
.lg-navbar__badge[data-tone="success"] { background: var(--lg-nav-badge-success, #1f9d55); }
.lg-navbar__badge[data-tone="warning"] { background: var(--lg-nav-badge-warning, #e8a317); }
.lg-navbar__sr {
  position: absolute !important;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}

/* Skip icon filters while the tabs resize to avoid stale glyphs in Safari. */
.lg-navbar--compact :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):has([data-navbar-icon]):not([data-navbar-hide-icon]) [data-navbar-label] { display: none; }
.lg-navbar--compacting.lg-navbar--enabled :is(button, a) [data-navbar-icon] { filter: none; }

/* Context actions replace the navigation until the app leaves context mode. */
.lg-navbar--context > :not([data-navbar-context], .lg-navbar__lens, .lg-navbar__rim, .lg-navbar__refraction-assets) { display: none !important; }
.lg-navbar [data-navbar-context-hidden] { display: none !important; }
/* Items straight in a bar that also has sections get a glass pill of their own (painted by the script). */
.lg-navbar--mixed > :is(button, a) { margin-block: 4px; }
.lg-navbar--mixed > :is(button, a):not([data-lg-navbar-run="start"], [data-lg-navbar-run="only"]) { margin-inline-start: -7px; }
.lg-navbar--mixed > :is(button, a):is([data-lg-navbar-run="start"], [data-lg-navbar-run="only"]) { margin-inline-start: 4px; }
.lg-navbar--mixed > :is(button, a):is([data-lg-navbar-run="end"], [data-lg-navbar-run="only"]) { margin-inline-end: 4px; }

/* Adaptive contrast: a readable foreground over dark content, also with clear glass. */
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) {
  color: var(--lg-nav-on-dark-color, var(--lg-nav-muted, #f3f8ff));
  --_lg-item-icon: var(--lg-nav-icon-color, inherit);
  --_lg-item-label: var(--lg-nav-label-color, inherit);
}
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"]:not(.lg-navbar--dragging) :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *)[aria-current="page"],
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *).lg-navbar__preview,
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] .lg-navbar__more[data-navbar-overflow-current] {
  color: var(--lg-nav-on-dark-accent, var(--lg-nav-accent, #a9d1ff));
  --_lg-item-icon: var(--lg-nav-icon-accent, inherit);
  --_lg-item-label: var(--lg-nav-label-accent, inherit);
}
/* Over dark content the glass turns smoky: a graphite surface, a dimmer rim and highlight, and deeper shade. */
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] {
  --lg-nav-rim: var(--lg-nav-on-dark-rim, rgb(255 255 255 / .28));
  --lg-nav-highlight: var(--lg-nav-on-dark-highlight, rgb(255 255 255 / .45));
  --lg-nav-tint-surface: var(--lg-nav-on-dark-surface, #232a36);
  --_lg-shadow: rgb(0 0 0 / .45);
  --_lg-depth: rgb(0 0 0 / .3);
}
.lg-navbar--enabled[data-lg-navbar-backdrop="light"] :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):not([aria-current="page"], .lg-navbar__preview, [data-navbar-overflow-current]) {
  color: var(--lg-nav-on-light-color, var(--lg-nav-muted, inherit));
}
@media (prefers-reduced-motion: no-preference) {
  .lg-navbar--enabled:not(.lg-navbar--sectioned)::after,
  .lg-navbar--enabled > [data-navbar-section]::after,
  .lg-navbar--enabled .lg-navbar__surface::after { transition: opacity .15s ease, background-color .15s ease; }
}

/* Magnify: the icon grows and rises away from the bar's edge. The script springs --_lg-magnify per item, so
   nothing here is a timed transition; layout, the lens and the hit areas stay put. */
.lg-navbar--magnify { --_lg-magnify-x: 0; --_lg-magnify-y: -1; --_lg-magnify-origin: 50% 100%; }
.lg-navbar--magnify[data-lg-navbar-position="top"] { --_lg-magnify-y: 1; --_lg-magnify-origin: 50% 0; }
.lg-navbar--magnify[data-lg-navbar-position="left"] { --_lg-magnify-y: 0; --_lg-magnify-x: 1; --_lg-magnify-origin: 0 50%; }
.lg-navbar--magnify[data-lg-navbar-position="right"] { --_lg-magnify-y: 0; --_lg-magnify-x: -1; --_lg-magnify-origin: 100% 50%; }
.lg-navbar--magnify :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) [data-navbar-icon] {
  transform-origin: var(--_lg-magnify-origin);
  translate: calc(var(--_lg-magnify, 0) * var(--_lg-magnify-lift, 10px) * var(--_lg-magnify-x))
    calc(var(--_lg-magnify, 0) * var(--_lg-magnify-lift, 10px) * var(--_lg-magnify-y));
  scale: calc((1 + var(--_lg-magnify, 0) * (var(--_lg-magnify-scale, 1.4) - 1)) * (1 + var(--_lg-bounce, 0) * .22));
}

/* Compacting in motion: labels shrink to nothing (or grow back) by the script's spring value. */
.lg-navbar--compacting :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):has([data-navbar-icon]):not([data-navbar-hide-icon]) {
  gap: calc(2px * (1 - var(--_lg-compact, 0)));
}
.lg-navbar--compacting :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):has([data-navbar-icon]):not([data-navbar-hide-icon]) [data-navbar-label] {
  display: block;
  overflow: hidden;
  max-width: calc(var(--_lg-label-w, 6em) * (1 - var(--_lg-compact, 0)));
  max-height: calc(var(--_lg-label-h, 1.2em) * (1 - var(--_lg-compact, 0)));
  opacity: calc(1 - var(--_lg-compact, 0) * 1.5);
}

/* The gradual highlight's copies of a label or icon in the selected colour, clipped to the lens. */
.lg-navbar .lg-navbar__ink { position: absolute; margin: 0; max-width: none; pointer-events: none; white-space: nowrap; }

/* Tap feedback (animations: { tap }): the pressed tab squishes a little and a newly selected icon bounces.
   The script springs --_lg-press and --_lg-bounce. */
.lg-navbar--anim-tap :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *) { scale: calc(1 - var(--_lg-press, 0) * .08); }
.lg-navbar--anim-tap:not(.lg-navbar--magnify) [data-navbar-icon] { scale: calc(1 + var(--_lg-bounce, 0) * .22); }

/* Safari bends a copy of the marked backdrop (see refractionSources), clipped to the glass shape. It stacks above
   the glass's base layer (::before) and below its tint (::after) and the items, without isolating the glass: that
   would trap the glass's popovers under later page content. Inset by 1px so the rim stays visible. Neither box gets
   any other filter: Safari drops the bend's SVG filter when it's chained with CSS filters or sits inside another
   filtered element. */
.lg-navbar__refraction-copy {
  position: absolute;
  inset: 1px;
  z-index: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
.lg-navbar__refraction-lens { position: absolute; inset: 0; }
/* WebKit sizes a bounding-box filter to everything inside the filtered element, so the copies are clipped one level
   below it. */
.lg-navbar__refraction-frame { position: absolute; inset: 0; overflow: hidden; contain: paint; }

/* Readable items on bent glass: the backdrop shows through at full strength, so while text, media or an image sits
   behind a piece of glass (the script marks it busy), its icons and labels get a soft halo in the glass's surface
   colour, like iOS does over busy content. Over dark content the halo turns dark. */
.lg-navbar__glass--busy {
  --_lg-halo: var(--lg-nav-halo, rgb(250 252 255 / .92));
}
[data-lg-navbar-backdrop="dark"] .lg-navbar__glass--busy,
[data-lg-navbar-backdrop="dark"].lg-navbar__glass--busy {
  --_lg-halo: var(--lg-nav-on-dark-halo, rgb(14 22 34 / .85));
}
.lg-navbar__glass--busy :is(button, a),
:is(button, a).lg-navbar__glass--busy {
  text-shadow: 0 0 1px var(--_lg-halo), 0 0 4px var(--_lg-halo), 0 0 10px var(--_lg-halo);
}
.lg-navbar__glass--busy :is(button, a) svg,
:is(button, a).lg-navbar__glass--busy svg {
  filter: drop-shadow(0 0 1px var(--_lg-halo)) drop-shadow(0 0 4px var(--_lg-halo));
}

/* The rim, highlight and shadow take the colour of images behind the glass (set by the script); ease between them. */
@media (prefers-reduced-motion: no-preference) {
  .lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
  .lg-navbar--enabled > [data-navbar-section]::before,
  .lg-navbar--enabled .lg-navbar__surface::before,
  .lg-navbar--enabled .lg-navbar__overflow--shared::before { transition: border-color .35s ease, box-shadow .35s ease; }
}

/* Collapsible rows keep their inline size while the spring clips their block size. */
.lg-navbar.lg-navbar--multirow.lg-navbar--enabled.lg-navbar--collapsing { row-gap: 0; }
.lg-navbar .lg-navbar__collapse-unit {
  box-sizing: border-box;
  min-height: 0 !important;
  max-height: calc(var(--_lg-collapse-height, 0px) * var(--_lg-collapse-progress));
  padding-block: calc(var(--_lg-collapse-padding, 0px) * var(--_lg-collapse-progress));
  overflow: clip;
  opacity: var(--_lg-collapse-progress);
  transform: translate(
    calc(var(--_lg-collapse-x, 0px) * (1 - var(--_lg-collapse-progress))),
    calc(var(--_lg-collapse-y, 0px) * (1 - var(--_lg-collapse-progress)))
  ) scaleX(calc(.25 + .75 * var(--_lg-collapse-progress)));
}
.lg-navbar .lg-navbar__collapse-hidden,
.lg-navbar > [data-navbar-section][hidden] { display: none !important; }
/* Only the real glyphs occupy grid cells. The lens copies use button-relative coordinates. */
.lg-navbar__collapse-toggle [data-navbar-icon]:not(.lg-navbar__ink) { grid-area: 1 / 1; }
.lg-navbar__collapse-toggle [data-navbar-icon] > path {
  /* Rotate the glyph inside its icon box. Magnify anchors the outer SVG to the edge of the bar. */
  transform-origin: center;
  rotate: calc(180deg * (1 - var(--_lg-collapse-progress, 1)));
}

.lg-navbar.lg-navbar--no-glow :is(button, a),
.lg-navbar.lg-navbar--no-glow :is(button, a) [data-navbar-label] { text-shadow: none; }
.lg-navbar.lg-navbar--no-halo :is(button, a) :is([data-navbar-icon], svg) { filter: none; }

.lg-navbar__collapse-toggle [data-navbar-label] { text-align: center; }
.lg-navbar__collapse-toggle [data-navbar-label]:not(.lg-navbar__ink) {
  grid-area: 2 / 1;
  justify-self: stretch;
}
.lg-navbar__collapse-toggle .lg-navbar__collapse-sizing,
.lg-navbar__more--reserved { visibility: hidden; }
.lg-navbar--vertical > [data-navbar-section][data-navbar-equal] {
  grid-auto-flow: row;
  grid-auto-rows: minmax(0, 1fr);
  grid-auto-columns: auto;
}

.lg-navbar__collapse-sizing::before { content: attr(data-label); }

.lg-navbar:not(.lg-navbar--vertical) > [data-navbar-section][data-navbar-equal] {
  display: grid;
  grid-auto-columns: var(--_lg-section-equal-width, minmax(0, 1fr));
}
.lg-navbar:not(.lg-navbar--vertical) > [data-navbar-section][data-navbar-equal] > :is(button, a) {
  min-width: 0;
  padding-inline: min(10px, calc(var(--_lg-section-equal-width, 100px) / 6));
  grid-template-columns: minmax(0, 1fr);
}
.lg-navbar > [data-navbar-section][data-navbar-equal] [data-navbar-label] {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* The live new snapshot follows springs without a second layout animation or additive blending. */
::view-transition-group(.lg-navbar-live) { animation: none; }
::view-transition-image-pair(.lg-navbar-live) { isolation: auto; }
::view-transition-old(.lg-navbar-live) { display: none; }
::view-transition-new(.lg-navbar-live) { animation: none; mix-blend-mode: normal; opacity: 1; }

/* Keyboard focus: a ring inside the item, so it stays clear of its neighbours and readable on any glass tint. */
.lg-navbar--enabled :is(button, a):where(.lg-navbar > *, .lg-navbar > [data-navbar-section] > *, .lg-navbar__overflow--expand > *):focus-visible {
  outline: 2px solid var(--lg-nav-focus, var(--lg-nav-accent, var(--_lg-accent)));
  outline-offset: -2px;
}

/* Increase Contrast: an almost opaque surface, a solid rim, a stronger lens ring and full-strength labels. */
@media (prefers-contrast: more) {
  .lg-navbar--enabled {
    --lg-nav-tint: 1;
    --lg-nav-rim: color-mix(in srgb, currentColor 55%, transparent);
    --lg-nav-surface: var(--lg-nav-opaque, color-mix(in srgb, var(--_lg-opaque) 97%, transparent));
    --lg-nav-muted: currentColor;
  }
  .lg-navbar--enabled .lg-navbar__lens:not([hidden]) { --_lg-lens-rim-width: 2px; --_lg-lens-ring: var(--_lg-lens-rim); }
  /* The solid rim is the outline here; light play on it would only soften it. */
  .lg-navbar--enabled .lg-navbar__rim { display: none; }
  .lg-navbar--enabled :is(button, a)[aria-current="page"] [data-navbar-label] { text-decoration: underline 2px; text-underline-offset: 3px; }
}

/* Forced colours (Windows High Contrast and similar): the system palette replaces every colour, and backgrounds and
   shadows are dropped, so glass, tint and lens fill would vanish. Draw the bar and the lens with system colours. */
@media (forced-colors: active) {
  .lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
  .lg-navbar--enabled > [data-navbar-section]::before,
  .lg-navbar--enabled .lg-navbar__surface::before,
  .lg-navbar--enabled .lg-navbar__overflow--shared::before {
    border: 1px solid CanvasText;
    background: Canvas;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar--enabled .lg-navbar__lens:not([hidden]) {
    forced-color-adjust: none;
    background: Highlight;
    box-shadow: none;
    border: 2px solid CanvasText;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar--enabled {
    --lg-nav-accent: HighlightText;
    --lg-nav-icon-accent: HighlightText;
    --lg-nav-label-accent: HighlightText;
    --lg-nav-on-dark-accent: HighlightText;
  }
  .lg-navbar--enabled :is(button, a):is([aria-current="page"], .lg-navbar__preview),
  .lg-navbar--enabled :is(button, a):is([aria-current="page"], .lg-navbar__preview) :is([data-navbar-label], [data-navbar-icon]) {
    forced-color-adjust: none;
    color: HighlightText;
    text-shadow: none;
    filter: none;
  }
  .lg-navbar__ink, .lg-navbar--enabled .lg-navbar__rim { display: none; }
  .lg-navbar--enabled :is(button, a):focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
}

.lg-navbar.lg-navbar--scroll-overflow {
  justify-content: flex-start;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  touch-action: pan-x;
}
.lg-navbar.lg-navbar--scroll-overflow.lg-navbar--vertical {
  max-height: calc(100dvh - 2 * var(--lg-nav-offset, 12px) - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  overflow-x: hidden;
  overflow-y: auto;
  touch-action: pan-y;
}
.lg-navbar--scroll-overflow > :is([data-navbar-section], a, button),
.lg-navbar--scroll-overflow > [data-navbar-section] > :is(a, button) { flex-shrink: 0; }
`;var H1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',A1='</title><path d="',y1='"/></svg>';var x5={title:".NET",slug:"dotnet",get svg(){return H1+".NET"+A1+this.path+y1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var L5={title:"C",slug:"c",get svg(){return H1+"C"+A1+this.path+y1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},H5={title:"C++",slug:"cplusplus",get svg(){return H1+"C++"+A1+this.path+y1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var A5={title:"Crystal",slug:"crystal",get svg(){return H1+"Crystal"+A1+this.path+y1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var y5={title:"Dart",slug:"dart",get svg(){return H1+"Dart"+A1+this.path+y1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var V5={title:"Discord",slug:"discord",get svg(){return H1+"Discord"+A1+this.path+y1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var k5={title:"Elixir",slug:"elixir",get svg(){return H1+"Elixir"+A1+this.path+y1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var Z5={title:"F#",slug:"fsharp",get svg(){return H1+"F#"+A1+this.path+y1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var F5={title:"GNU Bash",slug:"gnubash",get svg(){return H1+"GNU Bash"+A1+this.path+y1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var S5={title:"Go",slug:"go",get svg(){return H1+"Go"+A1+this.path+y1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var E5={title:"Haxe",slug:"haxe",get svg(){return H1+"Haxe"+A1+this.path+y1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var B5={title:"JavaScript",slug:"javascript",get svg(){return H1+"JavaScript"+A1+this.path+y1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var D5={title:"Julia",slug:"julia",get svg(){return H1+"Julia"+A1+this.path+y1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var q5={title:"Kotlin",slug:"kotlin",get svg(){return H1+"Kotlin"+A1+this.path+y1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var T5={title:"Lua",slug:"lua",get svg(){return H1+"Lua"+A1+this.path+y1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var P5={title:"Nim",slug:"nim",get svg(){return H1+"Nim"+A1+this.path+y1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var _5={title:"OpenJDK",slug:"openjdk",get svg(){return H1+"OpenJDK"+A1+this.path+y1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var I5={title:"PHP",slug:"php",get svg(){return H1+"PHP"+A1+this.path+y1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var R5={title:"Python",slug:"python",get svg(){return H1+"Python"+A1+this.path+y1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var G5={title:"Ruby",slug:"ruby",get svg(){return H1+"Ruby"+A1+this.path+y1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var j5={title:"Rust",slug:"rust",get svg(){return H1+"Rust"+A1+this.path+y1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var N5={title:"Scala",slug:"scala",get svg(){return H1+"Scala"+A1+this.path+y1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var O5={title:"Swift",slug:"swift",get svg(){return H1+"Swift"+A1+this.path+y1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var W5={title:"TypeScript",slug:"typescript",get svg(){return H1+"TypeScript"+A1+this.path+y1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var K5={title:"Zig",slug:"zig",get svg(){return H1+"Zig"+A1+this.path+y1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var Y5=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-search"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m21 21-4.34-4.34" />
  <circle cx="11" cy="11" r="8" />
</svg>
`;var U5=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-sliders-horizontal"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 5H3" />
  <path d="M12 19H3" />
  <path d="M14 3v4" />
  <path d="M16 17v4" />
  <path d="M21 12h-9" />
  <path d="M21 19h-5" />
  <path d="M21 5h-7" />
  <path d="M8 10v4" />
  <path d="M8 12H3" />
</svg>
`;var J5=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-refresh-cw"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
  <path d="M21 3v5h-5" />
  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
  <path d="M8 16H3v5" />
</svg>
`;var Q5=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg>
`;var X5=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</svg>
`;var $5=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 6 9 17l-5-5" />
</svg>
`;var t6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-minus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
</svg>
`;var a6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-triangle-alert"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
  <path d="M12 9v4" />
  <path d="M12 17h.01" />
</svg>
`;var c6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-list-filter"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 5h20" />
  <path d="M6 12h12" />
  <path d="M9 19h6" />
</svg>
`;var e6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-star"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
</svg>
`;var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-git-fork"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="18" r="3" />
  <circle cx="6" cy="6" r="3" />
  <circle cx="18" cy="6" r="3" />
  <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" />
  <path d="M12 12v3" />
</svg>
`;var l6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-calendar"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 2v3" />
  <path d="M16 2v3" />
  <rect x="3" y="3" width="18" height="18" rx="2" />
  <path d="M3 9h18" />
</svg>
`;var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-boxes"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z" />
  <path d="m7 16.5-4.74-2.85" />
  <path d="m7 16.5 5-3" />
  <path d="M7 16.5v5.17" />
  <path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z" />
  <path d="m17 16.5-5-3" />
  <path d="m17 16.5 4.74-2.85" />
  <path d="M17 16.5v5.17" />
  <path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z" />
  <path d="M12 8 7.26 5.15" />
  <path d="m12 8 4.74-2.85" />
  <path d="M12 13.5V8" />
</svg>
`;var U3=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-code-xml"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 16 4-4-4-4" />
  <path d="m6 8-4 4 4 4" />
  <path d="m14.5 4-5 16" />
</svg>
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-book-open"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5v16" />
  <path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />
</svg>
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-package"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
  <path d="M12 22V12" />
  <polyline points="3.29 7 12 12 20.71 7" />
  <path d="m7.5 4.27 9 5.15" />
</svg>
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-blocks"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2" />
  <rect x="14" y="2" width="8" height="8" rx="1" />
</svg>
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-circle-dot"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="1" />
  <circle cx="12" cy="12" r="10" />
</svg>
`;var m6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-git-pull-request"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="18" cy="18" r="3" />
  <circle cx="6" cy="6" r="3" />
  <path d="M13 6h3a2 2 0 0 1 2 2v7" />
  <line x1="6" x2="6" y1="9" y2="21" />
</svg>
`;var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-pencil"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  <path d="m15 5 4 4" />
</svg>
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-layout-grid"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="7" height="7" x="3" y="3" rx="1" />
  <rect width="7" height="7" x="14" y="3" rx="1" />
  <rect width="7" height="7" x="14" y="14" rx="1" />
  <rect width="7" height="7" x="3" y="14" rx="1" />
</svg>
`;var u6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-library"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 6 4 14" />
  <path d="M12 6v14" />
  <path d="M8 8v12" />
  <path d="M4 4v16" />
</svg>
`;var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-monitor"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="20" height="14" x="2" y="3" rx="2" />
  <line x1="8" x2="16" y1="21" y2="21" />
  <line x1="12" x2="12" y1="17" y2="21" />
</svg>
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-sun"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="4" />
  <path d="M12 2v2" />
  <path d="M12 20v2" />
  <path d="m4.93 4.93 1.41 1.41" />
  <path d="m17.66 17.66 1.41 1.41" />
  <path d="M2 12h2" />
  <path d="M20 12h2" />
  <path d="m6.34 17.66-1.41 1.41" />
  <path d="m19.07 4.93-1.41 1.41" />
</svg>
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-moon"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
</svg>
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-palette"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
  <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
  <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
  <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
  <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
</svg>
`;var w6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-user"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
  <circle cx="12" cy="7" r="4" />
</svg>
`;var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-shield"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
</svg>
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-inbox"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
  <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
</svg>
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-wrench"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" />
</svg>
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-chevron-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m9 18 6-6-6-6" />
</svg>
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-message-square-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
  <path d="M12 8v6" />
  <path d="M9 11h6" />
</svg>
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-play"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
</svg>
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-pause"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect x="14" y="3" width="5" height="18" rx="1" />
  <rect x="5" y="3" width="5" height="18" rx="1" />
</svg>
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-rotate-ccw"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
  <path d="M3 3v5h5" />
</svg>
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-chevrons-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m7 6 5 5 5-5" />
  <path d="m7 13 5 5 5-5" />
</svg>
`;var k6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-chevrons-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m17 11-5-5-5 5" />
  <path d="m17 18-5-5-5 5" />
</svg>
`;var Z6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-house"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
</svg>
`;var F6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-tag"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
  <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
</svg>
`;var S6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-arrow-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m5 12 7-7 7 7" />
  <path d="M12 19V5" />
</svg>
`;var E6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-arrow-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5v14" />
  <path d="m19 12-7 7-7-7" />
</svg>
`;var B6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-history"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
  <path d="M3 3v5h5" />
  <path d="M12 7v5l4 2" />
</svg>
`;var D6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-ellipsis"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="1" />
  <circle cx="19" cy="12" r="1" />
  <circle cx="5" cy="12" r="1" />
</svg>
`;var q6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-chevron-left"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 18-6-6 6-6" />
</svg>
`;var T6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-arrow-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="m12 5 7 7-7 7" />
</svg>
`;var P6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-arrow-left"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m12 19-7-7 7-7" />
  <path d="M19 12H5" />
</svg>
`;var _6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-external-link"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 3h6v6" />
  <path d="M10 14 21 3" />
  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
</svg>
`;var I6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var R6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-settings"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
  <circle cx="12" cy="12" r="3" />
</svg>
`;var G6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-git-commit-horizontal"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="3" />
  <line x1="3" x2="9" y1="12" y2="12" />
  <line x1="15" x2="21" y1="12" y2="12" />
</svg>
`;var j6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-sparkles"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
  <path d="M20 2v4" />
  <path d="M22 4h-4" />
  <circle cx="4" cy="20" r="2" />
</svg>
`;var N6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-heart-pulse"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
  <path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
</svg>
`;var O6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-calendar-clock"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 2v3" />
  <path d="M17 15.5v1.7l1 .625" />
  <path d="M21 8.936V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h3.935" />
  <path d="M3 9h9.873" />
  <path d="M8 2v3" />
  <circle cx="17" cy="17" r="5" />
</svg>
`;var W6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-thumbs-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
  <path d="M7 10v12" />
</svg>
`;var K6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-thumbs-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
  <path d="M17 14V2" />
</svg>
`;var Y6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-gauge"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m12 14 4-4" />
  <path d="M3.34 19a10 10 0 1 1 17.32 0" />
</svg>
`;var U6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-trending-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 7h6v6" />
  <path d="m22 7-8.5 8.5-5-5L2 17" />
</svg>
`;var J6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-users"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
  <path d="M16 3.128a4 4 0 0 1 0 7.744" />
  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
  <circle cx="9" cy="7" r="4" />
</svg>
`;var Q6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-activity"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
</svg>
`;var X6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-shield-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
  <path d="m9 12 2 2 4-4" />
</svg>
`;var $6=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-newspaper"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 18h-5" />
  <path d="M18 14h-8" />
  <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" />
  <rect width="8" height="4" x="10" y="6" rx="1" />
</svg>
`;var t7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-info"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 16v-4" />
  <path d="M12 8h.01" />
</svg>
`;var a7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-circle-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M8 12h8" />
  <path d="M12 8v8" />
</svg>
`;var c7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-layers"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
</svg>
`;var e7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-image"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
  <circle cx="9" cy="9" r="2" />
  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
</svg>
`;var s7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-shuffle"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 14 4 4-4 4" />
  <path d="m18 2 4 4-4 4" />
  <path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" />
  <path d="M2 6h1.972a4 4 0 0 1 3.6 2.2" />
  <path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" />
</svg>
`;var l7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-chart-bar"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
  <path d="M7 16h8" />
  <path d="M7 11h12" />
  <path d="M7 6h3" />
</svg>
`;var h7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-arrow-up-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M7 7h10v10" />
  <path d="M7 17 17 7" />
</svg>
`;var i7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-volume-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
  <path d="M16 9a5 5 0 0 1 0 6" />
  <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
</svg>
`;var o7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-badge-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
  <path d="m16 9-5.5 5.5L8 12" />
</svg>
`;var r7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-zap"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z" />
</svg>
`;var n7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-zoom-in"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="11" x2="11" y1="8" y2="14" />
  <line x1="8" x2="14" y1="11" y2="11" />
</svg>
`;var m7=`<!-- @license lucide-static v1.80.0 - ISC -->
<svg
  class="lucide lucide-zoom-out"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="8" x2="14" y1="11" y2="11" />
</svg>
`;var v7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var g7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var u7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var p7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var d7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var z7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var $t={"issue-open":v7,"issue-closed":g7,"pull-open":u7,"pull-closed":p7,"pull-merged":d7,"pull-draft":z7,"book-open":i6,package:o6,blocks:r6,"circle-dot":n6,"git-pull-request":m6,pencil:v6,settings:R6,"arrow-left":P6,"layout-grid":g6,library:u6,monitor:p6,sun:d6,moon:z6,palette:b6,user:w6,shield:M6,inbox:f6,wrench:C6,"chevron-right":x6,"message-square-plus":L6,play:H6,pause:A6,"rotate-ccw":y6,"arrow-right":T6,"arrow-up":S6,"arrow-down":E6,history:B6,ellipsis:D6,"chevron-left":q6,tag:F6,house:Z6,"chevrons-down":V6,"chevrons-up":k6,code:U3,github:I6,"external-link":_6,"git-commit":G6,"heart-pulse":N6,sparkles:j6,"calendar-clock":O6,"thumbs-up":W6,"thumbs-down":K6,gauge:Y6,"trending-up":U6,users:J6,activity:Q6,"shield-check":X6,newspaper:$6,info:t7,"circle-plus":a7,layers:c7,image:e7,shuffle:s7,"chart-bar":l7,"arrow-up-right":h7,discord:V5.svg,"volume-2":i7,"badge-check":o7,zap:r7,"zoom-in":n7,"zoom-out":m7,search:Y5,star:e6,calendar:l6,boxes:h6,"git-fork":s6,"sliders-horizontal":U5,"refresh-cw":J5,plus:Q5,x:X5,check:$5,minus:t6,"alert-triangle":a6,"list-filter":c6},b7={c:L5,"c++":H5,"c#":x5,"f#":Z5,crystal:A5,dart:y5,elixir:k5,go:S5,haxe:E5,java:_5,javascript:B5,julia:D5,kotlin:q5,lua:T5,nim:P5,php:I5,python:R5,ruby:G5,rust:j5,scala:N5,shell:F5,swift:O5,typescript:W5,zig:K5},ta={java:"E76F00"};function J3(a){let c=a.toLowerCase(),s=ta[c]??b7[c]?.hex;return s?`#${s}`:void 0}function i0(a=document){for(let c of a.querySelectorAll("[data-icon], [data-language-icon]")){let s=c.dataset.languageIcon,h=s&&b7[s.toLowerCase()];c.innerHTML=s?h?h.svg:U3:$t[c.dataset.icon??""]??"",c.setAttribute("aria-hidden","true");let i=s&&J3(s);i&&c.closest(".language-pill, .info-language")?.style.setProperty("--language-color",i)}}function o0(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function r2(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/s)**2,m=4*Math.PI*h/s,p=a,z=0,f=a,w=0,M=0,d=()=>{p=f,z=0,w=0,c(p),n?.(p)},u=q=>{let g=Math.min((q-M)/1e3,.1);M=q;let k=Math.max(4,Math.ceil(g*240));for(let _=0;_<k;_++){let j=g/k;z+=(-r*(p-f)-m*z)*j,p+=z*j}if(Math.abs(z)<i*10&&Math.abs(p-f)<i){d();return}c(p),w=requestAnimationFrame(u)};return{to(q,g){if(f=q,o0()){cancelAnimationFrame(w),d();return}g!==void 0&&(z=g),w||(M=performance.now(),w=requestAnimationFrame(u))},set(q){cancelAnimationFrame(w),w=0,p=f=q,z=0,c(p)},stop(){cancelAnimationFrame(w),w=0,z=0},get value(){return p},get target(){return f},get moving(){return w!==0}}}function w7(){let a=[];return{add(c,s=performance.now()){a.push({position:c,time:s}),a=a.filter(h=>s-h.time<=100)},velocity(c=performance.now()){let s=a.filter(n=>c-n.time<=100),h=s[0],i=s.at(-1);return!h||!i||i.time===h.time?0:(i.position-h.position)/(i.time-h.time)*1e3},reset(){a=[]}}}var o4=document.createElement("style");o4.dataset.liquidGlassNavbar="";o4.textContent=C5;document.head.append(o4);var P1=new Map,$3=()=>"startViewTransition"in document&&!o0();async function t4(a){let c=()=>{delete document.documentElement.dataset.navDirection};if(!$3()){a(),c();return}let s=document.startViewTransition(a);s.finished.finally(c),await s.updateCallbackDone.catch(()=>{})}function M7(a){let c=a.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),s=c?.parentElement,h=s?.dataset.navbarKey;if(!s||!h||!c)return;let i=[...s.querySelectorAll(":scope > [data-catalog-destination]")];return[h,j2(i,h,n=>n.dataset.catalogDestination??"").indexOf(c)]}var f7=new WeakMap;function aa(a=document){for(let c of a.querySelectorAll("input.switch")){let s=f7.get(c);s?s.set(c.checked?1:0):(s=r2(c.checked?1:0,h=>c.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),f7.set(c,s),s.set(c.checked?1:0),c.addEventListener("change",()=>s?.to(c.checked?1:0)))}}function ca(a=document){for(let c of a.querySelectorAll(".segmented")){if(c.dataset.sprung)continue;c.dataset.sprung="1";let s=document.createElement("span");s.className="segmented__thumb",s.setAttribute("aria-hidden","true"),c.prepend(s);let h=r2(0,m=>s.style.setProperty("--x",`${m}px`),{response:.36,dampingRatio:.9}),i=r2(0,m=>s.style.setProperty("--w",`${m}px`),{response:.36,dampingRatio:1}),n=!1,r=()=>{let m=c.querySelector("input:checked")?.closest("label");if(!m){s.hidden=!0;return}s.hidden=!1;let p=m.offsetLeft,z=m.offsetWidth;n?(h.to(p),i.to(z)):(h.set(p),i.set(z),n=!0)};c.addEventListener("change",r),new ResizeObserver(()=>{n=!1,r()}).observe(c),r()}}var F7=matchMedia("(prefers-color-scheme: dark)"),t0=document.querySelector(".catalog-floating-navigation"),ea=["device","light","dark"];function K2(a,c,s){try{let h=localStorage.getItem(a);return h&&c.includes(h)?h:s}catch{return s}}var S7=()=>K2("discord-libraries-mode",ea,"device");try{for(let a of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(a)}catch{}function E7(){let a=S7(),c=document.documentElement;a==="device"?delete c.dataset.theme:c.dataset.theme=a,delete c.dataset.palette,delete c.dataset.corners,c.dataset.catalogFont="system",a4(),P1.forEach(B7)}function B7(a){a.setBackground(void 0),a.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var sa=["matte","discord","nord","solarized","rose-pine","midnight","burgundy"],la=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function D7(){try{let a=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return la.includes(a)?a:""}catch{return""}}function ha(a){let[c,s,h]=[1,3,5].map(n=>{let r=parseInt(a.slice(n,n+2),16)/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4}),i=.2126*c+.7152*s+.0722*h;return(i+.05)/.05>1.05/(i+.05)?"#060607":"#ffffff"}function ia(a){let c=document.documentElement.style;a?(c.setProperty("--accent",a),c.setProperty("--on-accent",ha(a))):(c.removeProperty("--accent"),c.removeProperty("--on-accent"))}function a4(){ia(D7()),P1.forEach(a=>a.refreshColors())}var oa=matchMedia("(min-width: 900px)"),ra=()=>oa.matches?"top":"bottom",r4=()=>K2("catalog-navbar-position",["top","bottom","left","right"],ra());function q7(a){a==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=a}function g2(){let a=D7();for(let n of document.querySelectorAll('input[name="catalog-accent"]'))n.checked=n.value.toLowerCase()===a;for(let n of document.querySelectorAll('input[name="catalog-mode"]'))n.checked=n.value===S7();let c=document.documentElement.dataset.style??"default";for(let n of document.querySelectorAll('input[name="catalog-style"]'))n.checked=n.value===c;let s=document.querySelector('input[name="catalog-style-gradient"]');s&&(s.checked=document.documentElement.hasAttribute("data-style-gradient"));let h=document.querySelector('input[name="catalog-navbar-sticky"]');h&&(h.checked=document.documentElement.dataset.navbarSticky!=="off");let i=r4();for(let n of document.querySelectorAll('input[name="catalog-navbar-position"]'))n.checked=n.value===i}var na=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function T7(a=document){let c=new Date,s=n=>`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`,h=new Date(c.getTime()-864e5);for(let n of a.querySelectorAll("time[data-relative-day]"))n.dateTime===s(c)?n.textContent="Today":n.dateTime===s(h)&&(n.textContent="Yesterday");let i=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let n of a.querySelectorAll("time[data-relative-time]")){let r=new Date(n.dateTime);if(Number.isNaN(r.getTime()))continue;let m=(r.getTime()-Date.now())/1e3,[p,z]=i.find(([,f])=>Math.abs(m)>=f)??["second",1];n.textContent=na.format(Math.round(m/z),p),n.title=r.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function F1(a,c,s){try{c===s?localStorage.removeItem(a):localStorage.setItem(a,c)}catch{}}F7.addEventListener("change",E7);var ma=()=>!0,c4=()=>r4()==="bottom"?{threshold:24}:!1,C7=null;function x7(){let a=c4(),c=!!a;if(C7!==c){C7=c;for(let[s,h]of P1)s.hasAttribute("data-settings-nav")||h.setScrollCompact(a)}}var m0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),v2=()=>K2("catalog-bars",["open","collapsed"],"open")==="collapsed";function n4(a){let c=t0?.querySelector("[data-filter-strip]");c&&(c.hidden=a)}var e4=!1;function m4(a=!1){let c=m0()||scrollY>=innerHeight*.5;for(let s of P1.keys()){let h=s.querySelector("[data-scroll-jump]");if(!h)continue;let i=v2(),n=h.querySelector("[data-navbar-icon]");n&&(n.dataset.icon=c?"arrow-up":i?"chevrons-down":"chevrons-up"),i0(h);let r=c?"Back to the top":i?"Show navigation":"Hide navigation";h.setAttribute("aria-label",r);let m=m0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${r}. ${m}`,h.setAttribute("aria-description",m);let p=h.querySelector("[data-scroll-jump-label]");p&&(p.textContent=c?"Top":i?"Show":"Hide")}}function s4(){let a=!v2();F1("catalog-bars",a?"collapsed":"open","open");for(let[c,s]of P1)c.querySelector("[data-scroll-jump]")&&s.setCollapsed(a);n4(a),m4(!0)}function L7(a,c,{signal:s,selector:h}={}){let i=matchMedia("(max-width: 899px)"),n;a.addEventListener("pointerdown",r=>{r instanceof PointerEvent&&(!i.matches||r.pointerType!=="touch"||!r.isPrimary||h&&(!(r.target instanceof Element)||!r.target.closest(h))||(n={id:r.pointerId,x:r.clientX,y:r.clientY}))},{signal:s}),a.addEventListener("pointerup",r=>{if(!(r instanceof PointerEvent)||!n||n.id!==r.pointerId)return;let m=r.clientX-n.x,p=r.clientY-n.y;n=void 0,Math.abs(p)>=44&&Math.abs(p)>Math.abs(m)*1.5&&c(p<0?-1:1)},{signal:s}),a.addEventListener("pointercancel",r=>{r instanceof PointerEvent&&n?.id===r.pointerId&&(n=void 0)},{signal:s})}function I2(a){scrollTo({top:a?document.documentElement.scrollHeight:0,behavior:o0()?"auto":"smooth"})}var P7=-1/0;document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-jump]")||(a.preventDefault(),a.stopImmediatePropagation(),!(a.detail!==0&&performance.now()-P7<500)&&(m0()||scrollY>=innerHeight*.5?I2(!1):s4()))},{capture:!0});function G2(a=!1){m4(a);let c=scrollY>innerHeight*.9;if(!(c===e4&&!a)){e4=c;for(let[s,h]of P1){let i=s.querySelector("[data-scroll-top]");i&&h.setItemHidden(i,!c)}}}addEventListener("scroll",()=>requestAnimationFrame(()=>G2()),{passive:!0});document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-top]")||(a.preventDefault(),a.stopImmediatePropagation(),scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",a=>{let c=a.target;if(!(c instanceof HTMLInputElement)||c.name!=="within")return;let s=document.querySelector("#catalog-search-input");s&&(s.placeholder=c.checked?s.dataset.tabPlaceholder??s.placeholder:"Search everything\u2026")});document.addEventListener("change",a=>{let c=a.target;if(c instanceof HTMLInputElement&&c.name==="catalog-accent"){F1("discord-libraries-accent",c.value,""),a4(),g2();return}if(c instanceof HTMLInputElement&&c.name==="catalog-style-gradient"){F1("catalog-style-gradient",c.checked?"on":"off","off"),document.documentElement.toggleAttribute("data-style-gradient",c.checked);return}if(c instanceof HTMLInputElement&&c.name==="catalog-navbar-sticky"){F1("catalog-navbar-sticky",c.checked?"on":"off","on"),c.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",x7();return}if(!(!(c instanceof HTMLInputElement)||c.type!=="radio")){if(c.name==="catalog-navbar-position"){let s=c.value;F1("catalog-navbar-position",s,""),q7(s),x7();for(let[h,i]of P1)u2(h),i.setOverflow(m0()?!1:{}),i.sync();m4(!0);return}if(c.name==="catalog-style"){F1("catalog-style",c.value,"default"),t4(()=>{sa.includes(c.value)?document.documentElement.dataset.style=c.value:delete document.documentElement.dataset.style,a4()});return}c.name==="catalog-mode"&&(F1("discord-libraries-mode",c.value,"device"),t4(E7))}});addEventListener("pageshow",()=>g2());document.addEventListener("click",a=>{if(!(a.target instanceof Element)||a.button!==0)return;if(a.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(a.preventDefault(),a.stopImmediatePropagation(),history.back());return}let s=a.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(s){if(a.preventDefault(),a.stopImmediatePropagation(),s==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(s==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:"smooth"})}}},{capture:!0});var _7=matchMedia("(max-width: 899px)"),Y2=new WeakMap;function j2(a,c,s){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${c}`)??"null")}catch{return a}if(!Array.isArray(h))return a;let i=new Map(h.map((n,r)=>[n,r]));return a.sort((n,r)=>(i.get(s(n))??h.length)-(i.get(s(r))??h.length))}function N2(a,c){return K2(`catalog-navbar-placement-${a}-${c}`,["auto","bar","more","hidden"],"auto")}function v4(a){for(let c of a.querySelectorAll("[data-navbar-section][data-navbar-key]")){let s=[...c.querySelectorAll(":scope > [data-catalog-destination]")],h=j2([...s],c.dataset.navbarKey??"",n=>n.dataset.catalogDestination??"");h.some((n,r)=>n!==s[r])&&c.append(...h);for(let n of h)N2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"")==="hidden"&&n.remove();if(!["preferences","library-bar"].includes(c.dataset.navbarKey??""))continue;let i=c.cloneNode(!1);i.dataset.navbarKey+="-more",i.removeAttribute("data-phone-cap"),i.dataset.navbarMaxVisible="0";for(let n of h){let r=N2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"");r==="bar"&&(n.dataset.navbarOverflow="never"),r==="more"&&(n.dataset.navbarOverflow="auto",i.append(n))}i.childElementCount&&c.after(i)}}function va(a){let c=document.querySelector('[data-detail-content="settings-navbar"]'),s=c?.querySelector("[data-navbar-edit]"),h=c?.querySelector("[data-navbar-save]"),i=c?.querySelector("[data-navbar-exit]");if(!c||!s||!h||!i)return;let n=!1,r=m=>{n=m,c.toggleAttribute("data-navbar-editing",m),s.hidden=m,h.hidden=i.hidden=!m;for(let p of c.querySelectorAll("[data-navbar-drag-label]"))p.draggable=m;(m?h:s).focus()};s.addEventListener("click",()=>r(!0),{signal:a}),h.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-save-draft")),r(!1)},{signal:a}),i.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-discard-draft")),r(!1)},{signal:a});for(let m of document.querySelectorAll("[data-navbar-order-settings]")){let p=m.dataset.navbarOrderSettings??"",z=m.querySelector("ol"),f=m.querySelector("[data-navbar-order-status]");if(!z||!f)continue;let w=[...z.querySelectorAll("[data-navbar-order-item]")],M=C=>C.dataset.navbarOrderItem??"",d=j2([...w],p,M),u=()=>{z.append(...d),d.forEach((C,U)=>{C.querySelector('[data-navbar-move="-1"]').disabled=U===0,C.querySelector('[data-navbar-move="1"]').disabled=U===d.length-1})},q=()=>{for(let[C,U]of P1){let a1=Y2.get(C);if(!a1||!a1.querySelector(`[data-navbar-key="${CSS.escape(p)}"]`))continue;let t1=a1.cloneNode(!0);v4(t1),u2(t1),U.update(t1,{key:j7})}};c.addEventListener("navbar-save-draft",()=>{F1(`catalog-navbar-order-${p}`,JSON.stringify(d.map(M)),JSON.stringify(w.map(M)));for(let C of w){let U=C.querySelector("[data-navbar-placement]");U&&F1(`catalog-navbar-placement-${p}-${M(C)}`,U.value,"auto")}q()},{signal:a}),c.addEventListener("navbar-discard-draft",()=>{d=j2([...w],p,M);for(let C of w){let U=C.querySelector("[data-navbar-placement]");U&&(U.value=N2(p,M(C)))}u()},{signal:a});let g,k,_=(C,U)=>{k?.removeAttribute("data-navbar-drop-target");let a1=C?.closest("[data-navbar-order-item], [data-navbar-drop]");if(k=a1&&m.contains(a1)?a1:void 0,!k)return;let t1=k.getBoundingClientRect();k.dataset.navbarDropTarget=k.hasAttribute("data-navbar-drop")?"zone":U<t1.top+t1.height/2?"before":"after"},j=()=>{m.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),_(null,0),g=void 0};a.addEventListener("abort",j,{once:!0}),m.addEventListener("dragstart",C=>{!n||!(C.target instanceof HTMLElement)||(g=C.target.closest("[data-navbar-order-item]")??void 0,g&&(C.dataTransfer?.setData("text/plain",M(g)),g.dataset.navbarDragging="mouse"))},{signal:a}),m.addEventListener("dragend",j,{signal:a}),m.addEventListener("dragover",C=>{g&&C.target instanceof Element&&C.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(C.preventDefault(),_(C.target,C.clientY))},{signal:a});let I=(C,U,a1)=>{let t1=U.closest("[data-navbar-drop]"),V=U.closest("[data-navbar-order-item]");if(t1&&m.contains(t1)){let Q=C.querySelector("[data-navbar-placement]");return Q?(Q.value=t1.dataset.navbarDrop??"auto",Q.dispatchEvent(new Event("change")),!0):!1}if(!V||V===C||!d.includes(V))return!1;d.splice(d.indexOf(C),1);let x=V.getBoundingClientRect();return d.splice(d.indexOf(V)+ +(a1>x.top+x.height/2),0,C),u(),!0};m.addEventListener("drop",C=>{!g||!(C.target instanceof Element)||(I(g,C.target,C.clientY)&&C.preventDefault(),j())},{signal:a});for(let C of w){let U=C.querySelector("[data-navbar-placement]");U&&(U.value=N2(p,M(C)));let a1;C.addEventListener("pointerdown",x=>{!n||x.pointerType!=="touch"||!x.isPrimary||!(x.target instanceof Element)||!x.target.closest('[draggable="true"]')||(a1={id:x.pointerId,x:x.clientX,y:x.clientY},C.setPointerCapture(x.pointerId))},{signal:a});let t1=C.querySelector("[data-navbar-drag-label]"),V=()=>{a1=void 0,t1?.style.removeProperty("translate"),j()};C.addEventListener("pointermove",x=>{if(!a1||a1.id!==x.pointerId)return;let Q=x.clientX-a1.x,F=x.clientY-a1.y;!C.hasAttribute("data-navbar-dragging")&&Math.hypot(Q,F)<8||(C.dataset.navbarDragging="touch",t1&&(t1.style.translate=`${Q}px ${F}px`),_(document.elementFromPoint(x.clientX,x.clientY),x.clientY))},{signal:a}),C.addEventListener("pointerup",x=>{if(!a1||a1.id!==x.pointerId)return;let Q=x.clientX-a1.x,F=x.clientY-a1.y;if(V(),Math.abs(F)>=30&&Math.abs(F)>Math.abs(Q)){let R=document.elementFromPoint(x.clientX,x.clientY);R&&I(C,R,x.clientY);return}!U?.querySelector('option[value="more"]')||Math.abs(Q)<40||Math.abs(Q)<1.5*Math.abs(F)||(U.value=Q<0?"more":"bar",U.dispatchEvent(new Event("change")),f.textContent=Q<0?"Moved to More.":"Moved to the bar.")},{signal:a}),C.addEventListener("pointercancel",V,{signal:a})}u(),m.addEventListener("click",C=>{if(!n||!(C.target instanceof Element))return;let U=C.target.closest("[data-navbar-move]"),a1=U?.closest("[data-navbar-order-item]");if(U&&a1){let t1=d.indexOf(a1),V=t1+Number(U.dataset.navbarMove);if(t1<0||V<0||V>=d.length)return;[d[t1],d[V]]=[d[V],d[t1]],f.textContent=`${a1.querySelector("span")?.textContent} moved to position ${V+1}.`}else if(C.target.closest("[data-navbar-order-reset]")){d=[...w];for(let t1 of w){let V=t1.querySelector("[data-navbar-placement]");V&&(V.value="auto")}f.textContent="Default order restored."}else return;u(),a1&&(U?.disabled?a1.querySelector("button:not(:disabled)"):U)?.focus()},{signal:a})}}function u2(a){let c=m0();for(let s of a.querySelectorAll("[data-phone-cap]"))_7.matches&&!c?s.dataset.navbarMaxVisible=s.dataset.phoneCap:delete s.dataset.navbarMaxVisible}_7.addEventListener("change",()=>{let a=r4();q7(a),g2();for(let[c,s]of P1)u2(c),s.sync()});var Q3={magnify:!1,animations:{reflow:!0,popovers:!0,tap:!0,badges:!0},lens:{pressScale:[1.04,1.04],dragScale:[1.08,1.08]},contrast:{halo:!1,glow:!1},refractionSources:!1};function g4(a){for(let[c,s]of P1)c.isConnected||(s.destroy(),P1.delete(c));for(let c of a.querySelectorAll("[data-catalog-navbar]")){if(P1.has(c))continue;Y2.set(c,c.cloneNode(!0)),v4(c);let s;if(c.hasAttribute("data-settings-nav"))s=_2(c,{layout:"row",...Q3});else if(c.hasAttribute("data-filter-strip"))s=_2(c,{layout:"row",...Q3,scrollCompact:c4(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),c.hidden=v2();else{let h=c.hasAttribute("data-navbar-rows"),i=c.hasAttribute("data-library-nav"),n=h&&v2();u2(c),s=_2(c,{layout:h?"rows":"row",...h?{maxRows:2}:{},...Q3,scrollCompact:c4(),overflow:m0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(r,m)=>{r.hasAttribute("data-scroll-jump")&&(P7=performance.now(),m==="up"||m==="down"?I2(m==="down"):m0()?I2(!1):s4())},onAction:r=>{r.hasAttribute("data-scroll-jump")&&(m0()||scrollY>=innerHeight*.5?I2(!1):s4())},...h&&c.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:n?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:r=>{F1("catalog-bars",r?"collapsed":"open","open"),n4(r)}}:{}})}P1.set(c,s),B7(s)}G2(!0)}if(t0){let a=0;new ResizeObserver(()=>{let c=t0.offsetHeight;if(c<=0)return;(!t0.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||a===0)&&(a=c,document.documentElement.style.setProperty("--catalog-navigation-space",`${c+20}px`))}).observe(t0)}var H7=!1;function ga(a){let c=document.querySelector("[data-scroll-jump]");if(!c||H7||!matchMedia("(any-pointer: coarse)").matches)return;let s,h,i=()=>{window.clearTimeout(n),window.clearTimeout(h),s?.remove()},n=window.setTimeout(()=>{let r=c.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||document.hidden)return;H7=!0;let m=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];m0()||m.push("Swipe sideways to show or hide the extra row."),s=document.createElement("p"),s.className="catalog-swipe-tip",s.setAttribute("role","tooltip"),s.textContent=m[Math.floor(Math.random()*m.length)],document.body.append(s);let p=s.offsetWidth,z=s.offsetHeight;s.style.left=`${Math.max(12,Math.min(r.right-p,innerWidth-p-12))}px`,s.style.top=`${r.top>z+12?r.top-z-8:r.bottom+8}px`,h=window.setTimeout(i,3200)},2e3+Math.random()*2500);c.addEventListener("pointerdown",i,{once:!0,signal:a}),a.addEventListener("abort",i,{once:!0})}var O2,l4,I7="catalog-banner-tones",n2=null,m2=[],h4=0;function R7(){if(n2)return n2;try{n2=JSON.parse(localStorage.getItem(I7)||"{}")||{}}catch{n2={}}return n2}function ua(a,c){let s=R7();s[a]=c;let h=Object.keys(s);for(let i of h.slice(0,Math.max(0,h.length-600)))delete s[i];try{localStorage.setItem(I7,JSON.stringify(s))}catch{}}async function pa(a){let c=await fetch(`${S0}/banner/${encodeURIComponent(a)}`,{credentials:"same-origin"});if(!c.ok)return null;let s=URL.createObjectURL(await c.blob());try{let h=new Image;h.decoding="async",h.src=s,await h.decode();let i=document.createElement("canvas");i.width=i.height=40;let n=i.getContext("2d",{willReadFrequently:!0});if(!n)return null;n.drawImage(h,0,0,40,40);let r=n.getImageData(0,0,40,40).data,m=0,p=0;for(let z=0;z<r.length;z+=4){let f=r[z+3]/255;m+=f*(.2126*r[z]+.7152*r[z+1]+.0722*r[z+2])/255,p+=f}return p<r.length/4*.15?"dark":m/p>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(s)}}async function da(){h4+=1;try{for(let a=m2.shift();a;a=m2.shift()){let c=a.dataset.bannerId,s=a.dataset.bannerSrc;if(!c||!s)continue;let h=await pa(c).catch(()=>null);if(h){ua(s,h);for(let i of document.querySelectorAll(".banner-frame[data-banner-src]"))i.dataset.bannerSrc===s&&(i.dataset.tone=h)}}}finally{h4-=1}}function X3(a){let c=a.dataset.theme==="dark"||!a.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,s=R7(),h=new Set(m2.map(i=>i.dataset.bannerSrc));for(let i of document.querySelectorAll(".banner-frame[data-banner-src]")){let n=i.dataset.bannerSrc;if(s[n]){i.dataset.tone=s[n];continue}!c||a.dataset.cardBannerTheme==="off"||h.has(n)||(h.add(n),m2.push(i))}for(;h4<3&&m2.length;)da()}function i4(a,c){let s=a.querySelector("[data-feature-sheet-body]"),h=a.querySelector("#feature-sheet-title"),i=document.getElementById(`feature-sheet-content-${c.dataset.featureSheetOpen}`);return!s||!h||!(i instanceof HTMLTemplateElement)?null:(a.dataset.featureSheetCurrent=c.dataset.featureSheetOpen,h.textContent=c.querySelector(".feature-adoption-chart__name")?.textContent??c.textContent?.trim()??"",history.replaceState(history.state,"",c.href),s.replaceChildren(i.content.cloneNode(!0)),i0(s),s)}function G7(a){let c=document.querySelector("[data-feature-sheet]");if(!c||c.open)return;let s=i4(c,a);s&&(c.showModal(),s.scrollTop=0,c.addEventListener("close",()=>{c.open||(s.replaceChildren(),c.isConnected&&c.dataset.featureSheetListUrl&&history.replaceState(history.state,"",c.dataset.featureSheetListUrl))},{once:!0}))}function za(a){let c=document.querySelector("[data-feature-sheet]"),s=c?.querySelector("[data-feature-sheet-grabber]");if(!c||!s)return;let h=.56,i=.29,n=.95,r=document.documentElement,m=H=>Math.min(n,Math.max(i,H)),z=r2(h,H=>{c.style.setProperty("--feature-sheet-height",`${H*100}dvh`),c.toggleAttribute("data-feature-sheet-full",H>=n);let O=Math.round(H*100);s.setAttribute("aria-valuenow",String(O)),s.setAttribute("aria-valuetext",`${O}% of the screen`);let o1=Math.max(0,(H-h)/(n-h));r.style.setProperty("--feature-sheet-lift",o1.toFixed(4))},{precision:.001}),f=w7(),w=0,M=h,d=1,u=!1,q,g=()=>{if(!q){if(o0()){c.close();return}z.stop(),c.dataset.closing="",r.style.setProperty("--feature-sheet-lift","0"),q=c.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:240,easing:"cubic-bezier(.4, 0, .8, .25)",fill:"both"}),q.onfinish=()=>c.close()}};c.addEventListener("cancel",H=>{H.preventDefault(),g()},{signal:a}),c.addEventListener("click",H=>{H.target!==c&&!(H.target instanceof Element&&H.target.closest("[data-dialog-close]"))||(H.stopPropagation(),g())},{signal:a}),s.addEventListener("pointerdown",H=>{H.button!==0||!H.isPrimary||q||(z.stop(),M=z.value,d=innerHeight,w=H.clientY,u=!1,f.reset(),f.add(w),s.setPointerCapture(H.pointerId))},{signal:a}),s.addEventListener("pointermove",H=>{if(!s.hasPointerCapture(H.pointerId))return;let O=H.clientY-w;Math.abs(O)>4&&(u=!0),f.add(H.clientY),u&&z.set(m(M-O/d))},{signal:a}),s.addEventListener("pointerup",H=>{if(!s.hasPointerCapture(H.pointerId))return;let O=H.clientY-w;f.add(H.clientY),O>35&&f.velocity()>750&&g()},{signal:a}),s.addEventListener("keydown",H=>{if(H.key!=="ArrowUp"&&H.key!=="ArrowDown")return;H.preventDefault();let O=H.key==="ArrowUp"?.06:-.06;z.to(m(z.target+O))},{signal:a});let k=[...document.querySelectorAll(".feature-card__title[data-feature-sheet-open]")],_=c.querySelector("[data-feature-sheet-body]"),j=c.querySelector("[data-feature-sheet-page]"),I=j?.querySelector("header"),C=c.querySelector("[data-feature-sheet-peek]");if(!_||!j||!I||!C)return;let U=[],a1=()=>!q&&!U.length&&c.hasAttribute("data-feature-sheet-full"),t1=H=>{let O=k.findIndex(o1=>o1.dataset.featureSheetOpen===c.dataset.featureSheetCurrent);return O<0?void 0:k[O+H]},V=H=>{if(!a1())return!1;let O=t1(H);return!O||!i4(c,O)?!1:(_.scrollTop=0,o0()||_.firstElementChild?.animate([{opacity:.35,transform:`translateX(${H*36}px)`},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"}),!0)},x,Q,F=0,R=0,v1=()=>{for(let H of U)H.cancel();U=[],x=void 0,Q=void 0,F=0,j.style.removeProperty("transform"),C.style.removeProperty("transform"),C.hidden=!0,C.replaceChildren()},L=(H,O)=>{H.style.transform=`translateX(${O}px)`},S=H=>{if(x=void 0,!F){v1();return}let O=H?Q:void 0,o1=()=>{O&&c.open&&!q&&(i4(c,O),_.scrollTop=0),v1()};if(o0()){o1();return}let y=O?Math.sign(F)*j.clientWidth:0,T=(N,K,c1)=>N.animate([{transform:`translateX(${K}px)`},{transform:`translateX(${c1}px)`}],{duration:210,easing:"cubic-bezier(.2, .75, .3, 1)",fill:"both"});U=[T(j,F,y),T(C,F+R,y+R)],U[0].onfinish=o1},P="pre, table, video, [data-media-view], button, summary, [data-feature-sheet-grabber]";c.addEventListener("touchstart",H=>{if(x=void 0,!a1()||H.touches.length!==1||!(H.target instanceof Element)||H.target.closest(P))return;let O=H.touches[0];x={id:O.identifier,x:O.clientX,y:O.clientY,horizontal:!1}},{signal:a,passive:!0}),c.addEventListener("touchmove",H=>{if(!x||!a1())return;let O=[...H.touches].find(c1=>c1.identifier===x?.id);if(!O||H.touches.length!==1){v1();return}let o1=O.clientX-x.x,y=O.clientY-x.y;if(!x.horizontal){if(Math.max(Math.abs(o1),Math.abs(y))<8)return;if(Math.abs(o1)<=Math.abs(y)*1.5){x=void 0;return}x.horizontal=!0}H.cancelable&&H.preventDefault();let T=o1<0?1:-1,N=t1(T);if(N!==Q&&(Q=N,C.hidden=!0,N)){let c1=document.getElementById(`feature-sheet-content-${N.dataset.featureSheetOpen}`);if(c1 instanceof HTMLTemplateElement){let E=I.cloneNode(!0),B=E.querySelector("h2");B&&(B.removeAttribute("id"),B.removeAttribute("aria-live"),B.textContent=N.textContent),E.querySelector("[autofocus]")?.removeAttribute("autofocus");let Y=document.createElement("div");Y.className="feature-sheet__body",Y.append(c1.content.cloneNode(!0)),C.replaceChildren(E,Y),i0(C),C.hidden=!1}}let K=j.clientWidth;F=N?Math.sign(o1)*Math.min(Math.abs(o1),K):o1*.18,R=T*K,L(j,F),L(C,F+R)},{signal:a,passive:!1}),c.addEventListener("touchend",H=>{!x||![...H.changedTouches].some(O=>O.identifier===x?.id)||(x.horizontal&&H.cancelable&&H.preventDefault(),S(!!Q&&Math.abs(F)>=55))},{signal:a}),c.addEventListener("touchcancel",()=>{x&&S(!1)},{signal:a,passive:!0}),c.addEventListener("keydown",H=>{H.key!=="ArrowLeft"&&H.key!=="ArrowRight"||H.target instanceof Element&&H.target.closest("video, pre, table")||V(H.key==="ArrowRight"?1:-1)&&H.preventDefault()},{signal:a}),c.addEventListener("close",()=>{v1(),q?.cancel(),q=void 0,delete c.dataset.closing,z.set(h),r.style.removeProperty("--feature-sheet-lift")},{signal:a}),a.addEventListener("abort",()=>{v1(),q?.cancel(),z.stop(),r.style.removeProperty("--feature-sheet-lift")},{once:!0});let J=document.querySelector("[data-feature-sheet-initial]");J&&G7(J)}function R2(){O2?.();let a=new AbortController;O2=()=>a.abort();let c=L=>document.cookie.split(";").some(S=>S.trim()===`catalog-health-${L}=off`);for(let L of document.querySelectorAll("[data-health-signal]")){let S=L.dataset.healthSignal??"";L.checked=!c(S),L.addEventListener("change",()=>{document.cookie=`catalog-health-${S}=off; Max-Age=${L.checked?0:31536e3}; Path=/; SameSite=Lax; Secure`},{signal:a.signal})}let s=document.querySelector("[data-health-view-url]")?.dataset.healthViewUrl;if(s&&!c("views")){let L=`catalog-health-view:${s}`,S=new Date().toISOString().slice(0,10);try{sessionStorage.getItem(L)!==S&&(sessionStorage.setItem(L,S),fetch(s,{method:"POST",keepalive:!0}).then(P=>{P.ok||sessionStorage.removeItem(L)}).catch(()=>sessionStorage.removeItem(L)))}catch{}}let h=document.querySelector("[data-feedback-rating]"),i=h?.querySelector('input[type="range"]'),n=h?.querySelector("[data-feedback-rating-value]");if(h&&i&&n){let L=h.querySelectorAll("[data-preview-star]"),S=()=>{let J=i.valueAsNumber;L.forEach((H,O)=>{H.dataset.fill=J>=O+1?"full":J>=O+.5?"half":"empty"}),n.textContent=`${J} / 5`,i.setAttribute("aria-valuetext",`${J} out of 5 stars`)};S(),i.addEventListener("input",S,{signal:a.signal});let P=J=>{let H=i.getBoundingClientRect(),O=(J.clientX-H.left)/H.width,o1=Math.min(10,Math.max(1,Math.ceil(O*10)));i.valueAsNumber=o1/2,S()};i.addEventListener("pointerdown",J=>{!J.isPrimary||J.button!==0||(J.preventDefault(),i.focus({preventScroll:!0}),i.setPointerCapture(J.pointerId),P(J))},{signal:a.signal}),i.addEventListener("pointermove",J=>{i.hasPointerCapture(J.pointerId)&&P(J)},{signal:a.signal})}let r=document.querySelector("[data-feedback-confirmation]"),m=r?.querySelector("[data-confirmation-title]"),p=r?.querySelector("[data-confirmation-copy]"),z=r?.querySelector("[data-confirmation-identity]"),f=r?.querySelector("[data-confirmation-accept]");if(r&&m&&p&&z&&f){let L;r.addEventListener("close",()=>{let S=L;L=void 0;let P=S?.querySelector('input[name="confirm"]');S&&P&&r.returnValue==="yes"&&(P.value="yes",S.requestSubmit(),P.value="")},{signal:a.signal});for(let S of document.querySelectorAll("[data-feedback-action]")){let P=S.querySelector('button[type="submit"]'),J=S.querySelector('input[name="confirm"]');if(!P||!J)continue;let H=S.querySelector("textarea"),O=S.dataset.feedbackAction==="edit",o1=S.querySelector('input[name="rating"]'),y=o1?.value,T=H?.defaultValue,N=S.querySelector("[data-feedback-validation]"),K=()=>{let c1=H?.value.trim()??"",E=!!(H&&c1&&i5(c1));P.disabled=!!(H&&(!c1||c1.length>2e3||E||O&&c1===T&&o1?.value===y)),N&&(N.textContent=E?"Please remove profanity before posting.":"")};K(),H?.addEventListener("input",K,{signal:a.signal}),o1?.addEventListener("input",K,{signal:a.signal}),S.addEventListener("submit",c1=>{if(P.disabled){c1.preventDefault();return}if(J.value==="yes"){P.disabled=!0,S.setAttribute("aria-busy","true");return}c1.preventDefault();let E=S.dataset.feedbackAction==="clear-samples",B=E||S.dataset.feedbackAction==="delete";m.textContent=E?"Remove sample reviews?":B?"Delete your review?":O?"Save your edit?":"Publish your review?",p.textContent=E?"This removes the generated reviews and their votes from this library.":B?"Your review will be removed from the catalog.":O?"You can edit this review once. You can still delete it after saving.":"Your avatar, display name, username and Discord ID will be visible to people who can view the catalog.",z.hidden=B||O,f.textContent=E?"Remove samples":B?"Delete review":O?"Save edit":"Publish review",f.classList.toggle("feedback-confirmation__danger",B),L=S,r.returnValue="cancel",r.showModal()},{signal:a.signal})}}o5(a.signal),m5(a.signal);let w=document.querySelector("[data-review-setting]");if(w){let L=document.documentElement;w.checked=L.dataset.catalogReviews!=="off",w.addEventListener("change",()=>{let S=w.checked?"on":"off";F1("catalog-reviews",S,"on"),L.dataset.catalogReviews=S},{signal:a.signal})}let M=document.querySelector("[data-review-filters]");if(M){let L=M.querySelectorAll("[data-review-filter]"),S=document.querySelectorAll("[data-review-list]"),P=document.querySelector("[data-all-reviews]");M.hidden=!1;for(let J of L)J.addEventListener("click",()=>{for(let H of L)H.setAttribute("aria-pressed",String(H===J));for(let H of S)H.hidden=H.dataset.reviewList!==J.dataset.reviewFilter;if(P){let H=new URL(P.href);J.dataset.reviewFilter==="popular"?H.searchParams.set("review_sort","popular"):H.searchParams.delete("review_sort"),P.href=H.href}},{signal:a.signal})}let d=document.querySelector("[data-surprise-notice], [data-feedback-notice]");if(d){let L=new URL(location.href);L.searchParams.delete(d.hasAttribute("data-feedback-notice")?"feedback_result":"surprise"),history.replaceState(history.state,"",L);let S=d.querySelector("[data-dismiss-surprise], [data-dismiss-notice]"),P=!1,J=()=>{if(P)return;if(P=!0,o0()){d.remove();return}d.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>d.remove(),()=>d.remove())};S&&(S.hidden=!1,S.addEventListener("click",J,{signal:a.signal}));let H=window.setTimeout(()=>{d.matches(":focus-within")||J()},9e3);a.signal.addEventListener("abort",()=>window.clearTimeout(H),{once:!0})}i0(),za(a.signal),g4(document),ga(a.signal),va(a.signal),g2(),T7(),aa(),ca();let u=document.getElementById("catalog-filters"),q=document.getElementById("open-catalog-filters"),g=document.getElementById("close-catalog-filters"),k=document.querySelector("[data-catalog-controls]");if(u&&q instanceof HTMLButtonElement&&g instanceof HTMLButtonElement&&k){let L=()=>u.style.setProperty("--filters-top",`${Math.round(k.getBoundingClientRect().bottom)}px`),S=[q,...document.querySelectorAll("[data-open-filters]")],P=()=>{for(let B of S)B.setAttribute("aria-expanded",String(!u.hidden))},J=[],H=q,O=document.documentElement,o1=0,y=B=>{H=B;for(let X=u;X.parentElement&&X!==document.body;X=X.parentElement)for(let e1 of X.parentElement.children)!(e1 instanceof HTMLElement)||e1===X||e1.inert||e1.matches(".filter-backdrop, script")||(e1.inert=!0,J.push(e1));o1=window.scrollY,O.style.setProperty("--catalog-filters-scroll-top",`-${o1}px`),O.setAttribute("data-catalog-filters-open",""),L(),u.hidden=!1,P();let Y=u.querySelector("#catalog-filter-title");Y&&(Y.tabIndex=-1,Y.focus({preventScroll:!0}))},T=(B=!0)=>{if(!u.hidden){u.hidden=!0,O.removeAttribute("data-catalog-filters-open"),O.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:o1,behavior:"instant"}),P();for(let Y of J.splice(0))Y.inert=!1;B&&H.focus({preventScroll:!0})}};l4=()=>T(!1),a.signal.addEventListener("abort",()=>{T(!1),l4=void 0},{once:!0});let N=B=>u.hidden?y(B):T();u.hidden=!0,P();let K=-1/0;L7(q,B=>{B!==-1||!u.hidden||(K=performance.now(),y(q))},{signal:a.signal});let c1=u.querySelector("[data-filter-swipe-handle]");c1&&L7(c1,B=>{B===1&&T()},{signal:a.signal}),q.addEventListener("click",B=>{(B.detail===0||performance.now()-K>400)&&N(q)},{signal:a.signal});for(let B of S.slice(1))B.addEventListener("click",()=>N(B),{signal:a.signal});g.addEventListener("click",()=>T(),{signal:a.signal}),document.addEventListener("keydown",B=>{if(!u.hidden){if(B.key==="Escape")B.preventDefault(),T();else if(B.key==="Tab"){let Y=[...u.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(g1=>g1.getClientRects().length&&(!(g1 instanceof HTMLInputElement)||g1.type!=="radio"||g1.checked)),X=Y[0],e1=Y.at(-1),n1=document.activeElement;X&&e1&&(B.shiftKey&&(n1===X||!(n1 instanceof HTMLElement&&Y.includes(n1)))||!B.shiftKey&&n1===e1)&&(B.preventDefault(),(B.shiftKey?e1:X).focus())}}},{signal:a.signal}),document.addEventListener("pointerdown",B=>{u.hidden||!(B.target instanceof Element)||B.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||T()},{signal:a.signal});let E=()=>{u.hidden||requestAnimationFrame(L)};addEventListener("scroll",E,{passive:!0,signal:a.signal}),addEventListener("resize",E,{signal:a.signal}),new ResizeObserver(E).observe(k)}let _=document.querySelector("[data-catalog-controls]");if(_){let L=()=>{_.hasAttribute("data-compact")||(_.style.minHeight="",_.style.minHeight=`${Math.ceil(_.getBoundingClientRect().height)}px`)};L();let S=_.querySelector("[data-filter-count]"),P=_.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;S&&(S.textContent=String(P),S.hidden=P===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",P?`Filters, ${P} active`:"Filters"));let J=_.querySelector(".catalog-controls__chips"),H=new ResizeObserver(L);J&&H.observe(J),a.signal.addEventListener("abort",()=>H.disconnect());let O=()=>[..._.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],o1=(e1,n1)=>{let g1=o0()?void 0:new Map(O().map(d1=>[d1,d1.getBoundingClientRect()]));if(e1(),!g1)return;let V1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[d1,Y1]of g1){let p1=d1.getBoundingClientRect();if(d1.classList.contains("catalog-controls__chips")){p1.width&&d1.animate([{opacity:0,transform:`translateY(${n1?-6:6}px)`},{opacity:1,transform:"none"}],V1);continue}Y1.width&&p1.width&&Math.abs(Y1.width-p1.width)>1&&d1.animate([{width:`${Y1.width}px`,flexBasis:`${Y1.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${p1.width}px`,flexBasis:`${p1.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],V1)}if(n1)for(let d1 of _.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))d1.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},y=e1=>{e1!==_.hasAttribute("data-compact")&&o1(()=>{_.toggleAttribute("data-compact",e1),e1||_.removeAttribute("data-search-open")},!e1)},T=e1=>{e1!==_.hasAttribute("data-search-open")&&o1(()=>_.toggleAttribute("data-search-open",e1),e1)},N=_.querySelector(".catalog-search"),K=N?.querySelector('input[type="search"]'),c1=!1,E=()=>{let e1=getComputedStyle(_);if(e1.position!=="sticky")return!1;let n1=parseFloat(e1.top)||0;return _.getBoundingClientRect().top<=n1+1},B=()=>{if(K&&document.activeElement===K||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let e1=c1&&E();e1&&L(),y(e1)},Y=Y3({threshold:24},e1=>{c1=e1,B()}),X=0;addEventListener("scroll",()=>{X||(X=requestAnimationFrame(()=>{X=0,_.hasAttribute("data-compact")!==(c1&&E())&&B()}))},{passive:!0,signal:a.signal}),a.signal.addEventListener("abort",Y),N?.addEventListener("click",()=>{!_.hasAttribute("data-compact")||_.hasAttribute("data-search-open")||(T(!0),K?.focus({preventScroll:!0}))},{signal:a.signal}),K?.addEventListener("blur",()=>{K.value||T(!1),requestAnimationFrame(B)},{signal:a.signal})}let j=document.querySelector("#catalog-search-input"),I=document.getElementById("catalog-suggestions");if(j&&I){let L=new URL(location.href);L.searchParams.set("autocomplete","1");let S,P,J,H=[],O=-1;j.setAttribute("role","combobox"),j.setAttribute("aria-autocomplete","list"),j.setAttribute("aria-controls",I.id),j.setAttribute("aria-expanded","false");let o1=()=>{I.hidden=!0,O=-1,j.setAttribute("aria-expanded","false"),j.removeAttribute("aria-activedescendant")},y=Y=>{O=(Y+H.length)%H.length,H.forEach((e1,n1)=>e1.parentElement?.setAttribute("aria-selected",String(n1===O)));let X=H[O].parentElement;X&&(j.setAttribute("aria-activedescendant",X.id),X.scrollIntoView({block:"nearest"}))},T=Y=>{if(!Y.length)return o1();I.replaceChildren(),H=Y.map((X,e1)=>{let n1=document.createElement("li");n1.id=`catalog-option-${e1}`,n1.setAttribute("role","option"),n1.setAttribute("aria-selected","false");let g1=document.createElement("a");g1.href=X.href,g1.className="button",g1.tabIndex=-1;let V1=document.createElement("span");V1.className="suggestion-avatar",V1.setAttribute("aria-hidden","true");let d1=document.createElement("span");if(d1.dataset.icon="github",V1.append(d1),X.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let S1=document.createElement("img");S1.alt="",S1.decoding="async",S1.referrerPolicy="no-referrer",S1.addEventListener("error",()=>S1.remove(),{once:!0}),S1.src=X.avatar,V1.append(S1)}let Y1=document.createElement("span");Y1.className="suggestion-text";let p1=document.createElement("span");p1.className="suggestion-heading";let j0=document.createElement("strong");if(j0.textContent=X.name,p1.append(j0),X.lang){let S1=document.createElement("span");S1.className="language-pill suggestion-language",S1.textContent=X.lang;let b0=J3(X.lang);b0&&S1.style.setProperty("--language-color",b0),p1.append(S1)}for(let[S1,b0]of[["fork","Fork"],["addon","Add-on"]]){if(!X[S1])continue;let E0=document.createElement("span");E0.className=`kind-badge kind-badge--${S1}`,E0.textContent=b0,p1.append(E0)}let N0=document.createElement("small");return N0.textContent=X.repo,Y1.append(p1,N0),g1.append(V1,Y1),n1.append(g1),I.append(n1),g1}),O=-1,i0(I),I.hidden=!1,j.setAttribute("aria-expanded","true"),j.removeAttribute("aria-activedescendant")},N=()=>{clearTimeout(J),J=void 0,P?.abort(),P=void 0},K=async Y=>{J=void 0;let X=new AbortController;P=X,L.searchParams.set("q",Y);try{let e1=await fetch(L,{signal:X.signal});if(!e1.ok)return;let n1=await e1.json();if(X.signal.aborted)return;S={query:Y,matches:n1},T(n1)}catch{}finally{P===X&&(P=void 0)}},c1=(Y=0)=>{N(),o1();let X=j.value.trim();if(!(X.length<2)){if(S?.query===X){T(S.matches);return}Y?J=window.setTimeout(()=>{K(X)},Y):K(X)}},E=()=>{N(),o1()},B={signal:a.signal};a.signal.addEventListener("abort",N,{once:!0}),j.addEventListener("input",Y=>{Y instanceof InputEvent&&Y.isComposing?E():c1(90)},B),j.addEventListener("focus",()=>c1(),B),j.addEventListener("blur",E,B),I.addEventListener("mousedown",Y=>Y.preventDefault(),B),j.addEventListener("keydown",Y=>{if(Y.key==="Escape"&&(!I.hidden||J!==void 0||P))Y.preventDefault(),E();else if(Y.key==="ArrowDown"||Y.key==="ArrowUp"){if(I.hidden&&J===void 0&&!P&&c1(),I.hidden||!H.length)return;Y.preventDefault(),y(Y.key==="ArrowDown"?O+1:O<0?H.length-1:O-1)}else Y.key==="Enter"&&!I.hidden&&O>=0&&(Y.preventDefault(),H[O].click(),o1())},B),I.addEventListener("click",E,B)}for(let L of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let S=L.dataset.healthSetting?`health-${L.dataset.healthSetting}`:`card-${L.dataset.cardSetting}`,P=`catalog-${S}`,J=`data-${S}`,H=L.dataset.healthDefault??L.dataset.cardDefault??"on";try{L.checked=(localStorage.getItem(P)??H)==="on"}catch{}L.addEventListener("change",()=>{let O=L.checked?"on":"off";F1(P,O,H),O===H?document.documentElement.removeAttribute(J):document.documentElement.setAttribute(J,O),S==="card-banner"&&(v1(),X3(C)),S==="card-banner-theme"&&X3(C)},{signal:a.signal})}let C=document.documentElement,U=document.querySelector("[data-news-teaser-toggle]");if(U){let L=()=>{let S=C.dataset.newsTeaser==="collapsed";U.setAttribute("aria-expanded",String(!S));let P=S?"Expand recent releases":"Collapse recent releases";U.setAttribute("aria-label",P),U.title=P};L(),U.addEventListener("click",()=>{let P=C.dataset.newsTeaser==="collapsed"?"on":"collapsed";F1("catalog-news-teaser",P,"on"),P==="collapsed"?C.dataset.newsTeaser="collapsed":delete C.dataset.newsTeaser,L()},{signal:a.signal})}let a1=document.querySelector("[data-news-teaser-hide]");a1&&a1.addEventListener("click",()=>{F1("catalog-news-teaser","off","on"),C.dataset.newsTeaser="off"},{signal:a.signal});let t1=document.querySelector("#catalog-news-teaser-show");if(t1){try{t1.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}t1.addEventListener("change",()=>{t1.checked?(F1("catalog-news-teaser","on","on"),delete C.dataset.newsTeaser):(F1("catalog-news-teaser","off","on"),C.dataset.newsTeaser="off")},{signal:a.signal})}let V=document.querySelector("#catalog-card-review-style");V&&(V.value=C.dataset.cardReviewStyle??"compact",V.addEventListener("change",()=>{let L=V.value;F1("catalog-card-review-style",L,"compact"),L==="compact"?delete C.dataset.cardReviewStyle:C.dataset.cardReviewStyle=L},{signal:a.signal}));let x=document.querySelector("#catalog-health-score-style");x&&(x.value=C.dataset.healthScoreStyle==="minimal"?"minimal":"round",x.addEventListener("change",()=>{let L=x.value;F1("catalog-health-score-style",L,"round"),L==="minimal"?C.dataset.healthScoreStyle=L:delete C.dataset.healthScoreStyle},{signal:a.signal}));let Q=document.querySelector("#catalog-banner-size");Q&&(Q.value=C.dataset.bannerSize??"medium",Q.addEventListener("change",()=>{let L=Q.value;F1("catalog-banner-size",L,"medium"),L==="medium"?delete C.dataset.bannerSize:C.dataset.bannerSize=L},{signal:a.signal}));let F=document.querySelector("[data-card-preview-toggle]");if(F){let L=()=>F.setAttribute("aria-expanded",String(C.dataset.cardPreview!=="collapsed"));L(),F.addEventListener("click",()=>{let S=C.dataset.cardPreview!=="collapsed";S?C.dataset.cardPreview="collapsed":delete C.dataset.cardPreview,F1("catalog-card-preview",S?"collapsed":"open","open"),L()},{signal:a.signal})}let R=()=>{let L=document.getElementById("banner-theme-setting");if(!L)return!1;let S=document.querySelector(".card-preview"),P=S&&getComputedStyle(S).position==="sticky"?S.getBoundingClientRect().height:0,J=innerHeight-P,H=L.getBoundingClientRect();return scrollTo({top:scrollY+H.top-P-Math.max(16,(J-H.height)/2),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),L.classList.remove("setting-row--highlight"),L.offsetWidth,L.classList.add("setting-row--highlight"),L.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>R(),60),document.addEventListener("click",L=>{L.target instanceof Element&&L.target.closest(".banner-adapted")&&(L.preventDefault(),L.stopPropagation(),R()||location.assign(`${S0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:a.signal});let v1=()=>{if(C.dataset.cardBanner!=="off")for(let L of document.querySelectorAll("template[data-card-banner]")){let S=L.content.firstElementChild?.cloneNode(!0),P=S instanceof HTMLElement?S.querySelector("img"):null;!(S instanceof HTMLElement)||!P||(P.addEventListener("error",()=>S.remove(),{once:!0}),L.replaceWith(S))}};v1(),X3(C);for(let L of document.querySelectorAll(".repo-avatar")){let S=()=>{L.hidden=!0,L.parentElement?.classList.remove("has-avatar")};L.addEventListener("error",S,{once:!0}),L.complete&&!L.naturalWidth&&S()}}var j7=a=>a.dataset.catalogDestination??a.getAttribute("aria-label")??void 0;function A7(a,c,s=!1){if(!t0)return;let h=t0.querySelector(a),i=c.querySelector(`.catalog-floating-navigation ${a}`),n=h?P1.get(h):void 0;if(h&&i&&n&&h.hasAttribute("data-navbar-rows")===i.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===i.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===i.hasAttribute("data-navbar-collapsible")){i0(i),Y2.set(h,i.cloneNode(!0)),v4(i),u2(i),z4(i);let m=i.querySelector("[data-scroll-top]");m&&(m.hidden=!e4),n.update(i,{key:j7});return}h&&(n?.destroy(),P1.delete(h),h.remove()),i&&(s?t0.prepend(i):t0.append(i),i0(i),g4(t0))}function y7(a){A7("[data-filter-strip]",a,!0),A7("[data-catalog-navbar]:not([data-filter-strip])",a),n4(v2())}var F0,V7,k7=new Map,S0=(document.body.dataset.catalogBase||"/discord/libraries").replace(/\/+$/,""),ba=a=>{let c=a.replace(/\/+$/,"")||"/";return c!==S0&&!c.startsWith(`${S0}/`)?!1:!c.startsWith(`${S0}/assets/`)&&c!==`${S0}/summary.json`};function N7(a){return new DOMParser().parseFromString(a,"text/html")}async function wa(a){let c=[...a.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(r=>r.getAttribute("href")).filter(r=>!!r),s=new Set(c),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],i=new Set(h.map(r=>r.getAttribute("href")??"")),n=[];for(let r of c){if(i.has(r))continue;let m=document.createElement("link");m.rel="stylesheet",m.href=r,m.setAttribute("data-page-style",""),n.push(new Promise(p=>{m.addEventListener("load",()=>p(),{once:!0}),m.addEventListener("error",()=>p(),{once:!0})})),document.head.append(m)}return n.length&&await Promise.all(n),()=>{for(let r of h){let m=r.getAttribute("href")??"";s.has(m)||r.remove()}}}var Ma=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],Z7=a=>{let c=(a.dataset.detailContent??"").split("-").pop()??"";return Ma.indexOf(["pulls","commits","stars","changes"].includes(c)?"issues":c)};function fa(a,c){let s=Z7(a),h=Z7(c);o0()||(c.style.setProperty("--tab-shift",s<0||h<0||s===h?"0px":h>s?"18px":"-18px"),c.classList.add("catalog-tab-in"),c.addEventListener("animationend",()=>c.classList.remove("catalog-tab-in"),{once:!0})),a.replaceWith(c)}function O7(a){let c=a.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),s=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";c&&s.includes(c)&&localStorage.setItem(h,c);let i=localStorage.getItem(h);if(!i||!s.includes(i))return;for(let n of a.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let r=new URL(n.getAttribute("href")??"",location.href),m=r.pathname.match(/^(.*\/library\/(?:\d+|[^/]+\/[^/]+))(?:\/[^/]+)?$/);m?r.pathname=`${m[1]}/${i}`:r.searchParams.set("tab",i),n.setAttribute("href",r.pathname+r.search+r.hash)}}catch{}}function W7(a){let c=document.querySelector("main"),s=a.querySelector("main");if(!c||!s)return!1;O7(a);let h=c.querySelector("[data-detail-content]"),i=s.querySelector("[data-detail-content]"),n=!!(h&&i&&h.dataset.detailContent===i.dataset.detailContent),r=c.querySelector(".library-page[data-library]"),m=s.querySelector(".library-page[data-library]");if(!n&&h&&i&&r&&m&&r.dataset.library===m.dataset.library)return fa(h,i),document.title=a.title,y7(a),R2(),G2(!0),!0;if(n&&h&&i){$3()||i.classList.add("catalog-swapped"),h.replaceWith(i),c.querySelector("[data-scan-status]")?.remove();let p=s.querySelector("[data-scan-status]");p&&i.before(p),i0(i),T7(i),g4(i),(i.dataset.detailContent?.startsWith("settings")||i.querySelector("#review-list, [data-review-prompt]"))&&R2()}else O2?.(),O2=void 0,$3()||s.classList.add("catalog-swapped"),c.replaceWith(s),R2();return document.title=a.title,document.body.toggleAttribute("data-catalog-busy",a.body.hasAttribute("data-catalog-busy")),y7(a),g2(),G2(!0),n}function u4(){clearTimeout(V7),document.body.hasAttribute("data-catalog-busy")&&(V7=window.setTimeout(Ca,2500))}async function Ca(){let a=location.href;try{let c=await fetch(a,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(c.ok&&location.href===a&&!F0){let s=N7(await c.text());!s.body.hasAttribute("data-catalog-busy")&&location.href===a&&!F0&&W7(s)}}catch{}finally{u4()}}function xa(a){let c=a?document.getElementById(decodeURIComponent(a.slice(1))):null;if(!c)return!1;let s=c.closest("details");return s&&(s.open=!0),c.scrollIntoView(),!0}async function p4(a,c,s){l4?.(),F0?.abort();let h=new AbortController;F0=h;let i=document.querySelector("main");i?.setAttribute("aria-busy","true");try{let n=await fetch(a,{method:s?"POST":"GET",body:s,signal:h.signal,cache:"no-store"});if(!n.ok)throw new Error("Catalog request failed.");let r=N7(await n.text());if(h.signal.aborted)return;if(!r.querySelector("main")||!r.querySelector(".catalog-floating-navigation"))throw new Error("Catalog response was incomplete.");let m=await wa(r);if(h.signal.aborted)return;let p=d=>(new URL(d).pathname.replace(/\/+$/,"")||"/")===S0,z=ma()&&p(location.href)&&p(a.href)?scrollY:null;if(c==="push"){k7.set(location.href,scrollY);let d=new URL(n.url);d.hash=a.hash,d.href!==location.href&&history.pushState({catalogVisit:!0},"",d)}let f=()=>{let d=W7(r);if(m(),c==="pop")scrollTo(0,k7.get(location.href)??0);else if(!xa(location.hash)&&!s)if(z!==null)scrollTo(0,z);else if(d){let u=document.querySelector("[data-detail-content]");u&&u.getBoundingClientRect().top<0&&u.scrollIntoView({block:"start"})}else{scrollTo(0,0);let u=document.querySelector("main h1");u?.setAttribute("tabindex","-1"),u?.focus({preventScroll:!0})}},w=document.querySelector(".library-page[data-library]")?.dataset.library,M=w!==void 0&&w===r.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,M)f();else{let d=t0?.querySelector(".site-navbar"),u=d&&M7(Y2.get(d)??d),q=r.querySelector(".catalog-floating-navigation .site-navbar"),g=q&&M7(q);u&&g&&u[0]===g[0]&&u[1]!==g[1]&&(document.documentElement.dataset.navDirection=g[1]>u[1]?"forward":"back"),await t4(f)}}catch{if(!h.signal.aborted)if(!s)location.assign(a);else{let n=document.createElement("p");n.className="status",n.setAttribute("role","alert"),n.textContent="Could not start the GitHub refresh. Try again in a moment.",i?.prepend(n)}}finally{F0===h&&(F0=void 0,i?.removeAttribute("aria-busy"),u4())}}document.addEventListener("click",a=>{let c=a.target instanceof Element?a.target:null;if(!c)return;let s=c.closest("[data-widget-embed]");if(s){let m=s.dataset.widgetEmbed,p=s.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(m&&p){let z=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&F7.matches,f=document.createElement("iframe");f.src=`https://discord.com/widget?id=${encodeURIComponent(m)}&theme=${z?"dark":"light"}`,f.title="Discord server widget",f.width="100%",f.height="420",f.setAttribute("allowtransparency","true"),f.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),p.replaceChildren(f),p.hidden=!1,s.remove()}return}let h=c.closest("[data-media-view]");if(h){a.preventDefault(),a.stopPropagation();let m=document.querySelector("[data-media-lightbox]");if(m&&!m.open){let p=h.dataset.mediaGroup,z=p?[...document.querySelectorAll(`[data-media-view][data-media-group="${CSS.escape(p)}"]`)]:[h],f=Math.max(0,z.indexOf(h)),w=1,M=0,d=0,u=null,q=0,g=0,k=0,_=0,j=m.querySelector("[data-lightbox-stage]"),I=m.querySelector("[data-lightbox-img]"),C=m.querySelector("[data-lightbox-caption]"),U=m.querySelector("[data-lightbox-count]"),a1=m.querySelector("[data-lightbox-open]"),t1=m.querySelector('[data-lightbox-step="-1"]'),V=m.querySelector('[data-lightbox-step="1"]'),x=m.querySelector('[data-lightbox-zoom="out"]'),Q=m.querySelector('[data-lightbox-zoom="in"]'),F=m.querySelector('[data-lightbox-zoom="reset"]'),R=m.querySelector('[data-lightbox-zoom="reset-btn"]'),v1=(E=!1)=>{if(w<=1)M=0,d=0;else if(j&&I){let B=Math.max(0,(I.offsetWidth*w-j.clientWidth)/2+40),Y=Math.max(0,(I.offsetHeight*w-j.clientHeight)/2+40);M=Math.min(B,Math.max(-B,M)),d=Math.min(Y,Math.max(-Y,d))}I&&(I.dataset.animate=E?"1":"",I.style.transform=w===1&&M===0&&d===0?"":`translate3d(${M}px, ${d}px, 0) scale(${w})`,I.dataset.zoomed=w>1?"1":""),F&&(F.textContent=`${Math.round(w*100)}%`),x&&(x.disabled=w<=1),Q&&(Q.disabled=w>=4),R&&(R.disabled=w===1&&M===0&&d===0)},L=(E,B=!1)=>{w=Math.min(4,Math.max(1,Math.round(E*4)/4)),v1(B)},S=(E=!1)=>{w=1,M=0,d=0,v1(E)},P=z.map(E=>{let B=new Image;return B.decoding="async",B.src=E.dataset.mediaSrc||"",B}),J=0,H=E=>{f=(E+z.length)%z.length;let B=z[f],Y=B.dataset.mediaSrc||"",X=B.dataset.mediaAlt||"",e1=B.dataset.mediaCaption||X;C&&(C.textContent=e1),a1&&(a1.href=Y);let n1=z.length>1;if(U&&(U.textContent=`${f+1} / ${z.length}`,U.hidden=!n1),t1&&(t1.hidden=!n1),V&&(V.hidden=!n1),S(!1),I){let g1=++J;if(I.alt=X,I.getAttribute("src")!==Y){I.dataset.loading="1";let V1=()=>{g1===J&&(I.dataset.loading="")};I.addEventListener("load",V1,{once:!0}),I.addEventListener("error",V1,{once:!0}),I.src=Y,I.complete&&I.naturalWidth>0&&V1()}}},O=E=>{let B=E.target instanceof Element?E.target.closest("[data-lightbox-step]"):null;if(B){E.preventDefault(),E.stopPropagation(),H(f+Number(B.dataset.lightboxStep||0));return}let Y=E.target instanceof Element?E.target.closest("[data-lightbox-zoom]"):null;if(!Y)return;E.preventDefault(),E.stopPropagation();let X=Y.dataset.lightboxZoom;X==="in"?L(w+.5,!0):X==="out"?L(w-.5,!0):S(!0)},o1=E=>{E.key==="+"||E.key==="="?(E.preventDefault(),L(w+.5,!0)):E.key==="-"||E.key==="_"?(E.preventDefault(),L(w-.5,!0)):E.key==="0"?(E.preventDefault(),S(!0)):z.length>1&&E.key==="ArrowLeft"?(E.preventDefault(),H(f-1)):z.length>1&&E.key==="ArrowRight"&&(E.preventDefault(),H(f+1))},y=E=>{E.preventDefault(),L(w+(E.deltaY<0?.25:-.25),!1)},T=()=>{w>1?S(!0):L(2,!0)},N=E=>{w<=1||E.button!==0||!I||(u=E.pointerId,q=E.clientX,g=E.clientY,k=M,_=d,I.dataset.dragging="1",I.setPointerCapture(E.pointerId))},K=E=>{u===E.pointerId&&(M=k+(E.clientX-q),d=_+(E.clientY-g),v1(!1))},c1=E=>{u===E.pointerId&&(u=null,I&&(I.dataset.dragging="",I.hasPointerCapture(E.pointerId)&&I.releasePointerCapture(E.pointerId)))};m.addEventListener("click",O),m.addEventListener("keydown",o1),j?.addEventListener("wheel",y,{passive:!1}),I?.addEventListener("dblclick",T),I?.addEventListener("pointerdown",N),I?.addEventListener("pointermove",K),I?.addEventListener("pointerup",c1),I?.addEventListener("pointercancel",c1),m.addEventListener("close",()=>{m.removeEventListener("click",O),m.removeEventListener("keydown",o1),j?.removeEventListener("wheel",y),I?.removeEventListener("dblclick",T),I?.removeEventListener("pointerdown",N),I?.removeEventListener("pointermove",K),I?.removeEventListener("pointerup",c1),I?.removeEventListener("pointercancel",c1)},{once:!0}),H(f),m.showModal()}return}let i=c.closest("[data-feature-sheet-open]");if(i&&a.button===0&&!a.metaKey&&!a.ctrlKey&&!a.altKey&&!a.shiftKey){a.preventDefault(),G7(i);return}let n=c.closest("[data-dialog-open]");if(n){let m=n.dataset.dialogOpen,p=m?document.getElementById(m):null;p instanceof HTMLDialogElement&&(p.addEventListener("close",()=>{for(let z of p.querySelectorAll("video"))z.pause()},{once:!0}),p.showModal());return}let r=c.closest("[data-dialog-close]");if(r){let m=r.closest("dialog");m instanceof HTMLDialogElement&&m.close();return}c instanceof HTMLDialogElement&&(c.classList.contains("feature-dialog")||c.classList.contains("media-lightbox"))&&c.close()});document.addEventListener("keydown",a=>{if(a.key!=="Enter"&&a.key!==" ")return;let c=a.target instanceof HTMLElement?a.target.closest("[data-media-view]"):null;!c||c.tagName==="BUTTON"||c.tagName==="A"||(a.preventDefault(),c.click())});document.addEventListener("click",a=>{if(a.defaultPrevented||a.button!==0||a.metaKey||a.ctrlKey||a.altKey||a.shiftKey)return;let c=a.target instanceof Element?a.target.closest("a[href]"):null;if(!c||c.target||c.hasAttribute("download"))return;let s=new URL(c.href);s.origin!==location.origin||!ba(s.pathname)||s.pathname===location.pathname&&s.search===location.search&&s.hash||(a.preventDefault(),s.href!==location.href&&p4(s,"push"))});document.addEventListener("change",a=>{let c=a.target;c instanceof HTMLSelectElement&&c.hasAttribute("data-submit-on-change")&&c.form?.requestSubmit()});document.addEventListener("submit",a=>{let c=a.target;if(!(c instanceof HTMLFormElement))return;let s=a.submitter instanceof HTMLButtonElement?a.submitter.value:"",h=c.method==="post"&&["discover","refresh-all","refresh-features","refresh"].includes(s);if(c.id!=="catalog-query"&&!c.hasAttribute("data-catalog-quick-filter")&&!h||(a.preventDefault(),h&&(F0||document.body.hasAttribute("data-catalog-busy"))))return;let i=new URLSearchParams;for(let[r,m]of new FormData(c,a.submitter))typeof m=="string"&&i.append(r,m);let n=new URL(c.getAttribute("action")||location.href,location.href);h||(n.search=i.toString()),p4(n,"push",h?i:void 0)});window.addEventListener("popstate",()=>{p4(new URL(location.href),"pop")});O7(document);R2();u4();function La(a,c){let s=a.getBoundingClientRect(),h=c.offsetWidth,i=Math.min(Math.max(8,s.left+s.width/2-h/2),innerWidth-h-8),n=s.bottom+12+c.offsetHeight<=innerHeight;c.style.left=`${i}px`,c.style.top=`${n?s.bottom+12:Math.max(8,s.top-12-c.offsetHeight)}px`,c.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,s.left+s.width/2-i),h-16)}px`),c.dataset.side=n?"below":"above"}function d4(a){for(let c of document.querySelectorAll(".health-peek:popover-open"))a instanceof Node&&(c.contains(a)||document.querySelector(`[popovertarget="${c.id}"]`)?.contains(a))||c.hidePopover()}document.addEventListener("pointerdown",a=>d4(a.target),!0);addEventListener("scroll",()=>d4(),{passive:!0,capture:!0});addEventListener("resize",()=>d4());document.addEventListener("toggle",a=>{let c=a.target;if(!(c instanceof HTMLElement)||!c.classList.contains("health-peek")||!c.matches(":popover-open"))return;let s=document.querySelector(`[popovertarget="${c.id}"]`);s&&La(s,c)},!0);var K7=matchMedia("(hover: hover) and (pointer: fine)"),W2=0;document.addEventListener("pointerover",a=>{if(!K7.matches)return;let c=a.target.closest("[data-health-peek]");c&&(clearTimeout(W2),W2=window.setTimeout(()=>{let s=document.getElementById(c.getAttribute("popovertarget")??"");s&&!s.matches(":popover-open")&&s.showPopover()},250))});document.addEventListener("pointerout",a=>{if(!K7.matches)return;let c=a.target.closest("[data-health-peek], .health-peek"),s=a.relatedTarget?.closest("[data-health-peek], .health-peek");!c||s||(clearTimeout(W2),W2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function z4(a=document){let c=a.querySelector("[data-whats-new-tour]");if(!c||c.dataset.bound)return;c.dataset.bound="1";let s=c.dataset.latest??"",h=c.querySelector("[data-tour-slides]"),i=c.querySelector("[data-tour-count]"),n=c.querySelector('[data-tour-step="-1"]'),r=c.querySelector('[data-tour-step="1"]'),m=h.children.length,p=0,z=0,f=()=>Math.min(m-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),w=()=>{i.textContent=`${p+1} of ${m}`,n.disabled=p===0,r.textContent=p===m-1?r.dataset.doneLabel:r.dataset.nextLabel},M=()=>{F1("catalog-whats-new-seen",s,""),c.hidden=!0,document.documentElement.removeAttribute("data-tour-showing")},d=k=>{let _=p+k;if(_>=m)return M();p=Math.max(0,_),w(),z=Date.now(),h.scrollTo({left:p*h.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},u=0;h.addEventListener("scroll",()=>{clearTimeout(u),u=window.setTimeout(()=>{Date.now()-z<700||(p=f(),c.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),w())},120)},{passive:!0}),n.addEventListener("click",()=>d(-1)),r.addEventListener("click",()=>d(1));for(let k of c.querySelectorAll("[data-tour-close], [data-tour-done]"))k.addEventListener("click",M);c.addEventListener("keydown",k=>{k.key==="Escape"?M():k.key==="ArrowRight"?d(1):k.key==="ArrowLeft"&&d(-1)});let q=()=>{i0(c),c.hidden=!1,document.documentElement.setAttribute("data-tour-showing",""),p=0,h.scrollTo({left:0}),w(),r.focus({preventScroll:!0})};c.addEventListener("tour:open",q);let g=!1;try{g=localStorage.getItem("catalog-whats-new-seen")===s}catch{g=!0}c.hasAttribute("data-autoshow")&&!g&&q()}z4();document.addEventListener("click",a=>{if(!a.target.closest("[data-tour-open]"))return;let c=document.querySelector("[data-whats-new-tour]");c&&(z4(c.parentElement??document),c.dispatchEvent(new Event("tour:open")))});

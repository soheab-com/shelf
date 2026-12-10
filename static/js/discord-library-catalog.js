var U8=new Set(["asshole","assholes","bastard","bastards","bitch","bitches","bitching","bullshit","cunt","cunts","fuck","fucked","fucker","fuckers","fucking","fucks","motherfucker","motherfuckers","motherfucking","shit","shits","shitting","shitty"]);function u5(a){return(a.normalize("NFKC").replace(/\p{Cf}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).some(h=>U8.has(h))}function p5(a){for(let M of document.querySelectorAll("[data-review-text]"))M.addEventListener("click",()=>{let{reviewEndpoint:f,reviewLibrary:b,reviewAuthor:p}=M.dataset;if(!f||!b||!p)return;let D=new URLSearchParams({action:"read",kind:"review",library:b,author:p});fetch(f,{method:"POST",body:D,keepalive:!0}).catch(()=>{})},{signal:a});let c=document.getElementById("review-list");if(!c)return;let s=document.querySelector("[data-review-vote-notice]"),h=s?.querySelector("[data-review-vote-title]"),i=s?.querySelector("[data-review-vote-copy]");if(s&&h&&i){let M,f=()=>{window.clearTimeout(M),s.hidden=!0};s.querySelector("[data-dismiss-review-vote]")?.addEventListener("click",f,{signal:a}),a.addEventListener("abort",f,{once:!0});for(let b of c.querySelectorAll("[data-review-vote-hint]"))b.addEventListener("click",()=>{f();let p=b.dataset.reviewVoteHint==="own";s.hidden=!1,h.textContent=p?"That\u2019s your review":"Sign in to vote",i.textContent=p?"You can vote on other people\u2019s reviews.":"Use your Discord account to like or dislike a review.",M=window.setTimeout(f,4500)},{signal:a})}let n=Array.from(c.querySelectorAll("[data-review-row]")),o=[...n].sort((M,f)=>(f.dataset.reviewPosted??"").localeCompare(M.dataset.reviewPosted??"")||M.id.localeCompare(f.id)),r=document.querySelectorAll("[data-review-order]"),g=document.querySelector("[data-review-vote-error]"),z=new URL(location.href).searchParams.get("review_sort")==="popular"?"popular":"latest";function d(){let M=z==="latest"?o:[...o].sort((f,b)=>Number(b.dataset.reviewLikes)-Number(f.dataset.reviewLikes)||Number(f.dataset.reviewDislikes)-Number(b.dataset.reviewDislikes));for(let[f,b]of M.entries()){let p=c?.children[f];if(p!==b){let D=b.contains(document.activeElement)?document.activeElement:null;c?.insertBefore(b,p??null),D instanceof HTMLElement&&D.focus({preventScroll:!0})}}}for(let M of r)M.addEventListener("click",f=>{if(!(f.button!==0||f.ctrlKey||f.metaKey||f.shiftKey||f.altKey)){f.preventDefault(),f.stopPropagation(),z=M.dataset.reviewOrder==="popular"?"popular":"latest";for(let b of r)b===M?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current");history.replaceState(history.state,"",M.href),d()}},{signal:a});for(let M of n){let u=function(){let P=b.likes+ +(p===1)-+(b.value===1),N=b.dislikes+ +(p===-1)-+(b.value===-1);M.dataset.reviewLikes=String(P),M.dataset.reviewDislikes=String(N);for(let I of f.querySelectorAll('button[name="vote"]')){let C=I.value==="1",U=C?P:N;I.setAttribute("aria-pressed",String(Number(I.value)===p)),I.setAttribute("aria-label",`${C?"Like":"Dislike"} review (${U})`);let t1=I.querySelector("[data-vote-count]");t1&&(t1.textContent=String(U))}z==="popular"&&d()},f=M.querySelector("[data-review-vote]");if(!f)continue;let b={likes:Number(M.dataset.reviewLikes),dislikes:Number(M.dataset.reviewDislikes),value:Number(f.dataset.reviewVote)},p=b.value,D=!1;async function y(P){if(!D){D=!0;try{for(;p!==b.value;){let N=new FormData(P);N.set("vote",String(p));let I=await fetch(P.getAttribute("action")??location.href,{method:"POST",body:N,headers:{Accept:"application/json"},redirect:"error"});if(!I.ok)throw new Error("Vote failed");b=await I.json(),a.aborted||u()}}catch{p=b.value,a.aborted||(u(),g&&(g.textContent="Your vote couldn\u2019t be saved. Try again.",g.hidden=!1))}finally{D=!1}}}f.addEventListener("submit",P=>{if(!(P.submitter instanceof HTMLButtonElement))return;P.preventDefault();let N=Number(P.submitter.value);p=p===N?0:N,g&&(g.hidden=!0),u(),y(f)},{signal:a})}}function G3(a){try{return localStorage.getItem(a)}catch{return null}}function d5(a,c){try{localStorage.setItem(a,c)}catch{}}function z5(a,c,s=""){let h=document.body.dataset.catalogBase;if(h===void 0)return;let i=`${h}/review/events`,n=new URLSearchParams({event:a,kind:c,library:s});navigator.sendBeacon?.(i,n)||fetch(i,{method:"POST",body:n,keepalive:!0}).catch(()=>{})}function b5(a){for(let u of document.querySelectorAll("[data-review-embeds]"))u.addEventListener("click",()=>z5("embeds_clicked","site"),{signal:a});let c=document.querySelector("[data-review-prompt]");if(!c||window.top!==window.self)return;let s=c.querySelector(".site-review-invite"),h=s.querySelector("[data-review-open]"),i=c.querySelector("dialog"),n=c.dataset.reviewPrompt??"site",o=u=>z5(u,n,c.dataset.reviewLibrary),r=new URLSearchParams(location.search).get("review-preview"),g=c.hasAttribute("data-review-preview-enabled")&&(n==="repository"?r==="repository":r==="card"||r==="split"),z=`catalog-review-${n}-off`,d="catalog-review-last-shown",M=()=>G3(z)||n==="site"&&/(?:^|; )catalog-site-reviewed=1/.test(document.cookie)||n==="repository"&&document.documentElement.dataset.catalogReviews==="off",f=null,b;function p(){s.contains(document.activeElement)&&f&&f!==document.body&&f.focus({preventScroll:!0}),s.hidden=!0}if(s.querySelector("[data-review-dismiss]")?.addEventListener("click",()=>{o("dismissed"),p()},{signal:a}),s.querySelector("[data-review-opt-out]")?.addEventListener("click",()=>{d5(z,"1"),o("opted_out"),p()},{signal:a}),window.addEventListener("storage",u=>{u.key===z&&u.newValue&&p()},{signal:a}),i?(h.addEventListener("click",u=>{u.metaKey||u.ctrlKey||u.altKey||u.shiftKey||typeof i.showModal=="function"&&(u.preventDefault(),i.showModal(),o("opened"))},{signal:a}),i.querySelector("[data-review-close]")?.addEventListener("click",()=>i.close(),{signal:a}),i.addEventListener("close",()=>{o("closed"),s.hidden||h.focus({preventScroll:!0})},{signal:a})):h.addEventListener("click",()=>o("repository_clicked"),{signal:a}),!s.hidden||M()||!g&&(Date.now()-Number(G3(d))<2592e5||Math.random()>=.5))return;function D(){if(!(!c?.isConnected||M()||!g&&Date.now()-Number(G3(d))<2592e5)){if(document.visibilityState!=="visible"||[...document.querySelectorAll('dialog:modal, [role="dialog"]:not(dialog)[aria-modal="true"]')].some(u=>u.getClientRects().length>0)||document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')){b=window.setTimeout(D,4e3);return}f=document.activeElement instanceof HTMLElement?document.activeElement:null,s.hidden=!1,o("shown"),c.querySelector("[data-review-announcement]").textContent=h.textContent,g||d5(d,String(Date.now()))}}b=window.setTimeout(D,g?250:1e4),a.addEventListener("abort",()=>window.clearTimeout(b),{once:!0})}function $3(a,c){let h=(typeof a.source=="function"?a.source:()=>a.source)()??window,i=Math.max(1,a.threshold??16),n=new AbortController,o=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let d=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,d.scrollHeight-innerHeight))},r=!1,g=o(),z=0;return h.addEventListener("scroll",()=>{z||(z=requestAnimationFrame(()=>{z=0;let d=o();if(r){if(g=Math.max(g,d),g-d<i&&d>0)return;r=!1}else{if(g=Math.min(g,d),d-g<i)return;r=!0}g=d,c(r)}))},{passive:!0,signal:n.signal}),()=>{n.abort(),cancelAnimationFrame(z)}}var U3=new WeakMap;function J8(){U3=new WeakMap}function Q8(a){let c=U3.get(a);if(c)return c;c=[];for(let s=a.parentElement;s&&s!==document.body;s=s.parentElement){let h=getComputedStyle(s);(h.overflowX!=="visible"||h.overflowY!=="visible")&&c.push(s)}return U3.set(a,c),c}function X8(a,c){let s=a.getBoundingClientRect(),h=s.width*s.height,i=0,n=0,o=!1;if(!h)return{tone:"light",busy:!1};for(let r of c){if(a.contains(r))continue;let g=(r.getAttribute("data-navbar-backdrop")??"").split(/\s+/),z=r.getBoundingClientRect(),d=Math.max(z.left,s.left),M=Math.min(z.right,s.right),f=Math.max(z.top,s.top),b=Math.min(z.bottom,s.bottom);if(M<=d||b<=f)continue;for(let D of Q8(r)){if(D.contains(a))continue;let u=D.getBoundingClientRect();if(d=Math.max(d,u.left),M=Math.min(M,u.right),f=Math.max(f,u.top),b=Math.min(b,u.bottom),M<=d||b<=f)break}if(M<=d||b<=f)continue;let p=(M-d)*(b-f)/h;g.includes("dark")&&(i+=p),g.includes("light")&&(n+=p),g.includes("busy")&&p>.18&&(o=!0)}return{tone:i>=.5&&i>n?"dark":"light",busy:o}}function $8(a,c,s){let h,i,n,o={tone:"light",busy:!1},r=null,g,z=0;function d(){let p=i?.adaptiveTint,D=typeof p=="object"?p.busy??34:34,u=p&&o.busy?Math.min(h??60,D):h;u!==r&&(r=u,a.classList.toggle("lg-navbar--custom-tint",u!==void 0),a.classList.toggle("lg-navbar--clear",u===100),s?.setTransparency(u),u===void 0?a.style.removeProperty("--lg-nav-tint"):a.style.setProperty("--lg-nav-tint",String(1-u/100)))}function M(){let p=i?.regions??"[data-navbar-backdrop]";return typeof p=="string"?document.querySelectorAll(p):p()}function f(){if(!i&&!n){a.hasAttribute("data-lg-navbar-backdrop")&&a.removeAttribute("data-lg-navbar-backdrop"),a.classList.remove("lg-navbar--busy"),o={tone:"light",busy:!1},d();return}let p=i?X8(a,M()):{tone:"light",busy:!1};o={tone:n?.tone??p.tone,busy:n?.busy??p.busy},a.getAttribute("data-lg-navbar-backdrop")!==o.tone&&a.setAttribute("data-lg-navbar-backdrop",o.tone),a.classList.toggle("lg-navbar--busy",o.busy),d()}function b(){z||(z=c.frame(()=>{z=0,f()}))}return{setTransparency(p){if(p!==void 0&&(!Number.isFinite(p)||p<0||p>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=p,d()},setContrast(p){if(i=p===!0?{}:p||void 0,a.classList.toggle("lg-navbar--no-halo",i?.halo===!1),a.classList.toggle("lg-navbar--no-glow",i?.glow===!1),g?.abort(),g=void 0,i){g=new AbortController;let D={passive:!0,capture:!0,signal:g.signal};addEventListener("scroll",b,D),addEventListener("resize",()=>{J8(),b()},D)}f()},setBackdrop(p){n=p&&(p.tone!==void 0||p.busy!==void 0)?{...p}:void 0,f()},update:f,destroy(){g?.abort()}}}var t9=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,m2=new Set,w5=!1;function a9(a){m2.add(a),!(w5||typeof document>"u")&&(w5=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let c of[...m2])c()}))}function P1(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let o=(2*Math.PI/s)**2,r=4*Math.PI*h/s,g=a,z=0,d=a,M=0,f=0,b=()=>{cancelAnimationFrame(M),p()},p=()=>{m2.delete(b),g=d,z=0,M=0,c(g),n?.(g)},D=u=>{let y=Math.min((u-f)/1e3,.1);f=u;let P=Math.max(4,Math.ceil(y*240));for(let N=0;N<P;N++){let I=y/P;z+=(-o*(g-d)-r*z)*I,g+=z*I}if(Math.abs(z)<i*10&&Math.abs(g-d)<i){p();return}c(g),M=requestAnimationFrame(D)};return{to(u,y){if(d=u,t9()){cancelAnimationFrame(M),p();return}y!==void 0&&(z=y),M||(f=performance.now(),M=requestAnimationFrame(D),a9(b))},set(u){m2.delete(b),cancelAnimationFrame(M),M=0,g=d=u,z=0,c(g)},stop(){m2.delete(b),cancelAnimationFrame(M),M=0,z=0},get value(){return g},get target(){return d},get moving(){return M!==0}}}var c9=.55;function M5(a,c,s=c9){if(c<=0||a===0)return 0;let h=(1-1/(s*Math.abs(a)/c+1))*c;return a<0?-h:h}function f5(a,c,s,h){return a>s?s+M5(a-s,h):a<c?c-M5(c-a,h):a}var e9=0;function s9(a){let c=new Map;function s(i,n,o,r){if(!a()){r?.();return}let g=P1(n,z=>{i.style.scale=String(Math.max(0,z))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{i.style.removeProperty("scale"),r?.()}});g.set(n),g.to(o)}function h(i,n){let o=c.get(i),r=n&&!("count"in n&&n.count<=0)?n:null;if(o&&(o.text.remove(),o.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",o.describedBy),c.delete(i),!r)){let f=o.badge;s(f,1,0,()=>f.remove())}if(!r)return;let g=o?.badge??document.createElement("span"),z=g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"");g.className="lg-navbar__badge",g.setAttribute("aria-hidden","true"),delete g.dataset.tone;let d=document.createElement("span");if(d.className="lg-navbar__sr",d.id=`lg-navbar-badge-${++e9}`,"count"in r){let f=r.max??99;g.dataset.kind="count",g.textContent=r.count>f?`${f}+`:String(r.count),d.textContent=r.label??`${r.count} new`}else"dot"in r?(g.dataset.kind="dot",g.textContent="",d.textContent=r.label??"New"):(g.dataset.kind="status",g.dataset.tone=r.status,g.textContent="",d.textContent=r.label);let M=i.getAttribute("aria-describedby");o||i.append(g),i.append(d),i.setAttribute("aria-describedby",[M,d.id].filter(Boolean).join(" ")),c.set(i,{badge:g,text:d,describedBy:M}),o?z!==g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"")&&s(g,1.35,1):s(g,0,1)}return{entries:c,set:h,forget:i=>{c.delete(i)},destroy(){for(let[i,n]of c)n.badge.remove(),n.text.remove(),n.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",n.describedBy);c.clear()}}}var A5=":scope > button, :scope > a[href]",J3="data-navbar-context",l9="M5 12h.01M12 12h.01M19 12h.01",h9="M12 5h.01M12 12h.01M12 19h.01",R2=":scope > [data-navbar-section]",t0=a=>[...a.querySelectorAll(A5)],j3=a=>a.hasAttribute("data-navbar-action"),N3=a=>!a.closest("[data-navbar-no-swipe]"),x1=a=>!a.hidden&&!(a instanceof HTMLButtonElement&&a.disabled)&&!a.closest("[inert]")&&a.getClientRects().length>0&&!(a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")),i0=a=>{let c=Number(a.getAttribute("data-navbar-row"));return Number.isFinite(c)&&c>0?c:void 0},j1=a=>parseFloat(a)||0;function Q3(a){let c="http://www.w3.org/2000/svg",s=document.createElementNS(c,"svg");for(let[i,n]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))s.setAttribute(i,n);s.setAttribute("data-navbar-icon","");let h=document.createElementNS(c,"path");return h.setAttribute("d",a),s.append(h),s}function C5(a){if(a)return a===!0?{style:"menu"}:typeof a=="string"?{style:a}:a}function i9(a,c,s){let h;function i(o,r={}){h&&n(!1),s.closePopovers();let g=a.contains(document.activeElement),z=r.placement??"replace",d=z instanceof HTMLElement?z:void 0;if(d&&(!a.contains(d)||d===a))throw new Error("The placement must be a section or item of this navbar.");let M=d!==void 0&&!d.hasAttribute("data-navbar-section"),f=o.map(y=>({node:y,className:y.className,style:y.getAttribute("style")})),b;if(r.back){let y=r.back===!0?{}:r.back;b=document.createElement("button"),b.type="button",b.className="lg-navbar__back";for(let I of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])b.setAttribute(I,I==="data-navbar-overflow"?"never":"");let P=y.icon?y.icon.cloneNode(!0):Q3("M15 5l-7 7 7 7");P.setAttribute("data-navbar-icon",""),P.setAttribute("aria-hidden","true");let N=document.createElement("span");N.setAttribute("data-navbar-label",""),N.textContent=y.label??"Back",b.append(P,N)}let p=[],D=b?[b,...o]:[...o];if(M)p.push(...D);else{let y;for(let P of D){if(P.hasAttribute("data-navbar-section")){y=void 0,p.push(P);continue}y||(y=document.createElement("div"),y.setAttribute("data-navbar-section",""),y.setAttribute("data-navbar-generated",""),p.push(y)),y.append(P)}}let u=r.look;for(let y of p)if(y.setAttribute(J3,""),r.className&&y.classList.add(...r.className.split(/\s+/).filter(Boolean)),!!u){for(let[P,N]of Object.entries(c)){let I=u.colors?.[P];I&&y.style.setProperty(N,I)}u.background!==void 0&&CSS.supports("background",u.background)&&y.style.setProperty("--lg-nav-background",u.background),u.transparency!==void 0&&y.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,u.transparency))/100))}if(h={inserted:p,restore:f,back:b,replace:z==="replace",hidden:d,onBack:r.onBack,current:s.items().find(y=>y.getAttribute("aria-current")==="page"),label:a.getAttribute("aria-label")},z==="replace")a.append(...p),a.classList.add("lg-navbar--context"),a.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),a.style.removeProperty("--_lg-rows-width");else if(z==="start"){let y=[...a.children].find(P=>P.matches("[data-navbar-section], button, a[href]"));for(let P of p)a.insertBefore(P,y??null)}else z==="end"?a.append(...p):d&&(d.after(...p),d.setAttribute("data-navbar-context-hidden",""));r.label&&a.setAttribute("aria-label",r.label),s.sync(),g&&(b??s.items().find(y=>p.some(P=>P.contains(y))&&x1(y)))?.focus({preventScroll:!0})}function n(o=!0){if(!h)return;let{inserted:r,restore:g,current:z,label:d,hidden:M,back:f}=h,b=r.some(p=>p.contains(document.activeElement));for(let p of r){for(let D of p.querySelectorAll('[aria-current="page"]'))D.removeAttribute("aria-current");p.getAttribute("aria-current")==="page"&&p.removeAttribute("aria-current"),p.remove()}f?.remove();for(let{node:p,className:D,style:u}of g)p.remove(),p.removeAttribute(J3),p.className=D,u===null?p.removeAttribute("style"):p.setAttribute("style",u);M?.removeAttribute("data-navbar-context-hidden"),h=void 0,a.classList.remove("lg-navbar--context"),d===null?a.removeAttribute("aria-label"):a.setAttribute("aria-label",d),z?.isConnected&&s.markCurrent(z),s.sync(),o&&b&&(z&&x1(z)?z:s.lastMore()??s.items().find(x1))?.focus({preventScroll:!0})}return{get state(){return h},show:i,hide:n}}var O3=new Map;function o9(a,c,s,h,i,n){let o=c.group?O3.get(c.group)??new Set:void 0,r={itemAt:s,enabled:h,hooks:n};o&&c.group&&(c.swipe!==!1&&a.classList.add("lg-navbar--hover-group"),o.add(r),O3.set(c.group,o));function g(k,x){let Q=s(k);if(Q||!x||!o)return Q;for(let F of o){if(F===r||!F.enabled())continue;let R=F.itemAt(k);if(R)return R}}let z=matchMedia("(prefers-reduced-motion: reduce)"),d,M,f,b,p,D,u=!1,y=0,P=0,N;function I(k){let x=k&&o&&!s(k)?[...o].find(Q=>Q!==r&&Q.enabled()&&Q.itemAt(k)):void 0;N&&N!==x&&N.hooks?.handoff(void 0),x&&x.hooks?.handoff(k),!!x!=!!N&&n?.away(!!x),N=x}function C(k){I(void 0),clearTimeout(p),b=void 0;let x=D;if(D=void 0,!!u&&(u=!1,k&&!c.keep)){for(let{scroller:Q,x:F,y:R}of x??[])Q.scrollTo({left:F,top:R,behavior:z.matches?"instant":"smooth"});c.onPreviewEnd?.()}}function U(k,x){if(c.onPreview){u=!0,c.onPreview(k);return}if(!(k instanceof HTMLAnchorElement))return;let Q=new URL(k.href),F=new URL(location.href);if(!Q.hash||Q.origin!==F.origin||Q.pathname!==F.pathname||Q.search!==F.search)return;let R;try{R=decodeURIComponent(Q.hash.slice(1))}catch{return}let v1=document.getElementById(R);if(v1){D??(D=[{scroller:window,x:scrollX,y:scrollY}]);for(let L=v1.parentElement;L&&L!==document.scrollingElement;L=L.parentElement)!D.some(({scroller:S})=>S===L)&&(L.scrollHeight>L.clientHeight||L.scrollWidth>L.clientWidth)&&D.push({scroller:L,x:L.scrollLeft,y:L.scrollTop});u=!0,v1.scrollIntoView({block:"start",behavior:x||z.matches?"instant":"smooth"})}}function t1(k,x=!1){y=k.clientX,P=k.clientY;let Q=h()?g(document.elementFromPoint(y,P),x):void 0;if(!Q){C(!0);return}if(x&&I(Q),b===Q)return;clearTimeout(p),b=Q;let F=Number.isFinite(c.delay)?Math.max(0,c.delay??0):0,R=()=>{h()&&g(document.elementFromPoint(y,P),x)===Q&&U(Q,x)};F?p=setTimeout(R,F):R()}let $=k=>{k.pointerType!=="touch"&&!k.buttons&&t1(k)};return a.addEventListener("pointerover",$,{signal:i}),a.addEventListener("pointermove",$,{signal:i}),a.addEventListener("pointerleave",()=>{!d&&!f&&C(!0)},{signal:i}),a.addEventListener("pointerdown",k=>{C(!1),c.swipe!==!1&&k.pointerType==="touch"&&k.isPrimary&&(M=k.pointerId),c.swipe!==!1&&k.pointerType!=="touch"&&k.isPrimary&&k.button===0&&k.target instanceof Element&&s(k.target)&&(d={id:k.pointerId,x:k.clientX,y:k.clientY})},{signal:i}),window.addEventListener("pointermove",k=>{d?.id===k.pointerId&&Math.hypot(d.x-k.clientX,d.y-k.clientY)>=8&&t1(k,!0)},{signal:i,passive:!0}),window.addEventListener("pointerup",k=>{if(d?.id!==k.pointerId&&!(f&&M===k.pointerId))return;let x=document.elementFromPoint(k.clientX,k.clientY),Q=s(x),F=h()?g(x,!0):void 0,R=d??f;d=void 0,F&&!Q&&R&&Math.hypot(k.clientX-R.x,k.clientY-R.y)>=8?(f=void 0,k.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:k.pointerId})),F.click(),C(!1)):k.pointerType!=="touch"&&C(!Q)},{capture:!0,signal:i}),window.addEventListener("pointercancel",k=>{d?.id===k.pointerId&&(d=void 0,C(!0))},{signal:i}),a.addEventListener("touchstart",k=>{if(c.swipe===!1||!h()||k.touches.length!==1||!(k.target instanceof Element)||!s(k.target))return;let x=k.touches[0];f={id:x.identifier,x:x.clientX,y:x.clientY}},{signal:i,passive:!0}),a.addEventListener("touchmove",k=>{let x=k.touches.length===1?k.touches[0]:void 0;f&&x?.identifier===f.id&&Math.hypot(x.clientX-f.x,x.clientY-f.y)>=8&&t1(x,!0)},{signal:i,passive:!0}),a.addEventListener("touchend",k=>{if(!f)return;let x=[...k.changedTouches].find(L=>L.identifier===f?.id);if(!x)return;let Q=f;f=void 0;let F=document.elementFromPoint(x.clientX,x.clientY),R=s(F),v1=h()?g(F,!0):void 0;v1&&!R&&Math.hypot(x.clientX-Q.x,x.clientY-Q.y)>=8?(M!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:M})),k.cancelable&&k.preventDefault(),v1.click(),C(!1)):C(!R),M=void 0},{signal:i}),a.addEventListener("touchcancel",()=>{f&&(f=void 0,C(!0))},{signal:i}),window.addEventListener("wheel",()=>C(!1),{signal:i,passive:!0}),a.addEventListener("click",()=>C(!1),{signal:i,capture:!0}),()=>{d=f=void 0,C(!1),o&&c.group&&(a.classList.remove("lg-navbar--hover-group"),o.delete(r),o.size||O3.delete(c.group))}}function r9(a,c,s,h,i){function n(z){let d=z.closest(".lg-popover");return[...(d??a).querySelectorAll("button, a[href]")].filter(f=>f.closest("[inert]")||f.hidden||!f.getClientRects().length||f instanceof HTMLButtonElement&&f.disabled?!1:!!d||!f.closest(".lg-popover"))}function o(z,d){let M=z.map(b=>({control:b,box:b.getBoundingClientRect()}));M.sort((b,p)=>b.box.top-p.box.top);let f=[];for(let b of M){let p=f.at(-1),D=b.box.top+b.box.height/2;p&&D<p[0].box.bottom?p.push(b):f.push([b])}return f.map(b=>b.sort((p,D)=>d?D.box.left-p.box.left:p.box.left-D.box.left).map(({control:p})=>p))}a.addEventListener("keydown",z=>{if(h.keyboardNavigation===!1||z.altKey||z.ctrlKey||z.metaKey||z.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(z.key))return;let d=z.target instanceof HTMLElement?z.target.closest("button, a[href]"):null;if(!d||!a.contains(d))return;let M=n(d);if(!M.includes(d))return;let f=getComputedStyle(a).direction==="rtl",p=!!d.closest(".lg-popover")||i.vertical(),D=p?[M]:o(M,f),u=D.flat(),y;if(z.key==="Home")y=u[0];else if(z.key==="End")y=u.at(-1);else if(p){let P=z.key==="ArrowDown"?1:z.key==="ArrowUp"?-1:0;if(!P)return;y=u[(u.indexOf(d)+P+u.length)%u.length]}else if(z.key==="ArrowLeft"||z.key==="ArrowRight"){let P=z.key==="ArrowRight"!==f;y=u[(u.indexOf(d)+(P?1:-1)+u.length)%u.length]}else{let P=D.findIndex(U=>U.includes(d)),N=D[P+(z.key==="ArrowDown"?1:-1)];if(!N)return;let I=d.getBoundingClientRect(),C=I.left+I.width/2;y=N.reduce((U,t1)=>{let $=k=>{let x=k.getBoundingClientRect();return Math.abs(x.left+x.width/2-C)};return $(t1)<$(U)?t1:U})}!y||y===d||(z.preventDefault(),y.focus())},{signal:c});let r;function g(z){r||(r=document.createElement("span"),r.className="lg-navbar__sr",r.setAttribute("role","status"),r.setAttribute("aria-live","polite"),a.append(r),s.add(()=>r?.remove())),r.textContent="",s.frame(()=>{r&&(r.textContent=z)})}a.addEventListener("keydown",z=>{if(!h.reorderable||!z.altKey)return;let d=i.buttonAt(z);if(!d)return;let M=!i.vertical()&&getComputedStyle(a).direction==="rtl",f=z.key===(i.vertical()?"ArrowUp":"ArrowLeft")?-1:z.key===(i.vertical()?"ArrowDown":"ArrowRight")?1:0,b=M?-f:f,p=i.reorderPeers(d),D=p[p.indexOf(d)+b];if(!b||!D)return;z.preventDefault(),i.moveTo(d,D);let u=i.reorderPeers(d),y=u.indexOf(d)+1;g(h.reorderAnnouncement?.(d,y,u.length)??`Moved ${d.getAttribute("aria-label")||d.textContent?.trim()||"item"} to position ${y} of ${u.length}`)},{signal:c})}function n9(a){let c=[],s=new Set,h=a.aborted,i=()=>{h=!0;for(let n of s)cancelAnimationFrame(n);s.clear();for(let n of c.splice(0).reverse())try{n()}catch(o){queueMicrotask(()=>{throw o})}};return h||a.addEventListener("abort",i,{once:!0}),{add(n){return h?n():c.push(n),n},frame(n){if(h)return 0;let o=requestAnimationFrame(r=>{s.delete(o),n(r)});return s.add(o),o},observe(n){return h?n.disconnect():c.push(()=>n.disconnect()),n},get disposed(){return h}}}function X3(a,c){let s=typeof a=="function"?a(c):typeof a=="object"?Object.entries(a).filter(([h])=>Number(h)<=c).sort(([h],[i])=>Number(i)-Number(h))[0]?.[1]:a;return s===void 0||Number.isNaN(s)?1/0:Math.max(0,Math.floor(s))}function m9(a,c){let s=a?.trim();if(!s)return 1/0;if(!s.includes(":"))return X3(Number(s),c);let h={};for(let i of s.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(i[1])]=i[2]==="none"?1/0:Number(i[2]);return X3(h,c)}var v9=0,g9=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,u9='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function x5(a,c,s={}){let h=new AbortController,{signal:i}=h,n=s.container??a.closest(".lg-navbar")??document.body,o=n===document.body,r=document.createElement("div");r.className=`lg-popover${s.className?` ${s.className}`:""}`,r.id=`lg-popover-${++v9}`,r.hidden=!0,r.setAttribute("role","group");let g=s.label??a.getAttribute("aria-label")??a.textContent?.trim();g&&r.setAttribute("aria-label",g),o&&(r.style.position="fixed");let z=document.createElement("div");if(z.className="lg-popover__body",r.append(z),s.pointer!==!1){let F=document.createElement("span");F.className="lg-popover__pointer",F.setAttribute("aria-hidden","true"),r.append(F)}n.append(r);let d={controls:a.getAttribute("aria-controls"),expanded:a.getAttribute("aria-expanded"),popup:a.getAttribute("aria-haspopup")};a.setAttribute("aria-controls",r.id),a.setAttribute("aria-expanded","false");let M=!1,f=0;function b(F){z.replaceChildren(...F instanceof Node?[F]:F),M&&D()}b(c);function p(){if(s.boundary)return s.boundary.getBoundingClientRect();let F=window.visualViewport,R=F?.offsetLeft??0,v1=F?.offsetTop??0,L=R+(F?.width??document.documentElement.clientWidth),S=v1+(F?.height??innerHeight);for(let _=n.parentElement;_&&_!==document.body;_=_.parentElement){if(getComputedStyle(_).overflow==="visible")continue;let J=_.getBoundingClientRect();R=Math.max(R,J.left),v1=Math.max(v1,J.top),L=Math.min(L,J.right),S=Math.min(S,J.bottom)}return new DOMRect(R,v1,Math.max(0,L-R),Math.max(0,S-v1))}function D(){if(!M)return;let F=p(),R=a.getBoundingClientRect(),L=((typeof s.anchor=="function"?s.anchor():s.anchor)??a).getBoundingClientRect(),S=s.gap??10,_=8,J=L.top-F.top-_,H=F.bottom-L.bottom-_;z.style.maxHeight=`${Math.max(120,Math.max(J,H)-S-10)}px`,r.style.setProperty("--_lg-popover-room",`${Math.max(120,F.width-2*_)}px`);let W=r.offsetWidth,r1=r.offsetHeight,V=s.placement==="below"?"below":s.placement==="above"||R.top+R.height/2>F.top+F.height/2?"above":"below";V==="above"&&J<r1+S&&H>J?V="below":V==="below"&&H<r1+S&&J>H&&(V="above");let T=R.left+R.width/2,O=Math.max(F.left+_,Math.min(T-W/2,F.right-_-W)),Y=V==="above"?L.top-S-r1:L.bottom+S,a1=0,E=0;if(!o){let o1=n.getBoundingClientRect();a1=o1.left+n.clientLeft-n.scrollLeft,E=o1.top+n.clientTop-n.scrollTop}r.style.left=`${Math.round(O-a1)}px`,r.style.top=`${Math.round(Y-E)}px`,r.dataset.side=V;let B=parseFloat(getComputedStyle(r).borderTopLeftRadius)||12,i1=Math.min(W/2,Math.max(10,Math.min(B,r1/2)));r.style.setProperty("--lg-popover-pointer-x",`${Math.max(i1,Math.min(W-i1,T-O))}px`)}function u(){f||(f=requestAnimationFrame(()=>{f=0,D()}))}let y,P,N=()=>typeof s.spring=="function"?s.spring():!!s.spring;function I(F){let R=N();if(!y||P!==R){let v1=y?.value??0;y?.stop(),P=R,y=P1(v1,L=>{let S=r.dataset.side==="below"?-6:6;r.style.opacity=String(Math.max(0,Math.min(1,L))),r.style.transform=`translateY(${(S*(1-L)).toFixed(2)}px) scale(${(.9+.1*L).toFixed(4)})`},{response:R?.34:.26,dampingRatio:R?.72:1,precision:.002,onRest:L=>{if(L<.5)return C();r.style.removeProperty("opacity"),r.style.removeProperty("transform")}})}r.hidden=!1,r.style.pointerEvents=F?"":"none",F?r.removeAttribute("inert"):r.setAttribute("inert",""),y.moving||y.set(y.value),y.to(F?1:0)}function C(){y?.stop();for(let F of["opacity","transform","pointer-events"])r.style.removeProperty(F);r.removeAttribute("inert"),r.hidden=!0}function U(F){if(g9()){C(),y=void 0,r.hidden=!F;return}I(F)}function t1({focus:F=!1}={}){i.aborted||(M||(M=!0,a.setAttribute("aria-expanded","true"),r.hidden=!1,D(),U(!0),s.onOpen?.()),F&&r.querySelector(u9)?.focus({preventScroll:!0}))}function $({restoreFocus:F,reason:R="api"}={}){if(!M)return;let v1=r.contains(document.activeElement);M=!1,a.setAttribute("aria-expanded","false"),U(!1),(F??v1)&&a.focus({preventScroll:!0}),s.onClose?.(R)}function k(F){M?$({reason:"trigger"}):t1(F)}s.bindTrigger!==!1&&a.addEventListener("click",F=>k({focus:F.detail===0}),{signal:i});let x;document.addEventListener("pointerdown",F=>{!M||!(F.target instanceof Node)||r.contains(F.target)||a.contains(F.target)||(s.closeOnScroll||F.pointerType==="mouse"?$({reason:"outside"}):x={id:F.pointerId,x:F.clientX,y:F.clientY})},{capture:!0,signal:i}),document.addEventListener("pointermove",F=>{x?.id===F.pointerId&&Math.hypot(F.clientX-x.x,F.clientY-x.y)>10&&(x=void 0)},{capture:!0,passive:!0,signal:i}),document.addEventListener("pointercancel",()=>{x=void 0},{capture:!0,signal:i}),document.addEventListener("pointerup",F=>{x?.id===F.pointerId&&(x=void 0,M&&$({reason:"outside"}))},{capture:!0,signal:i}),addEventListener("scroll",F=>{x&&(x=void 0),s.closeOnScroll&&M&&!(F.target instanceof Node&&r.contains(F.target))&&$({reason:"scroll"})},{passive:!0,capture:!0,signal:i}),document.addEventListener("keydown",F=>{if(!M||F.key!=="Escape")return;let R=r.contains(document.activeElement)||a===document.activeElement;$({reason:"escape",restoreFocus:R})},{signal:i}),r.addEventListener("focusout",F=>{let R=F.relatedTarget;M&&R instanceof Node&&!r.contains(R)&&!a.contains(R)&&$({reason:"outside",restoreFocus:!1})},{signal:i}),r.addEventListener("click",F=>{if(s.closeOnSelect===!1||!(F.target instanceof Element))return;let R=F.target.closest("button, a[href]");R&&r.contains(R)&&$({reason:"selection",restoreFocus:F.detail===0})},{signal:i}),addEventListener("resize",u,{passive:!0,signal:i}),addEventListener("scroll",u,{passive:!0,capture:!0,signal:i});let Q=new ResizeObserver(u);return Q.observe(r),Q.observe(a),{element:r,body:z,trigger:a,get open(){return M},show:t1,hide:$,toggle:k,position:D,setContent:b,destroy(){h.abort(),Q.disconnect(),cancelAnimationFrame(f),y?.stop(),r.remove();for(let[F,R]of[["aria-controls",d.controls],["aria-expanded",d.expanded],["aria-haspopup",d.popup]])R===null?a.removeAttribute(F):a.setAttribute(F,R)}}}var p9="http://www.w3.org/2000/svg",d9=0;function o0(a,c){let s=document.createElementNS(p9,a);for(let[h,i]of Object.entries(c))s.setAttribute(h,String(i));return s}var z9=1.5,L5=1,b9=.5,O0=128,W3=a=>(1-(1-a)**4)**.25;function w9(){let a=new Float64Array(O0+1),c=1/O0;for(let s=0;s<=O0;s++){let h=Math.min(1,Math.max(c/4,s*c)),i=Math.max(0,h-c/4),n=Math.min(1,h+c/4),o=(W3(n)-W3(i))/(n-i)*L5,r=Math.atan(o),g=Math.asin(Math.sin(r)/z9);a[s]=Math.tan(r-g)*(W3(h)*L5+b9)}return a[O0]=0,a}var G2;function y5(a){G2??(G2=w9());let c=Math.min(1,Math.max(0,a))*O0,s=Math.min(O0-1,Math.floor(c));return G2[s]+(G2[s+1]-G2[s])*(c-s)}function V5(a,c){if(c==="clear"){let h=Math.max(6,Math.min(48,a*.95));return{rim:h,scale:Math.ceil(h*1.05),kind:c}}if(c==="fold")return{rim:Math.max(6,a*.7),scale:Math.round(a*3),kind:c};let s=Math.max(6,a*.8);return{rim:s,scale:Math.ceil(2*s*y5(0))+1,kind:c}}function M9(a,c,s,h){let i=new Uint8ClampedArray(a*c*4),n=Math.max(4,Math.min(s,a/2,c/2)),{rim:o,scale:r}=V5(n,h),g=(b,p)=>Math.sign(b)*Math.max(0,Math.abs(b)-p),z=a/2-n,d=c/2-n,M=Math.max(0,Math.ceil(n-.5)),f=(b,p,D,u)=>{let y=(p*a+b)*4;i[y]=D,i[y+1]=u,i[y+2]=128,i[y+3]=255};for(let b=0;b<Math.ceil(c/2);b++){let p=b+.5-c/2,D=g(p,d),u=c-1-b;for(let y=0;y<Math.ceil(a/2);y++){if(y>M){let x=(b*a+M)*4,Q=(u*a+M)*4;f(y,b,i[x],i[x+1]),f(a-1-y,b,i[x],i[x+1]),f(y,u,i[Q],i[Q+1]),f(a-1-y,u,i[Q],i[Q+1]);continue}let P=y+.5-a/2,N=g(P,z),I=Math.hypot(N,D),C;if(h==="clear"){let x=Math.min(o,Math.max(0,n-I));C=x-o*(x/o)**4}else if(h==="fold"){let x=Math.min(1,Math.max(0,(I-n+o)/o));C=-(1-Math.sqrt(1-x*x))*r/2}else C=-y5((n-I)/o)*o;let U=C*255/r/(I||1),t1=N*U,$=D*U,k=x=>Math.min(255,Math.max(0,x));f(y,b,k(128+t1),k(128+$)),f(a-1-y,b,k(128-t1),k(128+$)),f(y,u,k(128+t1),k(128-$)),f(a-1-y,u,k(128-t1),k(128-$))}}return i}var F0=new Map,f9=24;function C9(a,c,s,h){let i=`${a}x${c}r${s}${h}`,n=F0.get(i);if(n)return F0.delete(i),F0.set(i,n),n;let o=x9(a,c,s,h);return o&&(F0.set(i,o),F0.size>f9&&F0.delete(F0.keys().next().value)),o}function x9(a,c,s,h){let i=document.createElement("canvas");i.width=a,i.height=c;let n=i.getContext("2d");if(!n)return null;let o=n.createImageData(a,c);return o.data.set(M9(a,c,s,h)),n.putImageData(o,0,0),i.toDataURL()}function L9(a,c){let s=(i,n)=>o0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:i,result:n});if(c)return[s(a,"bent")];let h=(i,n,o)=>o0("feColorMatrix",{in:n,type:"matrix",result:o,values:[0,1,2].map(r=>[0,1,2,3,4].map(g=>r===i&&g===r?1:0).join(" ")).concat("0 0 0 1 0").join(" ")});return[s(a*(1-H5),"red"),h(0,"red","r"),s(a,"green"),h(1,"green","g"),s(a*(1+H5),"blue"),h(2,"blue","b"),o0("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),o0("feBlend",{in:"rg",in2:"b",mode:"screen"})]}var H5=.06,K3="--lg-nav-refraction-filter",Y3="--lg-nav-blur";function H9(){return navigator.userAgentData?.brands?.some(({brand:c})=>c==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function A9(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&H9())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function y9(a,c,s){let h=s??"[data-navbar-refract]",i=o0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),n=new Map,o=matchMedia("(prefers-reduced-transparency: reduce)"),r=new AbortController,g,z=0;function d(V){let T=`lg-navbar-refraction-${++d9}`,O=c==="copy"?"objectBoundingBox":"userSpaceOnUse",Y=o0("filter",{id:T,filterUnits:O,primitiveUnits:O,"color-interpolation-filters":"sRGB"});i.append(Y),W.observe(V);let a1={filter:Y,version:0,width:0,height:0,radius:0,clear:!1};if(c==="copy"){a1.copy=document.createElement("span"),a1.copy.className="lg-navbar__refraction-copy",a1.copy.setAttribute("aria-hidden","true");let E=document.createElement("span");E.className="lg-navbar__refraction-lens";let B=document.createElement("span");B.className="lg-navbar__refraction-frame",E.append(B),a1.copy.append(E),V.prepend(a1.copy),N(a1.copy)}return a1}let M=V=>!!V&&V!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(V);function f(V){for(let T=V;T;T=T.parentElement){let O=getComputedStyle(T).backgroundColor;if(M(O))return O}return"canvas"}function b(V){for(let T=V;T;T=T.parentElement){let O=getComputedStyle(T).position;if(O==="fixed")return!0;if(O==="sticky")return!1}return!1}function p(){return[...typeof h=="string"?document.querySelectorAll(h):h()].filter(T=>!a.contains(T)&&(s!==void 0||T.getAttribute("data-navbar-refract")==="scroll"||b(T)))}let D=V=>V.firstElementChild,u=V=>D(V).firstElementChild;function y(V){if(!V.copy||!V.version)return;let T=V.flipped&&V.twin?V.twin:V.filter;D(V.copy).style.filter=`url(#${T.id})`}let P=new Map;function N(V){let T=[];for(let O of p()){let Y=O.cloneNode(!0);Y.removeAttribute("id");for(let a1 of Y.querySelectorAll("[id]"))a1.removeAttribute("id");Y.inert=!0,M(getComputedStyle(O).backgroundColor)||(Y.style.backgroundColor=f(O)),T.push([O,Y])}u(V).replaceChildren(...T.map(([,O])=>O)),P.set(V,T)}function I(){C=0;for(let[V,T]of n){if(!T.copy)continue;let O=V.getBoundingClientRect();T.flipped=!T.flipped,y(T);for(let[Y,a1]of P.get(T.copy)??[]){let E=Y.getBoundingClientRect(),B=a1.style;B.setProperty("position","absolute","important"),B.setProperty("inset","auto","important"),B.setProperty("margin","0","important"),B.setProperty("box-sizing","border-box","important"),B.left="0",B.top="0",B.width=`${E.width}px`,B.height=`${E.height}px`;let i1=E.left-O.left,o1=E.top-O.top;B.translate=`${i1}px ${o1}px`;let j=Y.firstElementChild,e1=a1.firstElementChild;if(j&&e1){let g1=j.getBoundingClientRect(),b1=e1.getBoundingClientRect();i1+=g1.left-b1.left,o1+=g1.top-b1.top,(i1!==E.left-O.left||o1!==E.top-O.top)&&(B.translate=`${i1}px ${o1}px`)}}}}let C=0;function U(){C||(C=requestAnimationFrame(I))}function t1(){z=0;let V=g===void 0?!o.matches:g>0,T=g===100;for(let[O,Y]of n){if(!V||Y.copy&&!P.get(Y.copy)?.length){O.style.removeProperty(K3),O.style.removeProperty(Y3),Y.copy&&D(Y.copy).style.removeProperty("filter");continue}let a1=O.getBoundingClientRect(),E=Math.round(a1.width),B=Math.round(a1.height);if(E<8||B<8)continue;let i1=Math.round(Math.min(parseFloat(getComputedStyle(O).borderTopLeftRadius)||1/0,E/2,B/2));if(E!==Y.width||B!==Y.height||i1!==Y.radius||T!==Y.clear){let o1=T?"clear":Y.copy?"fold":"lens",j=C9(E,B,i1,o1);if(!j)continue;Y.width=E,Y.height=B,Y.radius=i1,Y.clear=T;let e1=V5(i1,o1).scale;if(Y.copy)H(Y,j,E,B,e1);else{let g1=Math.ceil(i1*1.7);for(let[b1,p1]of Object.entries({x:-g1,y:-g1,width:E+2*g1,height:B+2*g1}))Y.filter.setAttribute(b1,String(p1));Y.filter.replaceChildren(o0("feImage",{href:j,x:0,y:0,width:E,height:B,preserveAspectRatio:"none",result:"rim"}),...L9(e1,T))}}Y.copy?y(Y):O.style.setProperty(K3,`url(#${Y.filter.id})`),O.style.setProperty(Y3,"0px")}}function $(V){if(V instanceof HTMLImageElement||V instanceof HTMLVideoElement||V instanceof HTMLCanvasElement||V instanceof SVGSVGElement||V instanceof HTMLIFrameElement)return!0;for(let T of V.childNodes)if(T.nodeType===Node.TEXT_NODE&&T.textContent?.trim())return!0;return getComputedStyle(V).backgroundImage!=="none"}let k=new Map;function x(V){let T=k.get(V);if(T===void 0){let O=new Image;new URL(V,location.href).origin!==location.origin&&(O.crossOrigin="anonymous"),O.src=V,k.set(V,O.decode().then(()=>{let Y=document.createElement("canvas");Y.width=Y.height=8;let a1=Y.getContext("2d",{willReadFrequently:!0});if(!a1)throw new Error("no canvas");a1.drawImage(O,0,0,8,8);let E=a1.getImageData(0,0,8,8).data,B=0,i1=0,o1=0,j=0;for(let e1=0;e1<E.length;e1+=4){let g1=E[e1+3]/255;B+=E[e1]*g1,i1+=E[e1+1]*g1,o1+=E[e1+2]*g1,j+=g1}k.set(V,j?[B/j,i1/j,o1/j]:null),S()}).catch(()=>{k.set(V,null)}));return}return T instanceof Promise?void 0:T}function Q(V){return V instanceof HTMLImageElement?V.currentSrc||V.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(V).backgroundImage)?.[1]}function F(V){let T=V.getBoundingClientRect();if(!T.width||!T.height)return{busy:!1};let O=!1,Y=0,a1=0,E=0,B=0;for(let i1 of[.2,.5,.8])for(let o1=0;o1<7;o1++){let j=T.left+T.width*(o1+.5)/7,e1=T.top+T.height*i1;for(let g1 of document.elementsFromPoint(j,e1)){if(a.contains(g1)||g1===document.documentElement||g1===document.body||!$(g1))continue;O=!0;let b1=Q(g1),p1=b1?x(b1):void 0;p1&&(Y+=p1[0],a1+=p1[1],E+=p1[2],B++);break}}return B>=5?{busy:O,color:[Y/B,a1/B,E/B]}:{busy:O}}let R=(V,T,O)=>V.map(Y=>Math.round(Y+(T-Y)*O)).join(" "),v1=0;function L(){v1=0;for(let V of n.keys()){let{busy:T,color:O}=F(V);if(V.classList.toggle("lg-navbar__glass--busy",T),O)V.style.setProperty("--lg-nav-rim",`rgb(${R(O,255,.45)} / .8)`),V.style.setProperty("--lg-nav-highlight",`rgb(${R(O,255,.7)} / .95)`),V.style.setProperty("--lg-nav-shadow",`rgb(${R(O,0,.35)} / .38)`);else for(let Y of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])V.style.removeProperty(Y)}}function S(){v1||(v1=requestAnimationFrame(L))}let _=!1;function J(){if(document.hidden){_=!0;return}z||(z=requestAnimationFrame(t1)),U(),S()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(z),cancelAnimationFrame(C),cancelAnimationFrame(v1),(z||C||v1)&&(_=!0),z=C=v1=0):_&&(_=!1,J())},{signal:r.signal});async function H(V,T,O,Y,a1){let E=new Image;E.src=T;try{await E.decode()}catch{return}if(V.width!==O||V.height!==Y||!V.copy)return;let B=Math.min(O,Y),i1=B/O,o1=B/Y;for(let[e1,g1]of Object.entries({x:0,y:0,width:1,height:1}))V.filter.setAttribute(e1,String(g1));V.filter.replaceChildren(o0("feImage",{href:T,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),o0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${i1} 0 0 0 ${(1-i1)/2} 0 ${o1} 0 0 ${(1-o1)/2} 0 0 1 0 0 0 0 0 1 0`}),o0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:a1/B})),V.filter.id=`${V.filter.id.replace(/-v\d+$/,"")}-v${++V.version}`,V.twin?.remove(),V.twin=V.filter.cloneNode(!0),V.twin.id=`${V.filter.id}-b`,V.filter.after(V.twin);let j=()=>y(V);j(),setTimeout(j,60),setTimeout(j,250)}let W=new ResizeObserver(J);o.addEventListener("change",J,{signal:r.signal}),addEventListener("scroll",S,{capture:!0,passive:!0,signal:r.signal}),c==="copy"&&(addEventListener("scroll",I,{capture:!0,passive:!0,signal:r.signal}),W.observe(document.documentElement),addEventListener("resize",U,{passive:!0,signal:r.signal})),a.after(i);function r1(V,T){W.unobserve(V),T.filter.remove(),T.twin?.remove(),V.style.removeProperty(K3),V.style.removeProperty(Y3),V.classList.remove("lg-navbar__glass--busy");for(let O of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])V.style.removeProperty(O);T.copy&&(P.delete(T.copy),T.copy.remove()),n.delete(V)}return{sync(V){for(let[T,O]of n)V.includes(T)||r1(T,O);for(let T of V)n.has(T)||n.set(T,d(T));J()},refreshSources(){for(let V of n.values())V.copy&&N(V.copy);J()},setTransparency(V){g=V,J()},destroy(){r.abort(),W.disconnect(),cancelAnimationFrame(z),cancelAnimationFrame(C),cancelAnimationFrame(v1);for(let[V,T]of n)r1(V,T);i.remove()}}}function V9(){let a=new Map;return{sync(c){for(let[s,h]of a)c.includes(s)||(h.remove(),a.delete(s));for(let s of c){let h=a.get(s);h||(h=document.createElement("span"),h.className="lg-navbar__rim",h.setAttribute("aria-hidden","true"),a.set(s,h)),h.parentElement!==s&&s.prepend(h)}},destroy(){for(let c of a.values())c.remove();a.clear()}}}function k9(a){if(a.dataset.navbarKey!==void 0)return`key:${a.dataset.navbarKey}`;if(a.id)return`id:${a.id}`;let c=a.getAttribute("data-navbar-row");if(a.hasAttribute("data-navbar-section")&&c)return`row:${c}`;let s=a.getAttribute("href");if(s!==null)return`href:${s}`}function Z9(a,c,s,h){let i=[...a].filter(o=>o.tagName===c.tagName),n=s(c);return i.find(o=>o===c)??(n===void 0?i.find(o=>s(o)===void 0&&h(o,c)):i.find(o=>s(o)===n))}function F9(a,c){if(!c||c==="none"||c==="auto"||c==="match-element"||!CSS.supports("view-transition-name",c))return;let s=["view-transition-name","view-transition-class"],h=s.map(n=>[a.style.getPropertyValue(n),a.style.getPropertyPriority(n)]);a.style.setProperty("view-transition-name",c),a.style.setProperty("view-transition-class","lg-navbar-live");let i=document.createElement("style");{let n=CSS.escape(c);i.textContent=`
      ::view-transition-group(${n}) { animation: none; }
      ::view-transition-image-pair(${n}) { isolation: auto; }
      ::view-transition-old(${n}) { display: none; }
      ::view-transition-new(${n}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(i)}return()=>{i.remove(),s.forEach((n,o)=>a.style.setProperty(n,...h[o]))}}var S9={distance:30,ratio:1.5,duration:0,delay:0},E9=["up","down","left","right"],B9=a=>a==="left"||a==="right"?"x":"y",D9={up:0,right:90,down:180,left:-90};function j2(a,c){let s=new AbortController,{signal:h}=s,i=n9(h),n=new WeakMap;for(let t of[a,...a.querySelectorAll("*")])n.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let o=document.createElement("span");o.className="lg-navbar__lens",o.setAttribute("aria-hidden","true"),a.classList.add("lg-navbar"),a.prepend(o);let r=F9(a,c.viewTransitionName);r&&i.add(r);let g=A9(),z=g&&(g!=="copy"||c.refractionSources!==!1)?y9(a,g,c.refractionSources||void 0):void 0,d=V9(),M=$8(a,i,z),f=s9(()=>R0("badges")),b=c.position,p=!1,D,u,y=!1,P=-1/0,N=c.layout??"row",I=c.maxRows,C=C5(c.overflow),U=!1,t1=new Set,$=new Map,k=c.enabled??(()=>!0),x=()=>b==="left"||b==="right",Q=t=>!J1.state?.replace||!!t.closest(`[${J3}]`),F=()=>[a,...a.querySelectorAll(R2)].filter(t=>t===a||Q(t)),R=()=>[...F().flatMap(t0),...O1().flatMap(t=>t0(t.host))].filter(Q),v1=()=>R().filter(t=>x1(t)&&!j3(t)),L=0,S=matchMedia("(prefers-reduced-motion: reduce)"),_=P1(0,t=>{o.style.translate=x()?`0 ${t}px`:`${t}px 0`,w1&&w2(),V(t)},{response:.38,dampingRatio:.92,onRest:N1}),J=.12,H,W=0,r1=P1(0,t=>{if(Math.abs(t)<.001){o.style.removeProperty("transform");return}let e=1+t,l=1-t*.5;o.style.transform=x()?`scale(${l}, ${e})`:`scale(${e}, ${l})`},{response:.3,dampingRatio:.7,precision:.001});i.add(()=>{clearTimeout(W),r1.set(0)});function V(t){if(!J||S.matches||o.hidden)return;let e=performance.now();if(H&&e-H.time<8)return;if(H){let m=Math.abs(t-H.offset)/((e-H.time)/1e3),v=Math.min(J,m/1500*J);r1.set(r1.value+(v-r1.value)*.4)}let l=H?e-H.time:0;H={offset:t,time:e},clearTimeout(W),W=window.setTimeout(()=>{H=void 0,r1.to(0)},Math.max(80,l*1.5))}let T=()=>{let t=O.value,e=Y.value;Math.abs(t-1)<.001&&Math.abs(e-1)<.001?o.style.removeProperty("scale"):o.style.scale=`${t.toFixed(4)} ${e.toFixed(4)}`},O=P1(1,T,{response:.32,dampingRatio:.72,precision:.001}),Y=P1(1,T,{response:.32,dampingRatio:.72,precision:.001}),a1=(t,e)=>{let l=getComputedStyle(o).getPropertyValue(t).trim().split(/\s+/).map(Number);return!l.length||l.some(m=>!Number.isFinite(m)||m<=0)?e:[l[0],l[1]??l[0]]},E="",B=()=>{let t=a.classList.contains("lg-navbar--dragging")?"drag":a.classList.contains("lg-navbar--pressed")?"press":"rest";if(t===E)return;E=t;let[e,l]=t==="drag"?a1("--lg-nav-lens-drag-scale",[1.22,1.38]):t==="press"?a1("--lg-nav-lens-press-scale",[1.08,1.05]):[1,1];if(S.matches){O.set(1),Y.set(1);return}O.to(e),Y.to(l)},i1=new MutationObserver(B);i1.observe(a,{attributes:!0,attributeFilter:["class"]}),i.add(()=>{i1.disconnect(),O.set(1),Y.set(1),o.style.removeProperty("scale")});let o1,j=0,e1=()=>a.getBoundingClientRect().top+a.clientTop,g1=()=>j+(o1===void 0?0:e1()-o1),b1=t=>{o.style.top=`${t-g1()}px`},p1=P1(0,t=>{b1(t),w1&&w2()},{response:.38,dampingRatio:.9,onRest:N1});function N1(){!u?.dragging&&!_.moving&&!p1.moving&&e0()}let w1,B0="inset(0 100% 0 0)",v0=t=>t?getComputedStyle(t).color:"",D0=t=>({label:v0(t?.querySelector("[data-navbar-label]")),icon:v0(t?.querySelector("[data-navbar-icon]"))}),K0=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function E1(){return R().filter(t=>x1(t)&&!t3(t))}function w0(t,e){if(!e.getClientRects().length)return;let l=[e.style.translate,e.style.scale,t.style.scale];e.style.translate="none",e.style.scale="none",t.style.scale="none";let m=e.getBoundingClientRect(),v=t.getBoundingClientRect();[e.style.translate,e.style.scale,t.style.scale]=l;for(let A of[e,t])A.getAttribute("style")||A.removeAttribute("style");let w=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(m.left-v.left)/w-t.clientLeft,top:(m.top-v.top)/w-t.clientTop,width:m.width/w,height:m.height/w}}function q0(t,e,l,m){let v=t.map(A=>{let q=A===n1?void 0:A.querySelector("[data-navbar-label]")??void 0,G=A.querySelector("[data-navbar-icon]")??void 0;return{item:A,label:q,icon:G,labelPlace:q&&w0(A,q),iconPlace:G&&w0(A,G)}}),w=(A,q,G,c1)=>{if(!q)return;let Z;return G&&(Z=q.cloneNode(!0),Z.removeAttribute("id"),Z.querySelectorAll("[id]").forEach(h1=>h1.removeAttribute("id")),Z.setAttribute("aria-hidden","true"),Z.classList.add("lg-navbar__ink"),Z.style.left=`${G.left}px`,Z.style.top=`${G.top}px`,Z.style.width=`${G.width}px`,Z.style.height=`${G.height}px`,Z.style.color=c1,Z.style.clipPath=B0,A.append(Z)),{element:q,copy:Z,painted:""}};return v.map(({item:A,label:q,icon:G,labelPlace:c1,iconPlace:Z})=>({item:A,label:w(A,q,c1,e.label),icon:w(A,G,Z,e.icon),base:m&&!K0(A)?l:D0(A)}))}function T0(){if(w1||o.hidden)return;let t=E1(),e=t.find(K0),l=D0(e),m=l;if(e){let v=e.hasAttribute("class");e.classList.add("lg-navbar__preview"),m=D0(e),e.classList.remove("lg-navbar__preview"),v||e.removeAttribute("class")}w1={tabs:q0(t,m,l,!!e),accent:m,unselected:l},a.classList.add("lg-navbar--inking")}function y4(t,e,l){if((l?Math.min(t.right,e.right)-Math.max(t.left,e.left):Math.min(t.bottom,e.bottom)-Math.max(t.top,e.top))<=0)return;let v=l?e.top:e.left,w=l?e.height:e.width;if(!w)return;let A=((l?t.top:t.left)-v)/w,q=((l?t.bottom:t.right)-v)/w,G=Math.max(0,Math.min(1,A)),c1=Math.max(0,Math.min(1,q));return c1>G?[G,c1]:void 0}function w2(){if(!w1)return;if(o.hidden||a.classList.contains("lg-navbar--lens-away")){for(let m of w1.tabs)V4(m,void 0,void 0);return}let t=o.getBoundingClientRect(),e=x(),l=w1.tabs.map(m=>({label:m.label?.element.getBoundingClientRect(),icon:m.icon?.element.getBoundingClientRect()}));w1.tabs.forEach((m,v)=>{let w=l[v];V4(m,w.label&&y4(t,w.label,e),w.icon&&y4(t,w.icon,e))})}function V4(t,e,l){k4(t.label,t.base.label,e),k4(t.icon,t.base.icon,l)}function k4(t,e,l){if(!t||(t.element.style.color!==e&&t.element.style.setProperty("color",e),!t.copy))return;let[m,v]=l??[0,0],w=q=>`${(q*100).toFixed(2)}%`,A=v<=m?B0:x()?`inset(${w(m)} 0 ${w(1-v)} 0)`:`inset(0 ${w(1-v)} 0 ${w(m)})`;A!==t.painted&&(t.painted=A,t.copy.style.clipPath=A)}function e8(t,...e){if(t instanceof HTMLElement||t instanceof SVGElement){for(let l of e)t.style.removeProperty(l);t.getAttribute("style")===""&&t.removeAttribute("style")}}function Z4(){if(!w1)return;let t=E1(),e=w1.tabs.filter(m=>t.includes(m.item));for(let m of w1.tabs)e.includes(m)||F4(m);let l=t.filter(m=>!e.some(v=>v.item===m));w1.tabs=[...e,...q0(l,w1.accent,w1.unselected,!0)],w2()}function F4(t){for(let e of[t.label,t.icon])e&&(e8(e.element,"color"),e.copy?.remove())}function e0(){if(w1){for(let t of w1.tabs)F4(t);w1=void 0,a.classList.remove("lg-navbar--inking")}}let Y0,P0=[];function q1(t){let e=a.getBoundingClientRect(),l=t.getBoundingClientRect(),m=g0.get(t),v=m?.spring.value??0;return{left:l.left-e.left-a.clientLeft+a.scrollLeft-(m?.dx??0)*v,top:l.top-e.top-a.clientTop+a.scrollTop-(m?.dy??0)*v,width:l.width,height:l.height}}function M0(t){let e=q1(t);return x()?{start:e.top,size:e.height}:{start:e.left,size:e.width}}function _0(t,e,l=!1){let m=q1(t),v=x()?m.width:e??m.width,w=x()?e??m.height:m.height;o.style.width=`${v}px`,o.style.height=`${w}px`,o.style.left=x()?`${m.left}px`:"0";let A=(x()?0:m.top)+g1();l&&!o.hidden?(Math.abs(p1.target-A)>.05&&p1.to(A),b1(p1.value)):p1.set(A),L=x()?w:v,o.hidden=!1}function s8(){for(let t of R()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let e=t.querySelector("[data-navbar-label]")?.textContent?.trim();e&&(t.setAttribute("aria-label",e),t1.add(t))}}let f0=new Map,O1=()=>[...f0.values()],B1=t=>t&&O1().find(e=>e.button===t||e.host.contains(t)),t3=t=>!!(B1(t)?.host.matches(".lg-navbar__overflow--menu")&&B1(t)?.host.contains(t)),s0=t=>B1(t)?.button===t,a3=()=>O1().find(t=>t.popover.open),M2=()=>O1().forEach(t=>t.popover.hide()),U0=t=>{let e=C0(t);return i0(e===a?t:e)??1},C0=t=>T1.get(t)??t.parentElement??a,T1=new Map,c3=new Map,e3=new Map,J0=new WeakMap,f2=[];function l8(t){let e=f0.get(t);if(e)return e;let l=C??{},m=l.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let X of["data-navbar-action","data-navbar-generated"])v.setAttribute(X,"");v.setAttribute("data-navbar-overflow","never");let w=l.trigger==="dots",A=l.icon?l.icon.cloneNode(!0):Q3(w?h9:l9);(w||l.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",l.label??"More")),A.setAttribute("data-navbar-icon",""),A.setAttribute("aria-hidden","true");let q=document.createElement("span");q.setAttribute("data-navbar-label",""),q.textContent=l.label??"More";let G=document.createElement("span");G.className="lg-navbar__badge",G.dataset.kind="dot",G.setAttribute("aria-hidden","true"),G.hidden=!0,v.append(A,q,G);let c1=document.createElement("div");c1.className=`lg-navbar__overflow lg-navbar__overflow--${m}`,m==="expand"&&c1.classList.add(`lg-navbar__overflow--${l.surface??"shared"}`);let Z=x5(v,c1,{container:a,label:l.label??"More",className:`lg-navbar__popover lg-navbar__popover--${m}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:m==="expand"?12:10,...l.boundary?{boundary:l.boundary}:{},spring:()=>R0("popovers"),get closeOnScroll(){return C?.closeOnScroll??!1},onOpen:()=>C1(),onClose:()=>C1()}),h1={button:v,dot:G,host:c1,popover:Z};return f0.set(t,h1),h1}function s3(t){for(let[e,l]of f0)if(!(t!==void 0&&t!==e)){for(let m of t0(l.host))l3(m);f0.delete(e),l.popover.destroy(),d0(l.button),l.button.remove()}}function C2(){let t=e=>{let l=new Set(t0(e).filter(m=>!s0(m)&&Q(m)));return[...e.childNodes].flatMap(m=>{let v=e3.get(m);return v&&Q(v)?[v]:l.has(m)?[m]:e===a&&m instanceof HTMLElement&&m.hasAttribute("data-navbar-section")?t(m):[]})};return t(a)}function l3(t){let e=c3.get(t);e?.parentNode?e.replaceWith(t):(T1.get(t)??a).append(t),e&&e3.delete(e),c3.delete(t),T1.delete(t)}function S4(){for(let t of O1())for(let e of t0(t.host))l3(e)}function h3(t){let e=getComputedStyle(t),l=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,k1.value)):1,m=0;for(let w of t.children){if(w.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let A=w.getBoundingClientRect().width/l;m=Math.max(m,A,w instanceof HTMLElement?w.scrollWidth:0)}let v=m+j1(e.paddingLeft)+j1(e.paddingRight)+j1(e.borderLeftWidth)+j1(e.borderRightWidth);return Math.ceil(Math.max(j1(e.minWidth),v)*100)/100}let i3=t=>[a.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function E4(t){if(!h8(t))return 0;let e=J0.get(t),l=e&&e.key===i3(t)?e.width:void 0;if(t.parentElement&&!B1(t)?.host.contains(t)){if(U)return l??h3(t);let m=h3(t);return J0.set(t,{key:i3(t),width:m}),m}return l}function h8(t){return t.hidden||!T1.has(t)&&t.closest("[hidden]")||T1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:B1(t)?.host.contains(t)||t.getClientRects().length>0}function i8(){if(b==="top"||b==="bottom"){let l=getComputedStyle(a),m=j1(l.getPropertyValue("--lg-nav-offset"))||12;return o8(l.position).clientWidth-2*m}let t=a.parentElement;if(!t)return 1/0;let e=getComputedStyle(t);return t.clientWidth-j1(e.paddingLeft)-j1(e.paddingRight)}function o8(t){if(t!=="fixed")return a.offsetParent??document.documentElement;for(let e=a.parentElement;e&&e!==document.body;e=e.parentElement){let l=getComputedStyle(e);if(l.transform!=="none"||l.filter!=="none"||l.backdropFilter!=="none"||/paint|layout|strict|content/.test(l.contain)||l.containerType!=="normal")return e}return document.documentElement}let o3=t=>{let e=getComputedStyle(t);return{pad:j1(e.paddingLeft)+j1(e.paddingRight)+j1(e.borderLeftWidth)+j1(e.borderRightWidth),gap:j1(e.columnGap)}};function r3(t,e,l,m,v,w=!1){if(v)return t.length?[t]:[];let A=[],q=[],G=m,c1=t[0]?.row;for(let Z of t){let h1=(q.length?l:0)+Z.width,X=q.length>0&&Z.row!==void 0&&Z.row!==c1;q.length&&(X||!w&&G+h1>e+.5)&&(A.push(q),q=[],G=m),Z.row!==void 0&&(c1=Z.row),G+=(q.length?l:0)+Z.width,q.push(Z)}return q.length&&A.push(q),A}let n3=(t,e,l)=>l+t.reduce((m,v)=>m+v.width,0)+e*Math.max(0,t.length-1),Q0=()=>!x()&&N!=="row",m3=()=>C?.style==="scroll"&&!Q0(),r8=()=>!x()&&C!==void 0&&C.style!=="scroll",n8=()=>F().length>1,x2=new Set,I0=[],W1=[];function B4(){for(let t of x2)t.style.removeProperty("order");x2=new Set,I0.splice(0).forEach(t=>t.remove());for(let t of W1.filter(e=>e.parentElement===a))t.remove(),W1.splice(W1.indexOf(t),1);a.style.removeProperty("--_lg-rows-width"),a.style.removeProperty("--_lg-equal-width")}let v3=new Set;function D4(){for(let t of v3)t.style.removeProperty("--_lg-section-equal-width");v3.clear()}function m8(){if(a.classList.toggle("lg-navbar--scroll-overflow",m3()),J1.state)return;let t=Q0(),e=t&&N==="rows"&&e2().some(s1=>i0(s1)!==void 0),l=n8(),m=e&&!l,v=r8(),w=v&&e,A=v&&t&&N==="rows"&&C?.perRow===!0;a.classList.toggle("lg-navbar--multirow",t),a.classList.toggle("lg-navbar--wrap",t&&N==="wrap"),a.classList.toggle("lg-navbar--split",m),R8(),D4();let q=[...p0.keys()].filter(s1=>s1.classList.contains("lg-navbar__collapse-hidden"));q.forEach(s1=>s1.classList.remove("lg-navbar__collapse-hidden"));let G=C2(),c1=G.map(E4);c1.some(s1=>s1===void 0)&&(S4(),G=C2(),c1=G.map(E4));let Z=c1.map(s1=>s1??0),h1=a.classList.contains("lg-navbar--equal")||u0,X=h1?Math.max(0,...Z):0;h1&&t?(Z=Z.map(s1=>s1?X:0),a.style.setProperty("--_lg-equal-width",`${X}px`)):a.style.removeProperty("--_lg-equal-width");let K=new Map(G.map((s1,d1)=>[s1,Z[d1]??0])),l1=G.filter(s1=>(K.get(s1)??0)>0),u1=A?[...new Set(l1.map(U0))].sort((s1,d1)=>s1-d1):v?[0]:[];for(let s1 of f0.keys())u1.includes(s1)||s3(s1);let m1=i8(),z1=o3(a),Q1=v?I??(t?1/0:1):1/0;function L1(s1){return e?U0(s1):t?i0(C0(s1)===a?s1:C0(s1)):void 0}function n0(s1,d1,I1,Z0=0,i2=0){let X1=[],b0=new Map;for(let H1 of s1){let S1=C0(H1),R1=K.get(H1)??0;if(S1===a)X1.push({element:H1,width:R1,row:L1(H1)});else{let G1=b0.get(S1)??[];G1.push(R1),b0.set(S1,G1)}}let _2=s1.at(-1),I2=A?i2:n1?s2():_2&&L1(_2);d1&&I1===a?X1.push({element:d1.button,width:Z0,row:I2}):d1&&I1&&b0.set(I1,[...b0.get(I1)??[],Z0]);let h0=new Map;for(let H1 of F().slice(1)){let S1=b0.get(H1);if(!S1?.length)continue;let R1=o3(H1),G1=R1.pad+R1.gap*(S1.length-1),$1=H1.hasAttribute("data-navbar-equal")&&!x(),U1=$1?Math.max(...S1):0;$1&&h0.set(H1,{count:S1.length,overhead:G1,natural:U1}),X1.push({element:H1,width:G1+($1?U1*S1.length:S1.reduce((f1,Y1)=>f1+Y1,0)),row:e?i0(H1)??1:t?i0(H1):void 0})}let o2=new Map;for(let H1 of X1){let S1=H1.row??1;o2.set(S1,[...o2.get(S1)??[],H1])}for(let H1 of o2.values()){let R1=z1.pad+z1.gap*Math.max(0,H1.length-1),G1=0;for(let U1 of H1){let f1=h0.get(U1.element);f1?(R1+=f1.overhead,G1+=f1.natural*f1.count):R1+=U1.width}let $1=G1?Math.min(1,Math.max(0,(m1-R1)/G1)):1;for(let U1 of H1){let f1=h0.get(U1.element);if(!f1)continue;let Y1=Math.max(1,f1.natural*$1);U1.width=f1.overhead+f1.count*Y1,U1.equalItemWidth=Y1}}return X1.sort((H1,S1)=>(H1.row??1)-(S1.row??1))}let K8=s1=>{let d1=r3(s1,m1,z1.gap,z1.pad,!t,w);return d1.length<=Q1&&d1.every(I1=>n3(I1,z1.gap,z1.pad)<=m1+.5)},R3=[],T2=[];v||T2.push(...n0(l1));for(let s1 of u1){let d1=l8(s1),I1=A?l1.filter(f1=>U0(f1)===s1):l1,Z0=I1.at(-1)?C0(I1.at(-1)):a;d1.button.parentElement!==Z0&&!d1.button.parentElement?.isConnected&&Z0.append(d1.button),A&&Z0===a?d1.button.dataset.navbarRow=String(s1):delete d1.button.dataset.navbarRow;let i2=Math.max(u8(d1),X),X1=I1.filter(f1=>f1.getAttribute("data-navbar-overflow")!=="never"),b0=M1&&e&&!A?[...X1].sort((f1,Y1)=>Number(V0(f1))-Number(V0(Y1))):X1,_2=v8(A?C?.rowLimits?.[s1]??C?.maxVisible:C?.maxVisible),I2=new Map,h0=new Set(b0.filter(f1=>{let Y1=C0(f1),r2=I2.get(Y1)??0;return r2>=g8(Y1)?!1:(I2.set(Y1,r2+1),!0)}).slice(0,_2)),o2=new Set(I1.filter(f1=>!X1.includes(f1))),H1=()=>I1.filter(f1=>o2.has(f1)||h0.has(f1)),S1=n1?.parentElement??void 0,R1=!A&&S1?S1:Z0,G1,$1;for(;$1=h0.size<X1.length,G1=n0(H1(),$1?d1:void 0,R1,i2,s1),!K8(G1);){!$1&&h0.size&&(G1=n0(H1(),d1,R1,i2,s1));let Y1=r3(G1,m1,z1.gap,z1.pad,!t,w).find(n2=>n3(n2,z1.gap,z1.pad)>m1+.5)?.[0]?.row,r2=b0.findLast(n2=>h0.has(n2)&&(Y1===void 0||L1(n2)===Y1));if(!r2)break;h0.delete(r2)}let U1=X1.filter(f1=>!h0.has(f1));T2.push(...n0(H1(),$1?d1:void 0,R1,i2,s1)),R3.push($1?{entry:d1,away:U1,host:R1}:{entry:d1,away:U1})}for(let[s1]of T1)R3.find(({away:I1})=>I1.includes(s1))?.entry.host.contains(s1)||l3(s1);q.forEach(s1=>s1.classList.add("lg-navbar__collapse-hidden"));for(let s1 of R3)p8(s1.entry,s1.away,s1.host);let P2=G.filter(s1=>T1.has(s1));(P2.length!==f2.length||P2.some((s1,d1)=>f2[d1]!==s1))&&(f2=P2,c.onOverflowChange?.([...P2]));for(let{element:s1,equalItemWidth:d1}of T2)d1!==void 0&&(v3.add(s1),s1.style.setProperty("--_lg-section-equal-width",`${d1}px`));let Y8=T2.filter(({element:s1,row:d1})=>!(k1.value===0&&l0(s1,d1)));t?d8(r3(Y8,m1,z1.gap,z1.pad,!1,w),z1,m):B4(),y0()}function v8(t){return X3(t,window.innerWidth)}function g8(t){return t===a?1/0:m9(t.dataset.navbarMaxVisible,window.innerWidth)}function u8({button:t}){let e=t.hidden;t.hidden=!1;let l=J0.get(t),m=i3(t),v=U&&l?.key===m?l.width:h3(t);return U||J0.set(t,{key:m,width:v}),t.hidden=e,v}function p8(t,e,l){let m=document.activeElement,{button:v,host:w,popover:A}=t;for(let[q,G]of e.entries()){if(!w.contains(G)){G0(G);let c1=document.createComment("navbar overflow");T1.set(G,C0(G)),G.before(c1),c3.set(G,c1),e3.set(c1,G)}w.children[q]!==G&&w.insertBefore(G,w.children[q]??null)}v.hidden=!l,l&&(v.parentElement!==l||v.nextElementSibling)&&l.append(v),(!l||Z1&&l0(l))&&A.open&&A.hide(),m instanceof HTMLElement&&m!==document.activeElement&&m.isConnected&&w.contains(m)&&(A.open?m:v).focus({preventScroll:!0}),t.dot.hidden=!e.some(q=>f.entries.has(q))}function d8(t,e,l){let m=Math.max(0,...t.map(w=>n3(w,e.gap,e.pad)));a.style.setProperty("--_lg-rows-width",`${Math.ceil(m+1)}px`);let v=new Set;t.forEach((w,A)=>{for(let q of w)v.add(q.element),q.element.style.order!==String(A*2)&&(q.element.style.order=String(A*2))});for(let w of x2)v.has(w)||w.style.removeProperty("order");for(x2=v;I0.length<t.length-1;){let w=document.createElement("span");w.className="lg-navbar__break",w.setAttribute("aria-hidden","true"),a.append(w),I0.push(w)}I0.splice(Math.max(0,t.length-1)).forEach(w=>w.remove()),I0.forEach((w,A)=>{w.style.order=String(A*2+1)}),Z2=t,y0(),$4(l?t:[],e.pad/2)}function g3(t,e,l){let m=W1.filter(v=>v.parentElement===e);for(;m.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),e.insertBefore(v,e===a?o.nextSibling:e.firstChild),W1.push(v),m.push(v)}for(let v of m.splice(t.length))v.remove(),W1.splice(W1.indexOf(v),1);t.forEach((v,w)=>{let A=m[w];if(!A)return;let q=v.map(X=>e===a?q1(X):{left:X.offsetLeft,top:X.offsetTop,width:X.offsetWidth,height:X.offsetHeight}),G=Math.min(...q.map(X=>X.left))-l,c1=Math.min(...q.map(X=>X.top))-l,Z=Math.max(...q.map(X=>X.left+X.width))+l,h1=Math.max(...q.map(X=>X.top+X.height))+l;Object.assign(A.style,{left:`${G}px`,top:`${c1}px`,width:`${Z-G}px`,height:`${h1-c1}px`})})}function z8(t){let e=t0(a).filter(x1),l=t&&e.length>0&&!a.classList.contains("lg-navbar--multirow");a.classList.toggle("lg-navbar--mixed",l);for(let m of t0(a))m.removeAttribute("data-lg-navbar-run");if(!l){if(!a.classList.contains("lg-navbar--split"))for(let m of W1.filter(v=>v.parentElement===a))m.remove(),W1.splice(W1.indexOf(m),1);return}e[0]?.setAttribute("data-lg-navbar-run",e.length===1?"only":"start"),e.length>1&&e[e.length-1]?.setAttribute("data-lg-navbar-run","end"),g3([e],a,4)}function b8({focus:t=!1,row:e}={}){let l=e===void 0?O1().findLast(({button:m})=>x1(m)):f0.get(e);l&&u3(l,t)}function u3(t,e=!1){if(x1(t.button)){for(let l of O1())l!==t&&l.popover.hide();t.popover.show({focus:e})}}let p3={reflow:!1,popovers:!1,tap:!1,badges:!1},q4=!1,R0=t=>p3[t]&&!S.matches;function T4(t){let e=t===!0,l=typeof t=="object"?t:{};p3={reflow:e||!!l.reflow,popovers:e||!!l.popovers,tap:e||!!l.tap,badges:e||!!l.badges},a.classList.toggle("lg-navbar--anim-tap",p3.tap)}let g0=new Map,w8=()=>q4&&R0("reflow")&&!u?.dragging&&!a.classList.contains("lg-navbar--compacting")&&k();function d3(){let t=new Map;for(let e of R())!B1(e)?.host.contains(e)&&x1(e)&&t.set(e,e.getBoundingClientRect());return t}function z3(t){for(let e of R()){if(B1(e)?.host.contains(e)||!x1(e))continue;let l=e.getBoundingClientRect(),m=g0.get(e),v=m?.spring.value??0,w=l.left-(m?m.dx*v:0),A=l.top-(m?m.dy*v:0),q=t.get(e),G=q?q.left-w:0,c1=q?q.top-A:10;if(q&&Math.abs(G)<.5&&Math.abs(c1)<.5)continue;let Z=m??{dx:0,dy:0,entering:!q,translate:e.style.translate,opacity:e.style.opacity,spring:P1(0,h1=>{let X=g0.get(e);X&&(e.style.translate=`${(X.dx*h1).toFixed(2)}px ${(X.dy*h1).toFixed(2)}px`,X.entering&&(e.style.opacity=String(Math.min(1,Math.max(0,1-h1)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>G0(e)})};Z.dx=G,Z.dy=c1,g0.set(e,Z),Z.spring.set(1),Z.spring.to(0)}}let X0=new Map;function P4(t,e){if(!e||S.matches||!k())return;$0(t);let l=t.cloneNode(!0);for(let G of[l,...l.querySelectorAll("[id]")])G.removeAttribute("id");for(let{name:G}of[...l.attributes])(G.startsWith("data-")||G==="aria-current")&&l.removeAttribute(G);let{left:m,top:v}=a.getBoundingClientRect(),w=getComputedStyle(t);Object.assign(l.style,{position:"absolute",left:`${e.left-m-a.clientLeft}px`,top:`${e.top-v-a.clientTop}px`,width:`${e.width}px`,height:`${e.height}px`,boxSizing:"border-box",color:w.color,pointerEvents:"none",order:"",translate:"none",display:w.display,justifyItems:w.justifyItems,alignContent:w.alignContent,gap:w.gap,padding:w.padding,background:"transparent",border:"0",font:w.font}),l.inert=!0,l.setAttribute("aria-hidden","true"),l.setAttribute("data-navbar-generated","");let A=document.createElement("span");A.style.display="contents",A.append(l),a.append(A);let q=P1(1,G=>{l.style.opacity=String(G),l.style.translate=`0 ${(1-G)*8}px`},{precision:.002,onRest:()=>$0(t)});X0.set(t,{overlay:A,motion:q}),q.to(0)}function $0(t){let e=X0.get(t);e&&(e.motion.stop(),e.overlay.remove(),X0.delete(t))}function G0(t){let e=g0.get(t);e&&(e.spring.stop(),t.style.translate=e.translate,t.style.opacity=e.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),g0.delete(t))}function M8(t){if(!R().includes(t))throw new Error("The button does not belong to this navbar.")}let b3=new WeakSet;function f8(t,e){if(M8(t),b3.add(t),t.hidden===e)return;e||$0(t);let l=!S.matches&&k()&&!u?.dragging&&!k1.moving?d3():void 0;e&&(P4(t,l?.get(t)),t.contains(document.activeElement)&&R().find(v=>v!==t&&a.contains(v)&&x1(v))?.focus({preventScroll:!0}),$.get(t)?.hide(),G0(t)),t.hidden=e,r0(!1),l&&z3(l)}let w3=!1;function C8(t,e={}){let{key:l,animate:m=!0}=e;if(h.aborted||t===a||a.contains(t))return;J1.hide(!1);let v=document.activeElement,w=m&&!S.matches&&k()?d3():void 0,A=v instanceof HTMLElement&&a.contains(v);M2(),S4(),e0(),w3=!0;try{x8(t,l,w),e.layout!==void 0&&(N=e.layout),e.maxRows!==void 0&&(I=e.maxRows??void 0),e.collapsible!==void 0&&j8(e.collapsible)}finally{w3=!1}r0(!w),w&&z3(w),A&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:E3()??n1??O1().at(-1)?.button)?.focus({preventScroll:!0})}function x8(t,e,l){let m=new Set(R().filter(K=>K!==n1&&!s0(K)));for(let K of m)G0(K);let v=F().slice(1),w=t.ownerDocument!==document||!t.isConnected,A=K=>e?.(K)??k9(K),q=(K,l1)=>Z9(K,l1,A,h1);function G(K,l1,u1){if(K!==l1){for(let{name:m1}of[...K.attributes])!u1.has(m1)&&!l1.hasAttribute(m1)&&K.removeAttribute(m1);for(let{name:m1,value:z1}of l1.attributes)!u1.has(m1)&&K.getAttribute(m1)!==z1&&K.setAttribute(m1,z1)}}let c1=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],Z="lg-navbar__glass--busy",h1=(K,l1)=>{let u1=K.cloneNode(!0);if(u1.style.removeProperty("order"),u1.removeAttribute("data-lg-navbar-run"),u1.getAttribute("style")===""&&u1.removeAttribute("style"),K instanceof HTMLButtonElement||K instanceof HTMLAnchorElement){t1.has(K)&&u1.removeAttribute("aria-label");for(let m1 of u1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))m1.remove()}if(K.hasAttribute("data-navbar-section")){u1.classList.remove(Z),!u1.className&&!l1.hasAttribute("class")&&u1.removeAttribute("class");for(let m1 of c1)l1.style.getPropertyValue(m1)||u1.style.removeProperty(m1);return u1.getAttribute("style")||u1.removeAttribute("style"),u1.cloneNode(!1).isEqualNode(l1.cloneNode(!1))}return u1.isEqualNode(l1)};function X(K){let l1=q(m,K);if(!l1){let L1=w?K:K.cloneNode(!0);return L1.getAttribute("data-navbar-hidden")==="false"&&(L1.hidden=!1),L1}m.delete(l1),d0(l1),t1.delete(l1)&&l1.removeAttribute("aria-label");let u1=f.entries.get(l1),m1=new Set(["data-lg-navbar-run"]);u1&&m1.add("aria-describedby"),$.has(l1)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(L1=>m1.add(L1));let z1=K.getAttribute("data-navbar-hidden");(K.hidden||z1==="false")&&b3.delete(l1),b3.has(l1)&&m1.add("hidden"),G(l1,K,m1),z1==="false"&&(l1.hidden=!1);let Q1=Array.from(l1.childNodes).filter(L1=>L1!==u1?.badge&&L1!==u1?.text);if(Q1.length!==K.childNodes.length||Q1.some((L1,n0)=>!L1.isEqualNode(K.childNodes[n0]))){for(let L1 of Q1)L1.parentNode?.removeChild(L1);l1.prepend(...Array.from(K.childNodes,L1=>L1.cloneNode(!0)))}return J0.delete(l1),l1}for(let K of t.querySelectorAll(`${R2}, ${A5}`)){if(!K.hasAttribute("data-navbar-section")){a.append(X(K));continue}let l1=q(v,K),u1=l1??(w?K:K.cloneNode(!1));if(l1){v.splice(v.indexOf(l1),1),d0(l1);let z1=l1.classList.contains(Z),Q1=c1.map(L1=>[L1,l1.style.getPropertyValue(L1)]);G(l1,K,new Set),z1&&l1.classList.add(Z);for(let[L1,n0]of Q1)n0&&!l1.style.getPropertyValue(L1)&&l1.style.setProperty(L1,n0)}let m1=u1===K?null:u1.querySelector(":scope > [data-navbar-generated]");for(let z1 of t0(K)){let Q1=X(z1);u1!==K?u1.insertBefore(Q1,m1):Q1!==z1&&z1.replaceWith(Q1)}a.append(u1)}for(let K of m){P4(K,l?.get(K)),$.get(K)?.destroy();let l1=f.entries.get(K);l1&&(l1.badge.remove(),l1.text.remove(),l1.describedBy===null?K.removeAttribute("aria-describedby"):K.setAttribute("aria-describedby",l1.describedBy),f.forget(K)),t1.delete(K)&&K.removeAttribute("aria-label"),d0(K),K.remove(),T1.delete(K),L0.get(K)?.stop(),L0.delete(K),k0.get(K)?.stop(),k0.delete(K)}v.forEach(K=>{d0(K),K.remove()})}let L2=!1;function C1(t=!1){if(w3||h.aborted||L2)return;let e=w8()&&!k1.moving?d3():void 0;r0(e?!1:t),e&&z3(e)}function r0(t){if(!(h.aborted||L2)){L2=!0;try{L8(t)}finally{L2=!1}}}function L8(t){w1&&!_.moving&&!p1.moving&&!u?.dragging&&e0();let e=k();a.classList.toggle("lg-navbar--enabled",e),s8();let l=F().slice(1);a.classList.toggle("lg-navbar--sectioned",l.length>0),U&&a.classList.contains("lg-navbar--compacting")||m8(),z8(l.length>0);let m=a.classList.contains("lg-navbar--split"),v=l.length?l:m?W1.filter(c1=>c1.parentElement===a):[a],w=a3();if(w&&(w.host.classList.contains("lg-navbar__overflow--individual")&&g3(t0(w.host).map(c1=>[c1]),w.host,0),w.host.classList.contains("lg-navbar__overflow--shared")?v.push(w.host):w.host.classList.contains("lg-navbar__overflow--individual")&&v.push(...W1.filter(c1=>c1.parentElement===w.host))),z?.sync(e?v:[]),d.sync(e?v:[]),D8(),a.classList.toggle("lg-navbar--free",_4()),M.update(),X4())return;let A=E3();if(!A){o.hidden=!0,_.stop(),p1.stop(),e0();return}_0(A,void 0,!t&&e);let{start:q}=M0(A),G=Y0&&performance.now()-Y0.at<600?Y0.value:void 0;Y0=void 0,t||!e?(u?.dragging||e0(),_.set(q)):((Math.abs(_.value-q)>.5||_.moving||p1.moving)&&T0(),(Math.abs(_.target-q)>.05||!_.moving&&Math.abs(_.value-q)>.05||G!==void 0)&&_.to(q,G))}function _4(){return x()||p?!1:a.classList.contains("lg-navbar--multirow")||O1().some(({button:t})=>!t.hidden)||$.size>0}function t2(t){let e=t.target instanceof Element?t.target.closest("button, a[href]"):null;return e&&R().includes(e)&&x1(e)?e:null}function x0(t){let e=a.getBoundingClientRect();return{x:t.clientX-e.left-a.clientLeft,y:t.clientY-e.top-a.clientTop}}function I4(t){let e=x0(t);return x()?e.y:e.x}function H2(t){return t.parentElement?t0(t.parentElement):[]}function R4(t){if(t.length===0)return;let e=t[0].parentElement,l=H2(t[0]).filter(w=>!s0(w));if(!e||t.length!==l.length||new Set(t).size!==t.length||t.some(w=>!l.includes(w)||!R().includes(w)))throw new Error("Pass every button in one navbar section exactly once.");let m=document.activeElement;l.map(w=>{let A=document.createComment("navbar reorder");return w.before(A),A}).forEach((w,A)=>w.replaceWith(t[A])),(m instanceof HTMLButtonElement||m instanceof HTMLAnchorElement)&&t.includes(m)&&m.focus({preventScroll:!0}),c.onReorder?.([...t],e),C1(!0)}function G4(t,e){if(t===e)return;let l=H2(t).filter(v=>!s0(v)),m=l.indexOf(e);m<0||(l.splice(l.indexOf(t),1),l.splice(m,0,t),R4(l))}let L0=new Map;function H8(t){let e=L0.get(t);return e||(e=P1(0,l=>{Math.abs(l)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",l.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),L0.set(t,e)),e}function A2(){for(let t of L0.values())t.to(0)}let y2=new Map;function A8(t){if(!R0("tap"))return;let e=t.querySelector("[data-navbar-icon]");if(!e)return;let l=y2.get(e);l||(l=P1(0,m=>{Math.abs(m)<.001?e.style.removeProperty("--_lg-bounce"):e.style.setProperty("--_lg-bounce",m.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),y2.set(e,l)),l.set(1),l.to(0)}function M3(t){t.getAttribute("aria-current")!=="page"&&A8(t);for(let e of a.querySelectorAll('[aria-current="page"]'))e.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function y8(t){c.autoSelect!==!1&&M3(t),c.onSelect?.(t)}function j4(t,{keyboard:e=!1,swipe:l=!1,keepOpen:m=!1}={}){if(t===n1){a5();return}let v=B1(t);if(v?.button===t){!m&&v.popover.open?v.popover.hide({reason:"trigger"}):u3(v,e);return}let w=J1.state;if(w?.back&&t===w.back){let{onBack:G}=w;J1.hide(e),G?.();return}let A=$.get(t);if(A){m?A.show():A.toggle({focus:e});return}let q=v?.host.contains(t);j3(t)?c.onAction?.(t):l&&t instanceof HTMLAnchorElement?t.click():y8(t),q&&v?.popover.hide({reason:"selection",restoreFocus:e})}let V2=null;function f3(){let t=typeof c.doubleTap=="object"?c.doubleTap.scroller:void 0;((typeof t=="function"?t():t)??window).scrollTo({top:0,behavior:S.matches?"auto":"smooth"})}function V8(t){if(c.doubleTap===!1||t===n1||B1(t)?.button===t||$.has(t)||J1.state?.back===t)return;let e=performance.now(),l=typeof c.doubleTap=="object"&&c.doubleTap.interval||350;if(V2?.item===t&&e-V2.time<=l){V2=null;let v=t.dataset.navbarDoubleTap||typeof c.doubleTap=="object"&&c.doubleTap.action||"top";v==="top"?f3():typeof v=="function"?v(t,f3):v!=="none"&&c.onItemDoubleTap?.(t,f3)}else V2={item:t,time:e}}function N4(t,e){let l=t.map(({start:m,size:v})=>m+v/2);if(e<=l[0])return t[0].size;for(let m=1;m<t.length;m++)if(e<=l[m]){let v=(e-l[m-1])/(l[m]-l[m-1]||1);return t[m-1].size+(t[m].size-t[m-1].size)*v}return t[t.length-1].size}function k8(t){if(t.length<2)return 0;let e=t[0],l=t[t.length-1],m=(l.time-e.time)/1e3;return m>0?(l.position-e.position)/m:0}function a2(){return u?.draggedItem?H2(u.draggedItem).filter(t=>x1(t)&&!s0(t)):R().filter(t=>x1(t)&&(N3(t)||t===n1))}function O4(t,e){return t.reduce((l,m)=>{let{start:v,size:w}=M0(m);if(!l)return m;let A=M0(l);return Math.abs(v+w/2-e)<Math.abs(A.start+A.size/2-e)?m:l},void 0)}function W4(t,e){let l,m=1/0;for(let v of t){let w=q1(v),A=Math.max(w.left-e.x,0,e.x-w.left-w.width),q=Math.max(w.top-e.y,0,e.y-w.top-w.height),G=A*A+q*q*1.4;G<m&&(l=v,m=G)}return l}let Z8=(t,e)=>{let l=q1(t);return x()?e.y>=l.top&&e.y<=l.top+l.height:e.x>=l.left&&e.x<=l.left+l.width},H0=(t,e,l)=>{let m=q1(t);return e.x>=m.left-l&&e.x<=m.left+m.width+l&&e.y>=m.top-l&&e.y<=m.top+m.height+l};function F8(t){let e=t.getAttribute("data-navbar-item-swipe");if(e===null)return[];let l=e.split(/\s+/).filter(Boolean);return l.length?E9.filter(m=>l.includes(m)):x()?["left","right"]:["up","down"]}function C3(t,e,l){let{distance:m,ratio:v,duration:w,delay:A}={...S9,...c.itemSwipe},q=t.clientX-e.x,G=t.clientY-e.y,c1=l.axis??(Math.abs(q)>Math.abs(G)?"x":"y"),[Z,h1]=c1==="x"?[q,G]:[G,q],X=c1==="x"?Z<0?"left":"right":Z<0?"up":"down",K=l.movedAt??l.pressedAt,l1=K-l.pressedAt>=A&&(w<=0||performance.now()-K<=w)&&Math.abs(Z)>=m&&Math.abs(Z)>=Math.abs(h1)*v&&l.directions.includes(X),u1=Math.abs(Z);return{direction:X,distance:u1,progress:Math.min(1,u1/(m||1)),ready:l1}}let K1;function S8(t,e){if(!c.itemSwipe?.indicator)return;if(!e){K1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}K1||(K1=document.createElement("span"),K1.className="lg-navbar__swipe-hint",K1.setAttribute("aria-hidden","true"),a.append(K1));let l=q1(t),m=6,v={up:{x:l.left+l.width/2,y:l.top-m},down:{x:l.left+l.width/2,y:l.top+l.height+m},left:{x:l.left-m,y:l.top+l.height/2},right:{x:l.left+l.width+m,y:l.top+l.height/2}}[e.direction],w=10+22*e.progress;K1.style.setProperty("--_lg-hint-x",`${v.x}px`),K1.style.setProperty("--_lg-hint-y",`${v.y}px`),K1.style.setProperty("--_lg-hint-length",`${w}px`),K1.style.setProperty("--_lg-hint-angle",`${D9[e.direction]}deg`),K1.classList.add("lg-navbar__swipe-hint--on"),K1.classList.toggle("lg-navbar__swipe-hint--ready",e.ready)}function x3(t,e){S8(t,e),c.onItemSwipeProgress?.(t,e)}function L3(t,e=!1){if(!u||u.id!==t.pointerId)return;let{dragging:l,draggedItem:m,free:v,openedOverflow:w,collapseBeforePreview:A,swipe:q,origin:G}=u;if(q?.active){u=void 0,a.classList.remove("lg-navbar--pressed"),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),P=performance.now();let X=e?void 0:C3(t,G,q);X?.ready&&c.onItemSwipe?.(q.item,X.direction),x3(q.item,null);return}let c1=x0(t),Z=l&&!e?v?H3(a2(),c1):O4(a2(),I4(t)):void 0;Z&&(s0(Z)||Z===n1)&&!H0(Z,c1,4)&&(Z=void 0),Z&&B1(Z)?.host.contains(Z)&&!H0(Z,c1,4)&&(Z=void 0),u=void 0,l&&(Y0={value:k8(P0),at:performance.now()}),P0=[],a.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),_3=!1,R().forEach(X=>X.classList.remove("lg-navbar__preview")),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),l&&(y=!0);let h1=A!==void 0&&Z!==void 0&&(Z===n1||A&&V0(Z)&&H0(Z,c1,4));A!==void 0&&(h1?G8(Z1):(S2(A),Z&&V0(Z)&&A&&(Z=void 0))),Z&&!(h1&&Z===n1)&&(m?G4(m,Z):j4(Z,{swipe:!0,keepOpen:w?.button===Z})),w&&Z!==w.button&&!(Z&&w.host.contains(Z))&&w.popover.hide({reason:"selection"}),C1(),D!==void 0&&D3(D)}a.addEventListener("dragstart",t=>{k()&&t2(t)&&t.preventDefault()},{signal:h}),a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;y=!1,P=-1/0;let e=t2(t);if(!e||!k())return;let l=p||N3(e)&&!m3(),m=p?[]:F8(e);!l&&!m.length||(u={id:t.pointerId,start:x()?t.clientY:t.clientX,crossStart:x()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:_4(),dragging:!1,draggedItem:p?e:null,lens:l,...m.length?{swipe:{item:e,directions:m,active:!1,pressedAt:performance.now()}}:{}},l&&a.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!u||u.id!==t.pointerId)return;let{swipe:e}=u;if(e&&!u.dragging){if(e.active){x3(e.item,C3(t,u.origin,e));return}let h1=Math.abs(t.clientX-u.origin.x),X=Math.abs(t.clientY-u.origin.y),K=h1>X?"x":"y";if(Math.max(h1,X)>=6&&e.directions.some(l1=>B9(l1)===K)){e.active=!0,e.axis=K,e.movedAt=performance.now();try{a.setPointerCapture(t.pointerId)}catch{}a.classList.remove("lg-navbar--pressed"),A2(),x3(e.item,C3(t,u.origin,e));return}}if(!u.lens)return;let l=a2(),m=l.some(s0);if(l.length<2&&!m)return;if(!u.dragging){if(u.free){if(Math.hypot(t.clientX-u.origin.x,t.clientY-u.origin.y)<6)return}else{let h1=Math.abs((x()?t.clientY:t.clientX)-u.start),X=Math.abs((x()?t.clientX:t.clientY)-u.crossStart);if(h1<6||h1<X)return}u.dragging=!0;try{a.setPointerCapture(t.pointerId)}catch{}T0(),A2(),a.classList.add("lg-navbar--dragging")}if(_3)return;if(u.free)return B8(t,l);let v=I4(t),w=O4(l,v);if(!w)return;P0=[...P0.filter(h1=>t.timeStamp-h1.time<100),{position:v,time:t.timeStamp}],l=l.filter(h1=>!B1(h1)?.host.contains(h1));let A=l.map(M0).sort((h1,X)=>h1.start-X.start),q=N4(A,v),G=v-q/2,c1=A[0].start,Z=A[A.length-1].start+A[A.length-1].size-q;_0(w,q),_.set(f5(G,c1,Z,q)),R().forEach(h1=>h1.classList.toggle("lg-navbar__preview",h1===w))},{passive:!0,signal:h});function H3(t,e){let l=a3();if(l&&!H0(l.host,e,12)){let m=t.filter(v=>!l.host.contains(v));if(m.length)return W4(m,e)}return W4(t,e)}function E8(t){if(!n1)return!1;let e=q1(n1);return e2().some(l=>{if(!l0(l)||!l.getClientRects().length)return!1;let m=q1(l);return H0(l,t,12)?!0:m.top<e.top&&t.y>=m.top&&t.y<=e.top+e.height/3&&t.x>=Math.min(m.left,e.left)-12&&t.x<=Math.max(m.left+m.width,e.left+e.width)+12})}function B8(t,e){if(!u)return;let l=x0(t),m=H3(e,l);if(!m)return;let v=n1&&m===n1&&H0(n1,l,4);if(v&&u.collapseBeforePreview===void 0)u.collapseBeforePreview=Z1,S2(!Z1),e=a2(),l=x0(t);else if(!v&&u.collapseBeforePreview!==void 0&&!(u.collapseBeforePreview&&E8(l))){let z1=u.collapseBeforePreview;if(delete u.collapseBeforePreview,S2(z1),e=a2(),l=x0(t),m=H3(e,l),!m)return}let w=B1(m),A=w?.button===m&&Z8(m,l),q=u.openedOverflow,G=q?.host.contains(m)&&H0(q.host,l,12);A&&!w.popover.open?(u3(w),w.popover.open&&(u.openedOverflow=w),Z4()):q?.popover.open&&!A&&!G&&(q.popover.hide({reason:"selection"}),Z4()),P0=[...P0.filter(m1=>t.timeStamp-m1.time<100),{position:l.x,time:t.timeStamp}],R().forEach(m1=>m1.classList.toggle("lg-navbar__preview",m1===m));let c1=t3(m);if(a.classList.toggle("lg-navbar--lens-away",c1),c1)return;let Z=q1(m),X=e.filter(m1=>B1(m1)?.host.contains(m1)!==w?.host.contains(m)?!1:Math.abs(q1(m1).top-Z.top)<4).map(m1=>({start:q1(m1).left,size:q1(m1).width})).sort((m1,z1)=>m1.start-z1.start),K=N4(X,l.x),l1=X[0].start,u1=X[X.length-1].start+X[X.length-1].size-K;_0(m,K),_.set(f5(l.x-K/2,l1,u1,K))}a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!R0("tap"))return;let e=t2(t);e&&H8(e).to(1)},{signal:h}),window.addEventListener("pointerup",A2,{signal:h}),window.addEventListener("pointercancel",A2,{signal:h}),window.addEventListener("pointerup",t=>L3(t),{signal:h}),window.addEventListener("pointercancel",t=>L3(t,!0),{signal:h}),a.addEventListener("lostpointercapture",t=>{t.target===a&&L3(t,!0)},{signal:h}),a.addEventListener("click",t=>{t.detail===0||performance.now()-P>1e3||(P=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),a.addEventListener("click",t=>{if(y&&t.detail>0){y=!1,t.stopPropagation();return}let e=t2(t);!e||p||(j4(e,{keyboard:t.detail===0}),t.detail>0&&V8(e),C1())},{signal:h}),a.addEventListener("focusin",t=>{if(!m3()||!(t.target instanceof HTMLElement))return;let e=t.target.getBoundingClientRect(),l=a.getBoundingClientRect();x()?a.scrollTop+=Math.min(0,e.top-l.top)+Math.max(0,e.bottom-l.bottom):a.scrollLeft+=Math.min(0,e.left-l.left)+Math.max(0,e.right-l.right)},{signal:h}),r9(a,h,i,c,{vertical:x,buttonAt:t2,reorderPeers:t=>H2(t).filter(e=>x1(e)&&!s0(e)),moveTo:G4});function K4(t){b=t,t?a.dataset.lgNavbarPosition=t:delete a.dataset.lgNavbarPosition,a.classList.toggle("lg-navbar--vertical",x()),C1(!0)}let u0=!1,j0="natural";function D8(){a.classList.toggle("lg-navbar--equal",u0),a.classList.toggle("lg-navbar--equal-truncate",u0&&j0==="truncate"),a.classList.toggle("lg-navbar--equal-grow",u0&&j0==="grow"),u0&&j0==="natural"&&!a.classList.contains("lg-navbar--multirow")&&R().some(t=>x1(t)&&!B1(t)?.host.contains(t)&&!q8(t))&&a.classList.remove("lg-navbar--equal")}function q8(t){let e=getComputedStyle(t),l=t.getBoundingClientRect().width-parseFloat(e.paddingLeft)-parseFloat(e.paddingRight);return[...t.children].every(m=>m.classList.contains("lg-navbar__badge")||m.classList.contains("lg-navbar__sr")||m.getBoundingClientRect().width<=l+1)}function T8(t,e=j0){u0=t,j0=e,C1(!0)}function P8(t){a.classList.toggle("lg-navbar--no-labels",!t),C1(!0)}function Y4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?a.style.removeProperty("--lg-nav-background"):a.style.setProperty("--lg-nav-background",t)}function U4({style:t,accent:e,background:l,radius:m,blur:v,pressScale:w,dragScale:A,stretch:q}={}){function G(h1){if(h1===void 0)return;let X=typeof h1=="number"?[h1]:h1;if(X.some(K=>!Number.isFinite(K)||K<=0))throw new RangeError("Lens scales must be positive finite numbers.");return X.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");if(q!==void 0&&(!Number.isFinite(q)||q<0||q>.5))throw new RangeError("Lens stretch must be between 0 and 0.5.");J=q??.12,J||r1.set(0);let c1=G(w),Z=G(A);t?o.dataset.navbarLens=t:delete o.dataset.navbarLens;for(let[h1,X]of[["--lg-nav-lens-accent",e],["--lg-nav-lens-background",l],["--lg-nav-lens-radius",m],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",c1],["--lg-nav-lens-drag-scale",Z]])X===void 0?o.style.removeProperty(h1):o.style.setProperty(h1,X)}let A3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},J1=i9(a,A3,{items:R,closePopovers:()=>{M2();for(let t of $.values())t.hide()},markCurrent:M3,sync:()=>C1(!0),lastMore:()=>O1().at(-1)?.button}),_8=new Map(Object.values(A3).map(t=>[t,{value:a.style.getPropertyValue(t),priority:a.style.getPropertyPriority(t)}]));function y3(t={}){for(let[e,l]of Object.entries(A3)){let m=t[e];if(m)a.style.setProperty(l,m);else{let v=_8.get(l);v?.value?a.style.setProperty(l,v.value,v.priority):a.style.removeProperty(l)}}J4()}function J4(){w1&&(e0(),T0(),w2())}let M1=c.collapsible===!0?{}:c.collapsible||void 0,Z1=M1?.initial==="collapsed",A0=Z1,c2=!1,V3=!1,k2,k3=P1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{V3=!1,C1()}}),Z2=[],n1,Z3,p0=new Map,Q4=0,F3=!1,k1=P1(Z1?0:1,()=>{F3||(y0(),a.classList.contains("lg-navbar--split")&&$4(Z2,o3(a).pad/2),X4()||l5(!0))},{response:.4,dampingRatio:1,...M1?.spring,precision:.001,onRest:F2});function F2(){if(j=g1(),o1=void 0,k2&&u?.collapseBeforePreview===void 0){let{value:t}=k2;k2=void 0,s5(t)}else r0(S.matches);u?.collapseBeforePreview!==void 0||!c2||(c2=!1,c.onCollapseEnd?.(A0))}let S3=[];function I8(){let t=C2().filter(e=>e.getAttribute("aria-current")==="page");return c.warnOnMultipleCurrent&&t.length>1&&(t.length!==S3.length||t.some((e,l)=>e!==S3[l]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',a),S3=t,t.reduce((e,l)=>!e||N==="rows"&&U0(l)>U0(e)?l:e,void 0)}function E3(){let t=I8(),e=B1(t);for(let{button:w}of O1())w.toggleAttribute("data-navbar-overflow-current",e?.button===w);let l=a3();if(l&&x1(l.button))return l.button;let m=n1 instanceof HTMLButtonElement||n1 instanceof HTMLAnchorElement?n1:void 0;if(V3&&m&&a.contains(m)&&x1(m))return m;if(t&&V0(t)&&(Z1||!x1(e?.button??t))){let w=e?.button??t;return!Z1&&k1.value>.35&&w.getClientRects().length&&!w.hidden?w:C2().find(A=>A.hasAttribute("data-navbar-collapsed-current")&&!V0(A)&&x1(A)&&!T1.has(A))??(m&&a.contains(m)&&x1(m)?m:void 0)??(e&&x1(e.button)?e.button:void 0)??v1().find(A=>!V0(A)&&!T1.has(A))}let v=e?.button??t;return v&&x1(v)?v:void 0}function X4(){if(!u?.dragging||u.collapseBeforePreview===void 0)return!1;let t=R().find(e=>e.classList.contains("lg-navbar__preview")&&x1(e));if(t&&!B1(t)?.host.contains(t)&&(_0(t,L),t===n1)){let{start:e,size:l}=M0(t);_.set(e+(l-L)/2)}return!0}function $4(t,e){if(g3(t.map(v=>v.map(({element:w})=>w)),a,e),!M1)return;let l=W1.filter(v=>v.parentElement===a),m=s2();t.forEach((v,w)=>{let A=v.every(({element:q,row:G})=>l0(q,G,m));l[w]?.style.setProperty("opacity",A?String(k1.value):"1")})}function e2(){let t=[...T1.keys()].filter(e=>T1.get(e)===a);return[...a.querySelectorAll(R2),...t0(a),...t].filter(e=>e!==n1&&!s0(e))}function s2(){return Math.max(1,...e2().map(t=>i0(t)??1))}function l0(t,e=i0(t)??1,l=s2()){return!!(M1&&Q0()&&N==="rows"&&t!==n1&&(!s0(t)||C?.perRow===!0)&&!t.contains(n1??null)&&(M1.rows?.includes(e)??e<l))}function R8(){if(!M1||!n1?.hasAttribute("data-navbar-generated"))return;let t=s2(),e=[...a.querySelectorAll(R2)].reverse().find(m=>!m.hidden&&(i0(m)??1)===t)??a,l=O1().find(({button:m})=>m.parentElement===e)?.button??null;(n1.parentElement!==e||e!==a&&n1.nextElementSibling!==l)&&e.insertBefore(n1,l),e===a?n1.dataset.navbarRow=String(t):delete n1.dataset.navbarRow,n1.hidden=!Q0()||N!=="rows"||!e2().some(m=>l0(m,i0(m)??1,t))}function d0(t){let e=p0.get(t);e&&(t.inert=e.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),p0.delete(t))}function y0(t=!1){let e=Math.min(1,Math.max(0,k1.value)),l=e>0&&e<1,m=!!(M1&&Q0()&&N==="rows"&&!J1.state),v=s2(),w=m?[...e2(),...O1().filter(({button:Z})=>Z.parentElement===a&&!Z.hidden).map(({button:Z})=>Z)].filter(Z=>!B1(Z)?.host.contains(Z)&&l0(Z,i0(Z)??1,v)):[];for(let Z of p0.keys())(!w.includes(Z)||!l&&!Z1&&e===1)&&d0(Z);if(!m){a.classList.remove("lg-navbar--collapsing");return}l&&!a.classList.contains("lg-navbar--collapsing")&&(Q4=j1(getComputedStyle(a).rowGap)*2),a.classList.toggle("lg-navbar--collapsing",l),a.style.setProperty("--_lg-collapse-progress",String(e));let A=e>0&&w.some(Z=>t||!Z.style.getPropertyValue("--_lg-collapse-height")),q=M1?.anchor,G=typeof q=="string"?a.querySelector(q):q,c1=A?(G??n1)?.getBoundingClientRect():void 0;for(let Z of w)if(!(!Z1&&e===1)){if(p0.has(Z)||p0.set(Z,{inert:Z.inert}),(t||!Z.style.getPropertyValue("--_lg-collapse-height"))&&e>0){Z.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let h1=getComputedStyle(Z),X=Z.getBoundingClientRect();if(Z.style.setProperty("--_lg-collapse-height",`${X.height}px`),Z.style.removeProperty("--_lg-collapse-x"),Z.style.removeProperty("--_lg-collapse-y"),c1){Z.style.setProperty("--_lg-collapse-x",`${c1.left+(c1.width-X.width)/2-X.left}px`);let K=Math.sign(c1.top-X.top)*Math.min(20,Math.abs(c1.top-X.top));Z.style.setProperty("--_lg-collapse-y",`${K}px`)}Z.style.setProperty("--_lg-collapse-padding",h1.paddingTop)}Z.inert=!0,Z.classList.toggle("lg-navbar__collapse-hidden",e===0),Z.classList.toggle("lg-navbar__collapse-unit",l)}I0.forEach((Z,h1)=>{let K=[Z2[h1],Z2[h1+1]].some(l1=>l1?.every(({element:u1,row:m1})=>l0(u1,m1,v)));l?Z.style.height=`${Q4*(K?e:1)}px`:Z.style.removeProperty("height")})}function V0(t){let e=T1.get(t)??t.closest("[data-navbar-section]");return l0(e&&e!==a?e:t)}function t5(t){if(!M1||h.aborted)return;u&&delete u.collapseBeforePreview;let e=A0!==t;e&&(c2=!0),A0=t,S2(t),e&&c.onCollapse?.(t),k1.moving||F2()}function G8(t){A0!==t&&(c2=!0,A0=t,c.onCollapse?.(t)),k1.moving||F2()}function a5(){!S.matches&&k()&&(V3=!0,k3.set(0),k3.to(1)),t5(!Z1),C1()}function S2(t){if(!(!M1||t===Z1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let e=document.activeElement,l=R().find(v=>v===e||v.contains(e)),m=l&&(T1.get(l)??l.closest("[data-navbar-section]")??l);m&&l0(m)&&(n1??v1().find(v=>!l0(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(Z1=t,M2(),E2(),S.matches||!k()||N!=="rows"||x())k1.set(t?0:1),r0(!0);else{if(o1??(o1=e1()),!t&&k1.value===0){for(let e of p0.keys())d0(e);F3=!0,k1.set(1e-4),F3=!1,r0(!1),y0(!0)}else k1.moving||y0(!0);k1.to(t?0:1)}}}function E2(){if(!n1||!M1||(n1.setAttribute("aria-expanded",String(!Z1)),!n1.classList.contains("lg-navbar__collapse-toggle")))return;let t=Z1?M1.showLabel??"Show":M1.hideLabel??"Hide";n1.setAttribute("aria-label",t);let e=n1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");e&&(e.textContent=t);let l=n1.querySelector(".lg-navbar__collapse-sizing");l&&(l.dataset.label=Z1?M1.hideLabel??"Hide":M1.showLabel??"Show")}function c5(){if(!(!M1||M1.toggle===!1)){if(M1.toggle instanceof HTMLElement){n1=M1.toggle;let t=n1,e=new AbortController,l=["data-navbar-action","data-navbar-overflow","aria-expanded"],m=l.map(v=>t.getAttribute(v));Z3=()=>{e.abort(),l.forEach((v,w)=>{let A=m[w];A===null?t.removeAttribute(v):t.setAttribute(v,A)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),a5()},{signal:e.signal})}else{let t=document.createElement("button");n1=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let e=Q3("M6 9l6 6 6-6");e.setAttribute("data-navbar-icon",""),e.setAttribute("aria-hidden","true");let l=document.createElement("span");l.setAttribute("data-navbar-label","");let m=l.cloneNode();m.className="lg-navbar__collapse-sizing",m.setAttribute("aria-hidden","true"),t.append(e,l,m)}n1.setAttribute("data-navbar-action",""),n1.setAttribute("data-navbar-overflow","never"),E2()}}function e5(){n1?.hasAttribute("data-navbar-generated")&&n1.remove(),Z3?.(),Z3=void 0,n1=void 0}function j8(t){let e=M1;M1=t===!0?{}:t||void 0,(!e||!M1||(e.toggle??"auto")!==(M1.toggle??"auto"))&&(e5(),c5());let l=M1?e?A0:M1.initial==="collapsed":!1;(!M1||!e)&&(Z1=A0=l,c2=!1,k1.set(l?0:1)),E2(),y0(!0)}function s5(t){let e=C5(t);(e?.style!==C?.style||e?.surface!==C?.surface||e?.trigger!==C?.trigger||e?.label!==C?.label||e?.icon!==C?.icon||e?.moreLabel!==C?.moreLabel||e?.boundary!==C?.boundary)&&s3(),C=e,C1(!1)}let B2,D2=new Set,N0=P1(0,t=>{a.style.setProperty("--_lg-compact",t.toFixed(4)),l5()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>B3(t>.5)});function l5(t=!1){let e=E3();if(u?.dragging)return;if(!e?.getClientRects().length){o.hidden=!0;return}_0(e,void 0,t&&!S.matches);let l=M0(e).start;t&&!S.matches?Math.abs(l-_.target)>.05&&(T0(),_.to(l)):(_.set(l),e0())}function B3(t){a.classList.toggle("lg-navbar--compact",t),a.classList.remove("lg-navbar--compacting"),a.style.removeProperty("--_lg-compact");for(let e of D2)e.style.removeProperty("--_lg-label-w"),e.style.removeProperty("--_lg-label-h");D2.clear(),C1(!0),k1.moving&&y0(!0)}function D3(t){if(u?.dragging){D=t;return}if(D=void 0,t!==U){if(U=t,c.onCompactChange?.(t),S.matches||!k()){N0.set(t?1:0),B3(t);return}a.classList.contains("lg-navbar--compacting")||(N0.set(t?0:1),a.style.setProperty("--_lg-compact",t?"0":"1")),a.classList.add("lg-navbar--compacting"),a.classList.remove("lg-navbar--compact");for(let e of a.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))D2.add(e),e.style.setProperty("--_lg-label-w",`${e.scrollWidth+1}px`),e.style.setProperty("--_lg-label-h",`${e.scrollHeight}px`);N0.to(t?1:0),t||C1(!0)}}function h5(t){B2?.(),B2=void 0,a.classList.toggle("lg-navbar--compactable",!!t),t&&(B2=$3(t===!0?{}:t,D3))}let z0,k0=new Map,i5,l2=0;function N8(t){let e=k0.get(t);return e||(e=P1(0,l=>{l<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",l.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),k0.set(t,e)),e}function o5(){if(l2=0,!z0)return;let t=i5,e=z0.range;for(let l of R()){let m=0,v=t3(l);if(t&&x1(l)&&!v){let A=q1(l),q=t.x-(A.left+A.width/2),G=t.y-(A.top+A.height/2),c1=x()?Math.abs(G):Math.abs(q),Z=Math.max(0,x()?Math.abs(q)-A.width/2:Math.abs(G)-A.height/2),h1=Math.hypot(c1,Z*1.5),X=!!u?.dragging&&Z>0;m=h1<e&&!X?(1+Math.cos(Math.PI*h1/e))/2:0}let w=k0.get(l);(m>0||w&&w.target!==0)&&N8(l).to(m)}}function h2(t){if(!(!z0||S.matches)){if(i5=t,!t){o5();return}l2||(l2=i.frame(o5))}}function q3(){cancelAnimationFrame(l2),l2=0;for(let[t,e]of k0)e.stop(),t.style.removeProperty("--_lg-magnify");k0.clear()}function r5(t){let e=t===!0?{}:t||void 0;z0=e?{scale:e.scale??1.4,lift:e.lift??10,range:e.range??110}:void 0,a.classList.toggle("lg-navbar--magnify",!!z0),z0?(a.style.setProperty("--_lg-magnify-scale",String(z0.scale)),a.style.setProperty("--_lg-magnify-lift",`${z0.lift}px`)):(a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),q3())}a.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!u&&h2(x0(t))},{signal:h,passive:!0}),a.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!u&&h2(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!u||u.id!==t.pointerId)return;let e=x0(t);if(u.dragging&&!o.hidden&&!a.classList.contains("lg-navbar--lens-away")){let l=q1(o);x()?e.x=l.left+l.width/2:e.y=l.top+l.height/2}h2(e)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&h2(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>h2(void 0),{signal:h}),S.addEventListener("change",()=>{if(S.matches){q3(),k1.moving&&(k1.set(Z1?0:1),F2()),N0.moving&&(N0.stop(),B3(U)),(_.moving||p1.moving)&&r0(!0);for(let t of g0.keys())G0(t);for(let t of X0.keys())$0(t)}},{signal:h});let n5=!1,T3=0,q2,m5=i.observe(new ResizeObserver(()=>{h.aborted||T3||(T3=i.frame(()=>{T3=0,!u?.dragging&&!k1.moving&&!a.classList.contains("lg-navbar--compacting")&&(n5?C1(!0):r0(!0)),n5=!0;let{width:t,height:e}=a.getBoundingClientRect();(!q2||q2.width!==t||q2.height!==e)&&(q2={width:t,height:e},c.onResize?.({width:t,height:e}))}))}));m5.observe(a),a.parentElement&&m5.observe(a.parentElement);let P3=0;addEventListener("resize",()=>{P3||(P3=i.frame(()=>{P3=0,(u0||C||N!=="row")&&!u?.dragging&&C1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>C1(!0),{signal:h}),u0=c.equalWidth??!1,j0=c.equalWidthOverflow??"natural",U=c.compact??!1,a.classList.toggle("lg-navbar--compact",U),a.classList.toggle("lg-navbar--no-labels",!(c.labels??!0)),Y4(c.background),M.setTransparency(c.transparency),y3(c.colors);let _3=!1,I3;function O8(t){t!==I3&&(I3?.classList.remove("lg-navbar__preview"),I3=t,t?(a.classList.add("lg-navbar--dragging"),T0(),_0(t),_.to(M0(t).start),t.classList.add("lg-navbar__preview")):(a.classList.remove("lg-navbar--dragging"),e0(),C1()))}function W8(t){if(_3=t,a.classList.toggle("lg-navbar--lens-away",t),t){for(let e of R())e.classList.remove("lg-navbar__preview");e0()}else u?.dragging&&T0()}let v5=c.hoverNavigation&&o9(a,c.hoverNavigation===!0?{}:c.hoverNavigation,t=>{let e=t?.closest("button, a[href]");return e&&R().includes(e)&&x1(e)&&!j3(e)&&N3(e)&&!e.closest("[data-navbar-no-hover]")?e:void 0},()=>k()&&!p,h,{handoff:O8,away:W8});U4(c.lens),M.setContrast(c.contrast),h5(c.scrollCompact),r5(c.magnify),T4(c.animations);let g5=Z1;return g5&&(Z1=!1,k1.set(1)),c5(),K4(b),g5&&(Z1=!0,E2(),k1.set(0),r0(!0)),q4=!0,{sync:()=>C1(),setPosition:K4,setLabels:P8,setEqualWidth:T8,setBackground:Y4,setTransparency:M.setTransparency,refreshRefraction:()=>z?.refreshSources(),setColors:y3,refreshColors:J4,setLens:U4,setCollapsed:t5,get collapsed(){return u?.collapseBeforePreview??Z1},setItemHidden:f8,update:C8,setItemVisibility(t,{icon:e,label:l}){if(!R().includes(t))throw new Error("The button does not belong to this navbar.");e!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!e),l!==void 0&&t.toggleAttribute("data-navbar-hide-label",!l),C1(!0)},setReorderMode(t){p=!!(c.reorderable&&t),a.classList.toggle("lg-navbar--reordering",p),C1(!0)},reorder:R4,select(t){if(!R().includes(t))throw new Error("The button does not belong to this navbar.");M3(t),C1()},setLayout(t,e){N=t,I=e,C1(!0)},setOverflow(t){k1.moving?k2={value:t}:s5(t)},get overflowItems(){return[...f2]},openOverflow:b8,closeOverflow(){M2()},setBadge(t,e){if(!R().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");f.set(t,e),C1(!0)},setCompact:D3,setScrollCompact:h5,get compact(){return U},setContrast:M.setContrast,setBackdrop:M.setBackdrop,showContextActions:(t,e)=>J1.show(t,e),hideContextActions:()=>J1.hide(),get contextActive(){return J1.state!==void 0},setMagnify:r5,setAnimations:T4,createPopover(t,e,l={}){if(!R().includes(t))throw new Error("The button does not belong to this navbar.");$.get(t)?.destroy();let m=x5(t,e,{container:a,anchor:t.parentElement??a,spring:()=>R0("popovers"),...l,bindTrigger:!1,className:`lg-navbar__popover${l.className?` ${l.className}`:""}`}),v=m.destroy,w=Object.assign(Object.create(m),{destroy(){v(),$.get(t)===w&&$.delete(t),C1(!0)}});return $.set(t,w),C1(!0),w},destroy(){v5&&v5(),J1.hide(!1);for(let t of[...$.values()])t.destroy();f.destroy(),e0();for(let t of g0.keys())G0(t);for(let t of X0.keys())$0(t);for(let[t,e]of L0)e.stop(),t.style.removeProperty("--_lg-press");L0.clear();for(let[t,e]of y2)e.stop(),t.style.removeProperty("--_lg-bounce");y2.clear(),s.abort(),k1.stop(),p1.stop(),_.stop();for(let t of p0.keys())d0(t);a.style.removeProperty("--_lg-collapse-progress"),k3.stop(),e5(),M.destroy(),B2?.(),N0.stop();for(let t of D2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");a.style.removeProperty("--_lg-compact"),q3(),a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),s3(),B4(),D4(),z?.destroy(),d.destroy(),_.stop(),u&&a.hasPointerCapture(u.id)&&a.releasePointerCapture(u.id),R().forEach(t=>t.classList.remove("lg-navbar__preview")),t1.forEach(t=>t.removeAttribute("aria-label")),delete a.dataset.lgNavbarPosition,a.removeAttribute("data-lg-navbar-backdrop"),a.style.removeProperty("--lg-nav-background"),a.style.removeProperty("--lg-nav-tint"),y3();for(let t of[...a.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&a.classList.remove(t);o.remove(),K1?.remove();for(let t of[a,...a.querySelectorAll("*")]){let e=n.get(t);for(let l of["class","style"])!e?.[l]&&t.getAttribute(l)?.trim()===""&&t.removeAttribute(l)}}}}var k5=`/* Theme defaults, each behind its public variable. Pages that opt into dark mode (color-scheme) get dark glass. */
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
`;var A1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',y1='</title><path d="',V1='"/></svg>';var Z5={title:".NET",slug:"dotnet",get svg(){return A1+".NET"+y1+this.path+V1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var F5={title:"C",slug:"c",get svg(){return A1+"C"+y1+this.path+V1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},S5={title:"C++",slug:"cplusplus",get svg(){return A1+"C++"+y1+this.path+V1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var E5={title:"Crystal",slug:"crystal",get svg(){return A1+"Crystal"+y1+this.path+V1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var B5={title:"Dart",slug:"dart",get svg(){return A1+"Dart"+y1+this.path+V1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var D5={title:"Discord",slug:"discord",get svg(){return A1+"Discord"+y1+this.path+V1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var q5={title:"Elixir",slug:"elixir",get svg(){return A1+"Elixir"+y1+this.path+V1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var T5={title:"F#",slug:"fsharp",get svg(){return A1+"F#"+y1+this.path+V1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var P5={title:"GNU Bash",slug:"gnubash",get svg(){return A1+"GNU Bash"+y1+this.path+V1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var _5={title:"Go",slug:"go",get svg(){return A1+"Go"+y1+this.path+V1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var I5={title:"Haxe",slug:"haxe",get svg(){return A1+"Haxe"+y1+this.path+V1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var R5={title:"JavaScript",slug:"javascript",get svg(){return A1+"JavaScript"+y1+this.path+V1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var G5={title:"Julia",slug:"julia",get svg(){return A1+"Julia"+y1+this.path+V1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var j5={title:"Kotlin",slug:"kotlin",get svg(){return A1+"Kotlin"+y1+this.path+V1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var N5={title:"Lua",slug:"lua",get svg(){return A1+"Lua"+y1+this.path+V1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var O5={title:"Nim",slug:"nim",get svg(){return A1+"Nim"+y1+this.path+V1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var W5={title:"OpenJDK",slug:"openjdk",get svg(){return A1+"OpenJDK"+y1+this.path+V1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var K5={title:"PHP",slug:"php",get svg(){return A1+"PHP"+y1+this.path+V1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var Y5={title:"Python",slug:"python",get svg(){return A1+"Python"+y1+this.path+V1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var U5={title:"Ruby",slug:"ruby",get svg(){return A1+"Ruby"+y1+this.path+V1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var J5={title:"Rust",slug:"rust",get svg(){return A1+"Rust"+y1+this.path+V1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var Q5={title:"Scala",slug:"scala",get svg(){return A1+"Scala"+y1+this.path+V1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var X5={title:"Swift",slug:"swift",get svg(){return A1+"Swift"+y1+this.path+V1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var $5={title:"TypeScript",slug:"typescript",get svg(){return A1+"TypeScript"+y1+this.path+V1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var t6={title:"Zig",slug:"zig",get svg(){return A1+"Zig"+y1+this.path+V1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var a6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t4=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var W6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var Y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var M7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var f7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var C7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var x7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var L7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var oa={"issue-open":w7,"issue-closed":M7,"pull-open":f7,"pull-closed":C7,"pull-merged":x7,"pull-draft":L7,"book-open":u6,package:p6,blocks:d6,"circle-dot":z6,"git-pull-request":b6,pencil:w6,settings:Y6,"arrow-left":O6,"layout-grid":M6,library:f6,monitor:C6,sun:x6,moon:L6,palette:H6,user:A6,shield:y6,inbox:V6,wrench:k6,"chevron-right":Z6,"message-square-plus":F6,play:S6,pause:E6,"rotate-ccw":B6,"arrow-right":N6,"arrow-up":_6,"arrow-down":I6,history:R6,ellipsis:G6,"chevron-left":j6,tag:P6,house:T6,"chevrons-down":D6,"chevrons-up":q6,code:t4,github:K6,"external-link":W6,"git-commit":U6,"heart-pulse":Q6,sparkles:J6,"calendar-clock":X6,"thumbs-up":$6,"thumbs-down":t7,gauge:a7,"trending-up":c7,users:e7,activity:s7,"shield-check":l7,newspaper:h7,info:i7,"circle-plus":o7,layers:r7,image:n7,shuffle:m7,"chart-bar":v7,"arrow-up-right":g7,discord:D5.svg,"volume-2":u7,"badge-check":p7,zap:d7,"zoom-in":z7,"zoom-out":b7,search:a6,star:n6,calendar:v6,boxes:g6,"git-fork":m6,"sliders-horizontal":c6,"refresh-cw":e6,plus:s6,x:l6,check:h6,minus:i6,"alert-triangle":o6,"list-filter":r6},H7={c:F5,"c++":S5,"c#":Z5,"f#":T5,crystal:E5,dart:B5,elixir:q5,go:_5,haxe:I5,java:W5,javascript:R5,julia:G5,kotlin:j5,lua:N5,nim:O5,php:K5,python:Y5,ruby:U5,rust:J5,scala:Q5,shell:P5,swift:X5,typescript:$5,zig:t6},ra={java:"E76F00"};function a4(a){let c=a.toLowerCase(),s=ra[c]??H7[c]?.hex;return s?`#${s}`:void 0}function a0(a=document){for(let c of a.querySelectorAll("[data-icon], [data-language-icon]")){let s=c.dataset.languageIcon,h=s&&H7[s.toLowerCase()];c.innerHTML=s?h?h.svg:t4:oa[c.dataset.icon??""]??"",c.setAttribute("aria-hidden","true");let i=s&&a4(s);i&&c.closest(".language-pill, .info-language")?.style.setProperty("--language-color",i)}}function D1(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function v2(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let o=(2*Math.PI/s)**2,r=4*Math.PI*h/s,g=a,z=0,d=a,M=0,f=0,b=()=>{g=d,z=0,M=0,c(g),n?.(g)},p=D=>{let u=Math.min((D-f)/1e3,.1);f=D;let y=Math.max(4,Math.ceil(u*240));for(let P=0;P<y;P++){let N=u/y;z+=(-o*(g-d)-r*z)*N,g+=z*N}if(Math.abs(z)<i*10&&Math.abs(g-d)<i){b();return}c(g),M=requestAnimationFrame(p)};return{to(D,u){if(d=D,D1()){cancelAnimationFrame(M),b();return}u!==void 0&&(z=u),M||(f=performance.now(),M=requestAnimationFrame(p))},set(D){cancelAnimationFrame(M),M=0,g=d=D,z=0,c(g)},stop(){cancelAnimationFrame(M),M=0,z=0},get value(){return g},get target(){return d},get moving(){return M!==0}}}function A7(){let a=[];return{add(c,s=performance.now()){a.push({position:c,time:s}),a=a.filter(h=>s-h.time<=100)},velocity(c=performance.now()){let s=a.filter(n=>c-n.time<=100),h=s[0],i=s[s.length-1];return!h||!i||i.time===h.time?0:(i.position-h.position)/(i.time-h.time)*1e3},reset(){a=[]}}}var d4=document.createElement("style");d4.dataset.liquidGlassNavbar="";d4.textContent=k5;document.head.append(d4);var _1=new Map,h4=()=>"startViewTransition"in document&&!D1();async function i4(a){let c=()=>{delete document.documentElement.dataset.navDirection};if(!h4()){a(),c();return}let s=document.startViewTransition(a);s.finished.finally(c),await s.updateCallbackDone.catch(()=>{})}function y7(a){let c=a.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),s=c?.parentElement,h=s?.dataset.navbarKey;if(!s||!h||!c)return;let i=[...s.querySelectorAll(":scope > [data-catalog-destination]")];return[h,K2(i,h,n=>n.dataset.catalogDestination??"").indexOf(c)]}var V7=new WeakMap;function na(a=document){for(let c of a.querySelectorAll("input.switch")){let s=V7.get(c);s?s.set(c.checked?1:0):(s=v2(c.checked?1:0,h=>c.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),V7.set(c,s),s.set(c.checked?1:0),c.addEventListener("change",()=>s?.to(c.checked?1:0)))}}function ma(a=document){for(let c of a.querySelectorAll(".segmented")){if(c.dataset.sprung)continue;c.dataset.sprung="1";let s=document.createElement("span");s.className="segmented__thumb",s.setAttribute("aria-hidden","true"),c.prepend(s);let h=v2(0,r=>s.style.setProperty("--x",`${r}px`),{response:.36,dampingRatio:.9}),i=v2(0,r=>s.style.setProperty("--w",`${r}px`),{response:.36,dampingRatio:1}),n=!1,o=()=>{let r=c.querySelector("input:checked")?.closest("label");if(!r){s.hidden=!0;return}s.hidden=!1;let g=r.offsetLeft,z=r.offsetWidth;n?(h.to(g),i.to(z)):(h.set(g),i.set(z),n=!0)};c.addEventListener("change",o),new ResizeObserver(()=>{n=!1,o()}).observe(c),o()}}var I7=matchMedia("(prefers-color-scheme: dark)"),c0=document.querySelector(".catalog-floating-navigation"),va=["device","light","dark"];function X2(a,c,s){try{let h=localStorage.getItem(a);return h&&c.includes(h)?h:s}catch{return s}}var R7=()=>X2("discord-libraries-mode",va,"device");try{for(let a of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(a)}catch{}function G7(){let a=R7(),c=document.documentElement;a==="device"?delete c.dataset.theme:c.dataset.theme=a,delete c.dataset.palette,delete c.dataset.corners,c.dataset.catalogFont="system",o4(),_1.forEach(j7)}function j7(a){a.setBackground(void 0),a.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var ga=["matte","discord","nord","solarized","rose-pine","midnight","burgundy"],ua=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function N7(){try{let a=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return ua.includes(a)?a:""}catch{return""}}function pa(a){let[c,s,h]=[1,3,5].map(n=>{let o=parseInt(a.slice(n,n+2),16)/255;return o<=.03928?o/12.92:((o+.055)/1.055)**2.4}),i=.2126*c+.7152*s+.0722*h;return(i+.05)/.05>1.05/(i+.05)?"#060607":"#ffffff"}function da(a){let c=document.documentElement.style;a?(c.setProperty("--accent",a),c.setProperty("--on-accent",pa(a))):(c.removeProperty("--accent"),c.removeProperty("--on-accent"))}function o4(){da(N7()),_1.forEach(a=>a.refreshColors())}var za=matchMedia("(min-width: 900px)"),ba=()=>za.matches?"top":"bottom",z4=()=>X2("catalog-navbar-position",["top","bottom","left","right"],ba());function O7(a){a==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=a}function z2(){let a=N7();for(let n of document.querySelectorAll('input[name="catalog-accent"]'))n.checked=n.value.toLowerCase()===a;for(let n of document.querySelectorAll('input[name="catalog-mode"]'))n.checked=n.value===R7();let c=document.documentElement.dataset.style??"default";for(let n of document.querySelectorAll('input[name="catalog-style"]'))n.checked=n.value===c;let s=document.querySelector('input[name="catalog-style-gradient"]');s&&(s.checked=document.documentElement.hasAttribute("data-style-gradient"));let h=document.querySelector('input[name="catalog-navbar-sticky"]');h&&(h.checked=document.documentElement.dataset.navbarSticky!=="off");let i=z4();for(let n of document.querySelectorAll('input[name="catalog-navbar-position"]'))n.checked=n.value===i}var wa=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function W7(a=document){let c=new Date,s=n=>`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`,h=new Date(c.getTime()-864e5);for(let n of a.querySelectorAll("time[data-relative-day]"))n.dateTime===s(c)?n.textContent="Today":n.dateTime===s(h)&&(n.textContent="Yesterday");let i=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let n of a.querySelectorAll("time[data-relative-time]")){let o=new Date(n.dateTime);if(Number.isNaN(o.getTime()))continue;let r=(o.getTime()-Date.now())/1e3,[g,z]=i.find(([,d])=>Math.abs(r)>=d)??["second",1];n.textContent=wa.format(Math.round(r/z),g),n.title=o.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function F1(a,c,s){try{c===s?localStorage.removeItem(a):localStorage.setItem(a,c)}catch{}}I7.addEventListener("change",G7);var Ma=()=>!0,r4=()=>z4()==="bottom"?{threshold:40}:!1,k7=null;function Z7(){let a=r4(),c=!!a;if(k7!==c){k7=c;for(let[s,h]of _1)s.hasAttribute("data-settings-nav")||h.setScrollCompact(a)}}var m0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),d2=()=>X2("catalog-bars",["open","collapsed"],"open")==="collapsed";function b4(a){let c=c0?.querySelector("[data-filter-strip]");c&&(c.hidden=a)}var n4=!1;function w4(a=!1){let c=m0()||scrollY>=innerHeight*.5;for(let s of _1.keys()){let h=s.querySelector("[data-scroll-jump]");if(!h)continue;let i=d2(),n=h.querySelector("[data-navbar-icon]");n&&(n.dataset.icon=c?"arrow-up":i?"chevrons-down":"chevrons-up"),a0(h);let o=c?"Back to the top":i?"Show navigation":"Hide navigation";h.setAttribute("aria-label",o);let r=m0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${o}. ${r}`,h.setAttribute("aria-description",r);let g=h.querySelector("[data-scroll-jump-label]");g&&(g.textContent=c?"Top":i?"Show":"Hide")}}function m4(){let a=!d2();F1("catalog-bars",a?"collapsed":"open","open");for(let[c,s]of _1)c.querySelector("[data-scroll-jump]")&&s.setCollapsed(a);b4(a),w4(!0)}function F7(a,c,{signal:s,selector:h}={}){let i=matchMedia("(max-width: 899px)"),n;a.addEventListener("pointerdown",o=>{o instanceof PointerEvent&&(!i.matches||o.pointerType!=="touch"||!o.isPrimary||h&&(!(o.target instanceof Element)||!o.target.closest(h))||(n={id:o.pointerId,x:o.clientX,y:o.clientY}))},{signal:s}),a.addEventListener("pointerup",o=>{if(!(o instanceof PointerEvent)||!n||n.id!==o.pointerId)return;let r=o.clientX-n.x,g=o.clientY-n.y;n=void 0,Math.abs(g)>=44&&Math.abs(g)>Math.abs(r)*1.5&&c(g<0?-1:1)},{signal:s}),a.addEventListener("pointercancel",o=>{o instanceof PointerEvent&&n?.id===o.pointerId&&(n=void 0)},{signal:s})}function N2(a){scrollTo({top:a?document.documentElement.scrollHeight:0,behavior:D1()?"auto":"smooth"})}var K7=-1/0;document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-jump]")||(a.preventDefault(),a.stopImmediatePropagation(),!(a.detail!==0&&performance.now()-K7<500)&&(m0()||scrollY>=innerHeight*.5?N2(!1):m4()))},{capture:!0});function W2(a=!1){w4(a);let c=scrollY>innerHeight*.9;if(!(c===n4&&!a)){n4=c;for(let[s,h]of _1){let i=s.querySelector("[data-scroll-top]");i&&h.setItemHidden(i,!c)}}}var c4=0;addEventListener("scroll",()=>{c4||(c4=requestAnimationFrame(()=>{c4=0,W2()}))},{passive:!0});document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-top]")||(a.preventDefault(),a.stopImmediatePropagation(),scrollTo({top:0,behavior:D1()?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",a=>{let c=a.target;if(!(c instanceof HTMLInputElement)||c.name!=="within")return;let s=document.querySelector("#catalog-search-input");s&&(s.placeholder=c.checked?s.dataset.tabPlaceholder??s.placeholder:"Search everything\u2026")});document.addEventListener("change",a=>{let c=a.target;if(c instanceof HTMLInputElement&&c.name==="catalog-accent"){F1("discord-libraries-accent",c.value,""),o4(),z2();return}if(c instanceof HTMLInputElement&&c.name==="catalog-style-gradient"){F1("catalog-style-gradient",c.checked?"on":"off","off"),document.documentElement.toggleAttribute("data-style-gradient",c.checked);return}if(c instanceof HTMLInputElement&&c.name==="catalog-navbar-sticky"){F1("catalog-navbar-sticky",c.checked?"on":"off","on"),c.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",Z7();return}if(!(!(c instanceof HTMLInputElement)||c.type!=="radio")){if(c.name==="catalog-navbar-position"){let s=c.value;F1("catalog-navbar-position",s,""),O7(s),Z7();for(let[h,i]of _1)b2(h),i.setOverflow(m0()?!1:{}),i.sync();w4(!0);return}if(c.name==="catalog-style"){F1("catalog-style",c.value,"default"),i4(()=>{ga.includes(c.value)?document.documentElement.dataset.style=c.value:delete document.documentElement.dataset.style,o4()});return}c.name==="catalog-mode"&&(F1("discord-libraries-mode",c.value,"device"),i4(G7))}});addEventListener("pageshow",()=>z2());document.addEventListener("click",a=>{if(!(a.target instanceof Element)||a.button!==0)return;if(a.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(a.preventDefault(),a.stopImmediatePropagation(),history.back());return}let s=a.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(s){if(a.preventDefault(),a.stopImmediatePropagation(),s==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:D1()?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(s==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:D1()?"auto":"smooth"})}}},{capture:!0});var Y7=matchMedia("(max-width: 899px)"),$2=new WeakMap;function K2(a,c,s){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${c}`)??"null")}catch{return a}if(!Array.isArray(h))return a;let i=new Map(h.map((n,o)=>[n,o]));return a.sort((n,o)=>(i.get(s(n))??h.length)-(i.get(s(o))??h.length))}function Y2(a,c){return X2(`catalog-navbar-placement-${a}-${c}`,["auto","bar","more","hidden"],"auto")}function M4(a){for(let c of a.querySelectorAll("[data-navbar-section][data-navbar-key]")){let s=[...c.querySelectorAll(":scope > [data-catalog-destination]")],h=K2([...s],c.dataset.navbarKey??"",n=>n.dataset.catalogDestination??"");h.some((n,o)=>n!==s[o])&&c.append(...h);for(let n of h)c.dataset.navbarKey!=="catalog-presets"&&!(c.dataset.navbarKey==="catalog-links"&&n.dataset.navbarOverflow==="never")&&Y2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"")==="hidden"&&n.remove();if(!["preferences","library-bar"].includes(c.dataset.navbarKey??""))continue;let i=c.cloneNode(!1);i.dataset.navbarKey+="-more",i.removeAttribute("data-phone-cap"),i.dataset.navbarMaxVisible="0";for(let n of h){let o=Y2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"");o==="bar"&&(n.dataset.navbarOverflow="never"),o==="more"&&(n.dataset.navbarOverflow="auto",i.append(n))}i.childElementCount&&c.after(i)}}function fa(a){let c=document.querySelector('[data-detail-content="settings-navbar"]'),s=c?.querySelector("[data-navbar-edit]"),h=c?.querySelector("[data-navbar-save]"),i=c?.querySelector("[data-navbar-exit]");if(!c||!s||!h||!i)return;let n=!1,o=r=>{n=r,c.toggleAttribute("data-navbar-editing",r),s.hidden=r,h.hidden=i.hidden=!r;for(let g of c.querySelectorAll("[data-navbar-drag-label]"))g.draggable=r;(r?h:s).focus()};s.addEventListener("click",()=>o(!0),{signal:a}),h.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-save-draft")),o(!1)},{signal:a}),i.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-discard-draft")),o(!1)},{signal:a});for(let r of document.querySelectorAll("[data-navbar-order-settings]")){let g=r.dataset.navbarOrderSettings??"",z=r.querySelector("ol"),d=r.querySelector("[data-navbar-order-status]");if(!z||!d)continue;let M=[...z.querySelectorAll("[data-navbar-order-item]")],f=C=>C.dataset.navbarOrderItem??"",b=K2([...M],g,f),p=()=>{z.append(...b),b.forEach((C,U)=>{C.querySelector('[data-navbar-move="-1"]').disabled=U===0,C.querySelector('[data-navbar-move="1"]').disabled=U===b.length-1})},D=()=>{for(let[C,U]of _1){let t1=$2.get(C);if(!t1||!t1.querySelector(`[data-navbar-key="${CSS.escape(g)}"]`))continue;let $=t1.cloneNode(!0);M4($),b2($),U.update($,{key:X7})}};c.addEventListener("navbar-save-draft",()=>{F1(`catalog-navbar-order-${g}`,JSON.stringify(b.map(f)),JSON.stringify(M.map(f)));for(let C of M){let U=C.querySelector("[data-navbar-placement]");U&&F1(`catalog-navbar-placement-${g}-${f(C)}`,U.value,"auto")}D()},{signal:a}),c.addEventListener("navbar-discard-draft",()=>{b=K2([...M],g,f);for(let C of M){let U=C.querySelector("[data-navbar-placement]");U&&(U.value=Y2(g,f(C)))}p()},{signal:a});let u,y,P=(C,U)=>{y?.removeAttribute("data-navbar-drop-target");let t1=C?.closest("[data-navbar-order-item], [data-navbar-drop]");if(y=t1&&r.contains(t1)?t1:void 0,!y)return;let $=y.getBoundingClientRect();y.dataset.navbarDropTarget=y.hasAttribute("data-navbar-drop")?"zone":U<$.top+$.height/2?"before":"after"},N=()=>{r.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),P(null,0),u=void 0};a.addEventListener("abort",N,{once:!0}),r.addEventListener("dragstart",C=>{!n||!(C.target instanceof HTMLElement)||(u=C.target.closest("[data-navbar-order-item]")??void 0,u&&(C.dataTransfer?.setData("text/plain",f(u)),u.dataset.navbarDragging="mouse"))},{signal:a}),r.addEventListener("dragend",N,{signal:a}),r.addEventListener("dragover",C=>{u&&C.target instanceof Element&&C.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(C.preventDefault(),P(C.target,C.clientY))},{signal:a});let I=(C,U,t1)=>{let $=U.closest("[data-navbar-drop]"),k=U.closest("[data-navbar-order-item]");if($&&r.contains($)){let Q=C.querySelector("[data-navbar-placement]");return Q?(Q.value=$.dataset.navbarDrop??"auto",Q.dispatchEvent(new Event("change")),!0):!1}if(!k||k===C||!b.includes(k))return!1;b.splice(b.indexOf(C),1);let x=k.getBoundingClientRect();return b.splice(b.indexOf(k)+ +(t1>x.top+x.height/2),0,C),p(),!0};r.addEventListener("drop",C=>{!u||!(C.target instanceof Element)||(I(u,C.target,C.clientY)&&C.preventDefault(),N())},{signal:a});for(let C of M){let U=C.querySelector("[data-navbar-placement]");U&&(U.value=Y2(g,f(C)));let t1;C.addEventListener("pointerdown",x=>{!n||x.pointerType!=="touch"||!x.isPrimary||!(x.target instanceof Element)||!x.target.closest('[draggable="true"]')||(t1={id:x.pointerId,x:x.clientX,y:x.clientY},C.setPointerCapture(x.pointerId))},{signal:a});let $=C.querySelector("[data-navbar-drag-label]"),k=()=>{t1=void 0,$?.style.removeProperty("translate"),N()};C.addEventListener("pointermove",x=>{if(!t1||t1.id!==x.pointerId)return;let Q=x.clientX-t1.x,F=x.clientY-t1.y;!C.hasAttribute("data-navbar-dragging")&&Math.hypot(Q,F)<8||(C.dataset.navbarDragging="touch",$&&($.style.translate=`${Q}px ${F}px`),P(document.elementFromPoint(x.clientX,x.clientY),x.clientY))},{signal:a}),C.addEventListener("pointerup",x=>{if(!t1||t1.id!==x.pointerId)return;let Q=x.clientX-t1.x,F=x.clientY-t1.y;if(k(),Math.abs(F)>=30&&Math.abs(F)>Math.abs(Q)){let R=document.elementFromPoint(x.clientX,x.clientY);R&&I(C,R,x.clientY);return}!U?.querySelector('option[value="more"]')||Math.abs(Q)<40||Math.abs(Q)<1.5*Math.abs(F)||(U.value=Q<0?"more":"bar",U.dispatchEvent(new Event("change")),d.textContent=Q<0?"Moved to More.":"Moved to the bar.")},{signal:a}),C.addEventListener("pointercancel",k,{signal:a})}p(),r.addEventListener("click",C=>{if(!n||!(C.target instanceof Element))return;let U=C.target.closest("[data-navbar-move]"),t1=U?.closest("[data-navbar-order-item]");if(U&&t1){let $=b.indexOf(t1),k=$+Number(U.dataset.navbarMove);if($<0||k<0||k>=b.length)return;[b[$],b[k]]=[b[k],b[$]],d.textContent=`${t1.querySelector("span")?.textContent} moved to position ${k+1}.`}else if(C.target.closest("[data-navbar-order-reset]")){b=[...M];for(let $ of M){let k=$.querySelector("[data-navbar-placement]");k&&(k.value="auto")}d.textContent="Default order restored."}else return;p(),t1&&(U?.disabled?t1.querySelector("button:not(:disabled)"):U)?.focus()},{signal:a})}}function b2(a){let c=m0();for(let s of a.querySelectorAll("[data-phone-cap]"))Y7.matches&&!c?s.dataset.navbarMaxVisible=s.dataset.phoneCap:delete s.dataset.navbarMaxVisible}Y7.addEventListener("change",()=>{let a=z4();O7(a),z2();for(let[c,s]of _1)b2(c),s.sync()});var W0=document.documentElement.dataset.motion!=="off",e4={magnify:!1,animations:{reflow:W0,popovers:W0,tap:W0,badges:W0},lens:{pressScale:W0?1.04:1,dragScale:W0?1.08:1},contrast:{halo:!1,glow:!1},refractionSources:!1};function f4(a){for(let[c,s]of _1)c.isConnected||(s.destroy(),_1.delete(c));for(let c of a.querySelectorAll("[data-catalog-navbar]")){if(_1.has(c))continue;$2.set(c,c.cloneNode(!0)),M4(c);let s;if(c.hasAttribute("data-settings-nav"))s=j2(c,{layout:"row",...e4});else if(c.hasAttribute("data-filter-strip"))s=j2(c,{layout:"row",...e4,scrollCompact:r4(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),c.hidden=d2();else{let h=c.hasAttribute("data-navbar-rows"),i=c.hasAttribute("data-library-nav"),n=h&&d2();b2(c),s=j2(c,{layout:h?"rows":"row",...h?{maxRows:2}:{},...e4,scrollCompact:r4(),overflow:m0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(o,r)=>{o.hasAttribute("data-scroll-jump")&&(K7=performance.now(),r==="up"||r==="down"?N2(r==="down"):m0()?N2(!1):m4())},onAction:o=>{o.hasAttribute("data-scroll-jump")&&(m0()||scrollY>=innerHeight*.5?N2(!1):m4())},...h&&c.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:n?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:o=>{F1("catalog-bars",o?"collapsed":"open","open"),b4(o)}}:{}})}_1.set(c,s),j7(s)}W2(!0)}if(c0){let a=0;new ResizeObserver(()=>{let c=c0.offsetHeight;if(c<=0)return;(!c0.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||a===0)&&(a=c,document.documentElement.style.setProperty("--catalog-navigation-space",`${c+20}px`))}).observe(c0)}var S7=!1;function Ca(a){let c=document.querySelector("[data-scroll-jump]");if(!c||S7||!matchMedia("(any-pointer: coarse)").matches)return;let s,h,i=()=>{window.clearTimeout(n),window.clearTimeout(h),s?.remove()},n=window.setTimeout(()=>{let o=c.getBoundingClientRect();if(o.top<0||o.bottom>innerHeight||document.hidden)return;S7=!0;let r=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];m0()||r.push("Swipe sideways to show or hide the extra row."),s=document.createElement("p"),s.className="catalog-swipe-tip",s.setAttribute("role","tooltip"),s.textContent=r[Math.floor(Math.random()*r.length)],document.body.append(s);let g=s.offsetWidth,z=s.offsetHeight;s.style.left=`${Math.max(12,Math.min(o.right-g,innerWidth-g-12))}px`,s.style.top=`${o.top>z+12?o.top-z-8:o.bottom+8}px`,h=window.setTimeout(i,3200)},2e3+Math.random()*2500);c.addEventListener("pointerdown",i,{once:!0,signal:a}),a.addEventListener("abort",i,{once:!0})}var U2,v4,U7="catalog-banner-tones",g2=null,J2=[],g4=new Set,u2,u4=0;function C4(){if(g2)return g2;try{g2=JSON.parse(localStorage.getItem(U7)||"{}")||{}}catch{g2={}}return g2}function xa(a,c){let s=C4();s[a]=c;let h=Object.keys(s);for(let i of h.slice(0,Math.max(0,h.length-600)))delete s[i];try{localStorage.setItem(U7,JSON.stringify(s))}catch{}}async function La(a){let c=await fetch(`${E0}/banner/${encodeURIComponent(a)}`,{credentials:"same-origin"});if(!c.ok)return null;let s=URL.createObjectURL(await c.blob());try{let h=new Image;h.decoding="async",h.src=s,await h.decode();let i=document.createElement("canvas");i.width=i.height=40;let n=i.getContext("2d",{willReadFrequently:!0});if(!n)return null;n.drawImage(h,0,0,40,40);let o=n.getImageData(0,0,40,40).data,r=0,g=0;for(let z=0;z<o.length;z+=4){let d=o[z+3]/255;r+=d*(.2126*o[z]+.7152*o[z+1]+.0722*o[z+2])/255,g+=d}return g<o.length/4*.15?"dark":r/g>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(s)}}async function Ha(){u4+=1;try{for(let a=J2.shift();a;a=J2.shift()){let c=a.dataset.bannerId,s=a.dataset.bannerSrc;if(!s)continue;let h=c&&a.isConnected?await La(c).catch(()=>null):null;if(g4.delete(s),!!h){xa(s,h);for(let i of document.querySelectorAll(".banner-frame[data-banner-src]"))i.dataset.bannerSrc===s&&(i.dataset.tone=h)}}}finally{u4-=1}}function E7(a){let c=a.dataset.bannerSrc;if(!(!c||g4.has(c)||C4()[c]))for(g4.add(c),J2.push(a);u4<3&&J2.length;)Ha()}function s4(a){let c=a.dataset.theme==="dark"||!a.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,s=C4();u2?.disconnect(),c&&a.dataset.cardBannerTheme!=="off"&&"IntersectionObserver"in window&&(u2??(u2=new IntersectionObserver(h=>{for(let i of h)!i.isIntersecting||!i.target.isConnected||(u2?.unobserve(i.target),E7(i.target))},{rootMargin:"100px 0px"})));for(let h of document.querySelectorAll(".banner-frame[data-banner-src]")){let i=h.dataset.bannerSrc;if(s[i]){h.dataset.tone=s[i];continue}!c||a.dataset.cardBannerTheme==="off"||(u2?u2.observe(h):E7(h))}}function p4(a,c){let s=a.querySelector("[data-feature-sheet-body]"),h=a.querySelector("#feature-sheet-title"),i=document.getElementById(`feature-sheet-content-${c.dataset.featureSheetOpen}`);return!s||!h||!(i instanceof HTMLTemplateElement)?null:(a.dataset.featureSheetCurrent=c.dataset.featureSheetOpen,h.textContent=c.querySelector(".feature-adoption-chart__name")?.textContent??c.textContent?.trim()??"",history.replaceState(history.state,"",c.href),s.replaceChildren(i.content.cloneNode(!0)),a0(s),s)}function J7(a){let c=document.querySelector("[data-feature-sheet]");if(!c||c.open)return;let s=p4(c,a);s&&(c.showModal(),s.scrollTop=0,c.addEventListener("close",()=>{c.open||(s.replaceChildren(),c.isConnected&&c.dataset.featureSheetListUrl&&history.replaceState(history.state,"",c.dataset.featureSheetListUrl))},{once:!0}))}function Aa(a){let c=document.querySelector("[data-feature-sheet]"),s=c?.querySelector("[data-feature-sheet-grabber]");if(!c||!s)return;let h=.56,i=.29,n=.95,o=document.documentElement,r=H=>Math.min(n,Math.max(i,H)),z=v2(h,H=>{c.style.setProperty("--feature-sheet-height",`${H*100}dvh`),c.toggleAttribute("data-feature-sheet-full",H>=n);let W=Math.round(H*100);s.setAttribute("aria-valuenow",String(W)),s.setAttribute("aria-valuetext",`${W}% of the screen`);let r1=Math.max(0,(H-h)/(n-h));o.style.setProperty("--feature-sheet-lift",r1.toFixed(4))},{precision:.001}),d=A7(),M=0,f=h,b=1,p=!1,D,u=()=>{if(!D){if(D1()){c.close();return}z.stop(),c.dataset.closing="",o.style.setProperty("--feature-sheet-lift","0"),D=c.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:240,easing:"cubic-bezier(.4, 0, .8, .25)",fill:"both"}),D.onfinish=()=>c.close()}};c.addEventListener("cancel",H=>{H.preventDefault(),u()},{signal:a}),c.addEventListener("click",H=>{H.target!==c&&!(H.target instanceof Element&&H.target.closest("[data-dialog-close]"))||(H.stopPropagation(),u())},{signal:a}),s.addEventListener("pointerdown",H=>{H.button!==0||!H.isPrimary||D||(z.stop(),f=z.value,b=innerHeight,M=H.clientY,p=!1,d.reset(),d.add(M),s.setPointerCapture(H.pointerId))},{signal:a}),s.addEventListener("pointermove",H=>{if(!s.hasPointerCapture(H.pointerId))return;let W=H.clientY-M;Math.abs(W)>4&&(p=!0),d.add(H.clientY),p&&z.set(r(f-W/b))},{signal:a}),s.addEventListener("pointerup",H=>{if(!s.hasPointerCapture(H.pointerId))return;let W=H.clientY-M;d.add(H.clientY),W>35&&d.velocity()>750&&u()},{signal:a}),s.addEventListener("keydown",H=>{if(H.key!=="ArrowUp"&&H.key!=="ArrowDown")return;H.preventDefault();let W=H.key==="ArrowUp"?.06:-.06;z.to(r(z.target+W))},{signal:a});let y=[...document.querySelectorAll(".feature-card__title[data-feature-sheet-open]")],P=c.querySelector("[data-feature-sheet-body]"),N=c.querySelector("[data-feature-sheet-page]"),I=N?.querySelector("header"),C=c.querySelector("[data-feature-sheet-peek]");if(!P||!N||!I||!C)return;let U=[],t1=()=>!D&&!U.length&&c.hasAttribute("data-feature-sheet-full"),$=H=>{let W=y.findIndex(r1=>r1.dataset.featureSheetOpen===c.dataset.featureSheetCurrent);return W<0?void 0:y[W+H]},k=H=>{if(!t1())return!1;let W=$(H);return!W||!p4(c,W)?!1:(P.scrollTop=0,D1()||P.firstElementChild?.animate([{opacity:.35,transform:`translateX(${H*36}px)`},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"}),!0)},x,Q,F=0,R=0,v1=()=>{for(let H of U)H.cancel();U=[],x=void 0,Q=void 0,F=0,N.style.removeProperty("transform"),C.style.removeProperty("transform"),C.hidden=!0,C.replaceChildren()},L=(H,W)=>{H.style.transform=`translateX(${W}px)`},S=H=>{if(x=void 0,!F){v1();return}let W=H?Q:void 0,r1=()=>{W&&c.open&&!D&&(p4(c,W),P.scrollTop=0),v1()};if(D1()){r1();return}let V=W?Math.sign(F)*N.clientWidth:0,T=(O,Y,a1)=>O.animate([{transform:`translateX(${Y}px)`},{transform:`translateX(${a1}px)`}],{duration:210,easing:"cubic-bezier(.2, .75, .3, 1)",fill:"both"});U=[T(N,F,V),T(C,F+R,V+R)],U[0].onfinish=r1},_="pre, table, video, [data-media-view], button, summary, [data-feature-sheet-grabber]";c.addEventListener("touchstart",H=>{if(x=void 0,!t1()||H.touches.length!==1||!(H.target instanceof Element)||H.target.closest(_))return;let W=H.touches[0];x={id:W.identifier,x:W.clientX,y:W.clientY,horizontal:!1}},{signal:a,passive:!0}),c.addEventListener("touchmove",H=>{if(!x||!t1())return;let W=[...H.touches].find(a1=>a1.identifier===x?.id);if(!W||H.touches.length!==1){v1();return}let r1=W.clientX-x.x,V=W.clientY-x.y;if(!x.horizontal){if(Math.max(Math.abs(r1),Math.abs(V))<8)return;if(Math.abs(r1)<=Math.abs(V)*1.5){x=void 0;return}x.horizontal=!0}H.cancelable&&H.preventDefault();let T=r1<0?1:-1,O=$(T);if(O!==Q&&(Q=O,C.hidden=!0,O)){let a1=document.getElementById(`feature-sheet-content-${O.dataset.featureSheetOpen}`);if(a1 instanceof HTMLTemplateElement){let E=I.cloneNode(!0),B=E.querySelector("h2");B&&(B.removeAttribute("id"),B.removeAttribute("aria-live"),B.textContent=O.textContent),E.querySelector("[autofocus]")?.removeAttribute("autofocus");let i1=document.createElement("div");i1.className="feature-sheet__body",i1.append(a1.content.cloneNode(!0)),C.replaceChildren(E,i1),a0(C),C.hidden=!1}}let Y=N.clientWidth;F=O?Math.sign(r1)*Math.min(Math.abs(r1),Y):r1*.18,R=T*Y,L(N,F),L(C,F+R)},{signal:a,passive:!1}),c.addEventListener("touchend",H=>{!x||![...H.changedTouches].some(W=>W.identifier===x?.id)||(x.horizontal&&H.cancelable&&H.preventDefault(),S(!!Q&&Math.abs(F)>=55))},{signal:a}),c.addEventListener("touchcancel",()=>{x&&S(!1)},{signal:a,passive:!0}),c.addEventListener("keydown",H=>{H.key!=="ArrowLeft"&&H.key!=="ArrowRight"||H.target instanceof Element&&H.target.closest("video, pre, table")||k(H.key==="ArrowRight"?1:-1)&&H.preventDefault()},{signal:a}),c.addEventListener("close",()=>{v1(),D?.cancel(),D=void 0,delete c.dataset.closing,z.set(h),o.style.removeProperty("--feature-sheet-lift")},{signal:a}),a.addEventListener("abort",()=>{v1(),D?.cancel(),z.stop(),o.style.removeProperty("--feature-sheet-lift")},{once:!0});let J=document.querySelector("[data-feature-sheet-initial]");J&&J7(J)}function Q7(a){let c=a.querySelector("[data-support-server-card]"),s=c?.dataset.supportServerCard;!c||!s||(delete c.dataset.supportServerCard,fetch(s).then(async h=>{if(h.status===204)c.remove();else if(h.ok){let i=await h.text();if(!c.isConnected)return;let n=document.createElement("template");n.innerHTML=i,a0(n.content),c.replaceWith(n.content)}}).catch(()=>{}))}function O2(){U2?.();let a=new AbortController;U2=()=>a.abort();let c=L=>document.cookie.split(";").some(S=>S.trim()===`catalog-health-${L}=off`);for(let L of document.querySelectorAll("[data-health-signal]")){let S=L.dataset.healthSignal??"";L.checked=!c(S),L.addEventListener("change",()=>{document.cookie=`catalog-health-${S}=off; Max-Age=${L.checked?0:31536e3}; Path=/; SameSite=Lax; Secure`},{signal:a.signal})}let s=document.querySelector("[data-health-view-url]")?.dataset.healthViewUrl;if(s&&!c("views")){let L=`catalog-health-view:${s}`,S=new Date().toISOString().slice(0,10);try{sessionStorage.getItem(L)!==S&&(sessionStorage.setItem(L,S),fetch(s,{method:"POST",keepalive:!0}).then(_=>{_.ok||sessionStorage.removeItem(L)}).catch(()=>sessionStorage.removeItem(L)))}catch{}}let h=document.querySelector("[data-feedback-rating]"),i=h?.querySelector('input[type="range"]'),n=h?.querySelector("[data-feedback-rating-value]");if(h&&i&&n){let L=h.querySelectorAll("[data-preview-star]"),S=()=>{let J=i.valueAsNumber;L.forEach((H,W)=>{H.dataset.fill=J>=W+1?"full":J>=W+.5?"half":"empty"}),n.textContent=`${J} / 5`,i.setAttribute("aria-valuetext",`${J} out of 5 stars`)};S(),i.addEventListener("input",S,{signal:a.signal});let _=J=>{let H=i.getBoundingClientRect(),W=(J.clientX-H.left)/H.width,r1=Math.min(10,Math.max(1,Math.ceil(W*10)));i.valueAsNumber=r1/2,S()};i.addEventListener("pointerdown",J=>{!J.isPrimary||J.button!==0||(J.preventDefault(),i.focus({preventScroll:!0}),i.setPointerCapture(J.pointerId),_(J))},{signal:a.signal}),i.addEventListener("pointermove",J=>{i.hasPointerCapture(J.pointerId)&&_(J)},{signal:a.signal})}let o=document.querySelector("[data-feedback-confirmation]"),r=o?.querySelector("[data-confirmation-title]"),g=o?.querySelector("[data-confirmation-copy]"),z=o?.querySelector("[data-confirmation-identity]"),d=o?.querySelector("[data-confirmation-accept]");if(o&&r&&g&&z&&d){let L;o.addEventListener("close",()=>{let S=L;L=void 0;let _=S?.querySelector('input[name="confirm"]');S&&_&&o.returnValue==="yes"&&(_.value="yes",S.requestSubmit(),_.value="")},{signal:a.signal});for(let S of document.querySelectorAll("[data-feedback-action]")){let _=S.querySelector('button[type="submit"]'),J=S.querySelector('input[name="confirm"]');if(!_||!J)continue;let H=S.querySelector("textarea"),W=S.dataset.feedbackAction==="edit",r1=S.querySelector('input[name="rating"]'),V=r1?.value,T=H?.defaultValue,O=S.querySelector("[data-feedback-validation]"),Y=()=>{let a1=H?.value.trim()??"",E=!!(H&&a1&&u5(a1));_.disabled=!!(H&&(!a1||a1.length>2e3||E||W&&a1===T&&r1?.value===V)),O&&(O.textContent=E?"Please remove profanity before posting.":"")};Y(),H?.addEventListener("input",Y,{signal:a.signal}),r1?.addEventListener("input",Y,{signal:a.signal}),S.addEventListener("submit",a1=>{if(_.disabled){a1.preventDefault();return}if(J.value==="yes"){_.disabled=!0,S.setAttribute("aria-busy","true");return}a1.preventDefault();let E=S.dataset.feedbackAction==="clear-samples",B=E||S.dataset.feedbackAction==="delete";r.textContent=E?"Remove sample reviews?":B?"Delete your review?":W?"Save your edit?":"Publish your review?",g.textContent=E?"This removes the generated reviews and their votes from this library.":B?"Your review will be removed from Shelf.":W?"You can edit this review once. You can still delete it after saving.":"Your avatar, display name, username and Discord ID will be visible to people who can view Shelf.",z.hidden=B||W,d.textContent=E?"Remove samples":B?"Delete review":W?"Save edit":"Publish review",d.classList.toggle("feedback-confirmation__danger",B),L=S,o.returnValue="cancel",o.showModal()},{signal:a.signal})}}p5(a.signal),b5(a.signal);let M=document.querySelector("[data-review-setting]");if(M){let L=document.documentElement;M.checked=L.dataset.catalogReviews!=="off",M.addEventListener("change",()=>{let S=M.checked?"on":"off";F1("catalog-reviews",S,"on"),L.dataset.catalogReviews=S},{signal:a.signal})}let f=document.querySelector("[data-review-filters]");if(f){let L=f.querySelectorAll("[data-review-filter]"),S=document.querySelectorAll("[data-review-list]"),_=document.querySelector("[data-all-reviews]");f.hidden=!1;for(let J of L)J.addEventListener("click",()=>{for(let H of L)H.setAttribute("aria-pressed",String(H===J));for(let H of S)H.hidden=H.dataset.reviewList!==J.dataset.reviewFilter;if(_){let H=new URL(_.href);J.dataset.reviewFilter==="popular"?H.searchParams.set("review_sort","popular"):H.searchParams.delete("review_sort"),_.href=H.href}},{signal:a.signal})}let b=document.querySelector("[data-surprise-notice], [data-feedback-notice]");if(b){let L=new URL(location.href);L.searchParams.delete(b.hasAttribute("data-feedback-notice")?"feedback_result":"surprise"),history.replaceState(history.state,"",L);let S=b.querySelector("[data-dismiss-surprise], [data-dismiss-notice]"),_=!1,J=()=>{if(_)return;if(_=!0,D1()){b.remove();return}b.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>b.remove(),()=>b.remove())};S&&(S.hidden=!1,S.addEventListener("click",J,{signal:a.signal}));let H=window.setTimeout(()=>{b.matches(":focus-within")||J()},9e3);a.signal.addEventListener("abort",()=>window.clearTimeout(H),{once:!0})}a0(),Q7(document),Aa(a.signal),f4(document),Ca(a.signal),fa(a.signal),z2(),W7(),na(),ma();let p=document.getElementById("catalog-filters"),D=document.getElementById("open-catalog-filters"),u=document.getElementById("close-catalog-filters"),y=document.querySelector("[data-catalog-controls]");if(p&&D instanceof HTMLButtonElement&&u instanceof HTMLButtonElement&&y){p.setAttribute("role","dialog"),p.setAttribute("aria-modal","true"),document.documentElement.dataset.filterDialog="";let L=()=>p.style.setProperty("--filters-top",`${Math.round(y.getBoundingClientRect().bottom)}px`),S=[D,...document.querySelectorAll("[data-open-filters]")],_=()=>{for(let B of S)B.setAttribute("aria-expanded",String(!p.hidden))},J=[],H=D,W=document.documentElement,r1=0,V=B=>{H=B;for(let o1=p;o1.parentElement&&o1!==document.body;o1=o1.parentElement)for(let j of o1.parentElement.children)!(j instanceof HTMLElement)||j===o1||j.inert||j.matches(".filter-backdrop, script")||(j.inert=!0,J.push(j));r1=window.scrollY,W.style.setProperty("--catalog-filters-scroll-top",`-${r1}px`),W.setAttribute("data-catalog-filters-open",""),L(),p.hidden=!1,_();let i1=p.querySelector("#catalog-filter-title");i1&&(i1.tabIndex=-1,i1.focus({preventScroll:!0}))},T=(B=!0)=>{if(!p.hidden){p.hidden=!0,W.removeAttribute("data-catalog-filters-open"),W.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:r1,behavior:"instant"}),_();for(let i1 of J.splice(0))i1.inert=!1;B&&H.focus({preventScroll:!0})}};v4=()=>T(!1),a.signal.addEventListener("abort",()=>{T(!1),v4=void 0},{once:!0});let O=B=>p.hidden?V(B):T();p.hidden=!0,_();let Y=-1/0;F7(D,B=>{B!==-1||!p.hidden||(Y=performance.now(),V(D))},{signal:a.signal});let a1=p.querySelector("[data-filter-swipe-handle]");a1&&F7(a1,B=>{B===1&&T()},{signal:a.signal}),D.addEventListener("click",B=>{(B.detail===0||performance.now()-Y>400)&&O(D)},{signal:a.signal});for(let B of S.slice(1))B.addEventListener("click",()=>O(B),{signal:a.signal});u.addEventListener("click",()=>T(),{signal:a.signal}),document.addEventListener("keydown",B=>{if(!p.hidden){if(B.key==="Escape")B.preventDefault(),T();else if(B.key==="Tab"){let i1=[...p.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(g1=>g1.getClientRects().length&&(!(g1 instanceof HTMLInputElement)||g1.type!=="radio"||g1.checked)),o1=i1[0],j=i1[i1.length-1],e1=document.activeElement;o1&&j&&(B.shiftKey&&(e1===o1||!(e1 instanceof HTMLElement&&i1.includes(e1)))||!B.shiftKey&&e1===j)&&(B.preventDefault(),(B.shiftKey?j:o1).focus())}}},{signal:a.signal}),document.addEventListener("pointerdown",B=>{p.hidden||!(B.target instanceof Element)||B.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||T()},{signal:a.signal});let E=()=>{p.hidden||requestAnimationFrame(L)};addEventListener("scroll",E,{passive:!0,signal:a.signal}),addEventListener("resize",E,{signal:a.signal}),new ResizeObserver(E).observe(y)}let P=document.querySelector("[data-catalog-controls]");if(P){let L=()=>{P.hasAttribute("data-compact")||(P.style.minHeight="",P.style.minHeight=`${Math.ceil(P.getBoundingClientRect().height)}px`)};L();let S=P.querySelector("[data-filter-count]"),_=P.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;S&&(S.textContent=String(_),S.hidden=_===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",_?`Filters, ${_} active`:"Filters"));let J=P.querySelector(".catalog-controls__chips"),H=new ResizeObserver(L);J&&H.observe(J),a.signal.addEventListener("abort",()=>H.disconnect());let W=()=>[...P.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],r1=(j,e1)=>{let g1=D1()?void 0:new Map(W().map(p1=>[p1,p1.getBoundingClientRect()]));if(j(),!g1)return;let b1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[p1,N1]of g1){let w1=p1.getBoundingClientRect();if(p1.classList.contains("catalog-controls__chips")){w1.width&&p1.animate([{opacity:0,transform:`translateY(${e1?-6:6}px)`},{opacity:1,transform:"none"}],b1);continue}N1.width&&w1.width&&Math.abs(N1.width-w1.width)>1&&p1.animate([{width:`${N1.width}px`,flexBasis:`${N1.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${w1.width}px`,flexBasis:`${w1.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],b1)}if(e1)for(let p1 of P.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))p1.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},V=j=>{j!==P.hasAttribute("data-compact")&&r1(()=>{P.toggleAttribute("data-compact",j),j||P.removeAttribute("data-search-open")},!j)},T=j=>{j!==P.hasAttribute("data-search-open")&&r1(()=>P.toggleAttribute("data-search-open",j),j)},O=P.querySelector(".catalog-search"),Y=O?.querySelector('input[type="search"]'),a1=!1,E=()=>{let j=getComputedStyle(P);if(j.position!=="sticky")return!1;let e1=parseFloat(j.top)||0;return P.getBoundingClientRect().top<=e1+1},B=()=>{if(Y&&(document.activeElement===Y||Y.getAttribute("aria-expanded")==="true")||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let j=a1&&E();j&&L(),V(j)},i1=$3({threshold:24},j=>{a1=j,B()}),o1=0;addEventListener("scroll",()=>{o1||(o1=requestAnimationFrame(()=>{o1=0,P.hasAttribute("data-compact")!==(a1&&E())&&B()}))},{passive:!0,signal:a.signal}),a.signal.addEventListener("abort",i1),O?.addEventListener("click",()=>{!P.hasAttribute("data-compact")||P.hasAttribute("data-search-open")||(T(!0),Y?.focus({preventScroll:!0}))},{signal:a.signal}),Y?.addEventListener("blur",()=>{Y.value||T(!1),requestAnimationFrame(B)},{signal:a.signal})}let N=document.querySelector("#catalog-search-input"),I=document.getElementById("catalog-suggestions");if(N&&I){let L=new URL(location.href);L.searchParams.set("autocomplete","1");let S,_,J,H=[],W=-1;N.setAttribute("role","combobox"),N.setAttribute("aria-autocomplete","list"),N.setAttribute("aria-controls",I.id),N.setAttribute("aria-expanded","false");let r1=()=>{I.hidden=!0,W=-1,N.setAttribute("aria-expanded","false"),N.removeAttribute("aria-activedescendant")},V=j=>{W=(j+H.length)%H.length,H.forEach((g1,b1)=>g1.parentElement?.setAttribute("aria-selected",String(b1===W)));let e1=H[W].parentElement;e1&&(N.setAttribute("aria-activedescendant",e1.id),e1.scrollIntoView({block:"nearest"}))},T=j=>{if(!j.length)return r1();I.replaceChildren(),H=j.map((e1,g1)=>{let b1=document.createElement("li");b1.id=`catalog-option-${g1}`,b1.setAttribute("role","option"),b1.setAttribute("aria-selected","false");let p1=document.createElement("a");p1.href=e1.href,p1.className="button",p1.tabIndex=-1;let N1=document.createElement("span");N1.className="suggestion-avatar",N1.setAttribute("aria-hidden","true");let w1=document.createElement("span");if(w1.dataset.icon="github",N1.append(w1),e1.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let E1=document.createElement("img");E1.alt="",E1.decoding="async",E1.referrerPolicy="no-referrer",E1.addEventListener("error",()=>E1.remove(),{once:!0}),E1.src=e1.avatar,N1.append(E1)}let B0=document.createElement("span");B0.className="suggestion-text";let v0=document.createElement("span");v0.className="suggestion-heading";let D0=document.createElement("strong");if(D0.textContent=e1.name,v0.append(D0),e1.lang){let E1=document.createElement("span");E1.className="language-pill suggestion-language",E1.textContent=e1.lang;let w0=a4(e1.lang);w0&&E1.style.setProperty("--language-color",w0),v0.append(E1)}for(let[E1,w0]of[["fork","Fork"],["addon","Add-on"]]){if(!e1[E1])continue;let q0=document.createElement("span");q0.className=`kind-badge kind-badge--${E1}`,q0.textContent=w0,v0.append(q0)}let K0=document.createElement("small");return K0.textContent=e1.repo,B0.append(v0,K0),p1.append(N1,B0),b1.append(p1),I.append(b1),p1}),W=-1,a0(I),I.hidden=!1,N.setAttribute("aria-expanded","true"),N.removeAttribute("aria-activedescendant")},O=()=>{clearTimeout(J),J=void 0,_?.abort(),_=void 0},Y=async j=>{J=void 0;let e1=new AbortController;_=e1,L.searchParams.set("q",j);try{let g1=await fetch(L,{signal:e1.signal});if(!g1.ok)return;let b1=await g1.json();if(e1.signal.aborted)return;S={query:j,matches:b1},T(b1)}catch{}finally{_===e1&&(_=void 0)}},a1=(j=0)=>{O(),r1();let e1=N.value.trim();if(!(e1.length<2)){if(S?.query===e1){T(S.matches);return}j?J=window.setTimeout(()=>{Y(e1)},j):Y(e1)}},E=()=>{O(),r1()},B={signal:a.signal},i1=N.closest(".catalog-search"),o1=j=>{j.target instanceof Node&&!i1?.contains(j.target)&&E()};a.signal.addEventListener("abort",O,{once:!0}),N.addEventListener("input",j=>{j instanceof InputEvent&&j.isComposing?E():a1(90)},B),N.addEventListener("focus",()=>{I.hidden&&J===void 0&&!_&&a1()},B),document.addEventListener("click",o1,{...B,capture:!0}),document.addEventListener("touchmove",o1,{...B,passive:!0}),document.addEventListener("wheel",j=>{!j.ctrlKey&&(j.deltaX||j.deltaY)&&o1(j)},{...B,passive:!0}),I.addEventListener("mousedown",j=>j.preventDefault(),B),N.addEventListener("keydown",j=>{if(j.key==="ArrowDown"||j.key==="ArrowUp"){if(I.hidden&&J===void 0&&!_&&a1(),I.hidden||!H.length)return;j.preventDefault(),V(j.key==="ArrowDown"?W+1:W<0?H.length-1:W-1)}else j.key==="Enter"&&!I.hidden&&W>=0&&(j.preventDefault(),H[W].click(),r1())},B),I.addEventListener("click",j=>{j.target instanceof Element&&j.target.closest("a")&&E()},B)}for(let L of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let S=L.dataset.healthSetting?`health-${L.dataset.healthSetting}`:`card-${L.dataset.cardSetting}`,_=`catalog-${S}`,J=`data-${S}`,H=L.dataset.healthDefault??L.dataset.cardDefault??"on";try{L.checked=(localStorage.getItem(_)??H)==="on"}catch{}L.addEventListener("change",()=>{let W=L.checked?"on":"off";F1(_,W,H),W===H?document.documentElement.removeAttribute(J):document.documentElement.setAttribute(J,W),S==="card-banner"&&(v1(),s4(C)),S==="card-banner-theme"&&s4(C)},{signal:a.signal})}let C=document.documentElement,U=document.querySelector("[data-news-teaser-toggle]");if(U){let L=()=>{let S=C.dataset.newsTeaser==="collapsed";U.setAttribute("aria-expanded",String(!S));let _=S?"Expand recent releases":"Collapse recent releases";U.setAttribute("aria-label",_),U.title=_};L(),U.addEventListener("click",()=>{let _=C.dataset.newsTeaser==="collapsed"?"on":"collapsed";F1("catalog-news-teaser",_,"on"),_==="collapsed"?C.dataset.newsTeaser="collapsed":delete C.dataset.newsTeaser,L()},{signal:a.signal})}let t1=document.querySelector("[data-news-teaser-hide]");t1&&t1.addEventListener("click",()=>{F1("catalog-news-teaser","off","on"),C.dataset.newsTeaser="off"},{signal:a.signal});let $=document.querySelector("#catalog-news-teaser-show");if($){try{$.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}$.addEventListener("change",()=>{$.checked?(F1("catalog-news-teaser","on","on"),delete C.dataset.newsTeaser):(F1("catalog-news-teaser","off","on"),C.dataset.newsTeaser="off")},{signal:a.signal})}let k=document.querySelector("#catalog-card-review-style");k&&(k.value=C.dataset.cardReviewStyle??"compact",k.addEventListener("change",()=>{let L=k.value;F1("catalog-card-review-style",L,"compact"),L==="compact"?delete C.dataset.cardReviewStyle:C.dataset.cardReviewStyle=L},{signal:a.signal}));let x=document.querySelector("#catalog-health-score-style");x&&(x.value=C.dataset.healthScoreStyle==="minimal"?"minimal":"round",x.addEventListener("change",()=>{let L=x.value;F1("catalog-health-score-style",L,"round"),L==="minimal"?C.dataset.healthScoreStyle=L:delete C.dataset.healthScoreStyle},{signal:a.signal}));let Q=document.querySelector("#catalog-banner-size");Q&&(Q.value=C.dataset.bannerSize??"medium",Q.addEventListener("change",()=>{let L=Q.value;F1("catalog-banner-size",L,"medium"),L==="medium"?delete C.dataset.bannerSize:C.dataset.bannerSize=L},{signal:a.signal}));let F=document.querySelector("[data-card-preview-toggle]");if(F){let L=()=>F.setAttribute("aria-expanded",String(C.dataset.cardPreview!=="collapsed"));L(),F.addEventListener("click",()=>{let S=C.dataset.cardPreview!=="collapsed";S?C.dataset.cardPreview="collapsed":delete C.dataset.cardPreview,F1("catalog-card-preview",S?"collapsed":"open","open"),L()},{signal:a.signal})}let R=()=>{let L=document.getElementById("banner-theme-setting");if(!L)return!1;let S=document.querySelector(".card-preview"),_=S&&getComputedStyle(S).position==="sticky"?S.getBoundingClientRect().height:0,J=innerHeight-_,H=L.getBoundingClientRect();return scrollTo({top:scrollY+H.top-_-Math.max(16,(J-H.height)/2),behavior:D1()?"auto":"smooth"}),L.classList.remove("setting-row--highlight"),L.offsetWidth,L.classList.add("setting-row--highlight"),L.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>R(),60),document.addEventListener("click",L=>{L.target instanceof Element&&L.target.closest(".banner-adapted")&&(L.preventDefault(),L.stopPropagation(),R()||location.assign(`${E0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:a.signal});let v1=()=>{if(!(C.dataset.cardBanner==="off"||"saveData"in C.dataset))for(let L of document.querySelectorAll("template[data-card-banner]")){let S=L.content.firstElementChild?.cloneNode(!0),_=S instanceof HTMLElement?S.querySelector("img"):null;!(S instanceof HTMLElement)||!_||(_.addEventListener("error",()=>S.remove(),{once:!0}),L.replaceWith(S))}};v1(),s4(C);for(let L of document.querySelectorAll(".repo-avatar")){let S=()=>{L.hidden=!0,L.parentElement?.classList.remove("has-avatar")};L.addEventListener("error",S,{once:!0}),L.complete&&!L.naturalWidth&&S()}}var X7=a=>a.dataset.catalogDestination??a.getAttribute("aria-label")??void 0;function B7(a,c,s=!1){if(!c0)return;let h=c0.querySelector(a),i=c.querySelector(`.catalog-floating-navigation ${a}`),n=h?_1.get(h):void 0;if(h&&i&&n&&h.hasAttribute("data-navbar-rows")===i.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===i.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===i.hasAttribute("data-navbar-collapsible")){a0(i),$2.set(h,i.cloneNode(!0)),M4(i),b2(i);let r=i.querySelector("[data-scroll-top]");r&&(r.hidden=!n4),n.update(i,{key:X7});return}h&&(n?.destroy(),_1.delete(h),h.remove()),i&&(s?c0.prepend(i):c0.append(i),a0(i),f4(c0))}function D7(a){B7("[data-filter-strip]",a,!0),B7("[data-catalog-navbar]:not([data-filter-strip])",a),b4(d2())}var S0,q7,T7=new Map,E0=(document.body.dataset.catalogBase??"/discord/libraries").replace(/\/+$/,""),ya=a=>{let c=a.replace(/\/+$/,"")||"/";return c!==E0&&!c.startsWith(`${E0}/`)?!1:!c.startsWith(`${E0}/assets/`)&&c!==`${E0}/summary.json`};function $7(a){return new DOMParser().parseFromString(a,"text/html")}async function Va(a){let c=[...a.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(o=>o.getAttribute("href")).filter(o=>!!o),s=new Set(c),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],i=new Set(h.map(o=>o.getAttribute("href")??"")),n=[];for(let o of c){if(i.has(o))continue;let r=document.createElement("link");r.rel="stylesheet",r.href=o,r.setAttribute("data-page-style",""),n.push(new Promise(g=>{r.addEventListener("load",()=>g(),{once:!0}),r.addEventListener("error",()=>g(),{once:!0})})),document.head.append(r)}return n.length&&await Promise.all(n),()=>{for(let o of h){let r=o.getAttribute("href")??"";s.has(r)||o.remove()}}}var ka=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],P7=a=>{let c=(a.dataset.detailContent??"").split("-").pop()??"";return ka.indexOf(["pulls","commits","stars","changes"].includes(c)?"issues":c)};function Za(a,c){let s=P7(a),h=P7(c);D1()||(c.style.setProperty("--tab-shift",s<0||h<0||s===h?"0px":h>s?"18px":"-18px"),c.classList.add("catalog-tab-in"),c.addEventListener("animationend",()=>c.classList.remove("catalog-tab-in"),{once:!0})),a.replaceWith(c)}function t8(a){let c=a.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),s=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";c&&s.includes(c)&&localStorage.setItem(h,c);let i=localStorage.getItem(h);if(!i||!s.includes(i))return;for(let n of a.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let o=new URL(n.getAttribute("href")??"",location.href),r=o.pathname.match(/^(.*\/library\/(?:\d+|[^/]+\/[^/]+))(?:\/[^/]+)?$/);r?o.pathname=`${r[1]}/${i}`:o.searchParams.set("tab",i),n.setAttribute("href",o.pathname+o.search+o.hash)}}catch{}}function a8(a){let c=document.querySelector("main"),s=a.querySelector("main");if(!c||!s)return!1;t8(a);let h=c.querySelector("[data-detail-content]"),i=s.querySelector("[data-detail-content]"),n=!!(h&&i&&h.dataset.detailContent===i.dataset.detailContent),o=c.querySelector(".library-page[data-library]"),r=s.querySelector(".library-page[data-library]");if(!n&&h&&i&&o&&r&&o.dataset.library===r.dataset.library)return Za(h,i),document.title=a.title,D7(a),O2(),W2(!0),!0;if(n&&h&&i){h4()||i.classList.add("catalog-swapped"),h.replaceWith(i),c.querySelector("[data-scan-status]")?.remove();let g=s.querySelector("[data-scan-status]");g&&i.before(g),a0(i),Q7(i),W7(i),f4(i),(i.dataset.detailContent?.startsWith("settings")||i.querySelector("#review-list, [data-review-prompt]"))&&O2()}else U2?.(),U2=void 0,h4()||s.classList.add("catalog-swapped"),c.replaceWith(s),O2();return document.title=a.title,document.body.toggleAttribute("data-catalog-busy",a.body.hasAttribute("data-catalog-busy")),D7(a),A4(),z2(),W2(!0),n}function x4(){clearTimeout(q7),document.body.hasAttribute("data-catalog-busy")&&(q7=window.setTimeout(Fa,2500))}async function Fa(){let a=location.href;try{let c=await fetch(a,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(c.ok&&location.href===a&&!S0){let s=$7(await c.text());!s.body.hasAttribute("data-catalog-busy")&&location.href===a&&!S0&&a8(s)}}catch{}finally{x4()}}function Sa(a){let c=a?document.getElementById(decodeURIComponent(a.slice(1))):null;if(!c)return!1;let s=c.closest("details");return s&&(s.open=!0),c.scrollIntoView(),!0}async function L4(a,c,s){v4?.(),S0?.abort();let h=new AbortController;S0=h;let i=document.querySelector("main");i?.setAttribute("aria-busy","true");try{let n=await fetch(a,{method:s?"POST":"GET",body:s,signal:h.signal,cache:"no-store"});if(!n.ok)throw new Error("Shelf request failed.");let o=$7(await n.text());if(h.signal.aborted)return;if(!o.querySelector("main")||!o.querySelector(".catalog-floating-navigation"))throw new Error("Shelf response was incomplete.");let r=await Va(o);if(h.signal.aborted)return;let g=b=>(new URL(b).pathname.replace(/\/+$/,"")||"/")===(E0||"/"),z=Ma()&&g(location.href)&&g(a.href)?scrollY:null;if(c==="push"){T7.set(location.href,scrollY);let b=new URL(n.url);b.hash=a.hash,b.href!==location.href&&history.pushState({catalogVisit:!0},"",b)}let d=()=>{let b=a8(o);if(r(),c==="pop")scrollTo(0,T7.get(location.href)??0);else if(!Sa(location.hash)&&!s)if(z!==null){scrollTo(0,z);let p=document.querySelector("[data-catalog-announcement]"),D=document.querySelector("#results > p")?.textContent?.trim();p&&D&&(p.textContent=D)}else if(b){let p=document.querySelector("[data-detail-content]");p&&p.getBoundingClientRect().top<0&&p.scrollIntoView({block:"start"})}else{scrollTo(0,0);let p=document.querySelector("main h1");p?.setAttribute("tabindex","-1"),p?.focus({preventScroll:!0})}},M=document.querySelector(".library-page[data-library]")?.dataset.library,f=M!==void 0&&M===o.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,f)d();else{let b=c0?.querySelector(".site-navbar"),p=b&&y7($2.get(b)??b),D=o.querySelector(".catalog-floating-navigation .site-navbar"),u=D&&y7(D);p&&u&&p[0]===u[0]&&p[1]!==u[1]&&(document.documentElement.dataset.navDirection=u[1]>p[1]?"forward":"back"),await i4(d)}}catch{if(!h.signal.aborted)if(!s)location.assign(a);else{let n=document.createElement("p");n.className="status",n.setAttribute("role","alert"),n.textContent="Could not start the GitHub refresh. Try again in a moment.",i?.prepend(n)}}finally{S0===h&&(S0=void 0,i?.removeAttribute("aria-busy"),x4())}}document.addEventListener("click",a=>{let c=a.target instanceof Element?a.target:null;if(!c)return;let s=c.closest("[data-widget-embed]");if(s){let r=s.dataset.widgetEmbed,g=s.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(r&&g){let z=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&I7.matches,d=document.createElement("iframe");d.src=`https://discord.com/widget?id=${encodeURIComponent(r)}&theme=${z?"dark":"light"}`,d.title="Discord server widget",d.width="100%",d.height="420",d.setAttribute("allowtransparency","true"),d.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),g.replaceChildren(d),g.hidden=!1,s.remove()}return}let h=c.closest("[data-media-view]");if(h){a.preventDefault(),a.stopPropagation();let r=document.querySelector("[data-media-lightbox]");if(r&&!r.open){let g=h.dataset.mediaGroup,z=g?[...document.querySelectorAll(`[data-media-view][data-media-group="${CSS.escape(g)}"]`)]:[h],d=Math.max(0,z.indexOf(h)),M=1,f=0,b=0,p=null,D=0,u=0,y=0,P=0,N=r.querySelector("[data-lightbox-stage]"),I=r.querySelector("[data-lightbox-img]"),C=r.querySelector("[data-lightbox-caption]"),U=r.querySelector("[data-lightbox-count]"),t1=r.querySelector("[data-lightbox-open]"),$=r.querySelector('[data-lightbox-step="-1"]'),k=r.querySelector('[data-lightbox-step="1"]'),x=r.querySelector('[data-lightbox-zoom="out"]'),Q=r.querySelector('[data-lightbox-zoom="in"]'),F=r.querySelector('[data-lightbox-zoom="reset"]'),R=r.querySelector('[data-lightbox-zoom="reset-btn"]'),v1=(E=!1)=>{if(M<=1)f=0,b=0;else if(N&&I){let B=Math.max(0,(I.offsetWidth*M-N.clientWidth)/2+40),i1=Math.max(0,(I.offsetHeight*M-N.clientHeight)/2+40);f=Math.min(B,Math.max(-B,f)),b=Math.min(i1,Math.max(-i1,b))}I&&(I.dataset.animate=E?"1":"",I.style.transform=M===1&&f===0&&b===0?"":`translate3d(${f}px, ${b}px, 0) scale(${M})`,I.dataset.zoomed=M>1?"1":""),F&&(F.textContent=`${Math.round(M*100)}%`),x&&(x.disabled=M<=1),Q&&(Q.disabled=M>=4),R&&(R.disabled=M===1&&f===0&&b===0)},L=(E,B=!1)=>{M=Math.min(4,Math.max(1,Math.round(E*4)/4)),v1(B)},S=(E=!1)=>{M=1,f=0,b=0,v1(E)},_=z.map(E=>{let B=new Image;return B.decoding="async",B.src=E.dataset.mediaSrc||"",B}),J=0,H=E=>{d=(E+z.length)%z.length;let B=z[d],i1=B.dataset.mediaSrc||"",o1=B.dataset.mediaAlt||"",j=B.dataset.mediaCaption||o1;C&&(C.textContent=j),t1&&(t1.href=i1);let e1=z.length>1;if(U&&(U.textContent=`${d+1} / ${z.length}`,U.hidden=!e1),$&&($.hidden=!e1),k&&(k.hidden=!e1),S(!1),I){let g1=++J;if(I.alt=o1,I.getAttribute("src")!==i1){I.dataset.loading="1";let b1=()=>{g1===J&&(I.dataset.loading="")};I.addEventListener("load",b1,{once:!0}),I.addEventListener("error",b1,{once:!0}),I.src=i1,I.complete&&I.naturalWidth>0&&b1()}}},W=E=>{let B=E.target instanceof Element?E.target.closest("[data-lightbox-step]"):null;if(B){E.preventDefault(),E.stopPropagation(),H(d+Number(B.dataset.lightboxStep||0));return}let i1=E.target instanceof Element?E.target.closest("[data-lightbox-zoom]"):null;if(!i1)return;E.preventDefault(),E.stopPropagation();let o1=i1.dataset.lightboxZoom;o1==="in"?L(M+.5,!0):o1==="out"?L(M-.5,!0):S(!0)},r1=E=>{E.key==="+"||E.key==="="?(E.preventDefault(),L(M+.5,!0)):E.key==="-"||E.key==="_"?(E.preventDefault(),L(M-.5,!0)):E.key==="0"?(E.preventDefault(),S(!0)):z.length>1&&E.key==="ArrowLeft"?(E.preventDefault(),H(d-1)):z.length>1&&E.key==="ArrowRight"&&(E.preventDefault(),H(d+1))},V=E=>{E.preventDefault(),L(M+(E.deltaY<0?.25:-.25),!1)},T=()=>{M>1?S(!0):L(2,!0)},O=E=>{M<=1||E.button!==0||!I||(p=E.pointerId,D=E.clientX,u=E.clientY,y=f,P=b,I.dataset.dragging="1",I.setPointerCapture(E.pointerId))},Y=E=>{p===E.pointerId&&(f=y+(E.clientX-D),b=P+(E.clientY-u),v1(!1))},a1=E=>{p===E.pointerId&&(p=null,I&&(I.dataset.dragging="",I.hasPointerCapture(E.pointerId)&&I.releasePointerCapture(E.pointerId)))};r.addEventListener("click",W),r.addEventListener("keydown",r1),N?.addEventListener("wheel",V,{passive:!1}),I?.addEventListener("dblclick",T),I?.addEventListener("pointerdown",O),I?.addEventListener("pointermove",Y),I?.addEventListener("pointerup",a1),I?.addEventListener("pointercancel",a1),r.addEventListener("close",()=>{r.removeEventListener("click",W),r.removeEventListener("keydown",r1),N?.removeEventListener("wheel",V),I?.removeEventListener("dblclick",T),I?.removeEventListener("pointerdown",O),I?.removeEventListener("pointermove",Y),I?.removeEventListener("pointerup",a1),I?.removeEventListener("pointercancel",a1)},{once:!0}),H(d),r.showModal()}return}let i=c.closest("[data-feature-sheet-open]");if(i&&a.button===0&&!a.metaKey&&!a.ctrlKey&&!a.altKey&&!a.shiftKey){a.preventDefault(),J7(i);return}let n=c.closest("[data-dialog-open]");if(n){let r=n.dataset.dialogOpen,g=r?document.getElementById(r):null;g instanceof HTMLDialogElement&&(g.addEventListener("close",()=>{for(let z of g.querySelectorAll("video"))z.pause()},{once:!0}),g.showModal());return}let o=c.closest("[data-dialog-close]");if(o){let r=o.closest("dialog");r instanceof HTMLDialogElement&&r.close();return}c instanceof HTMLDialogElement&&(c.classList.contains("feature-dialog")||c.classList.contains("media-lightbox"))&&c.close()});document.addEventListener("keydown",a=>{if(a.key!=="Enter"&&a.key!==" ")return;let c=a.target instanceof HTMLElement?a.target.closest("[data-media-view]"):null;!c||c.tagName==="BUTTON"||c.tagName==="A"||(a.preventDefault(),c.click())});document.addEventListener("click",a=>{if(a.defaultPrevented||a.button!==0||a.metaKey||a.ctrlKey||a.altKey||a.shiftKey)return;let c=a.target instanceof Element?a.target.closest("a[href]"):null;if(!c||c.target||c.hasAttribute("download"))return;let s=new URL(c.href);s.origin!==location.origin||!ya(s.pathname)||s.pathname===location.pathname&&s.search===location.search&&s.hash||(a.preventDefault(),s.href!==location.href&&L4(s,"push"))});document.addEventListener("change",a=>{let c=a.target;c instanceof HTMLSelectElement&&c.hasAttribute("data-submit-on-change")&&c.form?.requestSubmit()});var l4=0;function _7(a,c=!1){let s=document.querySelector("[data-favorite-notice]");if(!s)return;if(clearTimeout(l4),s.textContent=a,c&&s.dataset.favoritesUrl){let i=document.createElement("a");i.href=s.dataset.favoritesUrl,i.textContent="See all Favorites",s.append(" ",i)}let h=()=>{s.matches(":focus-within, :hover")?l4=window.setTimeout(h,1e3):s.textContent=""};l4=window.setTimeout(h,c?5500:3200)}document.addEventListener("submit",async a=>{let c=a.target,s=a.submitter;if(!(c instanceof HTMLFormElement)||!c.matches(".favorite-form")||!(s instanceof HTMLButtonElement))return;a.preventDefault();let h=new URLSearchParams;for(let[o,r]of new FormData(c,s))typeof r=="string"&&h.set(o,r);h.set("response","json");let i=c.getAttribute("action");if(!i)return;let n=[...document.querySelectorAll(".favorite-toggle")].filter(o=>o.form?.getAttribute("action")===i);n.forEach(o=>{o.disabled=!0});try{let o=await fetch(i,{method:"POST",body:h}),r=await o.json();if(o.status===401&&r.sign_in){location.assign(r.sign_in);return}if(!o.ok||typeof r.saved!="boolean")throw new Error("Favorite update failed");let g=r.saved,z=g?"Remove from favorites":"Add to favorites";for(let d of n){d.value=g?"remove":"save",d.toggleAttribute("data-favorited",g),d.title=z,d.setAttribute("aria-label",`${z}: ${d.form?.dataset.favoriteName}`);let M=d.querySelector("[data-favorite-label]");M&&(M.textContent=z),D1()||d.querySelector("svg")?.animate([{transform:"scale(1)"},{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:230,easing:"ease-out"})}if(!g&&h.get("return_to")==="favorites"){let d=c.closest(".library-card"),M=d?.parentElement;d?.remove();let f=document.querySelector("[data-favorites-empty]");f&&!M?.querySelector(".library-card")&&(f.hidden=!1)}_7(g?"Added to favorites":"Removed from favorites",!0)}catch{_7("Could not update favorites. Try again.")}finally{n.forEach(o=>{o.disabled=!1})}});document.addEventListener("submit",a=>{let c=a.target;if(!(c instanceof HTMLFormElement))return;let s=a.submitter instanceof HTMLButtonElement?a.submitter.value:"",h=c.method==="post"&&["discover","refresh-all","refresh-features","refresh"].includes(s);if(c.id!=="catalog-query"&&!c.hasAttribute("data-catalog-quick-filter")&&!h||(a.preventDefault(),h&&(S0||document.body.hasAttribute("data-catalog-busy"))))return;let i=new URLSearchParams;for(let[o,r]of new FormData(c,a.submitter))typeof r=="string"&&i.append(o,r);let n=new URL(c.getAttribute("action")||location.href,location.href);h||(n.search=i.toString()),L4(n,"push",h?i:void 0)});window.addEventListener("popstate",()=>{L4(new URL(location.href),"pop")});t8(document);O2();x4();function Ea(a,c){let s=a.getBoundingClientRect(),h=c.offsetWidth,i=Math.min(Math.max(8,s.left+s.width/2-h/2),innerWidth-h-8),n=s.bottom+12+c.offsetHeight<=innerHeight;c.style.left=`${i}px`,c.style.top=`${n?s.bottom+12:Math.max(8,s.top-12-c.offsetHeight)}px`,c.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,s.left+s.width/2-i),h-16)}px`),c.dataset.side=n?"below":"above"}function H4(a){for(let c of document.querySelectorAll(".health-peek:popover-open"))a instanceof Node&&(c.contains(a)||document.querySelector(`[popovertarget="${c.id}"]`)?.contains(a))||c.hidePopover()}document.addEventListener("pointerdown",a=>H4(a.target),!0);addEventListener("scroll",()=>H4(),{passive:!0,capture:!0});addEventListener("resize",()=>H4());document.addEventListener("toggle",a=>{let c=a.target;if(!(c instanceof HTMLElement)||!c.classList.contains("health-peek")||!c.matches(":popover-open"))return;let s=document.querySelector(`[popovertarget="${c.id}"]`);s&&Ea(s,c)},!0);var c8=matchMedia("(hover: hover) and (pointer: fine)"),Q2=0;document.addEventListener("pointerover",a=>{if(!c8.matches)return;let c=a.target.closest("[data-health-peek]");c&&(clearTimeout(Q2),Q2=window.setTimeout(()=>{let s=document.getElementById(c.getAttribute("popovertarget")??"");s&&!s.matches(":popover-open")&&s.showPopover()},250))});document.addEventListener("pointerout",a=>{if(!c8.matches)return;let c=a.target.closest("[data-health-peek], .health-peek"),s=a.relatedTarget?.closest("[data-health-peek], .health-peek");!c||s||(clearTimeout(Q2),Q2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function Ba(a=document){let c=a.querySelector("[data-whats-new-tour]");if(!c||c.dataset.bound)return;c.dataset.bound="1";let s=c.dataset.latest??"",h=c.querySelector("[data-tour-slides]"),i=c.querySelector("[data-tour-count]"),n=c.querySelector('[data-tour-step="-1"]'),o=c.querySelector('[data-tour-step="1"]'),r=h.children.length,g=0,z=0,d=null,M=()=>Math.min(r-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),f=()=>{for(let[y,P]of Array.from(h.children).entries())P instanceof HTMLElement&&(y!==g&&P.contains(document.activeElement)&&h.focus({preventScroll:!0}),P.inert=y!==g);i.textContent=`${g+1} of ${r}`,n.disabled=g===0,o.textContent=g===r-1?o.dataset.doneLabel:o.dataset.nextLabel},b=()=>{F1("catalog-whats-new-seen",s,""),c.close(),document.documentElement.removeAttribute("data-tour-showing"),d?.isConnected&&d!==document.body&&d.focus({preventScroll:!0})},p=y=>{let P=g+y;if(P>=r)return b();g=Math.max(0,P),f(),z=Date.now(),h.scrollTo({left:g*h.clientWidth,behavior:D1()?"auto":"smooth"})},D=0;h.addEventListener("scroll",()=>{clearTimeout(D),D=window.setTimeout(()=>{Date.now()-z<700||(g=M(),c.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),f())},120)},{passive:!0}),n.addEventListener("click",()=>p(-1)),o.addEventListener("click",()=>p(1));for(let y of c.querySelectorAll("[data-tour-close], [data-tour-done]"))y.addEventListener("click",b);c.addEventListener("keydown",y=>{y.altKey||y.ctrlKey||y.metaKey||y.key!=="ArrowRight"&&y.key!=="ArrowLeft"||(y.preventDefault(),p(y.key==="ArrowRight"?1:-1))}),c.addEventListener("cancel",y=>{y.preventDefault(),b()});let u=()=>{c.open||typeof c.showModal!="function"||(d=document.activeElement instanceof HTMLElement?document.activeElement:null,a0(c),c.showModal(),document.documentElement.setAttribute("data-tour-showing",""),g=0,h.scrollTo({left:0}),f(),c.querySelector(".wn-tour__x")?.focus({preventScroll:!0}))};c.addEventListener("tour:open",u)}var p2;async function A4(a=!1){let c=document.querySelector("[data-tour-source]");if(!(!c||!a&&!c.hasAttribute("data-autoshow"))){if(!a){if("saveData"in document.documentElement.dataset||document.documentElement.dataset.motion==="off")return;try{if(localStorage.getItem("catalog-whats-new-seen")===c.dataset.latest)return}catch{return}}if(p2)return p2;p2=(async()=>{try{let s=document.querySelector("[data-whats-new-tour]"),h=c.dataset.tourStyle;if(!h)return;let i=new Promise((n,o)=>{if([...document.styleSheets].some(g=>g.href===new URL(h,location.href).href)){n();return}let r=document.createElement("link");r.rel="stylesheet",r.href=h,r.addEventListener("load",()=>n(),{once:!0}),r.addEventListener("error",()=>{r.remove(),o()},{once:!0}),document.head.append(r)});if(s?.dataset.latest!==c.dataset.latest){let n=c.dataset.tourSource;if(!n)return;let[o]=await Promise.all([fetch(n),i]);if(!o.ok||!c.isConnected)return;let r=document.createElement("template");r.innerHTML=await o.text();let g=r.content.querySelector("[data-whats-new-tour]");if(!g||!c.isConnected)return;s?.remove(),document.body.append(g),s=g}else await i;if(!c.isConnected)return;Ba(),s?.dispatchEvent(new Event("tour:open"))}catch{}})();try{await p2}finally{p2=void 0}}}A4();document.addEventListener("click",a=>{a.target instanceof Element&&a.target.closest("[data-tour-open]")&&A4(!0)});

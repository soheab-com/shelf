var N8=new Set(["asshole","assholes","bastard","bastards","bitch","bitches","bitching","bullshit","cunt","cunts","fuck","fucked","fucker","fuckers","fucking","fucks","motherfucker","motherfuckers","motherfucking","shit","shits","shitting","shitty"]);function r5(a){return(a.normalize("NFKC").replace(/\p{Cf}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).some(h=>N8.has(h))}function n5(a){for(let b of document.querySelectorAll("[data-review-text]"))b.addEventListener("click",()=>{let{reviewEndpoint:w,reviewLibrary:M,reviewAuthor:C}=b.dataset;if(!w||!M||!C)return;let p=new URLSearchParams({action:"read",kind:"review",library:M,author:C});fetch(w,{method:"POST",body:p,keepalive:!0}).catch(()=>{})},{signal:a});let c=document.getElementById("review-list");if(!c)return;let s=document.querySelector("[data-review-vote-notice]"),h=s?.querySelector("[data-review-vote-title]"),i=s?.querySelector("[data-review-vote-copy]");if(s&&h&&i){let b,w=()=>{window.clearTimeout(b),s.hidden=!0};s.querySelector("[data-dismiss-review-vote]")?.addEventListener("click",w,{signal:a}),a.addEventListener("abort",w,{once:!0});for(let M of c.querySelectorAll("[data-review-vote-hint]"))M.addEventListener("click",()=>{w();let C=M.dataset.reviewVoteHint==="own";s.hidden=!1,h.textContent=C?"That\u2019s your review":"Sign in to vote",i.textContent=C?"You can vote on other people\u2019s reviews.":"Use your Discord account to like or dislike a review.",b=window.setTimeout(w,4500)},{signal:a})}let m=Array.from(c.querySelectorAll("[data-review-row]")),n=[...m].sort((b,w)=>(w.dataset.reviewPosted??"").localeCompare(b.dataset.reviewPosted??"")||b.id.localeCompare(w.id)),r=document.querySelectorAll("[data-review-order]"),g=document.querySelector("[data-review-vote-error]"),z=new URL(location.href).searchParams.get("review_sort")==="popular"?"popular":"latest";function u(){let b=z==="latest"?n:[...n].sort((w,M)=>Number(M.dataset.reviewLikes)-Number(w.dataset.reviewLikes)||Number(w.dataset.reviewDislikes)-Number(M.dataset.reviewDislikes));for(let[w,M]of b.entries()){let C=c?.children[w];if(C!==M){let p=M.contains(document.activeElement)?document.activeElement:null;c?.insertBefore(M,C??null),p instanceof HTMLElement&&p.focus({preventScroll:!0})}}}for(let b of r)b.addEventListener("click",w=>{if(!(w.button!==0||w.ctrlKey||w.metaKey||w.shiftKey||w.altKey)){w.preventDefault(),w.stopPropagation(),z=b.dataset.reviewOrder==="popular"?"popular":"latest";for(let M of r)M===b?M.setAttribute("aria-current","true"):M.removeAttribute("aria-current");history.replaceState(history.state,"",b.href),u()}},{signal:a});for(let b of m){let k=function(){let B=M.likes+ +(C===1)-+(M.value===1),j=M.dislikes+ +(C===-1)-+(M.value===-1);b.dataset.reviewLikes=String(B),b.dataset.reviewDislikes=String(j);for(let Z of w.querySelectorAll('button[name="vote"]')){let H=Z.value==="1",P=H?B:j;Z.setAttribute("aria-pressed",String(Number(Z.value)===C)),Z.setAttribute("aria-label",`${H?"Like":"Dislike"} review (${P})`);let N=Z.querySelector("[data-vote-count]");N&&(N.textContent=String(P))}z==="popular"&&u()},w=b.querySelector("[data-review-vote]");if(!w)continue;let M={likes:Number(b.dataset.reviewLikes),dislikes:Number(b.dataset.reviewDislikes),value:Number(w.dataset.reviewVote)},C=M.value,p=!1;async function F(B){if(!p){p=!0;try{for(;C!==M.value;){let j=new FormData(B);j.set("vote",String(C));let Z=await fetch(B.getAttribute("action")??location.href,{method:"POST",body:j,headers:{Accept:"application/json"},redirect:"error"});if(!Z.ok)throw new Error("Vote failed");M=await Z.json(),a.aborted||k()}}catch{C=M.value,a.aborted||(k(),g&&(g.textContent="Your vote couldn\u2019t be saved. Try again.",g.hidden=!1))}finally{p=!1}}}w.addEventListener("submit",B=>{if(!(B.submitter instanceof HTMLButtonElement))return;B.preventDefault();let j=Number(B.submitter.value);C=C===j?0:j,g&&(g.hidden=!0),k(),F(w)},{signal:a})}}function G3(a){try{return localStorage.getItem(a)}catch{return null}}function m5(a,c){try{localStorage.setItem(a,c)}catch{}}function v5(a,c,s=""){let h=document.body.dataset.catalogBase;if(h===void 0)return;let i=`${h}/review/events`,m=new URLSearchParams({event:a,kind:c,library:s});navigator.sendBeacon?.(i,m)||fetch(i,{method:"POST",body:m,keepalive:!0}).catch(()=>{})}function g5(a){for(let k of document.querySelectorAll("[data-review-embeds]"))k.addEventListener("click",()=>v5("embeds_clicked","site"),{signal:a});let c=document.querySelector("[data-review-prompt]");if(!c||window.top!==window.self)return;let s=c.querySelector(".site-review-invite"),h=s.querySelector("[data-review-open]"),i=c.querySelector("dialog"),m=c.dataset.reviewPrompt??"site",n=k=>v5(k,m,c.dataset.reviewLibrary),r=new URLSearchParams(location.search).get("review-preview"),g=c.hasAttribute("data-review-preview-enabled")&&(m==="repository"?r==="repository":r==="card"||r==="split"),z=`catalog-review-${m}-off`,u="catalog-review-last-shown",b=()=>G3(z)||m==="site"&&/(?:^|; )catalog-site-reviewed=1/.test(document.cookie)||m==="repository"&&document.documentElement.dataset.catalogReviews==="off",w=null,M;function C(){s.contains(document.activeElement)&&w&&w!==document.body&&w.focus({preventScroll:!0}),s.hidden=!0}if(s.querySelector("[data-review-dismiss]")?.addEventListener("click",()=>{n("dismissed"),C()},{signal:a}),s.querySelector("[data-review-opt-out]")?.addEventListener("click",()=>{m5(z,"1"),n("opted_out"),C()},{signal:a}),window.addEventListener("storage",k=>{k.key===z&&k.newValue&&C()},{signal:a}),i?(h.addEventListener("click",k=>{k.metaKey||k.ctrlKey||k.altKey||k.shiftKey||typeof i.showModal=="function"&&(k.preventDefault(),i.showModal(),n("opened"))},{signal:a}),i.querySelector("[data-review-close]")?.addEventListener("click",()=>i.close(),{signal:a}),i.addEventListener("close",()=>{n("closed"),s.hidden||h.focus({preventScroll:!0})},{signal:a})):h.addEventListener("click",()=>n("repository_clicked"),{signal:a}),!s.hidden||b()||!g&&(Date.now()-Number(G3(u))<2592e5||Math.random()>=.5))return;function p(){if(!(!c?.isConnected||b()||!g&&Date.now()-Number(G3(u))<2592e5)){if(document.visibilityState!=="visible"||[...document.querySelectorAll('dialog:modal, [role="dialog"]:not(dialog)[aria-modal="true"]')].some(k=>k.getClientRects().length>0)||document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')){M=window.setTimeout(p,4e3);return}w=document.activeElement instanceof HTMLElement?document.activeElement:null,s.hidden=!1,n("shown"),c.querySelector("[data-review-announcement]").textContent=h.textContent,g||m5(u,String(Date.now()))}}M=window.setTimeout(p,g?250:1e4),a.addEventListener("abort",()=>window.clearTimeout(M),{once:!0})}function O8(a,c){let h=(typeof a.source=="function"?a.source:()=>a.source)()??window,i=Math.max(1,a.threshold??16),m=new AbortController,n=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let u=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,u.scrollHeight-innerHeight))},r=!1,g=n(),z=0;return h.addEventListener("scroll",()=>{z||(z=requestAnimationFrame(()=>{z=0;let u=n();if(r){if(g=Math.max(g,u),g-u<i&&u>0)return;r=!1}else{if(g=Math.min(g,u),u-g<i)return;r=!0}g=u,c(r)}))},{passive:!0,signal:m.signal}),()=>{m.abort(),cancelAnimationFrame(z)}}var W3=new WeakMap;function W8(){W3=new WeakMap}function K8(a){let c=W3.get(a);if(c)return c;c=[];for(let s=a.parentElement;s&&s!==document.body;s=s.parentElement){let h=getComputedStyle(s);(h.overflowX!=="visible"||h.overflowY!=="visible")&&c.push(s)}return W3.set(a,c),c}function Y8(a,c){let s=a.getBoundingClientRect(),h=s.width*s.height,i=0,m=0,n=!1;if(!h)return{tone:"light",busy:!1};for(let r of c){if(a.contains(r))continue;let g=(r.getAttribute("data-navbar-backdrop")??"").split(/\s+/),z=r.getBoundingClientRect(),u=Math.max(z.left,s.left),b=Math.min(z.right,s.right),w=Math.max(z.top,s.top),M=Math.min(z.bottom,s.bottom);if(b<=u||M<=w)continue;for(let p of K8(r)){if(p.contains(a))continue;let k=p.getBoundingClientRect();if(u=Math.max(u,k.left),b=Math.min(b,k.right),w=Math.max(w,k.top),M=Math.min(M,k.bottom),b<=u||M<=w)break}if(b<=u||M<=w)continue;let C=(b-u)*(M-w)/h;g.includes("dark")&&(i+=C),g.includes("light")&&(m+=C),g.includes("busy")&&C>.18&&(n=!0)}return{tone:i>=.5&&i>m?"dark":"light",busy:n}}function U8(a,c,s){let h,i,m,n={tone:"light",busy:!1},r=null,g,z=0;function u(){let C=i?.adaptiveTint,p=typeof C=="object"?C.busy??34:34,k=C&&n.busy?Math.min(h??60,p):h;k!==r&&(r=k,a.classList.toggle("lg-navbar--custom-tint",k!==void 0),a.classList.toggle("lg-navbar--clear",k===100),s?.setTransparency(k),k===void 0?a.style.removeProperty("--lg-nav-tint"):a.style.setProperty("--lg-nav-tint",String(1-k/100)))}function b(){let C=i?.regions??"[data-navbar-backdrop]";return typeof C=="string"?document.querySelectorAll(C):C()}function w(){if(!i&&!m){a.hasAttribute("data-lg-navbar-backdrop")&&a.removeAttribute("data-lg-navbar-backdrop"),a.classList.remove("lg-navbar--busy"),n={tone:"light",busy:!1},u();return}let C=i?Y8(a,b()):{tone:"light",busy:!1};n={tone:m?.tone??C.tone,busy:m?.busy??C.busy},a.getAttribute("data-lg-navbar-backdrop")!==n.tone&&a.setAttribute("data-lg-navbar-backdrop",n.tone),a.classList.toggle("lg-navbar--busy",n.busy),u()}function M(){z||(z=c.frame(()=>{z=0,w()}))}return{setTransparency(C){if(C!==void 0&&(!Number.isFinite(C)||C<0||C>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=C,u()},setContrast(C){if(i=C===!0?{}:C||void 0,a.classList.toggle("lg-navbar--no-halo",i?.halo===!1),a.classList.toggle("lg-navbar--no-glow",i?.glow===!1),g?.abort(),g=void 0,i){g=new AbortController;let p={passive:!0,capture:!0,signal:g.signal};addEventListener("scroll",M,p),addEventListener("resize",()=>{W8(),M()},p)}w()},setBackdrop(C){m=C&&(C.tone!==void 0||C.busy!==void 0)?{...C}:void 0,w()},update:w,destroy(){g?.abort()}}}var J8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,r2=new Set,u5=!1;function Q8(a){r2.add(a),!(u5||typeof document>"u")&&(u5=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let c of[...r2])c()}))}function P1(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:m}={}){let n=(2*Math.PI/s)**2,r=4*Math.PI*h/s,g=a,z=0,u=a,b=0,w=0,M=()=>{cancelAnimationFrame(b),C()},C=()=>{r2.delete(M),g=u,z=0,b=0,c(g),m?.(g)},p=k=>{let F=Math.min((k-w)/1e3,.1);w=k;let B=Math.max(4,Math.ceil(F*240));for(let j=0;j<B;j++){let Z=F/B;z+=(-n*(g-u)-r*z)*Z,g+=z*Z}if(Math.abs(z)<i*10&&Math.abs(g-u)<i){C();return}c(g),b=requestAnimationFrame(p)};return{to(k,F){if(u=k,J8()){cancelAnimationFrame(b),C();return}F!==void 0&&(z=F),b||(w=performance.now(),b=requestAnimationFrame(p),Q8(M))},set(k){r2.delete(M),cancelAnimationFrame(b),b=0,g=u=k,z=0,c(g)},stop(){r2.delete(M),cancelAnimationFrame(b),b=0,z=0},get value(){return g},get target(){return u},get moving(){return b!==0}}}var X8=.55;function p5(a,c,s=X8){if(c<=0||a===0)return 0;let h=(1-1/(s*Math.abs(a)/c+1))*c;return a<0?-h:h}function d5(a,c,s,h){return a>s?s+p5(a-s,h):a<c?c-p5(c-a,h):a}var $8=0;function t9(a){let c=new Map;function s(i,m,n,r){if(!a()){r?.();return}let g=P1(m,z=>{i.style.scale=String(Math.max(0,z))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{i.style.removeProperty("scale"),r?.()}});g.set(m),g.to(n)}function h(i,m){let n=c.get(i),r=m&&!("count"in m&&m.count<=0)?m:null;if(n&&(n.text.remove(),n.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",n.describedBy),c.delete(i),!r)){let w=n.badge;s(w,1,0,()=>w.remove())}if(!r)return;let g=n?.badge??document.createElement("span"),z=g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"");g.className="lg-navbar__badge",g.setAttribute("aria-hidden","true"),delete g.dataset.tone;let u=document.createElement("span");if(u.className="lg-navbar__sr",u.id=`lg-navbar-badge-${++$8}`,"count"in r){let w=r.max??99;g.dataset.kind="count",g.textContent=r.count>w?`${w}+`:String(r.count),u.textContent=r.label??`${r.count} new`}else"dot"in r?(g.dataset.kind="dot",g.textContent="",u.textContent=r.label??"New"):(g.dataset.kind="status",g.dataset.tone=r.status,g.textContent="",u.textContent=r.label);let b=i.getAttribute("aria-describedby");n||i.append(g),i.append(u),i.setAttribute("aria-describedby",[b,u.id].filter(Boolean).join(" ")),c.set(i,{badge:g,text:u,describedBy:b}),n?z!==g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"")&&s(g,1.35,1):s(g,0,1)}return{entries:c,set:h,forget:i=>{c.delete(i)},destroy(){for(let[i,m]of c)m.badge.remove(),m.text.remove(),m.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",m.describedBy);c.clear()}}}var w5=":scope > button, :scope > a[href]",K3="data-navbar-context",a9="M5 12h.01M12 12h.01M19 12h.01",c9="M12 5h.01M12 12h.01M12 19h.01",R2=":scope > [data-navbar-section]",t0=a=>[...a.querySelectorAll(w5)],j3=a=>a.hasAttribute("data-navbar-action"),N3=a=>!a.closest("[data-navbar-no-swipe]"),w1=a=>!a.hidden&&!(a instanceof HTMLButtonElement&&a.disabled)&&!a.closest("[inert]")&&a.getClientRects().length>0&&!(a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")),i0=a=>{let c=Number(a.getAttribute("data-navbar-row"));return Number.isFinite(c)&&c>0?c:void 0},j1=a=>parseFloat(a)||0;function Y3(a){let c="http://www.w3.org/2000/svg",s=document.createElementNS(c,"svg");for(let[i,m]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))s.setAttribute(i,m);s.setAttribute("data-navbar-icon","");let h=document.createElementNS(c,"path");return h.setAttribute("d",a),s.append(h),s}function z5(a){if(a)return a===!0?{style:"menu"}:typeof a=="string"?{style:a}:a}function e9(a,c,s){let h;function i(n,r={}){h&&m(!1),s.closePopovers();let g=a.contains(document.activeElement),z=r.placement??"replace",u=z instanceof HTMLElement?z:void 0;if(u&&(!a.contains(u)||u===a))throw new Error("The placement must be a section or item of this navbar.");let b=u!==void 0&&!u.hasAttribute("data-navbar-section"),w=n.map(F=>({node:F,className:F.className,style:F.getAttribute("style")})),M;if(r.back){let F=r.back===!0?{}:r.back;M=document.createElement("button"),M.type="button",M.className="lg-navbar__back";for(let Z of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])M.setAttribute(Z,Z==="data-navbar-overflow"?"never":"");let B=F.icon?F.icon.cloneNode(!0):Y3("M15 5l-7 7 7 7");B.setAttribute("data-navbar-icon",""),B.setAttribute("aria-hidden","true");let j=document.createElement("span");j.setAttribute("data-navbar-label",""),j.textContent=F.label??"Back",M.append(B,j)}let C=[],p=M?[M,...n]:[...n];if(b)C.push(...p);else{let F;for(let B of p){if(B.hasAttribute("data-navbar-section")){F=void 0,C.push(B);continue}F||(F=document.createElement("div"),F.setAttribute("data-navbar-section",""),F.setAttribute("data-navbar-generated",""),C.push(F)),F.append(B)}}let k=r.look;for(let F of C)if(F.setAttribute(K3,""),r.className&&F.classList.add(...r.className.split(/\s+/).filter(Boolean)),!!k){for(let[B,j]of Object.entries(c)){let Z=k.colors?.[B];Z&&F.style.setProperty(j,Z)}k.background!==void 0&&CSS.supports("background",k.background)&&F.style.setProperty("--lg-nav-background",k.background),k.transparency!==void 0&&F.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,k.transparency))/100))}if(h={inserted:C,restore:w,back:M,replace:z==="replace",hidden:u,onBack:r.onBack,current:s.items().find(F=>F.getAttribute("aria-current")==="page"),label:a.getAttribute("aria-label")},z==="replace")a.append(...C),a.classList.add("lg-navbar--context"),a.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),a.style.removeProperty("--_lg-rows-width");else if(z==="start"){let F=[...a.children].find(B=>B.matches("[data-navbar-section], button, a[href]"));for(let B of C)a.insertBefore(B,F??null)}else z==="end"?a.append(...C):u&&(u.after(...C),u.setAttribute("data-navbar-context-hidden",""));r.label&&a.setAttribute("aria-label",r.label),s.sync(),g&&(M??s.items().find(F=>C.some(B=>B.contains(F))&&w1(F)))?.focus({preventScroll:!0})}function m(n=!0){if(!h)return;let{inserted:r,restore:g,current:z,label:u,hidden:b,back:w}=h,M=r.some(C=>C.contains(document.activeElement));for(let C of r){for(let p of C.querySelectorAll('[aria-current="page"]'))p.removeAttribute("aria-current");C.getAttribute("aria-current")==="page"&&C.removeAttribute("aria-current"),C.remove()}w?.remove();for(let{node:C,className:p,style:k}of g)C.remove(),C.removeAttribute(K3),C.className=p,k===null?C.removeAttribute("style"):C.setAttribute("style",k);b?.removeAttribute("data-navbar-context-hidden"),h=void 0,a.classList.remove("lg-navbar--context"),u===null?a.removeAttribute("aria-label"):a.setAttribute("aria-label",u),z?.isConnected&&s.markCurrent(z),s.sync(),n&&M&&(z&&w1(z)?z:s.lastMore()??s.items().find(w1))?.focus({preventScroll:!0})}return{get state(){return h},show:i,hide:m}}var O3=new Map;function s9(a,c,s,h,i,m){let n=c.group?O3.get(c.group)??new Set:void 0,r={itemAt:s,enabled:h,hooks:m};n&&c.group&&(c.swipe!==!1&&a.classList.add("lg-navbar--hover-group"),n.add(r),O3.set(c.group,n));function g(A,S){let W=s(A);if(W||!S||!n)return W;for(let f of n){if(f===r||!f.enabled())continue;let O=f.itemAt(A);if(O)return O}}let z=matchMedia("(prefers-reduced-motion: reduce)"),u,b,w,M,C,p,k=!1,F=0,B=0,j;function Z(A){let S=A&&n&&!s(A)?[...n].find(W=>W!==r&&W.enabled()&&W.itemAt(A)):void 0;j&&j!==S&&j.hooks?.handoff(void 0),S&&S.hooks?.handoff(A),!!S!=!!j&&m?.away(!!S),j=S}function H(A){Z(void 0),clearTimeout(C),M=void 0;let S=p;if(p=void 0,!!k&&(k=!1,A&&!c.keep)){for(let{scroller:W,x:f,y:O}of S??[])W.scrollTo({left:f,top:O,behavior:z.matches?"instant":"smooth"});c.onPreviewEnd?.()}}function P(A,S){if(c.onPreview){k=!0,c.onPreview(A);return}if(!(A instanceof HTMLAnchorElement))return;let W=new URL(A.href),f=new URL(location.href);if(!W.hash||W.origin!==f.origin||W.pathname!==f.pathname||W.search!==f.search)return;let O;try{O=decodeURIComponent(W.hash.slice(1))}catch{return}let o1=document.getElementById(O);if(o1){p??(p=[{scroller:window,x:scrollX,y:scrollY}]);for(let Y=o1.parentElement;Y&&Y!==document.scrollingElement;Y=Y.parentElement)!p.some(({scroller:x})=>x===Y)&&(Y.scrollHeight>Y.clientHeight||Y.scrollWidth>Y.clientWidth)&&p.push({scroller:Y,x:Y.scrollLeft,y:Y.scrollTop});k=!0,o1.scrollIntoView({block:"start",behavior:S||z.matches?"instant":"smooth"})}}function N(A,S=!1){F=A.clientX,B=A.clientY;let W=h()?g(document.elementFromPoint(F,B),S):void 0;if(!W){H(!0);return}if(S&&Z(W),M===W)return;clearTimeout(C),M=W;let f=Number.isFinite(c.delay)?Math.max(0,c.delay??0):0,O=()=>{h()&&g(document.elementFromPoint(F,B),S)===W&&P(W,S)};f?C=setTimeout(O,f):O()}let U=A=>{A.pointerType!=="touch"&&!A.buttons&&N(A)};return a.addEventListener("pointerover",U,{signal:i}),a.addEventListener("pointermove",U,{signal:i}),a.addEventListener("pointerleave",()=>{!u&&!w&&H(!0)},{signal:i}),a.addEventListener("pointerdown",A=>{H(!1),c.swipe!==!1&&A.pointerType==="touch"&&A.isPrimary&&(b=A.pointerId),c.swipe!==!1&&A.pointerType!=="touch"&&A.isPrimary&&A.button===0&&A.target instanceof Element&&s(A.target)&&(u={id:A.pointerId,x:A.clientX,y:A.clientY})},{signal:i}),window.addEventListener("pointermove",A=>{u?.id===A.pointerId&&Math.hypot(u.x-A.clientX,u.y-A.clientY)>=8&&N(A,!0)},{signal:i,passive:!0}),window.addEventListener("pointerup",A=>{if(u?.id!==A.pointerId&&!(w&&b===A.pointerId))return;let S=document.elementFromPoint(A.clientX,A.clientY),W=s(S),f=h()?g(S,!0):void 0,O=u??w;u=void 0,f&&!W&&O&&Math.hypot(A.clientX-O.x,A.clientY-O.y)>=8?(w=void 0,A.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:A.pointerId})),f.click(),H(!1)):A.pointerType!=="touch"&&H(!W)},{capture:!0,signal:i}),window.addEventListener("pointercancel",A=>{u?.id===A.pointerId&&(u=void 0,H(!0))},{signal:i}),a.addEventListener("touchstart",A=>{if(c.swipe===!1||!h()||A.touches.length!==1||!(A.target instanceof Element)||!s(A.target))return;let S=A.touches[0];w={id:S.identifier,x:S.clientX,y:S.clientY}},{signal:i,passive:!0}),a.addEventListener("touchmove",A=>{let S=A.touches.length===1?A.touches[0]:void 0;w&&S?.identifier===w.id&&Math.hypot(S.clientX-w.x,S.clientY-w.y)>=8&&N(S,!0)},{signal:i,passive:!0}),a.addEventListener("touchend",A=>{if(!w)return;let S=[...A.changedTouches].find(Y=>Y.identifier===w?.id);if(!S)return;let W=w;w=void 0;let f=document.elementFromPoint(S.clientX,S.clientY),O=s(f),o1=h()?g(f,!0):void 0;o1&&!O&&Math.hypot(S.clientX-W.x,S.clientY-W.y)>=8?(b!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:b})),A.cancelable&&A.preventDefault(),o1.click(),H(!1)):H(!O),b=void 0},{signal:i}),a.addEventListener("touchcancel",()=>{w&&(w=void 0,H(!0))},{signal:i}),window.addEventListener("wheel",()=>H(!1),{signal:i,passive:!0}),a.addEventListener("click",()=>H(!1),{signal:i,capture:!0}),()=>{u=w=void 0,H(!1),n&&c.group&&(a.classList.remove("lg-navbar--hover-group"),n.delete(r),n.size||O3.delete(c.group))}}function l9(a,c,s,h,i){function m(z){let u=z.closest(".lg-popover");return[...(u??a).querySelectorAll("button, a[href]")].filter(w=>w.closest("[inert]")||w.hidden||!w.getClientRects().length||w instanceof HTMLButtonElement&&w.disabled?!1:!!u||!w.closest(".lg-popover"))}function n(z,u){let b=z.map(M=>({control:M,box:M.getBoundingClientRect()}));b.sort((M,C)=>M.box.top-C.box.top);let w=[];for(let M of b){let C=w.at(-1),p=M.box.top+M.box.height/2;C&&p<C[0].box.bottom?C.push(M):w.push([M])}return w.map(M=>M.sort((C,p)=>u?p.box.left-C.box.left:C.box.left-p.box.left).map(({control:C})=>C))}a.addEventListener("keydown",z=>{if(h.keyboardNavigation===!1||z.altKey||z.ctrlKey||z.metaKey||z.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(z.key))return;let u=z.target instanceof HTMLElement?z.target.closest("button, a[href]"):null;if(!u||!a.contains(u))return;let b=m(u);if(!b.includes(u))return;let w=getComputedStyle(a).direction==="rtl",C=!!u.closest(".lg-popover")||i.vertical(),p=C?[b]:n(b,w),k=p.flat(),F;if(z.key==="Home")F=k[0];else if(z.key==="End")F=k.at(-1);else if(C){let B=z.key==="ArrowDown"?1:z.key==="ArrowUp"?-1:0;if(!B)return;F=k[(k.indexOf(u)+B+k.length)%k.length]}else if(z.key==="ArrowLeft"||z.key==="ArrowRight"){let B=z.key==="ArrowRight"!==w;F=k[(k.indexOf(u)+(B?1:-1)+k.length)%k.length]}else{let B=p.findIndex(P=>P.includes(u)),j=p[B+(z.key==="ArrowDown"?1:-1)];if(!j)return;let Z=u.getBoundingClientRect(),H=Z.left+Z.width/2;F=j.reduce((P,N)=>{let U=A=>{let S=A.getBoundingClientRect();return Math.abs(S.left+S.width/2-H)};return U(N)<U(P)?N:P})}!F||F===u||(z.preventDefault(),F.focus())},{signal:c});let r;function g(z){r||(r=document.createElement("span"),r.className="lg-navbar__sr",r.setAttribute("role","status"),r.setAttribute("aria-live","polite"),a.append(r),s.add(()=>r?.remove())),r.textContent="",s.frame(()=>{r&&(r.textContent=z)})}a.addEventListener("keydown",z=>{if(!h.reorderable||!z.altKey)return;let u=i.buttonAt(z);if(!u)return;let b=!i.vertical()&&getComputedStyle(a).direction==="rtl",w=z.key===(i.vertical()?"ArrowUp":"ArrowLeft")?-1:z.key===(i.vertical()?"ArrowDown":"ArrowRight")?1:0,M=b?-w:w,C=i.reorderPeers(u),p=C[C.indexOf(u)+M];if(!M||!p)return;z.preventDefault(),i.moveTo(u,p);let k=i.reorderPeers(u),F=k.indexOf(u)+1;g(h.reorderAnnouncement?.(u,F,k.length)??`Moved ${u.getAttribute("aria-label")||u.textContent?.trim()||"item"} to position ${F} of ${k.length}`)},{signal:c})}function h9(a){let c=[],s=new Set,h=a.aborted,i=()=>{h=!0;for(let m of s)cancelAnimationFrame(m);s.clear();for(let m of c.splice(0).reverse())try{m()}catch(n){queueMicrotask(()=>{throw n})}};return h||a.addEventListener("abort",i,{once:!0}),{add(m){return h?m():c.push(m),m},frame(m){if(h)return 0;let n=requestAnimationFrame(r=>{s.delete(n),m(r)});return s.add(n),n},observe(m){return h?m.disconnect():c.push(()=>m.disconnect()),m},get disposed(){return h}}}function U3(a,c){let s=typeof a=="function"?a(c):typeof a=="object"?Object.entries(a).filter(([h])=>Number(h)<=c).sort(([h],[i])=>Number(i)-Number(h))[0]?.[1]:a;return s===void 0||Number.isNaN(s)?1/0:Math.max(0,Math.floor(s))}function i9(a,c){let s=a?.trim();if(!s)return 1/0;if(!s.includes(":"))return U3(Number(s),c);let h={};for(let i of s.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(i[1])]=i[2]==="none"?1/0:Number(i[2]);return U3(h,c)}var o9=0,r9=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,n9='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function b5(a,c,s={}){let h=new AbortController,{signal:i}=h,m=s.container??a.closest(".lg-navbar")??document.body,n=m===document.body,r=document.createElement("div");r.className=`lg-popover${s.className?` ${s.className}`:""}`,r.id=`lg-popover-${++o9}`,r.hidden=!0,r.setAttribute("role","group");let g=s.label??a.getAttribute("aria-label")??a.textContent?.trim();g&&r.setAttribute("aria-label",g),n&&(r.style.position="fixed");let z=document.createElement("div");if(z.className="lg-popover__body",r.append(z),s.pointer!==!1){let f=document.createElement("span");f.className="lg-popover__pointer",f.setAttribute("aria-hidden","true"),r.append(f)}m.append(r);let u={controls:a.getAttribute("aria-controls"),expanded:a.getAttribute("aria-expanded"),popup:a.getAttribute("aria-haspopup")};a.setAttribute("aria-controls",r.id),a.setAttribute("aria-expanded","false");let b=!1,w=0;function M(f){z.replaceChildren(...f instanceof Node?[f]:f),b&&p()}M(c);function C(){if(s.boundary)return s.boundary.getBoundingClientRect();let f=window.visualViewport,O=f?.offsetLeft??0,o1=f?.offsetTop??0,Y=O+(f?.width??document.documentElement.clientWidth),x=o1+(f?.height??innerHeight);for(let D=m.parentElement;D&&D!==document.body;D=D.parentElement){if(getComputedStyle(D).overflow==="visible")continue;let I=D.getBoundingClientRect();O=Math.max(O,I.left),o1=Math.max(o1,I.top),Y=Math.min(Y,I.right),x=Math.min(x,I.bottom)}return new DOMRect(O,o1,Math.max(0,Y-O),Math.max(0,x-o1))}function p(){if(!b)return;let f=C(),O=a.getBoundingClientRect(),Y=((typeof s.anchor=="function"?s.anchor():s.anchor)??a).getBoundingClientRect(),x=s.gap??10,D=8,I=Y.top-f.top-D,y=f.bottom-Y.bottom-D;z.style.maxHeight=`${Math.max(120,Math.max(I,y)-x-10)}px`,r.style.setProperty("--_lg-popover-room",`${Math.max(120,f.width-2*D)}px`);let q=r.offsetWidth,X=r.offsetHeight,r1=s.placement==="below"?"below":s.placement==="above"||O.top+O.height/2>f.top+f.height/2?"above":"below";r1==="above"&&I<X+x&&y>I?r1="below":r1==="below"&&y<X+x&&I>y&&(r1="above");let H1=O.left+O.width/2,n1=Math.max(f.left+D,Math.min(H1-q/2,f.right-D-q)),y1=r1==="above"?Y.top-x-X:Y.bottom+x,g1=0,R=0;if(!n){let s1=m.getBoundingClientRect();g1=s1.left+m.clientLeft-m.scrollLeft,R=s1.top+m.clientTop-m.scrollTop}r.style.left=`${Math.round(n1-g1)}px`,r.style.top=`${Math.round(y1-R)}px`,r.dataset.side=r1;let e1=parseFloat(getComputedStyle(r).borderTopLeftRadius)||12,l1=Math.min(q/2,Math.max(10,Math.min(e1,X/2)));r.style.setProperty("--lg-popover-pointer-x",`${Math.max(l1,Math.min(q-l1,H1-n1))}px`)}function k(){w||(w=requestAnimationFrame(()=>{w=0,p()}))}let F,B,j=()=>typeof s.spring=="function"?s.spring():!!s.spring;function Z(f){let O=j();if(!F||B!==O){let o1=F?.value??0;F?.stop(),B=O,F=P1(o1,Y=>{let x=r.dataset.side==="below"?-6:6;r.style.opacity=String(Math.max(0,Math.min(1,Y))),r.style.transform=`translateY(${(x*(1-Y)).toFixed(2)}px) scale(${(.9+.1*Y).toFixed(4)})`},{response:O?.34:.26,dampingRatio:O?.72:1,precision:.002,onRest:Y=>{if(Y<.5)return H();r.style.removeProperty("opacity"),r.style.removeProperty("transform")}})}r.hidden=!1,r.style.pointerEvents=f?"":"none",f?r.removeAttribute("inert"):r.setAttribute("inert",""),F.moving||F.set(F.value),F.to(f?1:0)}function H(){F?.stop();for(let f of["opacity","transform","pointer-events"])r.style.removeProperty(f);r.removeAttribute("inert"),r.hidden=!0}function P(f){if(r9()){H(),F=void 0,r.hidden=!f;return}Z(f)}function N({focus:f=!1}={}){i.aborted||(b||(b=!0,a.setAttribute("aria-expanded","true"),r.hidden=!1,p(),P(!0),s.onOpen?.()),f&&r.querySelector(n9)?.focus({preventScroll:!0}))}function U({restoreFocus:f,reason:O="api"}={}){if(!b)return;let o1=r.contains(document.activeElement);b=!1,a.setAttribute("aria-expanded","false"),P(!1),(f??o1)&&a.focus({preventScroll:!0}),s.onClose?.(O)}function A(f){b?U({reason:"trigger"}):N(f)}s.bindTrigger!==!1&&a.addEventListener("click",f=>A({focus:f.detail===0}),{signal:i});let S;document.addEventListener("pointerdown",f=>{!b||!(f.target instanceof Node)||r.contains(f.target)||a.contains(f.target)||(s.closeOnScroll||f.pointerType==="mouse"?U({reason:"outside"}):S={id:f.pointerId,x:f.clientX,y:f.clientY})},{capture:!0,signal:i}),document.addEventListener("pointermove",f=>{S?.id===f.pointerId&&Math.hypot(f.clientX-S.x,f.clientY-S.y)>10&&(S=void 0)},{capture:!0,passive:!0,signal:i}),document.addEventListener("pointercancel",()=>{S=void 0},{capture:!0,signal:i}),document.addEventListener("pointerup",f=>{S?.id===f.pointerId&&(S=void 0,b&&U({reason:"outside"}))},{capture:!0,signal:i}),addEventListener("scroll",f=>{S&&(S=void 0),s.closeOnScroll&&b&&!(f.target instanceof Node&&r.contains(f.target))&&U({reason:"scroll"})},{passive:!0,capture:!0,signal:i}),document.addEventListener("keydown",f=>{if(!b||f.key!=="Escape")return;let O=r.contains(document.activeElement)||a===document.activeElement;U({reason:"escape",restoreFocus:O})},{signal:i}),r.addEventListener("focusout",f=>{let O=f.relatedTarget;b&&O instanceof Node&&!r.contains(O)&&!a.contains(O)&&U({reason:"outside",restoreFocus:!1})},{signal:i}),r.addEventListener("click",f=>{if(s.closeOnSelect===!1||!(f.target instanceof Element))return;let O=f.target.closest("button, a[href]");O&&r.contains(O)&&U({reason:"selection",restoreFocus:f.detail===0})},{signal:i}),addEventListener("resize",k,{passive:!0,signal:i}),addEventListener("scroll",k,{passive:!0,capture:!0,signal:i});let W=new ResizeObserver(k);return W.observe(r),W.observe(a),{element:r,body:z,trigger:a,get open(){return b},show:N,hide:U,toggle:A,position:p,setContent:M,destroy(){h.abort(),W.disconnect(),cancelAnimationFrame(w),F?.stop(),r.remove();for(let[f,O]of[["aria-controls",u.controls],["aria-expanded",u.expanded],["aria-haspopup",u.popup]])O===null?a.removeAttribute(f):a.setAttribute(f,O)}}}function m9(){let a=new Map;return{sync(c){for(let[s,h]of a)c.includes(s)||(h.remove(),a.delete(s));for(let s of c){let h=a.get(s);h||(h=document.createElement("span"),h.className="lg-navbar__rim",h.setAttribute("aria-hidden","true"),a.set(s,h)),h.parentElement!==s&&s.prepend(h)}},destroy(){for(let c of a.values())c.remove();a.clear()}}}function v9(a){if(a.dataset.navbarKey!==void 0)return`key:${a.dataset.navbarKey}`;if(a.id)return`id:${a.id}`;let c=a.getAttribute("data-navbar-row");if(a.hasAttribute("data-navbar-section")&&c)return`row:${c}`;let s=a.getAttribute("href");if(s!==null)return`href:${s}`}function g9(a,c,s,h){let i=[...a].filter(n=>n.tagName===c.tagName),m=s(c);return i.find(n=>n===c)??(m===void 0?i.find(n=>s(n)===void 0&&h(n,c)):i.find(n=>s(n)===m))}function u9(a,c){if(!c||c==="none"||c==="auto"||c==="match-element"||!CSS.supports("view-transition-name",c))return;let s=["view-transition-name","view-transition-class"],h=s.map(m=>[a.style.getPropertyValue(m),a.style.getPropertyPriority(m)]);a.style.setProperty("view-transition-name",c),a.style.setProperty("view-transition-class","lg-navbar-live");let i=document.createElement("style");{let m=CSS.escape(c);i.textContent=`
      ::view-transition-group(${m}) { animation: none; }
      ::view-transition-image-pair(${m}) { isolation: auto; }
      ::view-transition-old(${m}) { display: none; }
      ::view-transition-new(${m}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(i)}return()=>{i.remove(),s.forEach((m,n)=>a.style.setProperty(m,...h[n]))}}var p9={distance:30,ratio:1.5,duration:0,delay:0},d9=["up","down","left","right"],z9=a=>a==="left"||a==="right"?"x":"y",b9={up:0,right:90,down:180,left:-90};function G2(a,c){let s=new AbortController,{signal:h}=s,i=h9(h),m=new WeakMap;for(let t of[a,...a.querySelectorAll("*")])m.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let n=document.createElement("span");n.className="lg-navbar__lens",n.setAttribute("aria-hidden","true"),a.classList.add("lg-navbar"),a.prepend(n);let r=u9(a,c.viewTransitionName);r&&i.add(r);let g=void 0,z=m9(),u=U8(a,i,g),b=t9(()=>P0("badges")),w=c.position,M=!1,C,p,k=!1,F=-1/0,B=c.layout??"row",j=c.maxRows,Z=z5(c.overflow),H=!1,P=new Set,N=new Map,U=c.enabled??(()=>!0),A=()=>w==="left"||w==="right",S=t=>!J1.state?.replace||!!t.closest(`[${K3}]`),W=()=>[a,...a.querySelectorAll(R2)].filter(t=>t===a||S(t)),f=()=>[...W().flatMap(t0),...N1().flatMap(t=>t0(t.host))].filter(S),O=()=>f().filter(t=>w1(t)&&!j3(t)),o1=0,Y=matchMedia("(prefers-reduced-motion: reduce)"),x=P1(0,t=>{n.style.translate=A()?`0 ${t}px`:`${t}px 0`,z1&&w2(),X(t)},{response:.38,dampingRatio:.92,onRest:S1}),D=.12,I,y=0,q=P1(0,t=>{if(Math.abs(t)<.001){n.style.removeProperty("transform");return}let e=1+t,l=1-t*.5;n.style.transform=A()?`scale(${l}, ${e})`:`scale(${e}, ${l})`},{response:.3,dampingRatio:.7,precision:.001});i.add(()=>{clearTimeout(y),q.set(0)});function X(t){if(!D||Y.matches||n.hidden)return;let e=performance.now();if(I&&e-I.time<8)return;if(I){let o=Math.abs(t-I.offset)/((e-I.time)/1e3),v=Math.min(D,o/1500*D);q.set(q.value+(v-q.value)*.4)}let l=I?e-I.time:0;I={offset:t,time:e},clearTimeout(y),y=window.setTimeout(()=>{I=void 0,q.to(0)},Math.max(80,l*1.5))}let r1=()=>{let t=H1.value,e=n1.value;Math.abs(t-1)<.001&&Math.abs(e-1)<.001?n.style.removeProperty("scale"):n.style.scale=`${t.toFixed(4)} ${e.toFixed(4)}`},H1=P1(1,r1,{response:.32,dampingRatio:.72,precision:.001}),n1=P1(1,r1,{response:.32,dampingRatio:.72,precision:.001}),y1=(t,e)=>{let l=getComputedStyle(n).getPropertyValue(t).trim().split(/\s+/).map(Number);return!l.length||l.some(o=>!Number.isFinite(o)||o<=0)?e:[l[0],l[1]??l[0]]},g1="",R=()=>{let t=a.classList.contains("lg-navbar--dragging")?"drag":a.classList.contains("lg-navbar--pressed")?"press":"rest";if(t===g1)return;g1=t;let[e,l]=t==="drag"?y1("--lg-nav-lens-drag-scale",[1.22,1.38]):t==="press"?y1("--lg-nav-lens-press-scale",[1.08,1.05]):[1,1];if(Y.matches){H1.set(1),n1.set(1);return}H1.to(e),n1.to(l)},e1=new MutationObserver(R);e1.observe(a,{attributes:!0,attributeFilter:["class"]}),i.add(()=>{e1.disconnect(),H1.set(1),n1.set(1),n.style.removeProperty("scale")});let l1,s1=0,Z1=()=>a.getBoundingClientRect().top+a.clientTop,t1=()=>s1+(l1===void 0?0:Z1()-l1),h1=t=>{n.style.top=`${t-t1()}px`},d1=P1(0,t=>{h1(t),z1&&w2()},{response:.38,dampingRatio:.9,onRest:S1});function S1(){!p?.dragging&&!x.moving&&!d1.moving&&e0()}let z1,g0="inset(0 100% 0 0)",j0=t=>t?getComputedStyle(t).color:"",f0=t=>({label:j0(t?.querySelector("[data-navbar-label]")),icon:j0(t?.querySelector("[data-navbar-icon]"))}),u0=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function N0(){return f().filter(t=>w1(t)&&!t3(t))}function O0(t,e){if(!e.getClientRects().length)return;let l=[e.style.translate,e.style.scale,t.style.scale];e.style.translate="none",e.style.scale="none",t.style.scale="none";let o=e.getBoundingClientRect(),v=t.getBoundingClientRect();[e.style.translate,e.style.scale,t.style.scale]=l;for(let L of[e,t])L.getAttribute("style")||L.removeAttribute("style");let d=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(o.left-v.left)/d-t.clientLeft,top:(o.top-v.top)/d-t.clientTop,width:o.width/d,height:o.height/d}}function E1(t,e,l,o){let v=t.map(L=>{let E=L===a1?void 0:L.querySelector("[data-navbar-label]")??void 0,T=L.querySelector("[data-navbar-icon]")??void 0;return{item:L,label:E,icon:T,labelPlace:E&&O0(L,E),iconPlace:T&&O0(L,T)}}),d=(L,E,T,K)=>{if(!E)return;let V;return T&&(V=E.cloneNode(!0),V.removeAttribute("id"),V.querySelectorAll("[id]").forEach($=>$.removeAttribute("id")),V.setAttribute("aria-hidden","true"),V.classList.add("lg-navbar__ink"),V.style.left=`${T.left}px`,V.style.top=`${T.top}px`,V.style.width=`${T.width}px`,V.style.height=`${T.height}px`,V.style.color=K,V.style.clipPath=g0,L.append(V)),{element:E,copy:V,painted:""}};return v.map(({item:L,label:E,icon:T,labelPlace:K,iconPlace:V})=>({item:L,label:d(L,E,K,e.label),icon:d(L,T,V,e.icon),base:o&&!u0(L)?l:f0(L)}))}function U1(){if(z1||n.hidden)return;let t=N0(),e=t.find(u0),l=f0(e),o=l;if(e){let v=e.hasAttribute("class");e.classList.add("lg-navbar__preview"),o=f0(e),e.classList.remove("lg-navbar__preview"),v||e.removeAttribute("class")}z1={tabs:E1(t,o,l,!!e),accent:o,unselected:l},a.classList.add("lg-navbar--inking")}function B0(t,e,l){if((l?Math.min(t.right,e.right)-Math.max(t.left,e.left):Math.min(t.bottom,e.bottom)-Math.max(t.top,e.top))<=0)return;let v=l?e.top:e.left,d=l?e.height:e.width;if(!d)return;let L=((l?t.top:t.left)-v)/d,E=((l?t.bottom:t.right)-v)/d,T=Math.max(0,Math.min(1,L)),K=Math.max(0,Math.min(1,E));return K>T?[T,K]:void 0}function w2(){if(!z1)return;if(n.hidden||a.classList.contains("lg-navbar--lens-away")){for(let o of z1.tabs)x4(o,void 0,void 0);return}let t=n.getBoundingClientRect(),e=A(),l=z1.tabs.map(o=>({label:o.label?.element.getBoundingClientRect(),icon:o.icon?.element.getBoundingClientRect()}));z1.tabs.forEach((o,v)=>{let d=l[v];x4(o,d.label&&B0(t,d.label,e),d.icon&&B0(t,d.icon,e))})}function x4(t,e,l){L4(t.label,t.base.label,e),L4(t.icon,t.base.icon,l)}function L4(t,e,l){if(!t||(t.element.style.color!==e&&t.element.style.setProperty("color",e),!t.copy))return;let[o,v]=l??[0,0],d=E=>`${(E*100).toFixed(2)}%`,L=v<=o?g0:A()?`inset(${d(o)} 0 ${d(1-v)} 0)`:`inset(0 ${d(1-v)} 0 ${d(o)})`;L!==t.painted&&(t.painted=L,t.copy.style.clipPath=L)}function X7(t,...e){if(t instanceof HTMLElement||t instanceof SVGElement){for(let l of e)t.style.removeProperty(l);t.getAttribute("style")===""&&t.removeAttribute("style")}}function H4(){if(!z1)return;let t=N0(),e=z1.tabs.filter(o=>t.includes(o.item));for(let o of z1.tabs)e.includes(o)||A4(o);let l=t.filter(o=>!e.some(v=>v.item===o));z1.tabs=[...e,...E1(l,z1.accent,z1.unselected,!0)],w2()}function A4(t){for(let e of[t.label,t.icon])e&&(X7(e.element,"color"),e.copy?.remove())}function e0(){if(z1){for(let t of z1.tabs)A4(t);z1=void 0,a.classList.remove("lg-navbar--inking")}}let W0,D0=[];function q1(t){let e=a.getBoundingClientRect(),l=t.getBoundingClientRect(),o=p0.get(t),v=o?.spring.value??0;return{left:l.left-e.left-a.clientLeft+a.scrollLeft-(o?.dx??0)*v,top:l.top-e.top-a.clientTop+a.scrollTop-(o?.dy??0)*v,width:l.width,height:l.height}}function C0(t){let e=q1(t);return A()?{start:e.top,size:e.height}:{start:e.left,size:e.width}}function q0(t,e,l=!1){let o=q1(t),v=A()?o.width:e??o.width,d=A()?e??o.height:o.height;n.style.width=`${v}px`,n.style.height=`${d}px`,n.style.left=A()?`${o.left}px`:"0";let L=(A()?0:o.top)+t1();l&&!n.hidden?(Math.abs(d1.target-L)>.05&&d1.to(L),h1(d1.value)):d1.set(L),o1=A()?d:v,n.hidden=!1}function $7(){for(let t of f()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let e=t.querySelector("[data-navbar-label]")?.textContent?.trim();e&&(t.setAttribute("aria-label",e),P.add(t))}}let x0=new Map,N1=()=>[...x0.values()],B1=t=>t&&N1().find(e=>e.button===t||e.host.contains(t)),t3=t=>!!(B1(t)?.host.matches(".lg-navbar__overflow--menu")&&B1(t)?.host.contains(t)),s0=t=>B1(t)?.button===t,a3=()=>N1().find(t=>t.popover.open),M2=()=>N1().forEach(t=>t.popover.hide()),K0=t=>{let e=L0(t);return i0(e===a?t:e)??1},L0=t=>T1.get(t)??t.parentElement??a,T1=new Map,c3=new Map,e3=new Map,Y0=new WeakMap,f2=[];function t8(t){let e=x0.get(t);if(e)return e;let l=Z??{},o=l.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let G of["data-navbar-action","data-navbar-generated"])v.setAttribute(G,"");v.setAttribute("data-navbar-overflow","never");let d=l.trigger==="dots",L=l.icon?l.icon.cloneNode(!0):Y3(d?c9:a9);(d||l.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",l.label??"More")),L.setAttribute("data-navbar-icon",""),L.setAttribute("aria-hidden","true");let E=document.createElement("span");E.setAttribute("data-navbar-label",""),E.textContent=l.label??"More";let T=document.createElement("span");T.className="lg-navbar__badge",T.dataset.kind="dot",T.setAttribute("aria-hidden","true"),T.hidden=!0,v.append(L,E,T);let K=document.createElement("div");K.className=`lg-navbar__overflow lg-navbar__overflow--${o}`,o==="expand"&&K.classList.add(`lg-navbar__overflow--${l.surface??"shared"}`);let V=b5(v,K,{container:a,label:l.label??"More",className:`lg-navbar__popover lg-navbar__popover--${o}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:o==="expand"?12:10,...l.boundary?{boundary:l.boundary}:{},spring:()=>P0("popovers"),get closeOnScroll(){return Z?.closeOnScroll??!1},onOpen:()=>b1(),onClose:()=>b1()}),$={button:v,dot:T,host:K,popover:V};return x0.set(t,$),$}function s3(t){for(let[e,l]of x0)if(!(t!==void 0&&t!==e)){for(let o of t0(l.host))l3(o);x0.delete(e),l.popover.destroy(),b0(l.button),l.button.remove()}}function C2(){let t=e=>{let l=new Set(t0(e).filter(o=>!s0(o)&&S(o)));return[...e.childNodes].flatMap(o=>{let v=e3.get(o);return v&&S(v)?[v]:l.has(o)?[o]:e===a&&o instanceof HTMLElement&&o.hasAttribute("data-navbar-section")?t(o):[]})};return t(a)}function l3(t){let e=c3.get(t);e?.parentNode?e.replaceWith(t):(T1.get(t)??a).append(t),e&&e3.delete(e),c3.delete(t),T1.delete(t)}function y4(){for(let t of N1())for(let e of t0(t.host))l3(e)}function h3(t){let e=getComputedStyle(t),l=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,A1.value)):1,o=0;for(let d of t.children){if(d.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let L=d.getBoundingClientRect().width/l;o=Math.max(o,L,d instanceof HTMLElement?d.scrollWidth:0)}let v=o+j1(e.paddingLeft)+j1(e.paddingRight)+j1(e.borderLeftWidth)+j1(e.borderRightWidth);return Math.ceil(Math.max(j1(e.minWidth),v)*100)/100}let i3=t=>[a.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function V4(t){if(!a8(t))return 0;let e=Y0.get(t),l=e&&e.key===i3(t)?e.width:void 0;if(t.parentElement&&!B1(t)?.host.contains(t)){if(H)return l??h3(t);let o=h3(t);return Y0.set(t,{key:i3(t),width:o}),o}return l}function a8(t){return t.hidden||!T1.has(t)&&t.closest("[hidden]")||T1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:B1(t)?.host.contains(t)||t.getClientRects().length>0}function c8(){if(w==="top"||w==="bottom"){let l=getComputedStyle(a),o=j1(l.getPropertyValue("--lg-nav-offset"))||12;return e8(l.position).clientWidth-2*o}let t=a.parentElement;if(!t)return 1/0;let e=getComputedStyle(t);return t.clientWidth-j1(e.paddingLeft)-j1(e.paddingRight)}function e8(t){if(t!=="fixed")return a.offsetParent??document.documentElement;for(let e=a.parentElement;e&&e!==document.body;e=e.parentElement){let l=getComputedStyle(e);if(l.transform!=="none"||l.filter!=="none"||l.backdropFilter!=="none"||/paint|layout|strict|content/.test(l.contain)||l.containerType!=="normal")return e}return document.documentElement}let o3=t=>{let e=getComputedStyle(t);return{pad:j1(e.paddingLeft)+j1(e.paddingRight)+j1(e.borderLeftWidth)+j1(e.borderRightWidth),gap:j1(e.columnGap)}};function r3(t,e,l,o,v,d=!1){if(v)return t.length?[t]:[];let L=[],E=[],T=o,K=t[0]?.row;for(let V of t){let $=(E.length?l:0)+V.width,G=E.length>0&&V.row!==void 0&&V.row!==K;E.length&&(G||!d&&T+$>e+.5)&&(L.push(E),E=[],T=o),V.row!==void 0&&(K=V.row),T+=(E.length?l:0)+V.width,E.push(V)}return E.length&&L.push(E),L}let n3=(t,e,l)=>l+t.reduce((o,v)=>o+v.width,0)+e*Math.max(0,t.length-1),U0=()=>!A()&&B!=="row",m3=()=>Z?.style==="scroll"&&!U0(),s8=()=>!A()&&Z!==void 0&&Z.style!=="scroll",l8=()=>W().length>1,x2=new Set,T0=[],O1=[];function k4(){for(let t of x2)t.style.removeProperty("order");x2=new Set,T0.splice(0).forEach(t=>t.remove());for(let t of O1.filter(e=>e.parentElement===a))t.remove(),O1.splice(O1.indexOf(t),1);a.style.removeProperty("--_lg-rows-width"),a.style.removeProperty("--_lg-equal-width")}let v3=new Set;function Z4(){for(let t of v3)t.style.removeProperty("--_lg-section-equal-width");v3.clear()}function h8(){if(a.classList.toggle("lg-navbar--scroll-overflow",m3()),J1.state)return;let t=U0(),e=t&&B==="rows"&&a2().some(J=>i0(J)!==void 0),l=l8(),o=e&&!l,v=s8(),d=v&&e,L=v&&t&&B==="rows"&&Z?.perRow===!0;a.classList.toggle("lg-navbar--multirow",t),a.classList.toggle("lg-navbar--wrap",t&&B==="wrap"),a.classList.toggle("lg-navbar--split",o),q8(),Z4();let E=[...z0.keys()].filter(J=>J.classList.contains("lg-navbar__collapse-hidden"));E.forEach(J=>J.classList.remove("lg-navbar__collapse-hidden"));let T=C2(),K=T.map(V4);K.some(J=>J===void 0)&&(y4(),T=C2(),K=T.map(V4));let V=K.map(J=>J??0),$=a.classList.contains("lg-navbar--equal")||d0,G=$?Math.max(0,...V):0;$&&t?(V=V.map(J=>J?G:0),a.style.setProperty("--_lg-equal-width",`${G}px`)):a.style.removeProperty("--_lg-equal-width");let _=new Map(T.map((J,m1)=>[J,V[m1]??0])),Q=T.filter(J=>(_.get(J)??0)>0),i1=L?[...new Set(Q.map(K0))].sort((J,m1)=>J-m1):v?[0]:[];for(let J of x0.keys())i1.includes(J)||s3(J);let c1=c8(),v1=o3(a),Q1=v?j??(t?1/0:1):1/0;function M1(J){return e?K0(J):t?i0(L0(J)===a?J:L0(J)):void 0}function r0(J,m1,I1,S0=0,l2=0){let X1=[],M0=new Map;for(let f1 of J){let F1=L0(f1),R1=_.get(f1)??0;if(F1===a)X1.push({element:f1,width:R1,row:M1(f1)});else{let G1=M0.get(F1)??[];G1.push(R1),M0.set(F1,G1)}}let _2=J.at(-1),I2=L?l2:a1?c2():_2&&M1(_2);m1&&I1===a?X1.push({element:m1.button,width:S0,row:I2}):m1&&I1&&M0.set(I1,[...M0.get(I1)??[],S0]);let h0=new Map;for(let f1 of W().slice(1)){let F1=M0.get(f1);if(!F1?.length)continue;let R1=o3(f1),G1=R1.pad+R1.gap*(F1.length-1),$1=f1.hasAttribute("data-navbar-equal")&&!A(),Y1=$1?Math.max(...F1):0;$1&&h0.set(f1,{count:F1.length,overhead:G1,natural:Y1}),X1.push({element:f1,width:G1+($1?Y1*F1.length:F1.reduce((p1,K1)=>p1+K1,0)),row:e?i0(f1)??1:t?i0(f1):void 0})}let h2=new Map;for(let f1 of X1){let F1=f1.row??1;h2.set(F1,[...h2.get(F1)??[],f1])}for(let f1 of h2.values()){let R1=v1.pad+v1.gap*Math.max(0,f1.length-1),G1=0;for(let Y1 of f1){let p1=h0.get(Y1.element);p1?(R1+=p1.overhead,G1+=p1.natural*p1.count):R1+=Y1.width}let $1=G1?Math.min(1,Math.max(0,(c1-R1)/G1)):1;for(let Y1 of f1){let p1=h0.get(Y1.element);if(!p1)continue;let K1=Math.max(1,p1.natural*$1);Y1.width=p1.overhead+p1.count*K1,Y1.equalItemWidth=K1}}return X1.sort((f1,F1)=>(f1.row??1)-(F1.row??1))}let G8=J=>{let m1=r3(J,c1,v1.gap,v1.pad,!t,d);return m1.length<=Q1&&m1.every(I1=>n3(I1,v1.gap,v1.pad)<=c1+.5)},R3=[],T2=[];v||T2.push(...r0(Q));for(let J of i1){let m1=t8(J),I1=L?Q.filter(p1=>K0(p1)===J):Q,S0=I1.at(-1)?L0(I1.at(-1)):a;m1.button.parentElement!==S0&&!m1.button.parentElement?.isConnected&&S0.append(m1.button),L&&S0===a?m1.button.dataset.navbarRow=String(J):delete m1.button.dataset.navbarRow;let l2=Math.max(r8(m1),G),X1=I1.filter(p1=>p1.getAttribute("data-navbar-overflow")!=="never"),M0=u1&&e&&!L?[...X1].sort((p1,K1)=>Number(Z0(p1))-Number(Z0(K1))):X1,_2=i8(L?Z?.rowLimits?.[J]??Z?.maxVisible:Z?.maxVisible),I2=new Map,h0=new Set(M0.filter(p1=>{let K1=L0(p1),i2=I2.get(K1)??0;return i2>=o8(K1)?!1:(I2.set(K1,i2+1),!0)}).slice(0,_2)),h2=new Set(I1.filter(p1=>!X1.includes(p1))),f1=()=>I1.filter(p1=>h2.has(p1)||h0.has(p1)),F1=a1?.parentElement??void 0,R1=!L&&F1?F1:S0,G1,$1;for(;$1=h0.size<X1.length,G1=r0(f1(),$1?m1:void 0,R1,l2,J),!G8(G1);){!$1&&h0.size&&(G1=r0(f1(),m1,R1,l2,J));let K1=r3(G1,c1,v1.gap,v1.pad,!t,d).find(o2=>n3(o2,v1.gap,v1.pad)>c1+.5)?.[0]?.row,i2=M0.findLast(o2=>h0.has(o2)&&(K1===void 0||M1(o2)===K1));if(!i2)break;h0.delete(i2)}let Y1=X1.filter(p1=>!h0.has(p1));T2.push(...r0(f1(),$1?m1:void 0,R1,l2,J)),R3.push($1?{entry:m1,away:Y1,host:R1}:{entry:m1,away:Y1})}for(let[J]of T1)R3.find(({away:I1})=>I1.includes(J))?.entry.host.contains(J)||l3(J);E.forEach(J=>J.classList.add("lg-navbar__collapse-hidden"));for(let J of R3)n8(J.entry,J.away,J.host);let P2=T.filter(J=>T1.has(J));(P2.length!==f2.length||P2.some((J,m1)=>f2[m1]!==J))&&(f2=P2,c.onOverflowChange?.([...P2]));for(let{element:J,equalItemWidth:m1}of T2)m1!==void 0&&(v3.add(J),J.style.setProperty("--_lg-section-equal-width",`${m1}px`));let j8=T2.filter(({element:J,row:m1})=>!(A1.value===0&&l0(J,m1)));t?m8(r3(j8,c1,v1.gap,v1.pad,!1,d),v1,o):k4(),k0()}function i8(t){return U3(t,window.innerWidth)}function o8(t){return t===a?1/0:i9(t.dataset.navbarMaxVisible,window.innerWidth)}function r8({button:t}){let e=t.hidden;t.hidden=!1;let l=Y0.get(t),o=i3(t),v=H&&l?.key===o?l.width:h3(t);return H||Y0.set(t,{key:o,width:v}),t.hidden=e,v}function n8(t,e,l){let o=document.activeElement,{button:v,host:d,popover:L}=t;for(let[E,T]of e.entries()){if(!d.contains(T)){_0(T);let K=document.createComment("navbar overflow");T1.set(T,L0(T)),T.before(K),c3.set(T,K),e3.set(K,T)}d.children[E]!==T&&d.insertBefore(T,d.children[E]??null)}v.hidden=!l,l&&(v.parentElement!==l||v.nextElementSibling)&&l.append(v),(!l||V1&&l0(l))&&L.open&&L.hide(),o instanceof HTMLElement&&o!==document.activeElement&&o.isConnected&&d.contains(o)&&(L.open?o:v).focus({preventScroll:!0}),t.dot.hidden=!e.some(E=>b.entries.has(E))}function m8(t,e,l){let o=Math.max(0,...t.map(d=>n3(d,e.gap,e.pad)));a.style.setProperty("--_lg-rows-width",`${Math.ceil(o+1)}px`);let v=new Set;t.forEach((d,L)=>{for(let E of d)v.add(E.element),E.element.style.order!==String(L*2)&&(E.element.style.order=String(L*2))});for(let d of x2)v.has(d)||d.style.removeProperty("order");for(x2=v;T0.length<t.length-1;){let d=document.createElement("span");d.className="lg-navbar__break",d.setAttribute("aria-hidden","true"),a.append(d),T0.push(d)}T0.splice(Math.max(0,t.length-1)).forEach(d=>d.remove()),T0.forEach((d,L)=>{d.style.order=String(L*2+1)}),Z2=t,k0(),Y4(l?t:[],e.pad/2)}function g3(t,e,l){let o=O1.filter(v=>v.parentElement===e);for(;o.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),e.insertBefore(v,e===a?n.nextSibling:e.firstChild),O1.push(v),o.push(v)}for(let v of o.splice(t.length))v.remove(),O1.splice(O1.indexOf(v),1);t.forEach((v,d)=>{let L=o[d];if(!L)return;let E=v.map(G=>e===a?q1(G):{left:G.offsetLeft,top:G.offsetTop,width:G.offsetWidth,height:G.offsetHeight}),T=Math.min(...E.map(G=>G.left))-l,K=Math.min(...E.map(G=>G.top))-l,V=Math.max(...E.map(G=>G.left+G.width))+l,$=Math.max(...E.map(G=>G.top+G.height))+l;Object.assign(L.style,{left:`${T}px`,top:`${K}px`,width:`${V-T}px`,height:`${$-K}px`})})}function v8(t){let e=t0(a).filter(w1),l=t&&e.length>0&&!a.classList.contains("lg-navbar--multirow");a.classList.toggle("lg-navbar--mixed",l);for(let o of t0(a))o.removeAttribute("data-lg-navbar-run");if(!l){if(!a.classList.contains("lg-navbar--split"))for(let o of O1.filter(v=>v.parentElement===a))o.remove(),O1.splice(O1.indexOf(o),1);return}e[0]?.setAttribute("data-lg-navbar-run",e.length===1?"only":"start"),e.length>1&&e[e.length-1]?.setAttribute("data-lg-navbar-run","end"),g3([e],a,4)}function g8({focus:t=!1,row:e}={}){let l=e===void 0?N1().findLast(({button:o})=>w1(o)):x0.get(e);l&&u3(l,t)}function u3(t,e=!1){if(w1(t.button)){for(let l of N1())l!==t&&l.popover.hide();t.popover.show({focus:e})}}let p3={reflow:!1,popovers:!1,tap:!1,badges:!1},F4=!1,P0=t=>p3[t]&&!Y.matches;function S4(t){let e=t===!0,l=typeof t=="object"?t:{};p3={reflow:e||!!l.reflow,popovers:e||!!l.popovers,tap:e||!!l.tap,badges:e||!!l.badges},a.classList.toggle("lg-navbar--anim-tap",p3.tap)}let p0=new Map,u8=()=>F4&&P0("reflow")&&!p?.dragging&&!a.classList.contains("lg-navbar--compacting")&&U();function d3(){let t=new Map;for(let e of f())!B1(e)?.host.contains(e)&&w1(e)&&t.set(e,e.getBoundingClientRect());return t}function z3(t){for(let e of f()){if(B1(e)?.host.contains(e)||!w1(e))continue;let l=e.getBoundingClientRect(),o=p0.get(e),v=o?.spring.value??0,d=l.left-(o?o.dx*v:0),L=l.top-(o?o.dy*v:0),E=t.get(e),T=E?E.left-d:0,K=E?E.top-L:10;if(E&&Math.abs(T)<.5&&Math.abs(K)<.5)continue;let V=o??{dx:0,dy:0,entering:!E,translate:e.style.translate,opacity:e.style.opacity,spring:P1(0,$=>{let G=p0.get(e);G&&(e.style.translate=`${(G.dx*$).toFixed(2)}px ${(G.dy*$).toFixed(2)}px`,G.entering&&(e.style.opacity=String(Math.min(1,Math.max(0,1-$)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>_0(e)})};V.dx=T,V.dy=K,p0.set(e,V),V.spring.set(1),V.spring.to(0)}}let J0=new Map;function E4(t,e){if(!e||Y.matches||!U())return;Q0(t);let l=t.cloneNode(!0);for(let T of[l,...l.querySelectorAll("[id]")])T.removeAttribute("id");for(let{name:T}of[...l.attributes])(T.startsWith("data-")||T==="aria-current")&&l.removeAttribute(T);let{left:o,top:v}=a.getBoundingClientRect(),d=getComputedStyle(t);Object.assign(l.style,{position:"absolute",left:`${e.left-o-a.clientLeft}px`,top:`${e.top-v-a.clientTop}px`,width:`${e.width}px`,height:`${e.height}px`,boxSizing:"border-box",color:d.color,pointerEvents:"none",order:"",translate:"none",display:d.display,justifyItems:d.justifyItems,alignContent:d.alignContent,gap:d.gap,padding:d.padding,background:"transparent",border:"0",font:d.font}),l.inert=!0,l.setAttribute("aria-hidden","true"),l.setAttribute("data-navbar-generated","");let L=document.createElement("span");L.style.display="contents",L.append(l),a.append(L);let E=P1(1,T=>{l.style.opacity=String(T),l.style.translate=`0 ${(1-T)*8}px`},{precision:.002,onRest:()=>Q0(t)});J0.set(t,{overlay:L,motion:E}),E.to(0)}function Q0(t){let e=J0.get(t);e&&(e.motion.stop(),e.overlay.remove(),J0.delete(t))}function _0(t){let e=p0.get(t);e&&(e.spring.stop(),t.style.translate=e.translate,t.style.opacity=e.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),p0.delete(t))}function p8(t){if(!f().includes(t))throw new Error("The button does not belong to this navbar.")}let b3=new WeakSet;function d8(t,e){if(p8(t),b3.add(t),t.hidden===e)return;e||Q0(t);let l=!Y.matches&&U()&&!p?.dragging&&!A1.moving?d3():void 0;e&&(E4(t,l?.get(t)),t.contains(document.activeElement)&&f().find(v=>v!==t&&a.contains(v)&&w1(v))?.focus({preventScroll:!0}),N.get(t)?.hide(),_0(t)),t.hidden=e,o0(!1),l&&z3(l)}let w3=!1;function z8(t,e={}){let{key:l,animate:o=!0}=e;if(h.aborted||t===a||a.contains(t))return;J1.hide(!1);let v=document.activeElement,d=o&&!Y.matches&&U()?d3():void 0,L=v instanceof HTMLElement&&a.contains(v);M2(),y4(),e0(),w3=!0;try{b8(t,l,d),e.layout!==void 0&&(B=e.layout),e.maxRows!==void 0&&(j=e.maxRows??void 0),e.collapsible!==void 0&&P8(e.collapsible)}finally{w3=!1}o0(!d),d&&z3(d),L&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:E3()??a1??N1().at(-1)?.button)?.focus({preventScroll:!0})}function b8(t,e,l){let o=new Set(f().filter(_=>_!==a1&&!s0(_)));for(let _ of o)_0(_);let v=W().slice(1),d=t.ownerDocument!==document||!t.isConnected,L=_=>e?.(_)??v9(_),E=(_,Q)=>g9(_,Q,L,$);function T(_,Q,i1){if(_!==Q){for(let{name:c1}of[..._.attributes])!i1.has(c1)&&!Q.hasAttribute(c1)&&_.removeAttribute(c1);for(let{name:c1,value:v1}of Q.attributes)!i1.has(c1)&&_.getAttribute(c1)!==v1&&_.setAttribute(c1,v1)}}let K=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],V="lg-navbar__glass--busy",$=(_,Q)=>{let i1=_.cloneNode(!0);if(i1.style.removeProperty("order"),i1.removeAttribute("data-lg-navbar-run"),i1.getAttribute("style")===""&&i1.removeAttribute("style"),_ instanceof HTMLButtonElement||_ instanceof HTMLAnchorElement){P.has(_)&&i1.removeAttribute("aria-label");for(let c1 of i1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))c1.remove()}if(_.hasAttribute("data-navbar-section")){i1.classList.remove(V),!i1.className&&!Q.hasAttribute("class")&&i1.removeAttribute("class");for(let c1 of K)Q.style.getPropertyValue(c1)||i1.style.removeProperty(c1);return i1.getAttribute("style")||i1.removeAttribute("style"),i1.cloneNode(!1).isEqualNode(Q.cloneNode(!1))}return i1.isEqualNode(Q)};function G(_){let Q=E(o,_);if(!Q){let M1=d?_:_.cloneNode(!0);return M1.getAttribute("data-navbar-hidden")==="false"&&(M1.hidden=!1),M1}o.delete(Q),b0(Q),P.delete(Q)&&Q.removeAttribute("aria-label");let i1=b.entries.get(Q),c1=new Set(["data-lg-navbar-run"]);i1&&c1.add("aria-describedby"),N.has(Q)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(M1=>c1.add(M1));let v1=_.getAttribute("data-navbar-hidden");(_.hidden||v1==="false")&&b3.delete(Q),b3.has(Q)&&c1.add("hidden"),T(Q,_,c1),v1==="false"&&(Q.hidden=!1);let Q1=Array.from(Q.childNodes).filter(M1=>M1!==i1?.badge&&M1!==i1?.text);if(Q1.length!==_.childNodes.length||Q1.some((M1,r0)=>!M1.isEqualNode(_.childNodes[r0]))){for(let M1 of Q1)M1.parentNode?.removeChild(M1);Q.prepend(...Array.from(_.childNodes,M1=>M1.cloneNode(!0)))}return Y0.delete(Q),Q}for(let _ of t.querySelectorAll(`${R2}, ${w5}`)){if(!_.hasAttribute("data-navbar-section")){a.append(G(_));continue}let Q=E(v,_),i1=Q??(d?_:_.cloneNode(!1));if(Q){v.splice(v.indexOf(Q),1),b0(Q);let v1=Q.classList.contains(V),Q1=K.map(M1=>[M1,Q.style.getPropertyValue(M1)]);T(Q,_,new Set),v1&&Q.classList.add(V);for(let[M1,r0]of Q1)r0&&!Q.style.getPropertyValue(M1)&&Q.style.setProperty(M1,r0)}let c1=i1===_?null:i1.querySelector(":scope > [data-navbar-generated]");for(let v1 of t0(_)){let Q1=G(v1);i1!==_?i1.insertBefore(Q1,c1):Q1!==v1&&v1.replaceWith(Q1)}a.append(i1)}for(let _ of o){E4(_,l?.get(_)),N.get(_)?.destroy();let Q=b.entries.get(_);Q&&(Q.badge.remove(),Q.text.remove(),Q.describedBy===null?_.removeAttribute("aria-describedby"):_.setAttribute("aria-describedby",Q.describedBy),b.forget(_)),P.delete(_)&&_.removeAttribute("aria-label"),b0(_),_.remove(),T1.delete(_),A0.get(_)?.stop(),A0.delete(_),F0.get(_)?.stop(),F0.delete(_)}v.forEach(_=>{b0(_),_.remove()})}let L2=!1;function b1(t=!1){if(w3||h.aborted||L2)return;let e=u8()&&!A1.moving?d3():void 0;o0(e?!1:t),e&&z3(e)}function o0(t){if(!(h.aborted||L2)){L2=!0;try{w8(t)}finally{L2=!1}}}function w8(t){z1&&!x.moving&&!d1.moving&&!p?.dragging&&e0();let e=U();a.classList.toggle("lg-navbar--enabled",e),$7();let l=W().slice(1);a.classList.toggle("lg-navbar--sectioned",l.length>0),H&&a.classList.contains("lg-navbar--compacting")||h8(),v8(l.length>0);let o=a.classList.contains("lg-navbar--split"),v=l.length?l:o?O1.filter(K=>K.parentElement===a):[a],d=a3();if(d&&(d.host.classList.contains("lg-navbar__overflow--individual")&&g3(t0(d.host).map(K=>[K]),d.host,0),d.host.classList.contains("lg-navbar__overflow--shared")?v.push(d.host):d.host.classList.contains("lg-navbar__overflow--individual")&&v.push(...O1.filter(K=>K.parentElement===d.host))),g?.sync(e?v:[]),z.sync(e?v:[]),Z8(),a.classList.toggle("lg-navbar--free",B4()),u.update(),K4())return;let L=E3();if(!L){n.hidden=!0,x.stop(),d1.stop(),e0();return}q0(L,void 0,!t&&e);let{start:E}=C0(L),T=W0&&performance.now()-W0.at<600?W0.value:void 0;W0=void 0,t||!e?(p?.dragging||e0(),x.set(E)):((Math.abs(x.value-E)>.5||x.moving||d1.moving)&&U1(),(Math.abs(x.target-E)>.05||!x.moving&&Math.abs(x.value-E)>.05||T!==void 0)&&x.to(E,T))}function B4(){return A()||M?!1:a.classList.contains("lg-navbar--multirow")||N1().some(({button:t})=>!t.hidden)||N.size>0}function X0(t){let e=t.target instanceof Element?t.target.closest("button, a[href]"):null;return e&&f().includes(e)&&w1(e)?e:null}function H0(t){let e=a.getBoundingClientRect();return{x:t.clientX-e.left-a.clientLeft,y:t.clientY-e.top-a.clientTop}}function D4(t){let e=H0(t);return A()?e.y:e.x}function H2(t){return t.parentElement?t0(t.parentElement):[]}function q4(t){if(t.length===0)return;let e=t[0].parentElement,l=H2(t[0]).filter(d=>!s0(d));if(!e||t.length!==l.length||new Set(t).size!==t.length||t.some(d=>!l.includes(d)||!f().includes(d)))throw new Error("Pass every button in one navbar section exactly once.");let o=document.activeElement;l.map(d=>{let L=document.createComment("navbar reorder");return d.before(L),L}).forEach((d,L)=>d.replaceWith(t[L])),(o instanceof HTMLButtonElement||o instanceof HTMLAnchorElement)&&t.includes(o)&&o.focus({preventScroll:!0}),c.onReorder?.([...t],e),b1(!0)}function T4(t,e){if(t===e)return;let l=H2(t).filter(v=>!s0(v)),o=l.indexOf(e);o<0||(l.splice(l.indexOf(t),1),l.splice(o,0,t),q4(l))}let A0=new Map;function M8(t){let e=A0.get(t);return e||(e=P1(0,l=>{Math.abs(l)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",l.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),A0.set(t,e)),e}function A2(){for(let t of A0.values())t.to(0)}let y2=new Map;function f8(t){if(!P0("tap"))return;let e=t.querySelector("[data-navbar-icon]");if(!e)return;let l=y2.get(e);l||(l=P1(0,o=>{Math.abs(o)<.001?e.style.removeProperty("--_lg-bounce"):e.style.setProperty("--_lg-bounce",o.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),y2.set(e,l)),l.set(1),l.to(0)}function M3(t){t.getAttribute("aria-current")!=="page"&&f8(t);for(let e of a.querySelectorAll('[aria-current="page"]'))e.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function C8(t){c.autoSelect!==!1&&M3(t),c.onSelect?.(t)}function P4(t,{keyboard:e=!1,swipe:l=!1,keepOpen:o=!1}={}){if(t===a1){J4();return}let v=B1(t);if(v?.button===t){!o&&v.popover.open?v.popover.hide({reason:"trigger"}):u3(v,e);return}let d=J1.state;if(d?.back&&t===d.back){let{onBack:T}=d;J1.hide(e),T?.();return}let L=N.get(t);if(L){o?L.show():L.toggle({focus:e});return}let E=v?.host.contains(t);j3(t)?c.onAction?.(t):l&&t instanceof HTMLAnchorElement?t.click():C8(t),E&&v?.popover.hide({reason:"selection",restoreFocus:e})}let V2=null;function f3(){let t=typeof c.doubleTap=="object"?c.doubleTap.scroller:void 0;((typeof t=="function"?t():t)??window).scrollTo({top:0,behavior:Y.matches?"auto":"smooth"})}function x8(t){if(c.doubleTap===!1||t===a1||B1(t)?.button===t||N.has(t)||J1.state?.back===t)return;let e=performance.now(),l=typeof c.doubleTap=="object"&&c.doubleTap.interval||350;if(V2?.item===t&&e-V2.time<=l){V2=null;let v=t.dataset.navbarDoubleTap||typeof c.doubleTap=="object"&&c.doubleTap.action||"top";v==="top"?f3():typeof v=="function"?v(t,f3):v!=="none"&&c.onItemDoubleTap?.(t,f3)}else V2={item:t,time:e}}function _4(t,e){let l=t.map(({start:o,size:v})=>o+v/2);if(e<=l[0])return t[0].size;for(let o=1;o<t.length;o++)if(e<=l[o]){let v=(e-l[o-1])/(l[o]-l[o-1]||1);return t[o-1].size+(t[o].size-t[o-1].size)*v}return t[t.length-1].size}function L8(t){if(t.length<2)return 0;let e=t[0],l=t[t.length-1],o=(l.time-e.time)/1e3;return o>0?(l.position-e.position)/o:0}function $0(){return p?.draggedItem?H2(p.draggedItem).filter(t=>w1(t)&&!s0(t)):f().filter(t=>w1(t)&&(N3(t)||t===a1))}function I4(t,e){return t.reduce((l,o)=>{let{start:v,size:d}=C0(o);if(!l)return o;let L=C0(l);return Math.abs(v+d/2-e)<Math.abs(L.start+L.size/2-e)?o:l},void 0)}function R4(t,e){let l,o=1/0;for(let v of t){let d=q1(v),L=Math.max(d.left-e.x,0,e.x-d.left-d.width),E=Math.max(d.top-e.y,0,e.y-d.top-d.height),T=L*L+E*E*1.4;T<o&&(l=v,o=T)}return l}let H8=(t,e)=>{let l=q1(t);return A()?e.y>=l.top&&e.y<=l.top+l.height:e.x>=l.left&&e.x<=l.left+l.width},y0=(t,e,l)=>{let o=q1(t);return e.x>=o.left-l&&e.x<=o.left+o.width+l&&e.y>=o.top-l&&e.y<=o.top+o.height+l};function A8(t){let e=t.getAttribute("data-navbar-item-swipe");if(e===null)return[];let l=e.split(/\s+/).filter(Boolean);return l.length?d9.filter(o=>l.includes(o)):A()?["left","right"]:["up","down"]}function C3(t,e,l){let{distance:o,ratio:v,duration:d,delay:L}={...p9,...c.itemSwipe},E=t.clientX-e.x,T=t.clientY-e.y,K=l.axis??(Math.abs(E)>Math.abs(T)?"x":"y"),[V,$]=K==="x"?[E,T]:[T,E],G=K==="x"?V<0?"left":"right":V<0?"up":"down",_=l.movedAt??l.pressedAt,Q=_-l.pressedAt>=L&&(d<=0||performance.now()-_<=d)&&Math.abs(V)>=o&&Math.abs(V)>=Math.abs($)*v&&l.directions.includes(G),i1=Math.abs(V);return{direction:G,distance:i1,progress:Math.min(1,i1/(o||1)),ready:Q}}let W1;function y8(t,e){if(!c.itemSwipe?.indicator)return;if(!e){W1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}W1||(W1=document.createElement("span"),W1.className="lg-navbar__swipe-hint",W1.setAttribute("aria-hidden","true"),a.append(W1));let l=q1(t),o=6,v={up:{x:l.left+l.width/2,y:l.top-o},down:{x:l.left+l.width/2,y:l.top+l.height+o},left:{x:l.left-o,y:l.top+l.height/2},right:{x:l.left+l.width+o,y:l.top+l.height/2}}[e.direction],d=10+22*e.progress;W1.style.setProperty("--_lg-hint-x",`${v.x}px`),W1.style.setProperty("--_lg-hint-y",`${v.y}px`),W1.style.setProperty("--_lg-hint-length",`${d}px`),W1.style.setProperty("--_lg-hint-angle",`${b9[e.direction]}deg`),W1.classList.add("lg-navbar__swipe-hint--on"),W1.classList.toggle("lg-navbar__swipe-hint--ready",e.ready)}function x3(t,e){y8(t,e),c.onItemSwipeProgress?.(t,e)}function L3(t,e=!1){if(!p||p.id!==t.pointerId)return;let{dragging:l,draggedItem:o,free:v,openedOverflow:d,collapseBeforePreview:L,swipe:E,origin:T}=p;if(E?.active){p=void 0,a.classList.remove("lg-navbar--pressed"),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),F=performance.now();let G=e?void 0:C3(t,T,E);G?.ready&&c.onItemSwipe?.(E.item,G.direction),x3(E.item,null);return}let K=H0(t),V=l&&!e?v?H3($0(),K):I4($0(),D4(t)):void 0;V&&(s0(V)||V===a1)&&!y0(V,K,4)&&(V=void 0),V&&B1(V)?.host.contains(V)&&!y0(V,K,4)&&(V=void 0),p=void 0,l&&(W0={value:L8(D0),at:performance.now()}),D0=[],a.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),_3=!1,f().forEach(G=>G.classList.remove("lg-navbar__preview")),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),l&&(k=!0);let $=L!==void 0&&V!==void 0&&(V===a1||L&&Z0(V)&&y0(V,K,4));L!==void 0&&($?T8(V1):(S2(L),V&&Z0(V)&&L&&(V=void 0))),V&&!($&&V===a1)&&(o?T4(o,V):P4(V,{swipe:!0,keepOpen:d?.button===V})),d&&V!==d.button&&!(V&&d.host.contains(V))&&d.popover.hide({reason:"selection"}),b1(),C!==void 0&&D3(C)}a.addEventListener("dragstart",t=>{U()&&X0(t)&&t.preventDefault()},{signal:h}),a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;k=!1,F=-1/0;let e=X0(t);if(!e||!U())return;let l=M||N3(e)&&!m3(),o=M?[]:A8(e);!l&&!o.length||(p={id:t.pointerId,start:A()?t.clientY:t.clientX,crossStart:A()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:B4(),dragging:!1,draggedItem:M?e:null,lens:l,...o.length?{swipe:{item:e,directions:o,active:!1,pressedAt:performance.now()}}:{}},l&&a.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!p||p.id!==t.pointerId)return;let{swipe:e}=p;if(e&&!p.dragging){if(e.active){x3(e.item,C3(t,p.origin,e));return}let $=Math.abs(t.clientX-p.origin.x),G=Math.abs(t.clientY-p.origin.y),_=$>G?"x":"y";if(Math.max($,G)>=6&&e.directions.some(Q=>z9(Q)===_)){e.active=!0,e.axis=_,e.movedAt=performance.now();try{a.setPointerCapture(t.pointerId)}catch{}a.classList.remove("lg-navbar--pressed"),A2(),x3(e.item,C3(t,p.origin,e));return}}if(!p.lens)return;let l=$0(),o=l.some(s0);if(l.length<2&&!o)return;if(!p.dragging){if(p.free){if(Math.hypot(t.clientX-p.origin.x,t.clientY-p.origin.y)<6)return}else{let $=Math.abs((A()?t.clientY:t.clientX)-p.start),G=Math.abs((A()?t.clientX:t.clientY)-p.crossStart);if($<6||$<G)return}p.dragging=!0;try{a.setPointerCapture(t.pointerId)}catch{}U1(),A2(),a.classList.add("lg-navbar--dragging")}if(_3)return;if(p.free)return k8(t,l);let v=D4(t),d=I4(l,v);if(!d)return;D0=[...D0.filter($=>t.timeStamp-$.time<100),{position:v,time:t.timeStamp}],l=l.filter($=>!B1($)?.host.contains($));let L=l.map(C0).sort(($,G)=>$.start-G.start),E=_4(L,v),T=v-E/2,K=L[0].start,V=L[L.length-1].start+L[L.length-1].size-E;q0(d,E),x.set(d5(T,K,V,E)),f().forEach($=>$.classList.toggle("lg-navbar__preview",$===d))},{passive:!0,signal:h});function H3(t,e){let l=a3();if(l&&!y0(l.host,e,12)){let o=t.filter(v=>!l.host.contains(v));if(o.length)return R4(o,e)}return R4(t,e)}function V8(t){if(!a1)return!1;let e=q1(a1);return a2().some(l=>{if(!l0(l)||!l.getClientRects().length)return!1;let o=q1(l);return y0(l,t,12)?!0:o.top<e.top&&t.y>=o.top&&t.y<=e.top+e.height/3&&t.x>=Math.min(o.left,e.left)-12&&t.x<=Math.max(o.left+o.width,e.left+e.width)+12})}function k8(t,e){if(!p)return;let l=H0(t),o=H3(e,l);if(!o)return;let v=a1&&o===a1&&y0(a1,l,4);if(v&&p.collapseBeforePreview===void 0)p.collapseBeforePreview=V1,S2(!V1),e=$0(),l=H0(t);else if(!v&&p.collapseBeforePreview!==void 0&&!(p.collapseBeforePreview&&V8(l))){let v1=p.collapseBeforePreview;if(delete p.collapseBeforePreview,S2(v1),e=$0(),l=H0(t),o=H3(e,l),!o)return}let d=B1(o),L=d?.button===o&&H8(o,l),E=p.openedOverflow,T=E?.host.contains(o)&&y0(E.host,l,12);L&&!d.popover.open?(u3(d),d.popover.open&&(p.openedOverflow=d),H4()):E?.popover.open&&!L&&!T&&(E.popover.hide({reason:"selection"}),H4()),D0=[...D0.filter(c1=>t.timeStamp-c1.time<100),{position:l.x,time:t.timeStamp}],f().forEach(c1=>c1.classList.toggle("lg-navbar__preview",c1===o));let K=t3(o);if(a.classList.toggle("lg-navbar--lens-away",K),K)return;let V=q1(o),G=e.filter(c1=>B1(c1)?.host.contains(c1)!==d?.host.contains(o)?!1:Math.abs(q1(c1).top-V.top)<4).map(c1=>({start:q1(c1).left,size:q1(c1).width})).sort((c1,v1)=>c1.start-v1.start),_=_4(G,l.x),Q=G[0].start,i1=G[G.length-1].start+G[G.length-1].size-_;q0(o,_),x.set(d5(l.x-_/2,Q,i1,_))}a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!P0("tap"))return;let e=X0(t);e&&M8(e).to(1)},{signal:h}),window.addEventListener("pointerup",A2,{signal:h}),window.addEventListener("pointercancel",A2,{signal:h}),window.addEventListener("pointerup",t=>L3(t),{signal:h}),window.addEventListener("pointercancel",t=>L3(t,!0),{signal:h}),a.addEventListener("lostpointercapture",t=>{t.target===a&&L3(t,!0)},{signal:h}),a.addEventListener("click",t=>{t.detail===0||performance.now()-F>1e3||(F=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),a.addEventListener("click",t=>{if(k&&t.detail>0){k=!1,t.stopPropagation();return}let e=X0(t);!e||M||(P4(e,{keyboard:t.detail===0}),t.detail>0&&x8(e),b1())},{signal:h}),a.addEventListener("focusin",t=>{if(!m3()||!(t.target instanceof HTMLElement))return;let e=t.target.getBoundingClientRect(),l=a.getBoundingClientRect();A()?a.scrollTop+=Math.min(0,e.top-l.top)+Math.max(0,e.bottom-l.bottom):a.scrollLeft+=Math.min(0,e.left-l.left)+Math.max(0,e.right-l.right)},{signal:h}),l9(a,h,i,c,{vertical:A,buttonAt:X0,reorderPeers:t=>H2(t).filter(e=>w1(e)&&!s0(e)),moveTo:T4});function G4(t){w=t,t?a.dataset.lgNavbarPosition=t:delete a.dataset.lgNavbarPosition,a.classList.toggle("lg-navbar--vertical",A()),b1(!0)}let d0=!1,I0="natural";function Z8(){a.classList.toggle("lg-navbar--equal",d0),a.classList.toggle("lg-navbar--equal-truncate",d0&&I0==="truncate"),a.classList.toggle("lg-navbar--equal-grow",d0&&I0==="grow"),d0&&I0==="natural"&&!a.classList.contains("lg-navbar--multirow")&&f().some(t=>w1(t)&&!B1(t)?.host.contains(t)&&!F8(t))&&a.classList.remove("lg-navbar--equal")}function F8(t){let e=getComputedStyle(t),l=t.getBoundingClientRect().width-parseFloat(e.paddingLeft)-parseFloat(e.paddingRight);return[...t.children].every(o=>o.classList.contains("lg-navbar__badge")||o.classList.contains("lg-navbar__sr")||o.getBoundingClientRect().width<=l+1)}function S8(t,e=I0){d0=t,I0=e,b1(!0)}function E8(t){a.classList.toggle("lg-navbar--no-labels",!t),b1(!0)}function j4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?a.style.removeProperty("--lg-nav-background"):a.style.setProperty("--lg-nav-background",t)}function N4({style:t,accent:e,background:l,radius:o,blur:v,pressScale:d,dragScale:L,stretch:E}={}){function T($){if($===void 0)return;let G=typeof $=="number"?[$]:$;if(G.some(_=>!Number.isFinite(_)||_<=0))throw new RangeError("Lens scales must be positive finite numbers.");return G.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");if(E!==void 0&&(!Number.isFinite(E)||E<0||E>.5))throw new RangeError("Lens stretch must be between 0 and 0.5.");D=E??.12,D||q.set(0);let K=T(d),V=T(L);t?n.dataset.navbarLens=t:delete n.dataset.navbarLens;for(let[$,G]of[["--lg-nav-lens-accent",e],["--lg-nav-lens-background",l],["--lg-nav-lens-radius",o],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",K],["--lg-nav-lens-drag-scale",V]])G===void 0?n.style.removeProperty($):n.style.setProperty($,G)}let A3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},J1=e9(a,A3,{items:f,closePopovers:()=>{M2();for(let t of N.values())t.hide()},markCurrent:M3,sync:()=>b1(!0),lastMore:()=>N1().at(-1)?.button}),B8=new Map(Object.values(A3).map(t=>[t,{value:a.style.getPropertyValue(t),priority:a.style.getPropertyPriority(t)}]));function y3(t={}){for(let[e,l]of Object.entries(A3)){let o=t[e];if(o)a.style.setProperty(l,o);else{let v=B8.get(l);v?.value?a.style.setProperty(l,v.value,v.priority):a.style.removeProperty(l)}}O4()}function O4(){z1&&(e0(),U1(),w2())}let u1=c.collapsible===!0?{}:c.collapsible||void 0,V1=u1?.initial==="collapsed",V0=V1,t2=!1,V3=!1,k2,k3=P1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{V3=!1,b1()}}),Z2=[],a1,Z3,z0=new Map,W4=0,F3=!1,A1=P1(V1?0:1,()=>{F3||(k0(),a.classList.contains("lg-navbar--split")&&Y4(Z2,o3(a).pad/2),K4()||t5(!0))},{response:.4,dampingRatio:1,...u1?.spring,precision:.001,onRest:F2});function F2(){if(s1=t1(),l1=void 0,k2&&p?.collapseBeforePreview===void 0){let{value:t}=k2;k2=void 0,$4(t)}else o0(Y.matches);p?.collapseBeforePreview!==void 0||!t2||(t2=!1,c.onCollapseEnd?.(V0))}let S3=[];function D8(){let t=C2().filter(e=>e.getAttribute("aria-current")==="page");return c.warnOnMultipleCurrent&&t.length>1&&(t.length!==S3.length||t.some((e,l)=>e!==S3[l]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',a),S3=t,t.reduce((e,l)=>!e||B==="rows"&&K0(l)>K0(e)?l:e,void 0)}function E3(){let t=D8(),e=B1(t);for(let{button:d}of N1())d.toggleAttribute("data-navbar-overflow-current",e?.button===d);let l=a3();if(l&&w1(l.button))return l.button;let o=a1 instanceof HTMLButtonElement||a1 instanceof HTMLAnchorElement?a1:void 0;if(V3&&o&&a.contains(o)&&w1(o))return o;if(t&&Z0(t)&&(V1||!w1(e?.button??t))){let d=e?.button??t;return!V1&&A1.value>.35&&d.getClientRects().length&&!d.hidden?d:C2().find(L=>L.hasAttribute("data-navbar-collapsed-current")&&!Z0(L)&&w1(L)&&!T1.has(L))??(o&&a.contains(o)&&w1(o)?o:void 0)??(e&&w1(e.button)?e.button:void 0)??O().find(L=>!Z0(L)&&!T1.has(L))}let v=e?.button??t;return v&&w1(v)?v:void 0}function K4(){if(!p?.dragging||p.collapseBeforePreview===void 0)return!1;let t=f().find(e=>e.classList.contains("lg-navbar__preview")&&w1(e));if(t&&!B1(t)?.host.contains(t)&&(q0(t,o1),t===a1)){let{start:e,size:l}=C0(t);x.set(e+(l-o1)/2)}return!0}function Y4(t,e){if(g3(t.map(v=>v.map(({element:d})=>d)),a,e),!u1)return;let l=O1.filter(v=>v.parentElement===a),o=c2();t.forEach((v,d)=>{let L=v.every(({element:E,row:T})=>l0(E,T,o));l[d]?.style.setProperty("opacity",L?String(A1.value):"1")})}function a2(){let t=[...T1.keys()].filter(e=>T1.get(e)===a);return[...a.querySelectorAll(R2),...t0(a),...t].filter(e=>e!==a1&&!s0(e))}function c2(){return Math.max(1,...a2().map(t=>i0(t)??1))}function l0(t,e=i0(t)??1,l=c2()){return!!(u1&&U0()&&B==="rows"&&t!==a1&&(!s0(t)||Z?.perRow===!0)&&!t.contains(a1??null)&&(u1.rows?.includes(e)??e<l))}function q8(){if(!u1||!a1?.hasAttribute("data-navbar-generated"))return;let t=c2(),e=[...a.querySelectorAll(R2)].reverse().find(o=>!o.hidden&&(i0(o)??1)===t)??a,l=N1().find(({button:o})=>o.parentElement===e)?.button??null;(a1.parentElement!==e||e!==a&&a1.nextElementSibling!==l)&&e.insertBefore(a1,l),e===a?a1.dataset.navbarRow=String(t):delete a1.dataset.navbarRow,a1.hidden=!U0()||B!=="rows"||!a2().some(o=>l0(o,i0(o)??1,t))}function b0(t){let e=z0.get(t);e&&(t.inert=e.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),z0.delete(t))}function k0(t=!1){let e=Math.min(1,Math.max(0,A1.value)),l=e>0&&e<1,o=!!(u1&&U0()&&B==="rows"&&!J1.state),v=c2(),d=o?[...a2(),...N1().filter(({button:V})=>V.parentElement===a&&!V.hidden).map(({button:V})=>V)].filter(V=>!B1(V)?.host.contains(V)&&l0(V,i0(V)??1,v)):[];for(let V of z0.keys())(!d.includes(V)||!l&&!V1&&e===1)&&b0(V);if(!o){a.classList.remove("lg-navbar--collapsing");return}l&&!a.classList.contains("lg-navbar--collapsing")&&(W4=j1(getComputedStyle(a).rowGap)*2),a.classList.toggle("lg-navbar--collapsing",l),a.style.setProperty("--_lg-collapse-progress",String(e));let L=e>0&&d.some(V=>t||!V.style.getPropertyValue("--_lg-collapse-height")),E=u1?.anchor,T=typeof E=="string"?a.querySelector(E):E,K=L?(T??a1)?.getBoundingClientRect():void 0;for(let V of d)if(!(!V1&&e===1)){if(z0.has(V)||z0.set(V,{inert:V.inert}),(t||!V.style.getPropertyValue("--_lg-collapse-height"))&&e>0){V.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let $=getComputedStyle(V),G=V.getBoundingClientRect();if(V.style.setProperty("--_lg-collapse-height",`${G.height}px`),V.style.removeProperty("--_lg-collapse-x"),V.style.removeProperty("--_lg-collapse-y"),K){V.style.setProperty("--_lg-collapse-x",`${K.left+(K.width-G.width)/2-G.left}px`);let _=Math.sign(K.top-G.top)*Math.min(20,Math.abs(K.top-G.top));V.style.setProperty("--_lg-collapse-y",`${_}px`)}V.style.setProperty("--_lg-collapse-padding",$.paddingTop)}V.inert=!0,V.classList.toggle("lg-navbar__collapse-hidden",e===0),V.classList.toggle("lg-navbar__collapse-unit",l)}T0.forEach((V,$)=>{let _=[Z2[$],Z2[$+1]].some(Q=>Q?.every(({element:i1,row:c1})=>l0(i1,c1,v)));l?V.style.height=`${W4*(_?e:1)}px`:V.style.removeProperty("height")})}function Z0(t){let e=T1.get(t)??t.closest("[data-navbar-section]");return l0(e&&e!==a?e:t)}function U4(t){if(!u1||h.aborted)return;p&&delete p.collapseBeforePreview;let e=V0!==t;e&&(t2=!0),V0=t,S2(t),e&&c.onCollapse?.(t),A1.moving||F2()}function T8(t){V0!==t&&(t2=!0,V0=t,c.onCollapse?.(t)),A1.moving||F2()}function J4(){!Y.matches&&U()&&(V3=!0,k3.set(0),k3.to(1)),U4(!V1),b1()}function S2(t){if(!(!u1||t===V1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let e=document.activeElement,l=f().find(v=>v===e||v.contains(e)),o=l&&(T1.get(l)??l.closest("[data-navbar-section]")??l);o&&l0(o)&&(a1??O().find(v=>!l0(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(V1=t,M2(),E2(),Y.matches||!U()||B!=="rows"||A())A1.set(t?0:1),o0(!0);else{if(l1??(l1=Z1()),!t&&A1.value===0){for(let e of z0.keys())b0(e);F3=!0,A1.set(1e-4),F3=!1,o0(!1),k0(!0)}else A1.moving||k0(!0);A1.to(t?0:1)}}}function E2(){if(!a1||!u1||(a1.setAttribute("aria-expanded",String(!V1)),!a1.classList.contains("lg-navbar__collapse-toggle")))return;let t=V1?u1.showLabel??"Show":u1.hideLabel??"Hide";a1.setAttribute("aria-label",t);let e=a1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");e&&(e.textContent=t);let l=a1.querySelector(".lg-navbar__collapse-sizing");l&&(l.dataset.label=V1?u1.hideLabel??"Hide":u1.showLabel??"Show")}function Q4(){if(!(!u1||u1.toggle===!1)){if(u1.toggle instanceof HTMLElement){a1=u1.toggle;let t=a1,e=new AbortController,l=["data-navbar-action","data-navbar-overflow","aria-expanded"],o=l.map(v=>t.getAttribute(v));Z3=()=>{e.abort(),l.forEach((v,d)=>{let L=o[d];L===null?t.removeAttribute(v):t.setAttribute(v,L)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),J4()},{signal:e.signal})}else{let t=document.createElement("button");a1=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let e=Y3("M6 9l6 6 6-6");e.setAttribute("data-navbar-icon",""),e.setAttribute("aria-hidden","true");let l=document.createElement("span");l.setAttribute("data-navbar-label","");let o=l.cloneNode();o.className="lg-navbar__collapse-sizing",o.setAttribute("aria-hidden","true"),t.append(e,l,o)}a1.setAttribute("data-navbar-action",""),a1.setAttribute("data-navbar-overflow","never"),E2()}}function X4(){a1?.hasAttribute("data-navbar-generated")&&a1.remove(),Z3?.(),Z3=void 0,a1=void 0}function P8(t){let e=u1;u1=t===!0?{}:t||void 0,(!e||!u1||(e.toggle??"auto")!==(u1.toggle??"auto"))&&(X4(),Q4());let l=u1?e?V0:u1.initial==="collapsed":!1;(!u1||!e)&&(V1=V0=l,t2=!1,A1.set(l?0:1)),E2(),k0(!0)}function $4(t){let e=z5(t);(e?.style!==Z?.style||e?.surface!==Z?.surface||e?.trigger!==Z?.trigger||e?.label!==Z?.label||e?.icon!==Z?.icon||e?.moreLabel!==Z?.moreLabel||e?.boundary!==Z?.boundary)&&s3(),Z=e,b1(!1)}let B2,D2=new Set,R0=P1(0,t=>{a.style.setProperty("--_lg-compact",t.toFixed(4)),t5()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>B3(t>.5)});function t5(t=!1){let e=E3();if(p?.dragging)return;if(!e?.getClientRects().length){n.hidden=!0;return}q0(e,void 0,t&&!Y.matches);let l=C0(e).start;t&&!Y.matches?Math.abs(l-x.target)>.05&&(U1(),x.to(l)):(x.set(l),e0())}function B3(t){a.classList.toggle("lg-navbar--compact",t),a.classList.remove("lg-navbar--compacting"),a.style.removeProperty("--_lg-compact");for(let e of D2)e.style.removeProperty("--_lg-label-w"),e.style.removeProperty("--_lg-label-h");D2.clear(),b1(!0),A1.moving&&k0(!0)}function D3(t){if(p?.dragging){C=t;return}if(C=void 0,t!==H){if(H=t,c.onCompactChange?.(t),Y.matches||!U()){R0.set(t?1:0),B3(t);return}a.classList.contains("lg-navbar--compacting")||(R0.set(t?0:1),a.style.setProperty("--_lg-compact",t?"0":"1")),a.classList.add("lg-navbar--compacting"),a.classList.remove("lg-navbar--compact");for(let e of a.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))D2.add(e),e.style.setProperty("--_lg-label-w",`${e.scrollWidth+1}px`),e.style.setProperty("--_lg-label-h",`${e.scrollHeight}px`);R0.to(t?1:0),t||b1(!0)}}function a5(t){B2?.(),B2=void 0,a.classList.toggle("lg-navbar--compactable",!!t),t&&(B2=O8(t===!0?{}:t,D3))}let w0,F0=new Map,c5,e2=0;function _8(t){let e=F0.get(t);return e||(e=P1(0,l=>{l<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",l.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),F0.set(t,e)),e}function e5(){if(e2=0,!w0)return;let t=c5,e=w0.range;for(let l of f()){let o=0,v=t3(l);if(t&&w1(l)&&!v){let L=q1(l),E=t.x-(L.left+L.width/2),T=t.y-(L.top+L.height/2),K=A()?Math.abs(T):Math.abs(E),V=Math.max(0,A()?Math.abs(E)-L.width/2:Math.abs(T)-L.height/2),$=Math.hypot(K,V*1.5),G=!!p?.dragging&&V>0;o=$<e&&!G?(1+Math.cos(Math.PI*$/e))/2:0}let d=F0.get(l);(o>0||d&&d.target!==0)&&_8(l).to(o)}}function s2(t){if(!(!w0||Y.matches)){if(c5=t,!t){e5();return}e2||(e2=i.frame(e5))}}function q3(){cancelAnimationFrame(e2),e2=0;for(let[t,e]of F0)e.stop(),t.style.removeProperty("--_lg-magnify");F0.clear()}function s5(t){let e=t===!0?{}:t||void 0;w0=e?{scale:e.scale??1.4,lift:e.lift??10,range:e.range??110}:void 0,a.classList.toggle("lg-navbar--magnify",!!w0),w0?(a.style.setProperty("--_lg-magnify-scale",String(w0.scale)),a.style.setProperty("--_lg-magnify-lift",`${w0.lift}px`)):(a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),q3())}a.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!p&&s2(H0(t))},{signal:h,passive:!0}),a.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!p&&s2(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!p||p.id!==t.pointerId)return;let e=H0(t);if(p.dragging&&!n.hidden&&!a.classList.contains("lg-navbar--lens-away")){let l=q1(n);A()?e.x=l.left+l.width/2:e.y=l.top+l.height/2}s2(e)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&s2(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>s2(void 0),{signal:h}),Y.addEventListener("change",()=>{if(Y.matches){q3(),A1.moving&&(A1.set(V1?0:1),F2()),R0.moving&&(R0.stop(),B3(H)),(x.moving||d1.moving)&&o0(!0);for(let t of p0.keys())_0(t);for(let t of J0.keys())Q0(t)}},{signal:h});let l5=!1,T3=0,q2,h5=i.observe(new ResizeObserver(()=>{h.aborted||T3||(T3=i.frame(()=>{T3=0,!p?.dragging&&!A1.moving&&!a.classList.contains("lg-navbar--compacting")&&(l5?b1(!0):o0(!0)),l5=!0;let{width:t,height:e}=a.getBoundingClientRect();(!q2||q2.width!==t||q2.height!==e)&&(q2={width:t,height:e},c.onResize?.({width:t,height:e}))}))}));h5.observe(a),a.parentElement&&h5.observe(a.parentElement);let P3=0;addEventListener("resize",()=>{P3||(P3=i.frame(()=>{P3=0,(d0||Z||B!=="row")&&!p?.dragging&&b1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>b1(!0),{signal:h}),d0=c.equalWidth??!1,I0=c.equalWidthOverflow??"natural",H=c.compact??!1,a.classList.toggle("lg-navbar--compact",H),a.classList.toggle("lg-navbar--no-labels",!(c.labels??!0)),j4(c.background),u.setTransparency(c.transparency),y3(c.colors);let _3=!1,I3;function I8(t){t!==I3&&(I3?.classList.remove("lg-navbar__preview"),I3=t,t?(a.classList.add("lg-navbar--dragging"),U1(),q0(t),x.to(C0(t).start),t.classList.add("lg-navbar__preview")):(a.classList.remove("lg-navbar--dragging"),e0(),b1()))}function R8(t){if(_3=t,a.classList.toggle("lg-navbar--lens-away",t),t){for(let e of f())e.classList.remove("lg-navbar__preview");e0()}else p?.dragging&&U1()}let i5=c.hoverNavigation&&s9(a,c.hoverNavigation===!0?{}:c.hoverNavigation,t=>{let e=t?.closest("button, a[href]");return e&&f().includes(e)&&w1(e)&&!j3(e)&&N3(e)&&!e.closest("[data-navbar-no-hover]")?e:void 0},()=>U()&&!M,h,{handoff:I8,away:R8});N4(c.lens),u.setContrast(c.contrast),a5(c.scrollCompact),s5(c.magnify),S4(c.animations);let o5=V1;return o5&&(V1=!1,A1.set(1)),Q4(),G4(w),o5&&(V1=!0,E2(),A1.set(0),o0(!0)),F4=!0,{sync:()=>b1(),setPosition:G4,setLabels:E8,setEqualWidth:S8,setBackground:j4,setTransparency:u.setTransparency,refreshRefraction:()=>g?.refreshSources(),setColors:y3,refreshColors:O4,setLens:N4,setCollapsed:U4,get collapsed(){return p?.collapseBeforePreview??V1},setItemHidden:d8,update:z8,setItemVisibility(t,{icon:e,label:l}){if(!f().includes(t))throw new Error("The button does not belong to this navbar.");e!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!e),l!==void 0&&t.toggleAttribute("data-navbar-hide-label",!l),b1(!0)},setReorderMode(t){M=!!(c.reorderable&&t),a.classList.toggle("lg-navbar--reordering",M),b1(!0)},reorder:q4,select(t){if(!f().includes(t))throw new Error("The button does not belong to this navbar.");M3(t),b1()},setLayout(t,e){B=t,j=e,b1(!0)},setOverflow(t){A1.moving?k2={value:t}:$4(t)},get overflowItems(){return[...f2]},openOverflow:g8,closeOverflow(){M2()},setBadge(t,e){if(!f().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");b.set(t,e),b1(!0)},setCompact:D3,setScrollCompact:a5,get compact(){return H},setContrast:u.setContrast,setBackdrop:u.setBackdrop,showContextActions:(t,e)=>J1.show(t,e),hideContextActions:()=>J1.hide(),get contextActive(){return J1.state!==void 0},setMagnify:s5,setAnimations:S4,createPopover(t,e,l={}){if(!f().includes(t))throw new Error("The button does not belong to this navbar.");N.get(t)?.destroy();let o=b5(t,e,{container:a,anchor:t.parentElement??a,spring:()=>P0("popovers"),...l,bindTrigger:!1,className:`lg-navbar__popover${l.className?` ${l.className}`:""}`}),v=o.destroy,d=Object.assign(Object.create(o),{destroy(){v(),N.get(t)===d&&N.delete(t),b1(!0)}});return N.set(t,d),b1(!0),d},destroy(){i5&&i5(),J1.hide(!1);for(let t of[...N.values()])t.destroy();b.destroy(),e0();for(let t of p0.keys())_0(t);for(let t of J0.keys())Q0(t);for(let[t,e]of A0)e.stop(),t.style.removeProperty("--_lg-press");A0.clear();for(let[t,e]of y2)e.stop(),t.style.removeProperty("--_lg-bounce");y2.clear(),s.abort(),A1.stop(),d1.stop(),x.stop();for(let t of z0.keys())b0(t);a.style.removeProperty("--_lg-collapse-progress"),k3.stop(),X4(),u.destroy(),B2?.(),R0.stop();for(let t of D2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");a.style.removeProperty("--_lg-compact"),q3(),a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),s3(),k4(),Z4(),g?.destroy(),z.destroy(),x.stop(),p&&a.hasPointerCapture(p.id)&&a.releasePointerCapture(p.id),f().forEach(t=>t.classList.remove("lg-navbar__preview")),P.forEach(t=>t.removeAttribute("aria-label")),delete a.dataset.lgNavbarPosition,a.removeAttribute("data-lg-navbar-backdrop"),a.style.removeProperty("--lg-nav-background"),a.style.removeProperty("--lg-nav-tint"),y3();for(let t of[...a.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&a.classList.remove(t);n.remove(),W1?.remove();for(let t of[a,...a.querySelectorAll("*")]){let e=m.get(t);for(let l of["class","style"])!e?.[l]&&t.getAttribute(l)?.trim()===""&&t.removeAttribute(l)}}}}var M5=`/* Theme defaults, each behind its public variable. Pages that opt into dark mode (color-scheme) get dark glass. */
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
`;var C1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',x1='</title><path d="',L1='"/></svg>';var f5={title:".NET",slug:"dotnet",get svg(){return C1+".NET"+x1+this.path+L1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var C5={title:"C",slug:"c",get svg(){return C1+"C"+x1+this.path+L1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},x5={title:"C++",slug:"cplusplus",get svg(){return C1+"C++"+x1+this.path+L1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var L5={title:"Crystal",slug:"crystal",get svg(){return C1+"Crystal"+x1+this.path+L1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var H5={title:"Dart",slug:"dart",get svg(){return C1+"Dart"+x1+this.path+L1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var A5={title:"Discord",slug:"discord",get svg(){return C1+"Discord"+x1+this.path+L1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var y5={title:"Elixir",slug:"elixir",get svg(){return C1+"Elixir"+x1+this.path+L1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var V5={title:"F#",slug:"fsharp",get svg(){return C1+"F#"+x1+this.path+L1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var k5={title:"GNU Bash",slug:"gnubash",get svg(){return C1+"GNU Bash"+x1+this.path+L1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var Z5={title:"Go",slug:"go",get svg(){return C1+"Go"+x1+this.path+L1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var F5={title:"Haxe",slug:"haxe",get svg(){return C1+"Haxe"+x1+this.path+L1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var S5={title:"JavaScript",slug:"javascript",get svg(){return C1+"JavaScript"+x1+this.path+L1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var E5={title:"Julia",slug:"julia",get svg(){return C1+"Julia"+x1+this.path+L1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var B5={title:"Kotlin",slug:"kotlin",get svg(){return C1+"Kotlin"+x1+this.path+L1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var D5={title:"Lua",slug:"lua",get svg(){return C1+"Lua"+x1+this.path+L1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var q5={title:"Nim",slug:"nim",get svg(){return C1+"Nim"+x1+this.path+L1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var T5={title:"OpenJDK",slug:"openjdk",get svg(){return C1+"OpenJDK"+x1+this.path+L1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var P5={title:"PHP",slug:"php",get svg(){return C1+"PHP"+x1+this.path+L1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var _5={title:"Python",slug:"python",get svg(){return C1+"Python"+x1+this.path+L1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var I5={title:"Ruby",slug:"ruby",get svg(){return C1+"Ruby"+x1+this.path+L1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var R5={title:"Rust",slug:"rust",get svg(){return C1+"Rust"+x1+this.path+L1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var G5={title:"Scala",slug:"scala",get svg(){return C1+"Scala"+x1+this.path+L1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var j5={title:"Swift",slug:"swift",get svg(){return C1+"Swift"+x1+this.path+L1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var N5={title:"TypeScript",slug:"typescript",get svg(){return C1+"TypeScript"+x1+this.path+L1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var O5={title:"Zig",slug:"zig",get svg(){return C1+"Zig"+x1+this.path+L1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var W5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J3=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var _6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var W6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var m7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var v7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var g7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var u7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var p7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var Ot={"issue-open":n7,"issue-closed":m7,"pull-open":v7,"pull-closed":g7,"pull-merged":u7,"pull-draft":p7,"book-open":l6,package:h6,blocks:i6,"circle-dot":o6,"git-pull-request":r6,pencil:n6,settings:_6,"arrow-left":q6,"layout-grid":m6,library:v6,monitor:g6,sun:u6,moon:p6,palette:d6,user:z6,shield:b6,inbox:w6,wrench:M6,"chevron-right":f6,"message-square-plus":C6,play:x6,pause:L6,"rotate-ccw":H6,"arrow-right":D6,"arrow-up":Z6,"arrow-down":F6,history:S6,ellipsis:E6,"chevron-left":B6,tag:k6,house:V6,"chevrons-down":A6,"chevrons-up":y6,code:J3,github:P6,"external-link":T6,"git-commit":I6,"heart-pulse":G6,sparkles:R6,"calendar-clock":j6,"thumbs-up":N6,"thumbs-down":O6,gauge:W6,"trending-up":K6,users:Y6,activity:U6,"shield-check":J6,newspaper:Q6,info:X6,"circle-plus":$6,layers:t7,image:a7,shuffle:c7,"chart-bar":e7,"arrow-up-right":s7,discord:A5.svg,"volume-2":l7,"badge-check":h7,zap:i7,"zoom-in":o7,"zoom-out":r7,search:W5,star:a6,calendar:e6,boxes:s6,"git-fork":c6,"sliders-horizontal":K5,"refresh-cw":Y5,plus:U5,x:J5,check:Q5,minus:X5,"alert-triangle":$5,"list-filter":t6},d7={c:C5,"c++":x5,"c#":f5,"f#":V5,crystal:L5,dart:H5,elixir:y5,go:Z5,haxe:F5,java:T5,javascript:S5,julia:E5,kotlin:B5,lua:D5,nim:q5,php:P5,python:_5,ruby:I5,rust:R5,scala:G5,shell:k5,swift:j5,typescript:N5,zig:O5},Wt={java:"E76F00"};function Q3(a){let c=a.toLowerCase(),s=Wt[c]??d7[c]?.hex;return s?`#${s}`:void 0}function a0(a=document){for(let c of a.querySelectorAll("[data-icon], [data-language-icon]")){let s=c.dataset.languageIcon,h=s&&d7[s.toLowerCase()];c.innerHTML=s?h?h.svg:J3:Ot[c.dataset.icon??""]??"",c.setAttribute("aria-hidden","true");let i=s&&Q3(s);i&&c.closest(".language-pill, .info-language")?.style.setProperty("--language-color",i)}}function _1(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function n2(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:m}={}){let n=(2*Math.PI/s)**2,r=4*Math.PI*h/s,g=a,z=0,u=a,b=0,w=0,M=()=>{g=u,z=0,b=0,c(g),m?.(g)},C=p=>{let k=Math.min((p-w)/1e3,.1);w=p;let F=Math.max(4,Math.ceil(k*240));for(let B=0;B<F;B++){let j=k/F;z+=(-n*(g-u)-r*z)*j,g+=z*j}if(Math.abs(z)<i*10&&Math.abs(g-u)<i){M();return}c(g),b=requestAnimationFrame(C)};return{to(p,k){if(u=p,_1()){cancelAnimationFrame(b),M();return}k!==void 0&&(z=k),b||(w=performance.now(),b=requestAnimationFrame(C))},set(p){cancelAnimationFrame(b),b=0,g=u=p,z=0,c(g)},stop(){cancelAnimationFrame(b),b=0,z=0},get value(){return g},get target(){return u},get moving(){return b!==0}}}function z7(){let a=[];return{add(c,s=performance.now()){a.push({position:c,time:s}),a=a.filter(h=>s-h.time<=100)},velocity(c=performance.now()){let s=a.filter(m=>c-m.time<=100),h=s[0],i=s[s.length-1];return!h||!i||i.time===h.time?0:(i.position-h.position)/(i.time-h.time)*1e3},reset(){a=[]}}}var v4=document.createElement("style");v4.dataset.liquidGlassNavbar="";v4.textContent=M5;document.head.append(v4);var D1=new Map,c4=()=>"startViewTransition"in document&&!_1();async function e4(a){let c=()=>{delete document.documentElement.dataset.navDirection};if(!c4()){a(),c();return}let s=document.startViewTransition(a);s.finished.finally(c),await s.updateCallbackDone.catch(()=>{})}function b7(a){let c=a.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),s=c?.parentElement,h=s?.dataset.navbarKey;if(!s||!h||!c)return;let i=[...s.querySelectorAll(":scope > [data-catalog-destination]")];return[h,K2(i,h,m=>m.dataset.catalogDestination??"").indexOf(c)]}var w7=new WeakMap;function Kt(a=document){for(let c of a.querySelectorAll("input.switch")){let s=w7.get(c);s?s.set(c.checked?1:0):(s=n2(c.checked?1:0,h=>c.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),w7.set(c,s),s.set(c.checked?1:0),c.addEventListener("change",()=>s?.to(c.checked?1:0)))}}function Yt(a=document){for(let c of a.querySelectorAll(".segmented")){if(c.dataset.sprung)continue;c.dataset.sprung="1";let s=document.createElement("span");s.className="segmented__thumb",s.setAttribute("aria-hidden","true"),c.prepend(s);let h=n2(0,r=>s.style.setProperty("--x",`${r}px`),{response:.36,dampingRatio:.9}),i=n2(0,r=>s.style.setProperty("--w",`${r}px`),{response:.36,dampingRatio:1}),m=!1,n=()=>{let r=c.querySelector("input:checked")?.closest("label");if(!r){s.hidden=!0;return}s.hidden=!1;let g=r.offsetLeft,z=r.offsetWidth;m?(h.to(g),i.to(z)):(h.set(g),i.set(z),m=!0)};c.addEventListener("change",n),new ResizeObserver(()=>{m=!1,n()}).observe(c),n()}}var E7=matchMedia("(prefers-color-scheme: dark)"),c0=document.querySelector(".catalog-floating-navigation"),Ut=["device","light","dark"];function X2(a,c,s){try{let h=localStorage.getItem(a);return h&&c.includes(h)?h:s}catch{return s}}var B7=()=>X2("discord-libraries-mode",Ut,"device");try{for(let a of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(a)}catch{}function D7(){let a=B7(),c=document.documentElement;a==="device"?delete c.dataset.theme:c.dataset.theme=a,delete c.dataset.palette,delete c.dataset.corners,c.dataset.catalogFont="system",s4(),D1.forEach(q7)}function q7(a){a.setBackground(void 0),a.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var Jt=["matte","discord","nord","solarized","rose-pine","midnight","burgundy"],Qt=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function T7(){try{let a=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return Qt.includes(a)?a:""}catch{return""}}function Xt(a){let[c,s,h]=[1,3,5].map(m=>{let n=parseInt(a.slice(m,m+2),16)/255;return n<=.03928?n/12.92:((n+.055)/1.055)**2.4}),i=.2126*c+.7152*s+.0722*h;return(i+.05)/.05>1.05/(i+.05)?"#060607":"#ffffff"}function $t(a){let c=document.documentElement.style;a?(c.setProperty("--accent",a),c.setProperty("--on-accent",Xt(a))):(c.removeProperty("--accent"),c.removeProperty("--on-accent"))}function s4(){$t(T7()),D1.forEach(a=>a.refreshColors())}var ta=matchMedia("(min-width: 900px)"),aa=()=>ta.matches?"top":"bottom",g4=()=>X2("catalog-navbar-position",["top","bottom","left","right"],aa());function P7(a){a==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=a}function z2(){let a=T7();for(let m of document.querySelectorAll('input[name="catalog-accent"]'))m.checked=m.value.toLowerCase()===a;for(let m of document.querySelectorAll('input[name="catalog-mode"]'))m.checked=m.value===B7();let c=document.documentElement.dataset.style??"default";for(let m of document.querySelectorAll('input[name="catalog-style"]'))m.checked=m.value===c;let s=document.querySelector('input[name="catalog-style-gradient"]');s&&(s.checked=document.documentElement.hasAttribute("data-style-gradient"));let h=document.querySelector('input[name="catalog-navbar-sticky"]');h&&(h.checked=document.documentElement.dataset.navbarSticky!=="off");let i=g4();for(let m of document.querySelectorAll('input[name="catalog-navbar-position"]'))m.checked=m.value===i}var ca=new Intl.RelativeTimeFormat("en",{numeric:"auto"}),ea=new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short"});function _7(a=document){let c=new Date,s=m=>`${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,"0")}-${String(m.getDate()).padStart(2,"0")}`,h=new Date(c.getTime()-864e5);for(let m of a.querySelectorAll("time[data-relative-day]"))m.dateTime===s(c)?m.textContent="Today":m.dateTime===s(h)&&(m.textContent="Yesterday");let i=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let m of a.querySelectorAll("time[data-relative-time]")){let n=new Date(m.dateTime);if(Number.isNaN(n.getTime()))continue;let r=(n.getTime()-Date.now())/1e3,[g,z]=i.find(([,u])=>Math.abs(r)>=u)??["second",1];m.textContent=ca.format(Math.round(r/z),g),m.title=ea.format(n)}}function k1(a,c,s){try{c===s?localStorage.removeItem(a):localStorage.setItem(a,c)}catch{}}E7.addEventListener("change",D7);var sa=()=>!0,l4=()=>g4()==="bottom"?{threshold:40}:!1,M7=null;function f7(){let a=l4(),c=!!a;if(M7!==c){M7=c;for(let[s,h]of D1)s.hasAttribute("data-settings-nav")||h.setScrollCompact(a)}}var v0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),p2=()=>X2("catalog-bars",["open","collapsed"],"open")==="collapsed";function u4(a){let c=c0?.querySelector("[data-filter-strip]");c&&(c.hidden=a)}var h4=!1;function p4(a=!1){let c=v0()||scrollY>=innerHeight*.5;for(let s of D1.keys()){let h=s.querySelector("[data-scroll-jump]");if(!h)continue;let i=p2(),m=h.querySelector("[data-navbar-icon]");m&&(m.dataset.icon=c?"arrow-up":i?"chevrons-down":"chevrons-up"),a0(h);let n=c?"Back to the top":i?"Show navigation":"Hide navigation";h.setAttribute("aria-label",n);let r=v0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${n}. ${r}`,h.setAttribute("aria-description",r);let g=h.querySelector("[data-scroll-jump-label]");g&&(g.textContent=c?"Top":i?"Show":"Hide")}}function i4(){let a=!p2();k1("catalog-bars",a?"collapsed":"open","open");for(let[c,s]of D1)c.querySelector("[data-scroll-jump]")&&s.setCollapsed(a);u4(a),p4(!0)}function C7(a,c,{signal:s,selector:h}={}){let i=matchMedia("(max-width: 899px)"),m;a.addEventListener("pointerdown",n=>{n instanceof PointerEvent&&(!i.matches||n.pointerType!=="touch"||!n.isPrimary||h&&(!(n.target instanceof Element)||!n.target.closest(h))||(m={id:n.pointerId,x:n.clientX,y:n.clientY}))},{signal:s}),a.addEventListener("pointerup",n=>{if(!(n instanceof PointerEvent)||!m||m.id!==n.pointerId)return;let r=n.clientX-m.x,g=n.clientY-m.y;m=void 0,Math.abs(g)>=44&&Math.abs(g)>Math.abs(r)*1.5&&c(g<0?-1:1)},{signal:s}),a.addEventListener("pointercancel",n=>{n instanceof PointerEvent&&m?.id===n.pointerId&&(m=void 0)},{signal:s})}function j2(a){scrollTo({top:a?document.documentElement.scrollHeight:0,behavior:_1()?"auto":"smooth"})}var I7=-1/0;document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-jump]")||(a.preventDefault(),a.stopImmediatePropagation(),!(a.detail!==0&&performance.now()-I7<500)&&(v0()||scrollY>=innerHeight*.5?j2(!1):i4()))},{capture:!0});function W2(a=!1){p4(a);let c=scrollY>innerHeight*.9;if(!(c===h4&&!a)){h4=c;for(let[s,h]of D1){let i=s.querySelector("[data-scroll-top]");i&&h.setItemHidden(i,!c)}}}var X3=0;addEventListener("scroll",()=>{X3||(X3=requestAnimationFrame(()=>{X3=0,W2()}))},{passive:!0});document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-top]")||(a.preventDefault(),a.stopImmediatePropagation(),scrollTo({top:0,behavior:_1()?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",a=>{let c=a.target;if(!(c instanceof HTMLInputElement)||c.name!=="within")return;let s=document.querySelector("#catalog-search-input");s&&(s.placeholder=c.checked?s.dataset.tabPlaceholder??s.placeholder:"Search everything\u2026")});document.addEventListener("change",a=>{let c=a.target;if(c instanceof HTMLInputElement&&c.name==="catalog-accent"){k1("discord-libraries-accent",c.value,""),s4(),z2();return}if(c instanceof HTMLInputElement&&c.name==="catalog-style-gradient"){k1("catalog-style-gradient",c.checked?"on":"off","off"),document.documentElement.toggleAttribute("data-style-gradient",c.checked);return}if(c instanceof HTMLInputElement&&c.name==="catalog-navbar-sticky"){k1("catalog-navbar-sticky",c.checked?"on":"off","on"),c.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",f7();return}if(!(!(c instanceof HTMLInputElement)||c.type!=="radio")){if(c.name==="catalog-navbar-position"){let s=c.value;k1("catalog-navbar-position",s,""),P7(s),f7();for(let[h,i]of D1)b2(h),i.setOverflow(v0()?!1:{}),i.sync();p4(!0);return}if(c.name==="catalog-style"){k1("catalog-style",c.value,"default"),e4(()=>{Jt.includes(c.value)?document.documentElement.dataset.style=c.value:delete document.documentElement.dataset.style,s4()});return}c.name==="catalog-mode"&&(k1("discord-libraries-mode",c.value,"device"),e4(D7))}});addEventListener("pageshow",()=>z2());document.addEventListener("click",a=>{if(!(a.target instanceof Element)||a.button!==0)return;if(a.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(a.preventDefault(),a.stopImmediatePropagation(),history.back());return}let s=a.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(s){if(a.preventDefault(),a.stopImmediatePropagation(),s==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:_1()?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(s==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:_1()?"auto":"smooth"})}}},{capture:!0});var R7=matchMedia("(max-width: 899px)"),$2=new WeakMap;function K2(a,c,s){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${c}`)??"null")}catch{return a}if(!Array.isArray(h))return a;let i=new Map(h.map((m,n)=>[m,n]));return a.sort((m,n)=>(i.get(s(m))??h.length)-(i.get(s(n))??h.length))}function Y2(a,c){return X2(`catalog-navbar-placement-${a}-${c}`,["auto","bar","more","hidden"],"auto")}function d4(a){for(let c of a.querySelectorAll("[data-navbar-section][data-navbar-key]")){let s=[...c.querySelectorAll(":scope > [data-catalog-destination]")],h=K2([...s],c.dataset.navbarKey??"",m=>m.dataset.catalogDestination??"");h.some((m,n)=>m!==s[n])&&c.append(...h);for(let m of h)c.dataset.navbarKey!=="catalog-presets"&&!(c.dataset.navbarKey==="catalog-links"&&m.dataset.navbarOverflow==="never")&&Y2(c.dataset.navbarKey??"",m.dataset.catalogDestination??"")==="hidden"&&m.remove();if(!["preferences","library-bar"].includes(c.dataset.navbarKey??""))continue;let i=c.cloneNode(!1);i.dataset.navbarKey+="-more",i.removeAttribute("data-phone-cap"),i.dataset.navbarMaxVisible="0";for(let m of h){let n=Y2(c.dataset.navbarKey??"",m.dataset.catalogDestination??"");n==="bar"&&(m.dataset.navbarOverflow="never"),n==="more"&&(m.dataset.navbarOverflow="auto",i.append(m))}i.childElementCount&&c.after(i)}}function la(a){let c=document.querySelector('[data-detail-content="settings-navbar"]'),s=c?.querySelector("[data-navbar-edit]"),h=c?.querySelector("[data-navbar-save]"),i=c?.querySelector("[data-navbar-exit]");if(!c||!s||!h||!i)return;let m=!1,n=r=>{m=r,c.toggleAttribute("data-navbar-editing",r),s.hidden=r,h.hidden=i.hidden=!r;for(let g of c.querySelectorAll("[data-navbar-drag-label]"))g.draggable=r;(r?h:s).focus()};s.addEventListener("click",()=>n(!0),{signal:a}),h.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-save-draft")),n(!1)},{signal:a}),i.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-discard-draft")),n(!1)},{signal:a});for(let r of document.querySelectorAll("[data-navbar-order-settings]")){let g=r.dataset.navbarOrderSettings??"",z=r.querySelector("ol"),u=r.querySelector("[data-navbar-order-status]");if(!z||!u)continue;let b=[...z.querySelectorAll("[data-navbar-order-item]")],w=H=>H.dataset.navbarOrderItem??"",M=K2([...b],g,w),C=()=>{z.append(...M),M.forEach((H,P)=>{H.querySelector('[data-navbar-move="-1"]').disabled=P===0,H.querySelector('[data-navbar-move="1"]').disabled=P===M.length-1})},p=()=>{for(let[H,P]of D1){let N=$2.get(H);if(!N||!N.querySelector(`[data-navbar-key="${CSS.escape(g)}"]`))continue;let U=N.cloneNode(!0);d4(U),b2(U),P.update(U,{key:O7})}};c.addEventListener("navbar-save-draft",()=>{k1(`catalog-navbar-order-${g}`,JSON.stringify(M.map(w)),JSON.stringify(b.map(w)));for(let H of b){let P=H.querySelector("[data-navbar-placement]");P&&k1(`catalog-navbar-placement-${g}-${w(H)}`,P.value,"auto")}p()},{signal:a}),c.addEventListener("navbar-discard-draft",()=>{M=K2([...b],g,w);for(let H of b){let P=H.querySelector("[data-navbar-placement]");P&&(P.value=Y2(g,w(H)))}C()},{signal:a});let k,F,B=(H,P)=>{F?.removeAttribute("data-navbar-drop-target");let N=H?.closest("[data-navbar-order-item], [data-navbar-drop]");if(F=N&&r.contains(N)?N:void 0,!F)return;let U=F.getBoundingClientRect();F.dataset.navbarDropTarget=F.hasAttribute("data-navbar-drop")?"zone":P<U.top+U.height/2?"before":"after"},j=()=>{r.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),B(null,0),k=void 0};a.addEventListener("abort",j,{once:!0}),r.addEventListener("dragstart",H=>{!m||!(H.target instanceof HTMLElement)||(k=H.target.closest("[data-navbar-order-item]")??void 0,k&&(H.dataTransfer?.setData("text/plain",w(k)),k.dataset.navbarDragging="mouse"))},{signal:a}),r.addEventListener("dragend",j,{signal:a}),r.addEventListener("dragover",H=>{k&&H.target instanceof Element&&H.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(H.preventDefault(),B(H.target,H.clientY))},{signal:a});let Z=(H,P,N)=>{let U=P.closest("[data-navbar-drop]"),A=P.closest("[data-navbar-order-item]");if(U&&r.contains(U)){let W=H.querySelector("[data-navbar-placement]");return W?(W.value=U.dataset.navbarDrop??"auto",W.dispatchEvent(new Event("change")),!0):!1}if(!A||A===H||!M.includes(A))return!1;M.splice(M.indexOf(H),1);let S=A.getBoundingClientRect();return M.splice(M.indexOf(A)+ +(N>S.top+S.height/2),0,H),C(),!0};r.addEventListener("drop",H=>{!k||!(H.target instanceof Element)||(Z(k,H.target,H.clientY)&&H.preventDefault(),j())},{signal:a});for(let H of b){let P=H.querySelector("[data-navbar-placement]");P&&(P.value=Y2(g,w(H)));let N;H.addEventListener("pointerdown",S=>{!m||S.pointerType!=="touch"||!S.isPrimary||!(S.target instanceof Element)||!S.target.closest('[draggable="true"]')||(N={id:S.pointerId,x:S.clientX,y:S.clientY},H.setPointerCapture(S.pointerId))},{signal:a});let U=H.querySelector("[data-navbar-drag-label]"),A=()=>{N=void 0,U?.style.removeProperty("translate"),j()};H.addEventListener("pointermove",S=>{if(!N||N.id!==S.pointerId)return;let W=S.clientX-N.x,f=S.clientY-N.y;!H.hasAttribute("data-navbar-dragging")&&Math.hypot(W,f)<8||(H.dataset.navbarDragging="touch",U&&(U.style.translate=`${W}px ${f}px`),B(document.elementFromPoint(S.clientX,S.clientY),S.clientY))},{signal:a}),H.addEventListener("pointerup",S=>{if(!N||N.id!==S.pointerId)return;let W=S.clientX-N.x,f=S.clientY-N.y;if(A(),Math.abs(f)>=30&&Math.abs(f)>Math.abs(W)){let O=document.elementFromPoint(S.clientX,S.clientY);O&&Z(H,O,S.clientY);return}!P?.querySelector('option[value="more"]')||Math.abs(W)<40||Math.abs(W)<1.5*Math.abs(f)||(P.value=W<0?"more":"bar",P.dispatchEvent(new Event("change")),u.textContent=W<0?"Moved to More.":"Moved to the bar.")},{signal:a}),H.addEventListener("pointercancel",A,{signal:a})}C(),r.addEventListener("click",H=>{if(!m||!(H.target instanceof Element))return;let P=H.target.closest("[data-navbar-move]"),N=P?.closest("[data-navbar-order-item]");if(P&&N){let U=M.indexOf(N),A=U+Number(P.dataset.navbarMove);if(U<0||A<0||A>=M.length)return;[M[U],M[A]]=[M[A],M[U]],u.textContent=`${N.querySelector("span")?.textContent} moved to position ${A+1}.`}else if(H.target.closest("[data-navbar-order-reset]")){M=[...b];for(let U of b){let A=U.querySelector("[data-navbar-placement]");A&&(A.value="auto")}u.textContent="Default order restored."}else return;C(),N&&(P?.disabled?N.querySelector("button:not(:disabled)"):P)?.focus()},{signal:a})}}function b2(a){let c=v0();for(let s of a.querySelectorAll("[data-phone-cap]"))R7.matches&&!c?s.dataset.navbarMaxVisible=s.dataset.phoneCap:delete s.dataset.navbarMaxVisible}R7.addEventListener("change",()=>{let a=g4();P7(a),z2();for(let[c,s]of D1)b2(c),s.sync()});var G0=document.documentElement.dataset.motion!=="off",$3={magnify:!1,animations:{reflow:G0,popovers:G0,tap:G0,badges:G0},lens:{pressScale:G0?1.04:1,dragScale:G0?1.08:1},contrast:{halo:!1,glow:!1},refractionSources:!1};function z4(a){for(let[c,s]of D1)c.isConnected||(s.destroy(),D1.delete(c));for(let c of a.querySelectorAll("[data-catalog-navbar]")){if(D1.has(c))continue;$2.set(c,c.cloneNode(!0)),d4(c);let s;if(c.hasAttribute("data-settings-nav"))s=G2(c,{layout:"row",...$3});else if(c.hasAttribute("data-filter-strip"))s=G2(c,{layout:"row",...$3,scrollCompact:l4(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),c.hidden=p2();else{let h=c.hasAttribute("data-navbar-rows"),i=c.hasAttribute("data-library-nav"),m=h&&p2();b2(c),s=G2(c,{layout:h?"rows":"row",...h?{maxRows:2}:{},...$3,scrollCompact:l4(),overflow:v0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(n,r)=>{n.hasAttribute("data-scroll-jump")&&(I7=performance.now(),r==="up"||r==="down"?j2(r==="down"):v0()?j2(!1):i4())},onAction:n=>{n.hasAttribute("data-scroll-jump")&&(v0()||scrollY>=innerHeight*.5?j2(!1):i4())},...h&&c.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:m?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:n=>{k1("catalog-bars",n?"collapsed":"open","open"),u4(n)}}:{}})}D1.set(c,s),q7(s)}W2(!0)}if(c0){let a=0;new ResizeObserver(()=>{let c=c0.offsetHeight;if(c<=0)return;let s=!!c0.querySelector(".lg-navbar--compact, .lg-navbar--compacting");c!==a&&(!s||a===0)&&(a=c,document.documentElement.style.setProperty("--catalog-navigation-space",`${c+20}px`))}).observe(c0)}var x7=!1;function ha(a){let c=document.querySelector("[data-scroll-jump]");if(!c||x7||!matchMedia("(any-pointer: coarse)").matches)return;let s,h,i=()=>{window.clearTimeout(m),window.clearTimeout(h),s?.remove()},m=window.setTimeout(()=>{let n=c.getBoundingClientRect();if(n.top<0||n.bottom>innerHeight||document.hidden)return;x7=!0;let r=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];v0()||r.push("Swipe sideways to show or hide the extra row."),s=document.createElement("p"),s.className="catalog-swipe-tip",s.setAttribute("role","tooltip"),s.textContent=r[Math.floor(Math.random()*r.length)],document.body.append(s);let g=s.offsetWidth,z=s.offsetHeight;s.style.left=`${Math.max(12,Math.min(n.right-g,innerWidth-g-12))}px`,s.style.top=`${n.top>z+12?n.top-z-8:n.bottom+8}px`,h=window.setTimeout(i,3200)},2e3+Math.random()*2500);c.addEventListener("pointerdown",i,{once:!0,signal:a}),a.addEventListener("abort",i,{once:!0})}var U2,o4,G7="catalog-banner-tones",m2=null,J2=[],r4=new Set,v2,n4=0;function b4(){if(m2)return m2;try{m2=JSON.parse(localStorage.getItem(G7)||"{}")||{}}catch{m2={}}return m2}function ia(a,c){let s=b4();s[a]=c;let h=Object.keys(s);for(let i of h.slice(0,Math.max(0,h.length-600)))delete s[i];try{localStorage.setItem(G7,JSON.stringify(s))}catch{}}async function oa(a){let c=await fetch(`${m0}/banner/${encodeURIComponent(a)}`,{credentials:"same-origin"});if(!c.ok)return null;let s=URL.createObjectURL(await c.blob());try{let h=new Image;h.decoding="async",h.src=s,await h.decode();let i=document.createElement("canvas");i.width=i.height=40;let m=i.getContext("2d",{willReadFrequently:!0});if(!m)return null;m.drawImage(h,0,0,40,40);let n=m.getImageData(0,0,40,40).data,r=0,g=0;for(let z=0;z<n.length;z+=4){let u=n[z+3]/255;r+=u*(.2126*n[z]+.7152*n[z+1]+.0722*n[z+2])/255,g+=u}return g<n.length/4*.15?"dark":r/g>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(s)}}async function ra(){n4+=1;try{for(let a=J2.shift();a;a=J2.shift()){let c=a.dataset.bannerId,s=a.dataset.bannerSrc;if(!s)continue;let h=c&&a.isConnected?await oa(c).catch(()=>null):null;if(r4.delete(s),!!h){ia(s,h);for(let i of document.querySelectorAll(".banner-frame[data-banner-src]"))i.dataset.bannerSrc===s&&(i.dataset.tone=h)}}}finally{n4-=1}}function L7(a){let c=a.dataset.bannerSrc;if(!(!c||r4.has(c)||b4()[c]))for(r4.add(c),J2.push(a);n4<3&&J2.length;)ra()}function t4(a){let c=a.dataset.theme==="dark"||!a.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,s=b4();v2?.disconnect(),c&&a.dataset.cardBannerTheme!=="off"&&"IntersectionObserver"in window&&(v2??(v2=new IntersectionObserver(h=>{for(let i of h)!i.isIntersecting||!i.target.isConnected||(v2?.unobserve(i.target),L7(i.target))},{rootMargin:"100px 0px"})));for(let h of document.querySelectorAll(".banner-frame[data-banner-src]")){let i=h.dataset.bannerSrc;if(s[i]){h.dataset.tone=s[i];continue}!c||a.dataset.cardBannerTheme==="off"||(v2?v2.observe(h):L7(h))}}function m4(a,c){let s=a.querySelector("[data-feature-sheet-body]"),h=a.querySelector("#feature-sheet-title"),i=document.getElementById(`feature-sheet-content-${c.dataset.featureSheetOpen}`);return!s||!h||!(i instanceof HTMLTemplateElement)?null:(a.dataset.featureSheetCurrent=c.dataset.featureSheetOpen,h.textContent=c.querySelector(".feature-adoption-chart__name")?.textContent??c.textContent?.trim()??"",history.replaceState(history.state,"",c.href),s.replaceChildren(i.content.cloneNode(!0)),a0(s),s)}function j7(a){let c=document.querySelector("[data-feature-sheet]");if(!c||c.open)return;let s=m4(c,a);s&&(c.showModal(),s.scrollTop=0,c.addEventListener("close",()=>{c.open||(s.replaceChildren(),c.isConnected&&c.dataset.featureSheetListUrl&&history.replaceState(history.state,"",c.dataset.featureSheetListUrl))},{once:!0}))}function na(a){let c=document.querySelector("[data-feature-sheet]"),s=c?.querySelector("[data-feature-sheet-grabber]");if(!c||!s)return;let h=.56,i=.29,m=.95,n=document.documentElement,r=y=>Math.min(m,Math.max(i,y)),z=n2(h,y=>{c.style.setProperty("--feature-sheet-height",`${y*100}dvh`),c.toggleAttribute("data-feature-sheet-full",y>=m);let q=Math.round(y*100);s.setAttribute("aria-valuenow",String(q)),s.setAttribute("aria-valuetext",`${q}% of the screen`);let X=Math.max(0,(y-h)/(m-h));n.style.setProperty("--feature-sheet-lift",X.toFixed(4))},{precision:.001}),u=z7(),b=0,w=h,M=1,C=!1,p,k=()=>{if(!p){if(_1()){c.close();return}z.stop(),c.dataset.closing="",n.style.setProperty("--feature-sheet-lift","0"),p=c.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:240,easing:"cubic-bezier(.4, 0, .8, .25)",fill:"both"}),p.onfinish=()=>c.close()}};c.addEventListener("cancel",y=>{y.preventDefault(),k()},{signal:a}),c.addEventListener("click",y=>{y.target!==c&&!(y.target instanceof Element&&y.target.closest("[data-dialog-close]"))||(y.stopPropagation(),k())},{signal:a}),s.addEventListener("pointerdown",y=>{y.button!==0||!y.isPrimary||p||(z.stop(),w=z.value,M=innerHeight,b=y.clientY,C=!1,u.reset(),u.add(b),s.setPointerCapture(y.pointerId))},{signal:a}),s.addEventListener("pointermove",y=>{if(!s.hasPointerCapture(y.pointerId))return;let q=y.clientY-b;Math.abs(q)>4&&(C=!0),u.add(y.clientY),C&&z.set(r(w-q/M))},{signal:a}),s.addEventListener("pointerup",y=>{if(!s.hasPointerCapture(y.pointerId))return;let q=y.clientY-b;u.add(y.clientY),q>35&&u.velocity()>750&&k()},{signal:a}),s.addEventListener("keydown",y=>{if(y.key!=="ArrowUp"&&y.key!=="ArrowDown")return;y.preventDefault();let q=y.key==="ArrowUp"?.06:-.06;z.to(r(z.target+q))},{signal:a});let F=[...document.querySelectorAll(".feature-card__title[data-feature-sheet-open]")],B=c.querySelector("[data-feature-sheet-body]"),j=c.querySelector("[data-feature-sheet-page]"),Z=j?.querySelector("header"),H=c.querySelector("[data-feature-sheet-peek]");if(!B||!j||!Z||!H)return;let P=[],N=()=>!p&&!P.length&&c.hasAttribute("data-feature-sheet-full"),U=y=>{let q=F.findIndex(X=>X.dataset.featureSheetOpen===c.dataset.featureSheetCurrent);return q<0?void 0:F[q+y]},A=y=>{if(!N())return!1;let q=U(y);return!q||!m4(c,q)?!1:(B.scrollTop=0,_1()||B.firstElementChild?.animate([{opacity:.35,transform:`translateX(${y*36}px)`},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"}),!0)},S,W,f=0,O=0,o1=()=>{for(let y of P)y.cancel();P=[],S=void 0,W=void 0,f=0,j.style.removeProperty("transform"),H.style.removeProperty("transform"),H.hidden=!0,H.replaceChildren()},Y=(y,q)=>{y.style.transform=`translateX(${q}px)`},x=y=>{if(S=void 0,!f){o1();return}let q=y?W:void 0,X=()=>{q&&c.open&&!p&&(m4(c,q),B.scrollTop=0),o1()};if(_1()){X();return}let r1=q?Math.sign(f)*j.clientWidth:0,H1=(n1,y1,g1)=>n1.animate([{transform:`translateX(${y1}px)`},{transform:`translateX(${g1}px)`}],{duration:210,easing:"cubic-bezier(.2, .75, .3, 1)",fill:"both"});P=[H1(j,f,r1),H1(H,f+O,r1+O)],P[0].onfinish=X},D="pre, table, video, [data-media-view], button, summary, [data-feature-sheet-grabber]";c.addEventListener("touchstart",y=>{if(S=void 0,!N()||y.touches.length!==1||!(y.target instanceof Element)||y.target.closest(D))return;let q=y.touches[0];S={id:q.identifier,x:q.clientX,y:q.clientY,horizontal:!1}},{signal:a,passive:!0}),c.addEventListener("touchmove",y=>{if(!S||!N())return;let q=[...y.touches].find(g1=>g1.identifier===S?.id);if(!q||y.touches.length!==1){o1();return}let X=q.clientX-S.x,r1=q.clientY-S.y;if(!S.horizontal){if(Math.max(Math.abs(X),Math.abs(r1))<8)return;if(Math.abs(X)<=Math.abs(r1)*1.5){S=void 0;return}S.horizontal=!0}y.cancelable&&y.preventDefault();let H1=X<0?1:-1,n1=U(H1);if(n1!==W&&(W=n1,H.hidden=!0,n1)){let g1=document.getElementById(`feature-sheet-content-${n1.dataset.featureSheetOpen}`);if(g1 instanceof HTMLTemplateElement){let R=Z.cloneNode(!0),e1=R.querySelector("h2");e1&&(e1.removeAttribute("id"),e1.removeAttribute("aria-live"),e1.textContent=n1.textContent),R.querySelector("[autofocus]")?.removeAttribute("autofocus");let l1=document.createElement("div");l1.className="feature-sheet__body",l1.append(g1.content.cloneNode(!0)),H.replaceChildren(R,l1),a0(H),H.hidden=!1}}let y1=j.clientWidth;f=n1?Math.sign(X)*Math.min(Math.abs(X),y1):X*.18,O=H1*y1,Y(j,f),Y(H,f+O)},{signal:a,passive:!1}),c.addEventListener("touchend",y=>{!S||![...y.changedTouches].some(q=>q.identifier===S?.id)||(S.horizontal&&y.cancelable&&y.preventDefault(),x(!!W&&Math.abs(f)>=55))},{signal:a}),c.addEventListener("touchcancel",()=>{S&&x(!1)},{signal:a,passive:!0}),c.addEventListener("keydown",y=>{y.key!=="ArrowLeft"&&y.key!=="ArrowRight"||y.target instanceof Element&&y.target.closest("video, pre, table")||A(y.key==="ArrowRight"?1:-1)&&y.preventDefault()},{signal:a}),c.addEventListener("close",()=>{o1(),p?.cancel(),p=void 0,delete c.dataset.closing,z.set(h),n.style.removeProperty("--feature-sheet-lift")},{signal:a}),a.addEventListener("abort",()=>{o1(),p?.cancel(),z.stop(),n.style.removeProperty("--feature-sheet-lift")},{once:!0});let I=document.querySelector("[data-feature-sheet-initial]");I&&j7(I)}function N7(a){let c=a.querySelector("[data-support-server-card]"),s=c?.dataset.supportServerCard;!c||!s||(delete c.dataset.supportServerCard,fetch(s).then(async h=>{if(h.status===204)c.remove();else if(h.ok){let i=await h.text();if(!c.isConnected)return;let m=document.createElement("template");m.innerHTML=i,a0(m.content),c.replaceWith(m.content)}}).catch(()=>{}))}function N2(){U2?.();let a=new AbortController;U2=()=>a.abort();let c=x=>document.cookie.split(";").some(D=>D.trim()===`catalog-health-${x}=off`);for(let x of document.querySelectorAll("[data-health-signal]")){let D=x.dataset.healthSignal??"";x.checked=!c(D),x.addEventListener("change",()=>{document.cookie=`catalog-health-${D}=off; Max-Age=${x.checked?0:31536e3}; Path=/; SameSite=Lax; Secure`},{signal:a.signal})}let s=document.querySelector("[data-health-view-url]")?.dataset.healthViewUrl;if(s&&!c("views")){let x=`catalog-health-view:${s}`,D=new Date().toISOString().slice(0,10);try{sessionStorage.getItem(x)!==D&&(sessionStorage.setItem(x,D),fetch(s,{method:"POST",keepalive:!0}).then(I=>{I.ok||sessionStorage.removeItem(x)}).catch(()=>sessionStorage.removeItem(x)))}catch{}}let h=document.querySelector("[data-feedback-rating]"),i=h?.querySelector('input[type="range"]'),m=h?.querySelector("[data-feedback-rating-value]");if(h&&i&&m){let x=h.querySelectorAll("[data-preview-star]"),D=()=>{let y=i.valueAsNumber;x.forEach((q,X)=>{q.dataset.fill=y>=X+1?"full":y>=X+.5?"half":"empty"}),m.textContent=`${y} / 5`,i.setAttribute("aria-valuetext",`${y} out of 5 stars`)};D(),i.addEventListener("input",D,{signal:a.signal});let I=y=>{let q=i.getBoundingClientRect(),X=(y.clientX-q.left)/q.width,r1=Math.min(10,Math.max(1,Math.ceil(X*10)));i.valueAsNumber=r1/2,D()};i.addEventListener("pointerdown",y=>{!y.isPrimary||y.button!==0||(y.preventDefault(),i.focus({preventScroll:!0}),i.setPointerCapture(y.pointerId),I(y))},{signal:a.signal}),i.addEventListener("pointermove",y=>{i.hasPointerCapture(y.pointerId)&&I(y)},{signal:a.signal})}let n=document.querySelector("[data-feedback-confirmation]"),r=n?.querySelector("[data-confirmation-title]"),g=n?.querySelector("[data-confirmation-copy]"),z=n?.querySelector("[data-confirmation-identity]"),u=n?.querySelector("[data-confirmation-accept]");if(n&&r&&g&&z&&u){let x;n.addEventListener("close",()=>{let D=x;x=void 0;let I=D?.querySelector('input[name="confirm"]');D&&I&&n.returnValue==="yes"&&(I.value="yes",D.requestSubmit(),I.value="")},{signal:a.signal});for(let D of document.querySelectorAll("[data-feedback-action]")){let I=D.querySelector('button[type="submit"]'),y=D.querySelector('input[name="confirm"]');if(!I||!y)continue;let q=D.querySelector("textarea"),X=D.dataset.feedbackAction==="edit",r1=D.querySelector('input[name="rating"]'),H1=r1?.value,n1=q?.defaultValue,y1=D.querySelector("[data-feedback-validation]"),g1=()=>{let R=q?.value.trim()??"",e1=!!(q&&R&&r5(R));I.disabled=!!(q&&(!R||R.length>2e3||e1||X&&R===n1&&r1?.value===H1)),y1&&(y1.textContent=e1?"Please remove profanity before posting.":"")};g1(),q?.addEventListener("input",g1,{signal:a.signal}),r1?.addEventListener("input",g1,{signal:a.signal}),D.addEventListener("submit",R=>{if(I.disabled){R.preventDefault();return}if(y.value==="yes"){I.disabled=!0,D.setAttribute("aria-busy","true");return}R.preventDefault();let e1=D.dataset.feedbackAction==="clear-samples",l1=e1||D.dataset.feedbackAction==="delete";r.textContent=e1?"Remove sample reviews?":l1?"Delete your review?":X?"Save your edit?":"Publish your review?",g.textContent=e1?"This removes the generated reviews and their votes from this library.":l1?"Your review will be removed from Shelf.":X?"You can edit this review once. You can still delete it after saving.":"Your avatar, display name, username and Discord ID will be visible to people who can view Shelf.",z.hidden=l1||X,u.textContent=e1?"Remove samples":l1?"Delete review":X?"Save edit":"Publish review",u.classList.toggle("feedback-confirmation__danger",l1),x=D,n.returnValue="cancel",n.showModal()},{signal:a.signal})}}n5(a.signal),g5(a.signal);let b=document.querySelector("[data-review-setting]");if(b){let x=document.documentElement;b.checked=x.dataset.catalogReviews!=="off",b.addEventListener("change",()=>{let D=b.checked?"on":"off";k1("catalog-reviews",D,"on"),x.dataset.catalogReviews=D},{signal:a.signal})}let w=document.querySelector("[data-review-filters]");if(w){let x=w.querySelectorAll("[data-review-filter]"),D=document.querySelectorAll("[data-review-list]"),I=document.querySelector("[data-all-reviews]");w.hidden=!1;for(let y of x)y.addEventListener("click",()=>{for(let q of x)q.setAttribute("aria-pressed",String(q===y));for(let q of D)q.hidden=q.dataset.reviewList!==y.dataset.reviewFilter;if(I){let q=new URL(I.href);y.dataset.reviewFilter==="popular"?q.searchParams.set("review_sort","popular"):q.searchParams.delete("review_sort"),I.href=q.href}},{signal:a.signal})}let M=document.querySelector("[data-surprise-notice], [data-feedback-notice]");if(M){let x=new URL(location.href);x.searchParams.delete(M.hasAttribute("data-feedback-notice")?"feedback_result":"surprise"),history.replaceState(history.state,"",x);let D=M.querySelector("[data-dismiss-surprise], [data-dismiss-notice]"),I=!1,y=()=>{if(I)return;if(I=!0,_1()){M.remove();return}M.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>M.remove(),()=>M.remove())};D&&(D.hidden=!1,D.addEventListener("click",y,{signal:a.signal}));let q=window.setTimeout(()=>{M.matches(":focus-within")||y()},9e3);a.signal.addEventListener("abort",()=>window.clearTimeout(q),{once:!0})}let C=D1.size?document.querySelector("main")??document:document;a0(C),N7(C),na(a.signal),z4(document),ha(a.signal),la(a.signal),z2(),_7(),Kt(),Yt();let p=document.getElementById("catalog-filters"),k=document.getElementById("open-catalog-filters"),F=document.getElementById("close-catalog-filters"),B=document.querySelector("[data-catalog-controls]");if(p&&k instanceof HTMLButtonElement&&F instanceof HTMLButtonElement&&B){p.setAttribute("role","dialog"),p.setAttribute("aria-modal","true"),document.documentElement.dataset.filterDialog="";let x=()=>p.style.setProperty("--filters-top",`${Math.round(B.getBoundingClientRect().bottom)}px`),D=[k,...document.querySelectorAll("[data-open-filters]")],I=()=>{for(let s1 of D)s1.setAttribute("aria-expanded",String(!p.hidden))},y=[],q=k,X=document.documentElement,r1=0,H1=s1=>{q=s1;for(let t1=p;t1.parentElement&&t1!==document.body;t1=t1.parentElement)for(let h1 of t1.parentElement.children)!(h1 instanceof HTMLElement)||h1===t1||h1.inert||h1.matches(".filter-backdrop, script")||(h1.inert=!0,y.push(h1));r1=window.scrollY,X.style.setProperty("--catalog-filters-scroll-top",`-${r1}px`),X.setAttribute("data-catalog-filters-open",""),x(),p.hidden=!1,I();let Z1=p.querySelector("#catalog-filter-title");Z1&&(Z1.tabIndex=-1,Z1.focus({preventScroll:!0}))},n1=(s1=!0)=>{if(!p.hidden){p.hidden=!0,X.removeAttribute("data-catalog-filters-open"),X.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:r1,behavior:"instant"}),I();for(let Z1 of y.splice(0))Z1.inert=!1;s1&&q.focus({preventScroll:!0})}};o4=()=>n1(!1),a.signal.addEventListener("abort",()=>{n1(!1),o4=void 0},{once:!0});let y1=s1=>p.hidden?H1(s1):n1();p.hidden=!0,I();let g1=-1/0;C7(k,s1=>{s1!==-1||!p.hidden||(g1=performance.now(),H1(k))},{signal:a.signal});let R=p.querySelector("[data-filter-swipe-handle]");R&&C7(R,s1=>{s1===1&&n1()},{signal:a.signal}),k.addEventListener("click",s1=>{(s1.detail===0||performance.now()-g1>400)&&y1(k)},{signal:a.signal});for(let s1 of D.slice(1))s1.addEventListener("click",()=>y1(s1),{signal:a.signal});F.addEventListener("click",()=>n1(),{signal:a.signal}),document.addEventListener("keydown",s1=>{if(!p.hidden){if(s1.key==="Escape")s1.preventDefault(),n1();else if(s1.key==="Tab"){let Z1=[...p.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(S1=>S1.getClientRects().length&&(!(S1 instanceof HTMLInputElement)||S1.type!=="radio"||S1.checked)),t1=Z1[0],h1=Z1[Z1.length-1],d1=document.activeElement;t1&&h1&&(s1.shiftKey&&(d1===t1||!(d1 instanceof HTMLElement&&Z1.includes(d1)))||!s1.shiftKey&&d1===h1)&&(s1.preventDefault(),(s1.shiftKey?h1:t1).focus())}}},{signal:a.signal}),document.addEventListener("pointerdown",s1=>{p.hidden||!(s1.target instanceof Element)||s1.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||n1()},{signal:a.signal});let e1=()=>{p.hidden||requestAnimationFrame(x)};addEventListener("scroll",e1,{passive:!0,signal:a.signal}),addEventListener("resize",e1,{signal:a.signal});let l1=new ResizeObserver(e1);l1.observe(B),a.signal.addEventListener("abort",()=>l1.disconnect())}let j=B?.querySelector("[data-filter-count]");if(B&&j){let x=B.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;j.textContent=String(x),j.hidden=x===0,k?.setAttribute("aria-label",x?`Filters, ${x} active`:"Filters")}let Z=document.querySelector("#catalog-search-input"),H=document.getElementById("catalog-suggestions");if(Z&&H){let x=new URL(location.href);x.searchParams.set("autocomplete","1");let D,I,y,q=[],X=-1;Z.setAttribute("role","combobox"),Z.setAttribute("aria-autocomplete","list"),Z.setAttribute("aria-controls",H.id),Z.setAttribute("aria-expanded","false");let r1=()=>{H.hidden=!0,X=-1,Z.setAttribute("aria-expanded","false"),Z.removeAttribute("aria-activedescendant")},H1=t1=>{X=(t1+q.length)%q.length,q.forEach((d1,S1)=>d1.parentElement?.setAttribute("aria-selected",String(S1===X)));let h1=q[X].parentElement;h1&&(Z.setAttribute("aria-activedescendant",h1.id),h1.scrollIntoView({block:"nearest"}))},n1=t1=>{if(!t1.length)return r1();H.replaceChildren(),q=t1.map((h1,d1)=>{let S1=document.createElement("li");S1.id=`catalog-option-${d1}`,S1.setAttribute("role","option"),S1.setAttribute("aria-selected","false");let z1=document.createElement("a");z1.href=h1.href,z1.className="button",z1.tabIndex=-1;let g0=document.createElement("span");g0.className="suggestion-avatar",g0.setAttribute("aria-hidden","true");let j0=document.createElement("span");if(j0.dataset.icon="github",g0.append(j0),h1.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let E1=document.createElement("img");E1.alt="",E1.decoding="async",E1.referrerPolicy="no-referrer",E1.addEventListener("error",()=>E1.remove(),{once:!0}),E1.src=h1.avatar,g0.append(E1)}let f0=document.createElement("span");f0.className="suggestion-text";let u0=document.createElement("span");u0.className="suggestion-heading";let N0=document.createElement("strong");if(N0.textContent=h1.name,u0.append(N0),h1.lang){let E1=document.createElement("span");E1.className="language-pill suggestion-language",E1.textContent=h1.lang;let U1=Q3(h1.lang);U1&&E1.style.setProperty("--language-color",U1),u0.append(E1)}for(let[E1,U1]of[["fork","Fork"],["addon","Add-on"]]){if(!h1[E1])continue;let B0=document.createElement("span");B0.className=`kind-badge kind-badge--${E1}`,B0.textContent=U1,u0.append(B0)}let O0=document.createElement("small");return O0.textContent=h1.repo,f0.append(u0,O0),z1.append(g0,f0),S1.append(z1),H.append(S1),z1}),X=-1,a0(H),H.hidden=!1,Z.setAttribute("aria-expanded","true"),Z.removeAttribute("aria-activedescendant")},y1=()=>{clearTimeout(y),y=void 0,I?.abort(),I=void 0},g1=async t1=>{y=void 0;let h1=new AbortController;I=h1,x.searchParams.set("q",t1);try{let d1=await fetch(x,{signal:h1.signal});if(!d1.ok)return;let S1=await d1.json();if(h1.signal.aborted)return;D={query:t1,matches:S1},n1(S1)}catch{}finally{I===h1&&(I=void 0)}},R=(t1=0)=>{y1(),r1();let h1=Z.value.trim();if(!(h1.length<2)){if(D?.query===h1){n1(D.matches);return}t1?y=window.setTimeout(()=>{g1(h1)},t1):g1(h1)}},e1=()=>{y1(),r1()},l1={signal:a.signal},s1=Z.closest(".catalog-search"),Z1=t1=>{t1.target instanceof Node&&!s1?.contains(t1.target)&&e1()};a.signal.addEventListener("abort",y1,{once:!0}),Z.addEventListener("input",t1=>{t1 instanceof InputEvent&&t1.isComposing?e1():R(90)},l1),Z.addEventListener("focus",()=>{H.hidden&&y===void 0&&!I&&R()},l1),document.addEventListener("click",Z1,{...l1,capture:!0}),document.addEventListener("touchmove",Z1,{...l1,passive:!0}),document.addEventListener("wheel",t1=>{!t1.ctrlKey&&(t1.deltaX||t1.deltaY)&&Z1(t1)},{...l1,passive:!0}),H.addEventListener("mousedown",t1=>t1.preventDefault(),l1),Z.addEventListener("keydown",t1=>{if(t1.key==="ArrowDown"||t1.key==="ArrowUp"){if(H.hidden&&y===void 0&&!I&&R(),H.hidden||!q.length)return;t1.preventDefault(),H1(t1.key==="ArrowDown"?X+1:X<0?q.length-1:X-1)}else t1.key==="Enter"&&!H.hidden&&X>=0&&(t1.preventDefault(),q[X].click(),r1())},l1),H.addEventListener("click",t1=>{t1.target instanceof Element&&t1.target.closest("a")&&e1()},l1)}for(let x of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let D=x.dataset.healthSetting?`health-${x.dataset.healthSetting}`:`card-${x.dataset.cardSetting}`,I=`catalog-${D}`,y=`data-${D}`,q=x.dataset.healthDefault??x.dataset.cardDefault??"on";try{x.checked=(localStorage.getItem(I)??q)==="on"}catch{}x.addEventListener("change",()=>{let X=x.checked?"on":"off";k1(I,X,q),X===q?document.documentElement.removeAttribute(y):document.documentElement.setAttribute(y,X),D==="card-banner"&&(Y(),t4(P)),D==="card-banner-theme"&&t4(P)},{signal:a.signal})}let P=document.documentElement,N=document.querySelector("[data-news-teaser-toggle]");if(N){let x=()=>{let D=P.dataset.newsTeaser==="collapsed";N.setAttribute("aria-expanded",String(!D));let I=D?"Expand recent releases":"Collapse recent releases";N.setAttribute("aria-label",I),N.title=I};x(),N.addEventListener("click",()=>{let I=P.dataset.newsTeaser==="collapsed"?"on":"collapsed";k1("catalog-news-teaser",I,"on"),I==="collapsed"?P.dataset.newsTeaser="collapsed":delete P.dataset.newsTeaser,x()},{signal:a.signal})}let U=document.querySelector("[data-news-teaser-hide]");U&&U.addEventListener("click",()=>{k1("catalog-news-teaser","off","on"),P.dataset.newsTeaser="off"},{signal:a.signal});let A=document.querySelector("#catalog-news-teaser-show");if(A){try{A.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}A.addEventListener("change",()=>{A.checked?(k1("catalog-news-teaser","on","on"),delete P.dataset.newsTeaser):(k1("catalog-news-teaser","off","on"),P.dataset.newsTeaser="off")},{signal:a.signal})}let S=document.querySelector("#catalog-card-review-style");S&&(S.value=P.dataset.cardReviewStyle??"compact",S.addEventListener("change",()=>{let x=S.value;k1("catalog-card-review-style",x,"compact"),x==="compact"?delete P.dataset.cardReviewStyle:P.dataset.cardReviewStyle=x},{signal:a.signal}));let W=document.querySelector("#catalog-health-score-style");W&&(W.value=P.dataset.healthScoreStyle==="minimal"?"minimal":"round",W.addEventListener("change",()=>{let x=W.value;k1("catalog-health-score-style",x,"round"),x==="minimal"?P.dataset.healthScoreStyle=x:delete P.dataset.healthScoreStyle},{signal:a.signal}));let f=document.querySelector("#catalog-banner-size");f&&(f.value=P.dataset.bannerSize??"medium",f.addEventListener("change",()=>{let x=f.value;k1("catalog-banner-size",x,"medium"),x==="medium"?delete P.dataset.bannerSize:P.dataset.bannerSize=x},{signal:a.signal}));let O=document.querySelector("[data-card-preview-toggle]");if(O){let x=()=>O.setAttribute("aria-expanded",String(P.dataset.cardPreview!=="collapsed"));x(),O.addEventListener("click",()=>{let D=P.dataset.cardPreview!=="collapsed";D?P.dataset.cardPreview="collapsed":delete P.dataset.cardPreview,k1("catalog-card-preview",D?"collapsed":"open","open"),x()},{signal:a.signal})}let o1=()=>{let x=document.getElementById("banner-theme-setting");if(!x)return!1;let D=document.querySelector(".card-preview"),I=D&&getComputedStyle(D).position==="sticky"?D.getBoundingClientRect().height:0,y=innerHeight-I,q=x.getBoundingClientRect();return scrollTo({top:scrollY+q.top-I-Math.max(16,(y-q.height)/2),behavior:_1()?"auto":"smooth"}),x.classList.remove("setting-row--highlight"),x.offsetWidth,x.classList.add("setting-row--highlight"),x.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>o1(),60),document.addEventListener("click",x=>{x.target instanceof Element&&x.target.closest(".banner-adapted")&&(x.preventDefault(),x.stopPropagation(),o1()||location.assign(`${m0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:a.signal});let Y=()=>{if(!(P.dataset.cardBanner==="off"||"saveData"in P.dataset))for(let x of document.querySelectorAll("template[data-card-banner]")){let D=x.content.firstElementChild?.cloneNode(!0),I=D instanceof HTMLElement?D.querySelector("img"):null;!(D instanceof HTMLElement)||!I||(I.addEventListener("error",()=>D.remove(),{once:!0}),x.replaceWith(D))}};Y(),t4(P);for(let x of document.querySelectorAll(".repo-avatar")){let D=()=>{x.hidden=!0,x.parentElement?.classList.remove("has-avatar")};x.addEventListener("error",D,{once:!0}),x.complete&&!x.naturalWidth&&D()}}var O7=a=>a.dataset.catalogDestination??a.getAttribute("aria-label")??void 0;function H7(a,c,s=!1){if(!c0)return;let h=c0.querySelector(a),i=c.querySelector(`.catalog-floating-navigation ${a}`),m=h?D1.get(h):void 0;if(h&&i&&m&&h.hasAttribute("data-navbar-rows")===i.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===i.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===i.hasAttribute("data-navbar-collapsible")){a0(i),$2.set(h,i.cloneNode(!0)),d4(i),b2(i);let r=i.querySelector("[data-scroll-top]");r&&(r.hidden=!h4),m.update(i,{key:O7});return}h&&(m?.destroy(),D1.delete(h),h.remove()),i&&(s?c0.prepend(i):c0.append(i),a0(i),z4(c0))}function A7(a){H7("[data-filter-strip]",a,!0),H7("[data-catalog-navbar]:not([data-filter-strip])",a),u4(p2())}var E0,y7,W7=new Map,g2=new URL(location.href),m0=(document.body.dataset.catalogBase??"/discord/libraries").replace(/\/+$/,""),ma=a=>{let c=a.replace(/\/+$/,"")||"/";return c!==m0&&!c.startsWith(`${m0}/`)?!1:!c.startsWith(`${m0}/assets/`)&&c!==`${m0}/summary.json`},va=new Set(["q","language","sort","direction","kind","fork","status","license","feature","resources","activity","custom_activity","min_stars","parent","dependency","upstream","health","min_health","view","group","group_view","p","size","preview","tabsearch","within"]),n0=new Map,O2=a=>(a.pathname.replace(/\/+$/,"")||"/")===(m0||"/");function d2(a){if(!(a.origin!==location.origin||!O2(a))){for(let c of a.searchParams.keys())if(!va.has(c))return;return(m0||"/")+a.search}}function K7(a,c,s){let h=d2(a);if(!(!h||!c.querySelector("main.catalog-home")||c.body.hasAttribute("data-catalog-busy"))){if(n0.delete(h),n0.size>=3){let i=[...n0.keys()].find(m=>m!==(m0||"/"));i&&n0.delete(i)}n0.set(h,{html:s,expires:performance.now()+6e4,cookies:document.cookie})}}document.addEventListener("visibilitychange",()=>{document.hidden&&n0.clear()});document.addEventListener("submit",a=>{a.target instanceof HTMLFormElement&&a.target.method==="post"&&n0.clear()},{capture:!0});function ga(a,c){let s=d2(a),h={top:c};if(s&&c>0)for(let i of document.querySelectorAll(".library-card .card-title")){let m=i.getBoundingClientRect();if(m.bottom>0&&m.top<innerHeight){h.card={href:i.href,offset:m.top};break}}W7.set(s??a.href,h)}function V7(a){let c=a.card,s=c&&Array.from(document.querySelectorAll(".library-card .card-title")).find(i=>i.href===c.href);if(!c||!s){scrollTo({top:a.top,behavior:"instant"});return}let h=()=>{let i=s.getBoundingClientRect().top-c.offset;Math.abs(i)>=1&&scrollTo({top:scrollY+i,behavior:"instant"})};h(),requestAnimationFrame(()=>requestAnimationFrame(()=>{s.isConnected&&h()}))}function Y7(a){return new DOMParser().parseFromString(a,"text/html")}async function ua(a){let c=[...a.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(n=>n.getAttribute("href")).filter(n=>!!n),s=new Set(c),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],i=new Set(h.map(n=>n.getAttribute("href")??"")),m=[];for(let n of c){if(i.has(n))continue;let r=document.createElement("link");r.rel="stylesheet",r.href=n,r.setAttribute("data-page-style",""),m.push(new Promise(g=>{r.addEventListener("load",()=>g(),{once:!0}),r.addEventListener("error",()=>g(),{once:!0})})),document.head.append(r)}return m.length&&await Promise.all(m),()=>{for(let n of h){let r=n.getAttribute("href")??"";s.has(r)||n.remove()}}}var pa=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],k7=a=>{let c=(a.dataset.detailContent??"").split("-").pop()??"";return pa.indexOf(["pulls","commits","stars","changes"].includes(c)?"issues":c)};function da(a,c){let s=k7(a),h=k7(c);_1()||(c.style.setProperty("--tab-shift",s<0||h<0||s===h?"0px":h>s?"18px":"-18px"),c.classList.add("catalog-tab-in"),c.addEventListener("animationend",()=>c.classList.remove("catalog-tab-in"),{once:!0})),a.replaceWith(c)}function U7(a){let c=a.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),s=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";c&&s.includes(c)&&localStorage.setItem(h,c);let i=localStorage.getItem(h);if(!i||!s.includes(i))return;for(let m of a.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let n=new URL(m.getAttribute("href")??"",location.href),r=n.pathname.match(/^(.*\/library\/(?:\d+|[^/]+\/[^/]+))(?:\/[^/]+)?$/);r?n.pathname=`${r[1]}/${i}`:n.searchParams.set("tab",i),m.setAttribute("href",n.pathname+n.search+n.hash)}}catch{}}function J7(a){let c=document.querySelector("main"),s=a.querySelector("main");if(!c||!s)return!1;U7(a);let h=c.querySelector("[data-detail-content]"),i=s.querySelector("[data-detail-content]"),m=!!(h&&i&&h.dataset.detailContent===i.dataset.detailContent),n=c.querySelector(".library-page[data-library]"),r=s.querySelector(".library-page[data-library]");if(!m&&h&&i&&n&&r&&n.dataset.library===r.dataset.library)return da(h,i),document.title=a.title,A7(a),N2(),W2(!0),!0;if(m&&h&&i){c4()||i.classList.add("catalog-swapped"),h.replaceWith(i),c.querySelector("[data-scan-status]")?.remove();let g=s.querySelector("[data-scan-status]");g&&i.before(g),i.dataset.detailContent?.startsWith("settings")||i.querySelector("#review-list, [data-review-prompt]")?N2():(a0(i),N7(i),_7(i),z4(i))}else U2?.(),U2=void 0,c4()||s.classList.add("catalog-swapped"),c.replaceWith(s),N2();return document.title=a.title,document.body.toggleAttribute("data-catalog-busy",a.body.hasAttribute("data-catalog-busy")),A7(a),C4(),z2(),W2(!0),m}function w4(){clearTimeout(y7),document.body.hasAttribute("data-catalog-busy")&&(y7=window.setTimeout(za,2500))}async function za(){let a=location.href;try{let c=await fetch(a,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(c.ok&&location.href===a&&!E0){let s=Y7(await c.text());!s.body.hasAttribute("data-catalog-busy")&&location.href===a&&!E0&&J7(s)}}catch{}finally{w4()}}function Z7(a){let c=a?document.getElementById(decodeURIComponent(a.slice(1))):null;if(!c)return!1;let s=c.closest("details");return s&&(s.open=!0),c.scrollIntoView(),!0}async function M4(a,c,s){o4?.();let h=scrollY;ga(g2,h),E0?.abort();let i=new AbortController;E0=i;let m=document.querySelector("main");m?.setAttribute("aria-busy","true");try{let n=c==="pop"||!O2(new URL(location.href)),r=!s&&n?d2(a):void 0,g=r?n0.get(r):void 0,z=g&&g.expires>performance.now()&&g.cookies===document.cookie,u=a,b;if(z)b=g.html;else{let B=await fetch(a,{method:s?"POST":"GET",body:s,signal:i.signal,cache:"no-store"});if(!B.ok)throw new Error("Shelf request failed.");u=new URL(B.url),b=await B.text()}if(i.signal.aborted)return;let w=Y7(b);if(!w.querySelector("main")||!w.querySelector(".catalog-floating-navigation"))throw new Error("Shelf response was incomplete.");!z&&!s&&K7(u,w,b);let M=await ua(w);if(i.signal.aborted)return;let C=sa()&&O2(g2)&&O2(a)?h:null;c==="push"&&(u=new URL(u),u.hash=a.hash,u.href!==location.href&&history.pushState({catalogVisit:!0},"",u));let p=()=>{let B=J7(w);M(),g2=new URL(location.href);let j=d2(g2),Z=W7.get(j??g2.href);if(c==="pop")Z?V7(Z):Z7(location.hash)||scrollTo({top:0,behavior:"instant"});else if(!Z7(location.hash)&&!s)if(C!==null){scrollTo({top:C,behavior:"instant"});let H=document.querySelector("[data-catalog-announcement]"),P=document.querySelector("#results > p")?.textContent?.trim();H&&P&&(H.textContent=P)}else if(B){let H=document.querySelector("[data-detail-content]");H&&H.getBoundingClientRect().top<0&&H.scrollIntoView({block:"start"})}else if(j&&Z?.top)V7(Z);else{scrollTo({top:0,behavior:"instant"});let H=document.querySelector("main h1");H?.setAttribute("tabindex","-1"),H?.focus({preventScroll:!0})}},k=document.querySelector(".library-page[data-library]")?.dataset.library,F=k!==void 0&&k===w.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,F||z)p();else{let B=c0?.querySelector(".site-navbar"),j=B&&b7($2.get(B)??B),Z=w.querySelector(".catalog-floating-navigation .site-navbar"),H=Z&&b7(Z);j&&H&&j[0]===H[0]&&j[1]!==H[1]&&(document.documentElement.dataset.navDirection=H[1]>j[1]?"forward":"back"),await e4(p)}}catch{if(!i.signal.aborted)if(!s)location.assign(a);else{let n=document.createElement("p");n.className="status",n.setAttribute("role","alert"),n.textContent="Could not start the GitHub refresh. Try again in a moment.",m?.prepend(n)}}finally{E0===i&&(E0=void 0,m?.removeAttribute("aria-busy"),w4())}}document.addEventListener("click",a=>{let c=a.target instanceof Element?a.target:null;if(!c)return;let s=c.closest("[data-widget-embed]");if(s){let r=s.dataset.widgetEmbed,g=s.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(r&&g){let z=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&E7.matches,u=document.createElement("iframe");u.src=`https://discord.com/widget?id=${encodeURIComponent(r)}&theme=${z?"dark":"light"}`,u.title="Discord server widget",u.width="100%",u.height="420",u.setAttribute("allowtransparency","true"),u.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),g.replaceChildren(u),g.hidden=!1,s.remove()}return}let h=c.closest("[data-media-view]");if(h){a.preventDefault(),a.stopPropagation();let r=document.querySelector("[data-media-lightbox]");if(r&&!r.open){let g=h.dataset.mediaGroup,z=g?[...document.querySelectorAll(`[data-media-view][data-media-group="${CSS.escape(g)}"]`)]:[h],u=Math.max(0,z.indexOf(h)),b=1,w=0,M=0,C=null,p=0,k=0,F=0,B=0,j=r.querySelector("[data-lightbox-stage]"),Z=r.querySelector("[data-lightbox-img]"),H=r.querySelector("[data-lightbox-caption]"),P=r.querySelector("[data-lightbox-count]"),N=r.querySelector("[data-lightbox-open]"),U=r.querySelector('[data-lightbox-step="-1"]'),A=r.querySelector('[data-lightbox-step="1"]'),S=r.querySelector('[data-lightbox-zoom="out"]'),W=r.querySelector('[data-lightbox-zoom="in"]'),f=r.querySelector('[data-lightbox-zoom="reset"]'),O=r.querySelector('[data-lightbox-zoom="reset-btn"]'),o1=(R=!1)=>{if(b<=1)w=0,M=0;else if(j&&Z){let e1=Math.max(0,(Z.offsetWidth*b-j.clientWidth)/2+40),l1=Math.max(0,(Z.offsetHeight*b-j.clientHeight)/2+40);w=Math.min(e1,Math.max(-e1,w)),M=Math.min(l1,Math.max(-l1,M))}Z&&(Z.dataset.animate=R?"1":"",Z.style.transform=b===1&&w===0&&M===0?"":`translate3d(${w}px, ${M}px, 0) scale(${b})`,Z.dataset.zoomed=b>1?"1":""),f&&(f.textContent=`${Math.round(b*100)}%`),S&&(S.disabled=b<=1),W&&(W.disabled=b>=4),O&&(O.disabled=b===1&&w===0&&M===0)},Y=(R,e1=!1)=>{b=Math.min(4,Math.max(1,Math.round(R*4)/4)),o1(e1)},x=(R=!1)=>{b=1,w=0,M=0,o1(R)},D=z.map(R=>{let e1=new Image;return e1.decoding="async",e1.src=R.dataset.mediaSrc||"",e1}),I=0,y=R=>{u=(R+z.length)%z.length;let e1=z[u],l1=e1.dataset.mediaSrc||"",s1=e1.dataset.mediaAlt||"",Z1=e1.dataset.mediaCaption||s1;H&&(H.textContent=Z1),N&&(N.href=l1);let t1=z.length>1;if(P&&(P.textContent=`${u+1} / ${z.length}`,P.hidden=!t1),U&&(U.hidden=!t1),A&&(A.hidden=!t1),x(!1),Z){let h1=++I;if(Z.alt=s1,Z.getAttribute("src")!==l1){Z.dataset.loading="1";let d1=()=>{h1===I&&(Z.dataset.loading="")};Z.addEventListener("load",d1,{once:!0}),Z.addEventListener("error",d1,{once:!0}),Z.src=l1,Z.complete&&Z.naturalWidth>0&&d1()}}},q=R=>{let e1=R.target instanceof Element?R.target.closest("[data-lightbox-step]"):null;if(e1){R.preventDefault(),R.stopPropagation(),y(u+Number(e1.dataset.lightboxStep||0));return}let l1=R.target instanceof Element?R.target.closest("[data-lightbox-zoom]"):null;if(!l1)return;R.preventDefault(),R.stopPropagation();let s1=l1.dataset.lightboxZoom;s1==="in"?Y(b+.5,!0):s1==="out"?Y(b-.5,!0):x(!0)},X=R=>{R.key==="+"||R.key==="="?(R.preventDefault(),Y(b+.5,!0)):R.key==="-"||R.key==="_"?(R.preventDefault(),Y(b-.5,!0)):R.key==="0"?(R.preventDefault(),x(!0)):z.length>1&&R.key==="ArrowLeft"?(R.preventDefault(),y(u-1)):z.length>1&&R.key==="ArrowRight"&&(R.preventDefault(),y(u+1))},r1=R=>{R.preventDefault(),Y(b+(R.deltaY<0?.25:-.25),!1)},H1=()=>{b>1?x(!0):Y(2,!0)},n1=R=>{b<=1||R.button!==0||!Z||(C=R.pointerId,p=R.clientX,k=R.clientY,F=w,B=M,Z.dataset.dragging="1",Z.setPointerCapture(R.pointerId))},y1=R=>{C===R.pointerId&&(w=F+(R.clientX-p),M=B+(R.clientY-k),o1(!1))},g1=R=>{C===R.pointerId&&(C=null,Z&&(Z.dataset.dragging="",Z.hasPointerCapture(R.pointerId)&&Z.releasePointerCapture(R.pointerId)))};r.addEventListener("click",q),r.addEventListener("keydown",X),j?.addEventListener("wheel",r1,{passive:!1}),Z?.addEventListener("dblclick",H1),Z?.addEventListener("pointerdown",n1),Z?.addEventListener("pointermove",y1),Z?.addEventListener("pointerup",g1),Z?.addEventListener("pointercancel",g1),r.addEventListener("close",()=>{r.removeEventListener("click",q),r.removeEventListener("keydown",X),j?.removeEventListener("wheel",r1),Z?.removeEventListener("dblclick",H1),Z?.removeEventListener("pointerdown",n1),Z?.removeEventListener("pointermove",y1),Z?.removeEventListener("pointerup",g1),Z?.removeEventListener("pointercancel",g1)},{once:!0}),y(u),r.showModal()}return}let i=c.closest("[data-feature-sheet-open]");if(i&&a.button===0&&!a.metaKey&&!a.ctrlKey&&!a.altKey&&!a.shiftKey){a.preventDefault(),j7(i);return}let m=c.closest("[data-dialog-open]");if(m){let r=m.dataset.dialogOpen,g=r?document.getElementById(r):null;g instanceof HTMLDialogElement&&(g.addEventListener("close",()=>{for(let z of g.querySelectorAll("video"))z.pause()},{once:!0}),g.showModal());return}let n=c.closest("[data-dialog-close]");if(n){let r=n.closest("dialog");r instanceof HTMLDialogElement&&r.close();return}c instanceof HTMLDialogElement&&(c.classList.contains("feature-dialog")||c.classList.contains("media-lightbox"))&&c.close()});document.addEventListener("keydown",a=>{if(a.key!=="Enter"&&a.key!==" ")return;let c=a.target instanceof HTMLElement?a.target.closest("[data-media-view]"):null;!c||c.tagName==="BUTTON"||c.tagName==="A"||(a.preventDefault(),c.click())});document.addEventListener("click",a=>{if(a.defaultPrevented||a.button!==0||a.metaKey||a.ctrlKey||a.altKey||a.shiftKey)return;let c=a.target instanceof Element?a.target.closest("a[href]"):null;if(!c||c.target||c.hasAttribute("download"))return;let s=new URL(c.href);s.origin!==location.origin||!ma(s.pathname)||s.pathname===location.pathname&&s.search===location.search&&s.hash||(a.preventDefault(),s.href!==location.href&&M4(s,"push"))});document.addEventListener("change",a=>{let c=a.target;c instanceof HTMLSelectElement&&c.hasAttribute("data-submit-on-change")&&c.form?.requestSubmit()});var a4=0;function F7(a,c=!1){let s=document.querySelector("[data-favorite-notice]");if(!s)return;if(clearTimeout(a4),s.textContent=a,c&&s.dataset.favoritesUrl){let i=document.createElement("a");i.href=s.dataset.favoritesUrl,i.textContent="See all Favorites",s.append(" ",i)}let h=()=>{s.matches(":focus-within, :hover")?a4=window.setTimeout(h,1e3):s.textContent=""};a4=window.setTimeout(h,c?5500:3200)}document.addEventListener("submit",async a=>{let c=a.target,s=a.submitter;if(!(c instanceof HTMLFormElement)||!c.matches(".favorite-form")||!(s instanceof HTMLButtonElement))return;a.preventDefault();let h=new URLSearchParams;for(let[n,r]of new FormData(c,s))typeof r=="string"&&h.set(n,r);h.set("response","json");let i=c.getAttribute("action");if(!i)return;let m=[...document.querySelectorAll(".favorite-toggle")].filter(n=>n.form?.getAttribute("action")===i);m.forEach(n=>{n.disabled=!0});try{let n=await fetch(i,{method:"POST",body:h}),r=await n.json();if(n.status===401&&r.sign_in){location.assign(r.sign_in);return}if(!n.ok||typeof r.saved!="boolean")throw new Error("Favorite update failed");n0.clear();let g=r.saved,z=g?"Remove from favorites":"Add to favorites";for(let u of m){u.value=g?"remove":"save",u.toggleAttribute("data-favorited",g),u.title=z,u.setAttribute("aria-label",`${z}: ${u.form?.dataset.favoriteName}`);let b=u.querySelector("[data-favorite-label]");b&&(b.textContent=z),_1()||u.querySelector("svg")?.animate([{transform:"scale(1)"},{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:230,easing:"ease-out"})}if(!g&&h.get("return_to")==="favorites"){let u=c.closest(".library-card"),b=u?.parentElement;u?.remove();let w=document.querySelector("[data-favorites-empty]");w&&!b?.querySelector(".library-card")&&(w.hidden=!1)}F7(g?"Added to favorites":"Removed from favorites",!0)}catch{F7("Could not update favorites. Try again.")}finally{m.forEach(n=>{n.disabled=!1})}});document.addEventListener("submit",a=>{let c=a.target;if(!(c instanceof HTMLFormElement))return;let s=a.submitter instanceof HTMLButtonElement?a.submitter.value:"",h=c.method==="post"&&["discover","refresh-all","refresh-features","refresh"].includes(s);if(c.id!=="catalog-query"&&!c.hasAttribute("data-catalog-quick-filter")&&!h||(a.preventDefault(),h&&(E0||document.body.hasAttribute("data-catalog-busy"))))return;let i=new URLSearchParams;for(let[n,r]of new FormData(c,a.submitter))typeof r=="string"&&i.append(n,r);let m=new URL(c.getAttribute("action")||location.href,location.href);h||(m.search=i.toString()),M4(m,"push",h?i:void 0)});history.scrollRestoration="manual";window.addEventListener("popstate",()=>{M4(new URL(location.href),"pop")});var S7=new URL(location.href);d2(S7)&&K7(S7,document,document.documentElement.outerHTML);U7(document);N2();w4();function ba(a,c){let s=a.getBoundingClientRect(),h=c.offsetWidth,i=Math.min(Math.max(8,s.left+s.width/2-h/2),innerWidth-h-8),m=s.bottom+12+c.offsetHeight<=innerHeight;c.style.left=`${i}px`,c.style.top=`${m?s.bottom+12:Math.max(8,s.top-12-c.offsetHeight)}px`,c.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,s.left+s.width/2-i),h-16)}px`),c.dataset.side=m?"below":"above"}function f4(a){for(let c of document.querySelectorAll(".health-peek:popover-open"))a instanceof Node&&(c.contains(a)||document.querySelector(`[popovertarget="${c.id}"]`)?.contains(a))||c.hidePopover()}document.addEventListener("pointerdown",a=>f4(a.target),!0);addEventListener("scroll",()=>f4(),{passive:!0,capture:!0});addEventListener("resize",()=>f4());document.addEventListener("toggle",a=>{let c=a.target;if(!(c instanceof HTMLElement)||!c.classList.contains("health-peek")||!c.matches(":popover-open"))return;let s=document.querySelector(`[popovertarget="${c.id}"]`);s&&ba(s,c)},!0);var Q7=matchMedia("(hover: hover) and (pointer: fine)"),Q2=0;document.addEventListener("pointerover",a=>{if(!Q7.matches)return;let c=a.target.closest("[data-health-peek]");c&&(clearTimeout(Q2),Q2=window.setTimeout(()=>{let s=document.getElementById(c.getAttribute("popovertarget")??"");s&&!s.matches(":popover-open")&&s.showPopover()},250))});document.addEventListener("pointerout",a=>{if(!Q7.matches)return;let c=a.target.closest("[data-health-peek], .health-peek"),s=a.relatedTarget?.closest("[data-health-peek], .health-peek");!c||s||(clearTimeout(Q2),Q2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function wa(a=document){let c=a.querySelector("[data-whats-new-tour]");if(!c||c.dataset.bound)return;c.dataset.bound="1";let s=c.dataset.latest??"",h=c.querySelector("[data-tour-slides]"),i=c.querySelector("[data-tour-count]"),m=c.querySelector('[data-tour-step="-1"]'),n=c.querySelector('[data-tour-step="1"]'),r=h.children.length,g=0,z=0,u=null,b=()=>Math.min(r-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),w=()=>{for(let[F,B]of Array.from(h.children).entries())B instanceof HTMLElement&&(F!==g&&B.contains(document.activeElement)&&h.focus({preventScroll:!0}),B.inert=F!==g);i.textContent=`${g+1} of ${r}`,m.disabled=g===0,n.textContent=g===r-1?n.dataset.doneLabel:n.dataset.nextLabel},M=()=>{k1("catalog-whats-new-seen",s,""),c.close(),document.documentElement.removeAttribute("data-tour-showing"),u?.isConnected&&u!==document.body&&u.focus({preventScroll:!0})},C=F=>{let B=g+F;if(B>=r)return M();g=Math.max(0,B),w(),z=Date.now(),h.scrollTo({left:g*h.clientWidth,behavior:_1()?"auto":"smooth"})},p=0;h.addEventListener("scroll",()=>{clearTimeout(p),p=window.setTimeout(()=>{Date.now()-z<700||(g=b(),c.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),w())},120)},{passive:!0}),m.addEventListener("click",()=>C(-1)),n.addEventListener("click",()=>C(1));for(let F of c.querySelectorAll("[data-tour-close], [data-tour-done]"))F.addEventListener("click",M);c.addEventListener("keydown",F=>{F.altKey||F.ctrlKey||F.metaKey||F.key!=="ArrowRight"&&F.key!=="ArrowLeft"||(F.preventDefault(),C(F.key==="ArrowRight"?1:-1))}),c.addEventListener("cancel",F=>{F.preventDefault(),M()});let k=()=>{c.open||typeof c.showModal!="function"||(u=document.activeElement instanceof HTMLElement?document.activeElement:null,a0(c),c.showModal(),document.documentElement.setAttribute("data-tour-showing",""),g=0,h.scrollTo({left:0}),w(),c.querySelector(".wn-tour__x")?.focus({preventScroll:!0}))};c.addEventListener("tour:open",k)}var u2;async function C4(a=!1){let c=document.querySelector("[data-tour-source]");if(!(!c||!a&&!c.hasAttribute("data-autoshow"))){if(!a){if("saveData"in document.documentElement.dataset||document.documentElement.dataset.motion==="off")return;try{if(localStorage.getItem("catalog-whats-new-seen")===c.dataset.latest)return}catch{return}}if(u2)return u2;u2=(async()=>{try{let s=document.querySelector("[data-whats-new-tour]"),h=c.dataset.tourStyle;if(!h)return;let i=new Promise((m,n)=>{if([...document.styleSheets].some(g=>g.href===new URL(h,location.href).href)){m();return}let r=document.createElement("link");r.rel="stylesheet",r.href=h,r.addEventListener("load",()=>m(),{once:!0}),r.addEventListener("error",()=>{r.remove(),n()},{once:!0}),document.head.append(r)});if(s?.dataset.latest!==c.dataset.latest){let m=c.dataset.tourSource;if(!m)return;let[n]=await Promise.all([fetch(m),i]);if(!n.ok||!c.isConnected)return;let r=document.createElement("template");r.innerHTML=await n.text();let g=r.content.querySelector("[data-whats-new-tour]");if(!g||!c.isConnected)return;s?.remove(),document.body.append(g),s=g}else await i;if(!c.isConnected)return;wa(),s?.dispatchEvent(new Event("tour:open"))}catch{}})();try{await u2}finally{u2=void 0}}}C4();document.addEventListener("click",a=>{a.target instanceof Element&&a.target.closest("[data-tour-open]")&&C4(!0)});

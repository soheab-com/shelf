var z8=new Set(["asshole","assholes","bastard","bastards","bitch","bitches","bitching","bullshit","cunt","cunts","fuck","fucked","fucker","fuckers","fucking","fucks","motherfucker","motherfuckers","motherfucking","shit","shits","shitting","shitty"]);function j4(a){return(a.normalize("NFKC").replace(/\p{Cf}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).some(h=>z8.has(h))}function N4(a){for(let M of document.querySelectorAll("[data-review-text]"))M.addEventListener("click",()=>{let{reviewEndpoint:f,reviewLibrary:w,reviewAuthor:g}=M.dataset;if(!f||!w||!g)return;let z=new URLSearchParams({action:"read",kind:"review",library:w,author:g});fetch(f,{method:"POST",body:z,keepalive:!0}).catch(()=>{})},{signal:a});let c=document.getElementById("review-list");if(!c)return;let s=document.querySelector("[data-review-vote-notice]"),h=s?.querySelector("[data-review-vote-title]"),i=s?.querySelector("[data-review-vote-copy]");if(s&&h&&i){let M,f=()=>{window.clearTimeout(M),s.hidden=!0};s.querySelector("[data-dismiss-review-vote]")?.addEventListener("click",f,{signal:a}),a.addEventListener("abort",f,{once:!0});for(let w of c.querySelectorAll("[data-review-vote-hint]"))w.addEventListener("click",()=>{f();let g=w.dataset.reviewVoteHint==="own";s.hidden=!1,h.textContent=g?"That\u2019s your review":"Sign in to vote",i.textContent=g?"You can vote on other people\u2019s reviews.":"Use your Discord account to like or dislike a review.",M=window.setTimeout(f,4500)},{signal:a})}let n=Array.from(c.querySelectorAll("[data-review-row]")),r=[...n].sort((M,f)=>(f.dataset.reviewPosted??"").localeCompare(M.dataset.reviewPosted??"")||M.id.localeCompare(f.id)),m=document.querySelectorAll("[data-review-order]"),u=document.querySelector("[data-review-vote-error]"),p=new URL(location.href).searchParams.get("review_sort")==="popular"?"popular":"latest";function b(){let M=p==="latest"?r:[...r].sort((f,w)=>Number(w.dataset.reviewLikes)-Number(f.dataset.reviewLikes)||Number(f.dataset.reviewDislikes)-Number(w.dataset.reviewDislikes));for(let[f,w]of M.entries()){let g=c?.children[f];if(g!==w){let z=w.contains(document.activeElement)?document.activeElement:null;c?.insertBefore(w,g??null),z instanceof HTMLElement&&z.focus({preventScroll:!0})}}}for(let M of m)M.addEventListener("click",f=>{if(!(f.button!==0||f.ctrlKey||f.metaKey||f.shiftKey||f.altKey)){f.preventDefault(),f.stopPropagation(),p=M.dataset.reviewOrder==="popular"?"popular":"latest";for(let w of m)w===M?w.setAttribute("aria-current","true"):w.removeAttribute("aria-current");history.replaceState(history.state,"",M.href),b()}},{signal:a});for(let M of n){let E=function(){let F=w.likes+ +(g===1)-+(w.value===1),K=w.dislikes+ +(g===-1)-+(w.value===-1);M.dataset.reviewLikes=String(F),M.dataset.reviewDislikes=String(K);for(let q of f.querySelectorAll('button[name="vote"]')){let L=q.value==="1",J=L?F:K;q.setAttribute("aria-pressed",String(Number(q.value)===g)),q.setAttribute("aria-label",`${L?"Like":"Dislike"} review (${J})`);let $=q.querySelector("[data-vote-count]");$&&($.textContent=String(J))}p==="popular"&&b()},f=M.querySelector("[data-review-vote]");if(!f)continue;let w={likes:Number(M.dataset.reviewLikes),dislikes:Number(M.dataset.reviewDislikes),value:Number(f.dataset.reviewVote)},g=w.value,z=!1;async function D(F){if(!z){z=!0;try{for(;g!==w.value;){let K=new FormData(F);K.set("vote",String(g));let q=await fetch(F.getAttribute("action")??location.href,{method:"POST",body:K,headers:{Accept:"application/json"},redirect:"error"});if(!q.ok)throw new Error("Vote failed");w=await q.json(),a.aborted||E()}}catch{g=w.value,a.aborted||(E(),u&&(u.textContent="Your vote couldn\u2019t be saved. Try again.",u.hidden=!1))}finally{z=!1}}}f.addEventListener("submit",F=>{if(!(F.submitter instanceof HTMLButtonElement))return;F.preventDefault();let K=Number(F.submitter.value);g=g===K?0:K,u&&(u.hidden=!0),E(),D(f)},{signal:a})}}function y3(a){try{return localStorage.getItem(a)}catch{return null}}function O4(a,c){try{localStorage.setItem(a,c)}catch{}}function W4(a,c,s=""){let h=document.body.dataset.catalogBase;if(!h)return;let i=`${h}/review/events`,n=new URLSearchParams({event:a,kind:c,library:s});navigator.sendBeacon?.(i,n)||fetch(i,{method:"POST",body:n,keepalive:!0}).catch(()=>{})}function K4(a){for(let E of document.querySelectorAll("[data-review-embeds]"))E.addEventListener("click",()=>W4("embeds_clicked","site"),{signal:a});let c=document.querySelector("[data-review-prompt]");if(!c||window.top!==window.self)return;let s=c.querySelector(".site-review-invite"),h=s.querySelector("[data-review-open]"),i=c.querySelector("dialog"),n=c.dataset.reviewPrompt??"site",r=E=>W4(E,n,c.dataset.reviewLibrary),m=new URLSearchParams(location.search).get("review-preview"),u=c.hasAttribute("data-review-preview-enabled")&&(n==="repository"?m==="repository":m==="card"||m==="split"),p=`catalog-review-${n}-off`,b="catalog-review-last-shown",M=()=>y3(p)||n==="repository"&&document.documentElement.dataset.catalogReviews==="off",f=null,w;function g(){s.contains(document.activeElement)&&f&&f!==document.body&&f.focus({preventScroll:!0}),s.hidden=!0}if(s.querySelector("[data-review-dismiss]")?.addEventListener("click",()=>{r("dismissed"),g()},{signal:a}),s.querySelector("[data-review-opt-out]")?.addEventListener("click",()=>{O4(p,"1"),r("opted_out"),g()},{signal:a}),window.addEventListener("storage",E=>{E.key===p&&E.newValue&&g()},{signal:a}),i?(h.addEventListener("click",E=>{E.metaKey||E.ctrlKey||E.altKey||E.shiftKey||typeof i.showModal=="function"&&(E.preventDefault(),i.showModal(),r("opened"))},{signal:a}),i.querySelector("[data-review-close]")?.addEventListener("click",()=>i.close(),{signal:a}),i.addEventListener("close",()=>{r("closed"),s.hidden||h.focus({preventScroll:!0})},{signal:a})):h.addEventListener("click",()=>r("repository_clicked"),{signal:a}),!s.hidden||M()||!u&&(Date.now()-Number(y3(b))<6048e5||Math.random()>=.15))return;function z(){if(!(!c?.isConnected||M()||!u&&Date.now()-Number(y3(b))<6048e5)){if(document.visibilityState!=="visible"||[...document.querySelectorAll('dialog:modal, [role="dialog"]:not(dialog)[aria-modal="true"]')].some(E=>E.getClientRects().length>0)||document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')){w=window.setTimeout(z,4e3);return}f=document.activeElement instanceof HTMLElement?document.activeElement:null,s.hidden=!1,r("shown"),c.querySelector("[data-review-announcement]").textContent=h.textContent,u||O4(b,String(Date.now()))}}w=window.setTimeout(z,u?250:22e3),a.addEventListener("abort",()=>window.clearTimeout(w),{once:!0})}function T3(a,c){let h=(typeof a.source=="function"?a.source:()=>a.source)()??window,i=Math.max(1,a.threshold??16),n=new AbortController,r=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let b=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,b.scrollHeight-innerHeight))},m=!1,u=r(),p=0;return h.addEventListener("scroll",()=>{p||(p=requestAnimationFrame(()=>{p=0;let b=r();if(m){if(u=Math.max(u,b),u-b<i&&b>0)return;m=!1}else{if(u=Math.min(u,b),b-u<i)return;m=!0}u=b,c(m)}))},{passive:!0,signal:n.signal}),()=>{n.abort(),cancelAnimationFrame(p)}}function b8(a,c){let s=a.getBoundingClientRect(),h=s.width*s.height,i=0,n=0,r=!1;if(!h)return{tone:"light",busy:!1};for(let m of c){let u=(m.getAttribute("data-navbar-backdrop")??"").split(/\s+/),p=m.getBoundingClientRect(),b=Math.min(p.right,s.right)-Math.max(p.left,s.left),M=Math.min(p.bottom,s.bottom)-Math.max(p.top,s.top);if(b<=0||M<=0)continue;let f=b*M/h;u.includes("dark")&&(i+=f),u.includes("light")&&(n+=f),u.includes("busy")&&f>.18&&(r=!0)}return{tone:i>=.5&&i>n?"dark":"light",busy:r}}function w8(a,c,s){let h,i,n,r={tone:"light",busy:!1},m=null,u,p=0;function b(){let g=i?.adaptiveTint,z=typeof g=="object"?g.busy??34:34,E=g&&r.busy?Math.min(h??60,z):h;E!==m&&(m=E,a.classList.toggle("lg-navbar--custom-tint",E!==void 0),a.classList.toggle("lg-navbar--clear",E===100),s?.setTransparency(E),E===void 0?a.style.removeProperty("--lg-nav-tint"):a.style.setProperty("--lg-nav-tint",String(1-E/100)))}function M(){let g=i?.regions??"[data-navbar-backdrop]";return typeof g=="string"?document.querySelectorAll(g):g()}function f(){if(!i&&!n){a.hasAttribute("data-lg-navbar-backdrop")&&a.removeAttribute("data-lg-navbar-backdrop"),a.classList.remove("lg-navbar--busy"),r={tone:"light",busy:!1},b();return}let g=i?b8(a,M()):{tone:"light",busy:!1};r={tone:n?.tone??g.tone,busy:n?.busy??g.busy},a.getAttribute("data-lg-navbar-backdrop")!==r.tone&&a.setAttribute("data-lg-navbar-backdrop",r.tone),a.classList.toggle("lg-navbar--busy",r.busy),b()}function w(){p||(p=c.frame(()=>{p=0,f()}))}return{setTransparency(g){if(g!==void 0&&(!Number.isFinite(g)||g<0||g>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=g,b()},setContrast(g){if(i=g===!0?{}:g||void 0,a.classList.toggle("lg-navbar--no-halo",i?.halo===!1),a.classList.toggle("lg-navbar--no-glow",i?.glow===!1),u?.abort(),u=void 0,i){u=new AbortController;let z={passive:!0,capture:!0,signal:u.signal};addEventListener("scroll",w,z),addEventListener("resize",w,z)}f()},setBackdrop(g){n=g&&(g.tone!==void 0||g.busy!==void 0)?{...g}:void 0,f()},update:f,destroy(){u?.abort()}}}var M8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,e2=new Set,Y4=!1;function f8(a){e2.add(a),!(Y4||typeof document>"u")&&(Y4=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let c of[...e2])c()}))}function K1(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/s)**2,m=4*Math.PI*h/s,u=a,p=0,b=a,M=0,f=0,w=()=>{cancelAnimationFrame(M),g()},g=()=>{e2.delete(w),u=b,p=0,M=0,c(u),n?.(u)},z=E=>{let D=Math.min((E-f)/1e3,.1);f=E;let F=Math.max(4,Math.ceil(D*240));for(let K=0;K<F;K++){let q=D/F;p+=(-r*(u-b)-m*p)*q,u+=p*q}if(Math.abs(p)<i*10&&Math.abs(u-b)<i){g();return}c(u),M=requestAnimationFrame(z)};return{to(E,D){if(b=E,M8()){cancelAnimationFrame(M),g();return}D!==void 0&&(p=D),M||(f=performance.now(),M=requestAnimationFrame(z),f8(w))},set(E){e2.delete(w),cancelAnimationFrame(M),M=0,u=b=E,p=0,c(u)},stop(){e2.delete(w),cancelAnimationFrame(M),M=0,p=0},get value(){return u},get target(){return b},get moving(){return M!==0}}}var C8=.55;function U4(a,c,s=C8){if(c<=0||a===0)return 0;let h=(1-1/(s*Math.abs(a)/c+1))*c;return a<0?-h:h}function J4(a,c,s,h){return a>s?s+U4(a-s,h):a<c?c-U4(c-a,h):a}var x8=0;function L8(a){let c=new Map;function s(i,n,r,m){if(!a()){m?.();return}let u=K1(n,p=>{i.style.scale=String(Math.max(0,p))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{i.style.removeProperty("scale"),m?.()}});u.set(n),u.to(r)}function h(i,n){let r=c.get(i),m=n&&!("count"in n&&n.count<=0)?n:null;if(r&&(r.text.remove(),r.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",r.describedBy),c.delete(i),!m)){let f=r.badge;s(f,1,0,()=>f.remove())}if(!m)return;let u=r?.badge??document.createElement("span"),p=u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"");u.className="lg-navbar__badge",u.setAttribute("aria-hidden","true"),delete u.dataset.tone;let b=document.createElement("span");if(b.className="lg-navbar__sr",b.id=`lg-navbar-badge-${++x8}`,"count"in m){let f=m.max??99;u.dataset.kind="count",u.textContent=m.count>f?`${f}+`:String(m.count),b.textContent=m.label??`${m.count} new`}else"dot"in m?(u.dataset.kind="dot",u.textContent="",b.textContent=m.label??"New"):(u.dataset.kind="status",u.dataset.tone=m.status,u.textContent="",b.textContent=m.label);let M=i.getAttribute("aria-describedby");r||i.append(u),i.append(b),i.setAttribute("aria-describedby",[M,b.id].filter(Boolean).join(" ")),c.set(i,{badge:u,text:b,describedBy:M}),r?p!==u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"")&&s(u,1.35,1):s(u,0,1)}return{entries:c,set:h,forget:i=>{c.delete(i)},destroy(){for(let[i,n]of c)n.badge.remove(),n.text.remove(),n.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",n.describedBy);c.clear()}}}var $4=":scope > button, :scope > a[href]",B3="data-navbar-context",H8="M5 12h.01M12 12h.01M19 12h.01",A8="M12 5h.01M12 12h.01M12 19h.01",Z2=":scope > [data-navbar-section]",X1=a=>[...a.querySelectorAll($4)],k3=a=>a.hasAttribute("data-navbar-action"),Z3=a=>!a.closest("[data-navbar-no-swipe]"),f1=a=>!a.hidden&&!(a instanceof HTMLButtonElement&&a.disabled)&&!a.closest("[inert]")&&a.getClientRects().length>0&&!(a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")),h0=a=>{let c=Number(a.getAttribute("data-navbar-row"));return Number.isFinite(c)&&c>0?c:void 0},I1=a=>parseFloat(a)||0;function D3(a){let c="http://www.w3.org/2000/svg",s=document.createElementNS(c,"svg");for(let[i,n]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))s.setAttribute(i,n);s.setAttribute("data-navbar-icon","");let h=document.createElementNS(c,"path");return h.setAttribute("d",a),s.append(h),s}function Q4(a){if(a)return a===!0?{style:"menu"}:typeof a=="string"?{style:a}:a}function V8(a,c,s){let h;function i(r,m={}){h&&n(!1),s.closePopovers();let u=a.contains(document.activeElement),p=m.placement??"replace",b=p instanceof HTMLElement?p:void 0;if(b&&(!a.contains(b)||b===a))throw new Error("The placement must be a section or item of this navbar.");let M=b!==void 0&&!b.hasAttribute("data-navbar-section"),f=r.map(D=>({node:D,className:D.className,style:D.getAttribute("style")})),w;if(m.back){let D=m.back===!0?{}:m.back;w=document.createElement("button"),w.type="button",w.className="lg-navbar__back";for(let q of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])w.setAttribute(q,q==="data-navbar-overflow"?"never":"");let F=D.icon?D.icon.cloneNode(!0):D3("M15 5l-7 7 7 7");F.setAttribute("data-navbar-icon",""),F.setAttribute("aria-hidden","true");let K=document.createElement("span");K.setAttribute("data-navbar-label",""),K.textContent=D.label??"Back",w.append(F,K)}let g=[],z=w?[w,...r]:[...r];if(M)g.push(...z);else{let D;for(let F of z){if(F.hasAttribute("data-navbar-section")){D=void 0,g.push(F);continue}D||(D=document.createElement("div"),D.setAttribute("data-navbar-section",""),D.setAttribute("data-navbar-generated",""),g.push(D)),D.append(F)}}let E=m.look;for(let D of g)if(D.setAttribute(B3,""),m.className&&D.classList.add(...m.className.split(/\s+/).filter(Boolean)),!!E){for(let[F,K]of Object.entries(c)){let q=E.colors?.[F];q&&D.style.setProperty(K,q)}E.background!==void 0&&CSS.supports("background",E.background)&&D.style.setProperty("--lg-nav-background",E.background),E.transparency!==void 0&&D.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,E.transparency))/100))}if(h={inserted:g,restore:f,back:w,replace:p==="replace",hidden:b,onBack:m.onBack,current:s.items().find(D=>D.getAttribute("aria-current")==="page"),label:a.getAttribute("aria-label")},p==="replace")a.append(...g),a.classList.add("lg-navbar--context"),a.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),a.style.removeProperty("--_lg-rows-width");else if(p==="start"){let D=[...a.children].find(F=>F.matches("[data-navbar-section], button, a[href]"));for(let F of g)a.insertBefore(F,D??null)}else p==="end"?a.append(...g):b&&(b.after(...g),b.setAttribute("data-navbar-context-hidden",""));m.label&&a.setAttribute("aria-label",m.label),s.sync(),u&&(w??s.items().find(D=>g.some(F=>F.contains(D))&&f1(D)))?.focus({preventScroll:!0})}function n(r=!0){if(!h)return;let{inserted:m,restore:u,current:p,label:b,hidden:M,back:f}=h,w=m.some(g=>g.contains(document.activeElement));for(let g of m){for(let z of g.querySelectorAll('[aria-current="page"]'))z.removeAttribute("aria-current");g.getAttribute("aria-current")==="page"&&g.removeAttribute("aria-current"),g.remove()}f?.remove();for(let{node:g,className:z,style:E}of u)g.remove(),g.removeAttribute(B3),g.className=z,E===null?g.removeAttribute("style"):g.setAttribute("style",E);M?.removeAttribute("data-navbar-context-hidden"),h=void 0,a.classList.remove("lg-navbar--context"),b===null?a.removeAttribute("aria-label"):a.setAttribute("aria-label",b),p?.isConnected&&s.markCurrent(p),s.sync(),r&&w&&(p&&f1(p)?p:s.lastMore()??s.items().find(f1))?.focus({preventScroll:!0})}return{get state(){return h},show:i,hide:n}}var F3=new Map;function y8(a,c,s,h,i,n){let r=c.group?F3.get(c.group)??new Set:void 0,m={itemAt:s,enabled:h,hooks:n};r&&c.group&&(c.swipe!==!1&&a.classList.add("lg-navbar--hover-group"),r.add(m),F3.set(c.group,r));function u(H,S){let j=s(H);if(j||!S||!r)return j;for(let C of r){if(C===m||!C.enabled())continue;let X=C.itemAt(H);if(X)return X}}let p=matchMedia("(prefers-reduced-motion: reduce)"),b,M,f,w,g,z,E=!1,D=0,F=0,K;function q(H){let S=H&&r&&!s(H)?[...r].find(j=>j!==m&&j.enabled()&&j.itemAt(H)):void 0;K&&K!==S&&K.hooks?.handoff(void 0),S&&S.hooks?.handoff(H),!!S!=!!K&&n?.away(!!S),K=S}function L(H){q(void 0),clearTimeout(g),w=void 0;let S=z;if(z=void 0,!!E&&(E=!1,H&&!c.keep)){for(let{scroller:j,x:C,y:X}of S??[])j.scrollTo({left:C,top:X,behavior:p.matches?"instant":"smooth"});c.onPreviewEnd?.()}}function J(H,S){if(c.onPreview){E=!0,c.onPreview(H);return}if(!(H instanceof HTMLAnchorElement))return;let j=new URL(H.href),C=new URL(location.href);if(!j.hash||j.origin!==C.origin||j.pathname!==C.pathname||j.search!==C.search)return;let X;try{X=decodeURIComponent(j.hash.slice(1))}catch{return}let v1=document.getElementById(X);if(v1){z??=[{scroller:window,x:scrollX,y:scrollY}];for(let x=v1.parentElement;x&&x!==document.scrollingElement;x=x.parentElement)!z.some(({scroller:Z})=>Z===x)&&(x.scrollHeight>x.clientHeight||x.scrollWidth>x.clientWidth)&&z.push({scroller:x,x:x.scrollLeft,y:x.scrollTop});E=!0,v1.scrollIntoView({block:"start",behavior:S||p.matches?"instant":"smooth"})}}function $(H,S=!1){D=H.clientX,F=H.clientY;let j=h()?u(document.elementFromPoint(D,F),S):void 0;if(!j){L(!0);return}if(S&&q(j),w===j)return;clearTimeout(g),w=j;let C=Number.isFinite(c.delay)?Math.max(0,c.delay??0):0,X=()=>{h()&&u(document.elementFromPoint(D,F),S)===j&&J(j,S)};C?g=setTimeout(X,C):X()}let t1=H=>{H.pointerType!=="touch"&&!H.buttons&&$(H)};return a.addEventListener("pointerover",t1,{signal:i}),a.addEventListener("pointermove",t1,{signal:i}),a.addEventListener("pointerleave",()=>{!b&&!f&&L(!0)},{signal:i}),a.addEventListener("pointerdown",H=>{L(!1),c.swipe!==!1&&H.pointerType==="touch"&&H.isPrimary&&(M=H.pointerId),c.swipe!==!1&&H.pointerType!=="touch"&&H.isPrimary&&H.button===0&&H.target instanceof Element&&s(H.target)&&(b={id:H.pointerId,x:H.clientX,y:H.clientY})},{signal:i}),window.addEventListener("pointermove",H=>{b?.id===H.pointerId&&Math.hypot(b.x-H.clientX,b.y-H.clientY)>=8&&$(H,!0)},{signal:i,passive:!0}),window.addEventListener("pointerup",H=>{if(b?.id!==H.pointerId&&!(f&&M===H.pointerId))return;let S=document.elementFromPoint(H.clientX,H.clientY),j=s(S),C=h()?u(S,!0):void 0,X=b??f;b=void 0,C&&!j&&X&&Math.hypot(H.clientX-X.x,H.clientY-X.y)>=8?(f=void 0,H.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:H.pointerId})),C.click(),L(!1)):H.pointerType!=="touch"&&L(!j)},{capture:!0,signal:i}),window.addEventListener("pointercancel",H=>{b?.id===H.pointerId&&(b=void 0,L(!0))},{signal:i}),a.addEventListener("touchstart",H=>{if(c.swipe===!1||!h()||H.touches.length!==1||!(H.target instanceof Element)||!s(H.target))return;let S=H.touches[0];f={id:S.identifier,x:S.clientX,y:S.clientY}},{signal:i,passive:!0}),a.addEventListener("touchmove",H=>{let S=H.touches.length===1?H.touches[0]:void 0;f&&S?.identifier===f.id&&Math.hypot(S.clientX-f.x,S.clientY-f.y)>=8&&$(S,!0)},{signal:i,passive:!0}),a.addEventListener("touchend",H=>{if(!f)return;let S=[...H.changedTouches].find(x=>x.identifier===f?.id);if(!S)return;let j=f;f=void 0;let C=document.elementFromPoint(S.clientX,S.clientY),X=s(C),v1=h()?u(C,!0):void 0;v1&&!X&&Math.hypot(S.clientX-j.x,S.clientY-j.y)>=8?(M!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:M})),H.cancelable&&H.preventDefault(),v1.click(),L(!1)):L(!X),M=void 0},{signal:i}),a.addEventListener("touchcancel",()=>{f&&(f=void 0,L(!0))},{signal:i}),window.addEventListener("wheel",()=>L(!1),{signal:i,passive:!0}),a.addEventListener("click",()=>L(!1),{signal:i,capture:!0}),()=>{b=f=void 0,L(!1),r&&c.group&&(a.classList.remove("lg-navbar--hover-group"),r.delete(m),r.size||F3.delete(c.group))}}function k8(a,c,s,h,i){function n(p){let b=p.closest(".lg-popover");return[...(b??a).querySelectorAll("button, a[href]")].filter(f=>f.closest("[inert]")||f.hidden||!f.getClientRects().length||f instanceof HTMLButtonElement&&f.disabled?!1:!!b||!f.closest(".lg-popover"))}function r(p,b){let M=p.map(w=>({control:w,box:w.getBoundingClientRect()}));M.sort((w,g)=>w.box.top-g.box.top);let f=[];for(let w of M){let g=f.at(-1),z=w.box.top+w.box.height/2;g&&z<g[0].box.bottom?g.push(w):f.push([w])}return f.map(w=>w.sort((g,z)=>b?z.box.left-g.box.left:g.box.left-z.box.left).map(({control:g})=>g))}a.addEventListener("keydown",p=>{if(h.keyboardNavigation===!1||p.altKey||p.ctrlKey||p.metaKey||p.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(p.key))return;let b=p.target instanceof HTMLElement?p.target.closest("button, a[href]"):null;if(!b||!a.contains(b))return;let M=n(b);if(!M.includes(b))return;let f=getComputedStyle(a).direction==="rtl",g=!!b.closest(".lg-popover")||i.vertical(),z=g?[M]:r(M,f),E=z.flat(),D;if(p.key==="Home")D=E[0];else if(p.key==="End")D=E.at(-1);else if(g){let F=p.key==="ArrowDown"?1:p.key==="ArrowUp"?-1:0;if(!F)return;D=E[(E.indexOf(b)+F+E.length)%E.length]}else if(p.key==="ArrowLeft"||p.key==="ArrowRight"){let F=p.key==="ArrowRight"!==f;D=E[(E.indexOf(b)+(F?1:-1)+E.length)%E.length]}else{let F=z.findIndex(J=>J.includes(b)),K=z[F+(p.key==="ArrowDown"?1:-1)];if(!K)return;let q=b.getBoundingClientRect(),L=q.left+q.width/2;D=K.reduce((J,$)=>{let t1=H=>{let S=H.getBoundingClientRect();return Math.abs(S.left+S.width/2-L)};return t1($)<t1(J)?$:J})}!D||D===b||(p.preventDefault(),D.focus())},{signal:c});let m;function u(p){m||(m=document.createElement("span"),m.className="lg-navbar__sr",m.setAttribute("role","status"),m.setAttribute("aria-live","polite"),a.append(m),s.add(()=>m?.remove())),m.textContent="",s.frame(()=>{m&&(m.textContent=p)})}a.addEventListener("keydown",p=>{if(!h.reorderable||!p.altKey)return;let b=i.buttonAt(p);if(!b)return;let M=!i.vertical()&&getComputedStyle(a).direction==="rtl",f=p.key===(i.vertical()?"ArrowUp":"ArrowLeft")?-1:p.key===(i.vertical()?"ArrowDown":"ArrowRight")?1:0,w=M?-f:f,g=i.reorderPeers(b),z=g[g.indexOf(b)+w];if(!w||!z)return;p.preventDefault(),i.moveTo(b,z);let E=i.reorderPeers(b),D=E.indexOf(b)+1;u(h.reorderAnnouncement?.(b,D,E.length)??`Moved ${b.getAttribute("aria-label")||b.textContent?.trim()||"item"} to position ${D} of ${E.length}`)},{signal:c})}function Z8(a){let c=[],s=new Set,h=a.aborted,i=()=>{h=!0;for(let n of s)cancelAnimationFrame(n);s.clear();for(let n of c.splice(0).reverse())try{n()}catch(r){queueMicrotask(()=>{throw r})}};return h||a.addEventListener("abort",i,{once:!0}),{add(n){return h?n():c.push(n),n},frame(n){if(h)return 0;let r=requestAnimationFrame(m=>{s.delete(r),n(m)});return s.add(r),r},observe(n){return h?n.disconnect():c.push(()=>n.disconnect()),n},get disposed(){return h}}}function q3(a,c){let s=typeof a=="function"?a(c):typeof a=="object"?Object.entries(a).filter(([h])=>Number(h)<=c).sort(([h],[i])=>Number(i)-Number(h))[0]?.[1]:a;return s===void 0||Number.isNaN(s)?1/0:Math.max(0,Math.floor(s))}function F8(a,c){let s=a?.trim();if(!s)return 1/0;if(!s.includes(":"))return q3(Number(s),c);let h={};for(let i of s.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(i[1])]=i[2]==="none"?1/0:Number(i[2]);return q3(h,c)}var S8=0,E8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,B8='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function X4(a,c,s={}){let h=new AbortController,{signal:i}=h,n=s.container??a.closest(".lg-navbar")??document.body,r=n===document.body,m=document.createElement("div");m.className=`lg-popover${s.className?` ${s.className}`:""}`,m.id=`lg-popover-${++S8}`,m.hidden=!0,m.setAttribute("role","group");let u=s.label??a.getAttribute("aria-label")??a.textContent?.trim();u&&m.setAttribute("aria-label",u),r&&(m.style.position="fixed");let p=document.createElement("div");if(p.className="lg-popover__body",m.append(p),s.pointer!==!1){let C=document.createElement("span");C.className="lg-popover__pointer",C.setAttribute("aria-hidden","true"),m.append(C)}n.append(m);let b={controls:a.getAttribute("aria-controls"),expanded:a.getAttribute("aria-expanded"),popup:a.getAttribute("aria-haspopup")};a.setAttribute("aria-controls",m.id),a.setAttribute("aria-expanded","false");let M=!1,f=0;function w(C){p.replaceChildren(...C instanceof Node?[C]:C),M&&z()}w(c);function g(){if(s.boundary)return s.boundary.getBoundingClientRect();let C=window.visualViewport,X=C?.offsetLeft??0,v1=C?.offsetTop??0,x=X+(C?.width??document.documentElement.clientWidth),Z=v1+(C?.height??innerHeight);for(let N=n.parentElement;N&&N!==document.body;N=N.parentElement){if(getComputedStyle(N).overflow==="visible")continue;let U=N.getBoundingClientRect();X=Math.max(X,U.left),v1=Math.max(v1,U.top),x=Math.min(x,U.right),Z=Math.min(Z,U.bottom)}return new DOMRect(X,v1,Math.max(0,x-X),Math.max(0,Z-v1))}function z(){if(!M)return;let C=g(),X=a.getBoundingClientRect(),x=((typeof s.anchor=="function"?s.anchor():s.anchor)??a).getBoundingClientRect(),Z=s.gap??10,N=8,U=x.top-C.top-N,k=C.bottom-x.bottom-N;p.style.maxHeight=`${Math.max(120,Math.max(U,k)-Z-10)}px`,m.style.setProperty("--_lg-popover-room",`${Math.max(120,C.width-2*N)}px`);let G=m.offsetWidth,r1=m.offsetHeight,A=s.placement==="below"?"below":s.placement==="above"||X.top+X.height/2>C.top+C.height/2?"above":"below";A==="above"&&U<r1+Z&&k>U?A="below":A==="below"&&k<r1+Z&&U>k&&(A="above");let P=X.left+X.width/2,I=Math.max(C.left+N,Math.min(P-G/2,C.right-N-G)),W=A==="above"?x.top-Z-r1:x.bottom+Z,c1=0,B=0;if(!r){let Q=n.getBoundingClientRect();c1=Q.left+n.clientLeft-n.scrollLeft,B=Q.top+n.clientTop-n.scrollTop}m.style.left=`${Math.round(I-c1)}px`,m.style.top=`${Math.round(W-B)}px`,m.dataset.side=A;let T=parseFloat(getComputedStyle(m).borderTopLeftRadius)||12,Y=Math.min(G/2,Math.max(10,Math.min(T,r1/2)));m.style.setProperty("--lg-popover-pointer-x",`${Math.max(Y,Math.min(G-Y,P-I))}px`)}function E(){f||(f=requestAnimationFrame(()=>{f=0,z()}))}let D,F,K=()=>typeof s.spring=="function"?s.spring():!!s.spring;function q(C){let X=K();if(!D||F!==X){let v1=D?.value??0;D?.stop(),F=X,D=K1(v1,x=>{let Z=m.dataset.side==="below"?-6:6;m.style.opacity=String(Math.max(0,Math.min(1,x))),m.style.transform=`translateY(${(Z*(1-x)).toFixed(2)}px) scale(${(.9+.1*x).toFixed(4)})`},{response:X?.34:.26,dampingRatio:X?.72:1,precision:.002,onRest:x=>{if(x<.5)return L();m.style.removeProperty("opacity"),m.style.removeProperty("transform")}})}m.hidden=!1,m.style.pointerEvents=C?"":"none",C?m.removeAttribute("inert"):m.setAttribute("inert",""),D.moving||D.set(D.value),D.to(C?1:0)}function L(){D?.stop();for(let C of["opacity","transform","pointer-events"])m.style.removeProperty(C);m.removeAttribute("inert"),m.hidden=!0}function J(C){if(E8()){L(),D=void 0,m.hidden=!C;return}q(C)}function $({focus:C=!1}={}){i.aborted||(M||(M=!0,a.setAttribute("aria-expanded","true"),m.hidden=!1,z(),J(!0),s.onOpen?.()),C&&m.querySelector(B8)?.focus({preventScroll:!0}))}function t1({restoreFocus:C,reason:X="api"}={}){if(!M)return;let v1=m.contains(document.activeElement);M=!1,a.setAttribute("aria-expanded","false"),J(!1),(C??v1)&&a.focus({preventScroll:!0}),s.onClose?.(X)}function H(C){M?t1({reason:"trigger"}):$(C)}s.bindTrigger!==!1&&a.addEventListener("click",C=>H({focus:C.detail===0}),{signal:i});let S;document.addEventListener("pointerdown",C=>{!M||!(C.target instanceof Node)||m.contains(C.target)||a.contains(C.target)||(s.closeOnScroll||C.pointerType==="mouse"?t1({reason:"outside"}):S={id:C.pointerId,x:C.clientX,y:C.clientY})},{capture:!0,signal:i}),document.addEventListener("pointermove",C=>{S?.id===C.pointerId&&Math.hypot(C.clientX-S.x,C.clientY-S.y)>10&&(S=void 0)},{capture:!0,passive:!0,signal:i}),document.addEventListener("pointercancel",()=>{S=void 0},{capture:!0,signal:i}),document.addEventListener("pointerup",C=>{S?.id===C.pointerId&&(S=void 0,M&&t1({reason:"outside"}))},{capture:!0,signal:i}),addEventListener("scroll",C=>{S&&(S=void 0),s.closeOnScroll&&M&&!(C.target instanceof Node&&m.contains(C.target))&&t1({reason:"scroll"})},{passive:!0,capture:!0,signal:i}),document.addEventListener("keydown",C=>{if(!M||C.key!=="Escape")return;let X=m.contains(document.activeElement)||a===document.activeElement;t1({reason:"escape",restoreFocus:X})},{signal:i}),m.addEventListener("focusout",C=>{let X=C.relatedTarget;M&&X instanceof Node&&!m.contains(X)&&!a.contains(X)&&t1({reason:"outside",restoreFocus:!1})},{signal:i}),m.addEventListener("click",C=>{if(s.closeOnSelect===!1||!(C.target instanceof Element))return;let X=C.target.closest("button, a[href]");X&&m.contains(X)&&t1({reason:"selection",restoreFocus:C.detail===0})},{signal:i}),addEventListener("resize",E,{passive:!0,signal:i}),addEventListener("scroll",E,{passive:!0,capture:!0,signal:i});let j=new ResizeObserver(E);return j.observe(m),j.observe(a),{element:m,body:p,trigger:a,get open(){return M},show:$,hide:t1,toggle:H,position:z,setContent:w,destroy(){h.abort(),j.disconnect(),cancelAnimationFrame(f),D?.stop(),m.remove();for(let[C,X]of[["aria-controls",b.controls],["aria-expanded",b.expanded],["aria-haspopup",b.popup]])X===null?a.removeAttribute(C):a.setAttribute(C,X)}}}var D8="http://www.w3.org/2000/svg",q8=0;function k0(a,c){let s=document.createElementNS(D8,a);for(let[h,i]of Object.entries(c))s.setAttribute(h,String(i));return s}function t5(a,c){if(c){let s=Math.max(6,Math.min(48,a*.95));return{rim:s,scale:Math.ceil(s*1.05),bevel:!0}}return{rim:Math.max(6,a*.7),scale:Math.round(a*3),bevel:!1}}function T8(a,c,s,h){let i=new Uint8ClampedArray(a*c*4),n=Math.max(4,Math.min(s,a/2,c/2)),{rim:r,scale:m,bevel:u}=t5(n,h),p=(g,z)=>Math.sign(g)*Math.max(0,Math.abs(g)-z),b=a/2-n,M=c/2-n,f=Math.max(0,Math.ceil(n-.5)),w=(g,z,E,D)=>{let F=(z*a+g)*4;i[F]=E,i[F+1]=D,i[F+2]=128,i[F+3]=255};for(let g=0;g<Math.ceil(c/2);g++){let z=g+.5-c/2,E=p(z,M),D=c-1-g;for(let F=0;F<Math.ceil(a/2);F++){if(F>f){let j=(g*a+f)*4,C=(D*a+f)*4;w(F,g,i[j],i[j+1]),w(a-1-F,g,i[j],i[j+1]),w(F,D,i[C],i[C+1]),w(a-1-F,D,i[C],i[C+1]);continue}let K=F+.5-a/2,q=p(K,b),L=Math.hypot(q,E),J;if(u){let j=Math.min(r,Math.max(0,n-L));J=j-r*(j/r)**4}else{let j=Math.min(1,Math.max(0,(L-n+r)/r));J=-(1-Math.sqrt(1-j*j))*m/2}let $=J*255/m/(L||1),t1=q*$,H=E*$,S=j=>Math.min(255,Math.max(0,j));w(F,g,S(128+t1),S(128+H)),w(a-1-F,g,S(128-t1),S(128+H)),w(F,D,S(128+t1),S(128-H)),w(a-1-F,D,S(128-t1),S(128-H))}}return i}var Z0=new Map,P8=24;function _8(a,c,s,h){let i=`${a}x${c}r${s}${h?"c":"t"}`,n=Z0.get(i);if(n)return Z0.delete(i),Z0.set(i,n),n;let r=I8(a,c,s,h);return r&&(Z0.set(i,r),Z0.size>P8&&Z0.delete(Z0.keys().next().value)),r}function I8(a,c,s,h){let i=document.createElement("canvas");i.width=a,i.height=c;let n=i.getContext("2d");if(!n)return null;let r=n.createImageData(a,c);return r.data.set(T8(a,c,s,h)),n.putImageData(r,0,0),i.toDataURL()}var S3="--lg-nav-refraction-filter",E3="--lg-nav-blur";function R8(){return navigator.userAgentData?.brands?.some(({brand:c})=>c==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function G8(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&R8())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function j8(a,c,s){let h=s??"[data-navbar-refract]",i=k0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),n=new Map,r=matchMedia("(prefers-reduced-transparency: reduce)"),m=new AbortController,u,p=0;function b(A){let P=`lg-navbar-refraction-${++q8}`,I=c==="copy"?"objectBoundingBox":"userSpaceOnUse",W=k0("filter",{id:P,filterUnits:I,primitiveUnits:I,"color-interpolation-filters":"sRGB"});i.append(W),G.observe(A);let c1={filter:W,version:0,width:0,height:0,radius:0,clear:!1};if(c==="copy"){c1.copy=document.createElement("span"),c1.copy.className="lg-navbar__refraction-copy",c1.copy.setAttribute("aria-hidden","true");let B=document.createElement("span");B.className="lg-navbar__refraction-lens";let T=document.createElement("span");T.className="lg-navbar__refraction-frame",B.append(T),c1.copy.append(B),A.prepend(c1.copy),K(c1.copy)}return c1}let M=A=>!!A&&A!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(A);function f(A){for(let P=A;P;P=P.parentElement){let I=getComputedStyle(P).backgroundColor;if(M(I))return I}return"canvas"}function w(A){for(let P=A;P;P=P.parentElement){let I=getComputedStyle(P).position;if(I==="fixed")return!0;if(I==="sticky")return!1}return!1}function g(){return[...typeof h=="string"?document.querySelectorAll(h):h()].filter(P=>!a.contains(P)&&(s!==void 0||P.getAttribute("data-navbar-refract")==="scroll"||w(P)))}let z=A=>A.firstElementChild,E=A=>z(A).firstElementChild;function D(A){if(!A.copy||!A.version)return;let P=A.flipped&&A.twin?A.twin:A.filter;z(A.copy).style.filter=`url(#${P.id})`}let F=new Map;function K(A){let P=[];for(let I of g()){let W=I.cloneNode(!0);W.removeAttribute("id");for(let c1 of W.querySelectorAll("[id]"))c1.removeAttribute("id");W.inert=!0,M(getComputedStyle(I).backgroundColor)||(W.style.backgroundColor=f(I)),P.push([I,W])}E(A).replaceChildren(...P.map(([,I])=>I)),F.set(A,P)}function q(){L=0;for(let[A,P]of n){if(!P.copy)continue;let I=A.getBoundingClientRect();P.flipped=!P.flipped,D(P);for(let[W,c1]of F.get(P.copy)??[]){let B=W.getBoundingClientRect(),T=c1.style;T.setProperty("position","absolute","important"),T.setProperty("inset","auto","important"),T.setProperty("margin","0","important"),T.setProperty("box-sizing","border-box","important"),T.left="0",T.top="0",T.width=`${B.width}px`,T.height=`${B.height}px`;let Y=B.left-I.left,Q=B.top-I.top;T.translate=`${Y}px ${Q}px`;let s1=W.firstElementChild,o1=c1.firstElementChild;if(s1&&o1){let g1=s1.getBoundingClientRect(),C1=o1.getBoundingClientRect();Y+=g1.left-C1.left,Q+=g1.top-C1.top,(Y!==B.left-I.left||Q!==B.top-I.top)&&(T.translate=`${Y}px ${Q}px`)}}}}let L=0;function J(){L||(L=requestAnimationFrame(q))}function $(){p=0;let A=u===void 0?!r.matches:u>0,P=u===100;for(let[I,W]of n){if(!A||W.copy&&!F.get(W.copy)?.length){I.style.removeProperty(S3),I.style.removeProperty(E3),W.copy&&z(W.copy).style.removeProperty("filter");continue}let c1=I.getBoundingClientRect(),B=Math.round(c1.width),T=Math.round(c1.height);if(B<8||T<8)continue;let Y=Math.round(Math.min(parseFloat(getComputedStyle(I).borderTopLeftRadius)||1/0,B/2,T/2));if(B!==W.width||T!==W.height||Y!==W.radius||P!==W.clear){let Q=_8(B,T,Y,P);if(!Q)continue;W.width=B,W.height=T,W.radius=Y,W.clear=P;let s1=t5(Y,P).scale;if(W.copy)k(W,Q,B,T,s1);else{let o1=Math.ceil(Y*1.7);for(let[g1,C1]of Object.entries({x:-o1,y:-o1,width:B+2*o1,height:T+2*o1}))W.filter.setAttribute(g1,String(C1));W.filter.replaceChildren(k0("feImage",{href:Q,x:0,y:0,width:B,height:T,preserveAspectRatio:"none",result:"rim"}),k0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:s1}))}}W.copy?D(W):I.style.setProperty(S3,`url(#${W.filter.id})`),I.style.setProperty(E3,"0px")}}function t1(A){if(A instanceof HTMLImageElement||A instanceof HTMLVideoElement||A instanceof HTMLCanvasElement||A instanceof SVGSVGElement||A instanceof HTMLIFrameElement)return!0;for(let P of A.childNodes)if(P.nodeType===Node.TEXT_NODE&&P.textContent?.trim())return!0;return getComputedStyle(A).backgroundImage!=="none"}let H=new Map;function S(A){let P=H.get(A);if(P===void 0){let I=new Image;new URL(A,location.href).origin!==location.origin&&(I.crossOrigin="anonymous"),I.src=A,H.set(A,I.decode().then(()=>{let W=document.createElement("canvas");W.width=W.height=8;let c1=W.getContext("2d",{willReadFrequently:!0});if(!c1)throw new Error("no canvas");c1.drawImage(I,0,0,8,8);let B=c1.getImageData(0,0,8,8).data,T=0,Y=0,Q=0,s1=0;for(let o1=0;o1<B.length;o1+=4){let g1=B[o1+3]/255;T+=B[o1]*g1,Y+=B[o1+1]*g1,Q+=B[o1+2]*g1,s1+=g1}H.set(A,s1?[T/s1,Y/s1,Q/s1]:null),Z()}).catch(()=>{H.set(A,null)}));return}return P instanceof Promise?void 0:P}function j(A){return A instanceof HTMLImageElement?A.currentSrc||A.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(A).backgroundImage)?.[1]}function C(A){let P=A.getBoundingClientRect();if(!P.width||!P.height)return{busy:!1};let I=!1,W=0,c1=0,B=0,T=0;for(let Y of[.2,.5,.8])for(let Q=0;Q<7;Q++){let s1=P.left+P.width*(Q+.5)/7,o1=P.top+P.height*Y;for(let g1 of document.elementsFromPoint(s1,o1)){if(a.contains(g1)||g1===document.documentElement||g1===document.body||!t1(g1))continue;I=!0;let C1=j(g1),F1=C1?S(C1):void 0;F1&&(W+=F1[0],c1+=F1[1],B+=F1[2],T++);break}}return T>=5?{busy:I,color:[W/T,c1/T,B/T]}:{busy:I}}let X=(A,P,I)=>A.map(W=>Math.round(W+(P-W)*I)).join(" "),v1=0;function x(){v1=0;for(let A of n.keys()){let{busy:P,color:I}=C(A);if(A.classList.toggle("lg-navbar__glass--busy",P),I)A.style.setProperty("--lg-nav-rim",`rgb(${X(I,255,.45)} / .8)`),A.style.setProperty("--lg-nav-highlight",`rgb(${X(I,255,.7)} / .95)`),A.style.setProperty("--lg-nav-shadow",`rgb(${X(I,0,.35)} / .38)`);else for(let W of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])A.style.removeProperty(W)}}function Z(){v1||(v1=requestAnimationFrame(x))}let N=!1;function U(){if(document.hidden){N=!0;return}p||(p=requestAnimationFrame($)),J(),Z()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(p),cancelAnimationFrame(L),cancelAnimationFrame(v1),(p||L||v1)&&(N=!0),p=L=v1=0):N&&(N=!1,U())},{signal:m.signal});async function k(A,P,I,W,c1){let B=new Image;B.src=P;try{await B.decode()}catch{return}if(A.width!==I||A.height!==W||!A.copy)return;let T=Math.min(I,W),Y=T/I,Q=T/W;for(let[o1,g1]of Object.entries({x:0,y:0,width:1,height:1}))A.filter.setAttribute(o1,String(g1));A.filter.replaceChildren(k0("feImage",{href:P,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),k0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${Y} 0 0 0 ${(1-Y)/2} 0 ${Q} 0 0 ${(1-Q)/2} 0 0 1 0 0 0 0 0 1 0`}),k0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:c1/T})),A.filter.id=`${A.filter.id.replace(/-v\d+$/,"")}-v${++A.version}`,A.twin?.remove(),A.twin=A.filter.cloneNode(!0),A.twin.id=`${A.filter.id}-b`,A.filter.after(A.twin);let s1=()=>D(A);s1(),setTimeout(s1,60),setTimeout(s1,250)}let G=new ResizeObserver(U);r.addEventListener("change",U,{signal:m.signal}),addEventListener("scroll",Z,{capture:!0,passive:!0,signal:m.signal}),c==="copy"&&(addEventListener("scroll",q,{capture:!0,passive:!0,signal:m.signal}),G.observe(document.documentElement),addEventListener("resize",J,{passive:!0,signal:m.signal})),a.after(i);function r1(A,P){G.unobserve(A),P.filter.remove(),P.twin?.remove(),A.style.removeProperty(S3),A.style.removeProperty(E3),A.classList.remove("lg-navbar__glass--busy");for(let I of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])A.style.removeProperty(I);P.copy&&(F.delete(P.copy),P.copy.remove()),n.delete(A)}return{sync(A){for(let[P,I]of n)A.includes(P)||r1(P,I);for(let P of A)n.has(P)||n.set(P,b(P));U()},refreshSources(){for(let A of n.values())A.copy&&K(A.copy);U()},setTransparency(A){u=A,U()},destroy(){m.abort(),G.disconnect(),cancelAnimationFrame(p),cancelAnimationFrame(L),cancelAnimationFrame(v1);for(let[A,P]of n)r1(A,P);i.remove()}}}function N8(a){if(a.dataset.navbarKey!==void 0)return`key:${a.dataset.navbarKey}`;if(a.id)return`id:${a.id}`;let c=a.getAttribute("data-navbar-row");if(a.hasAttribute("data-navbar-section")&&c)return`row:${c}`;let s=a.getAttribute("href");if(s!==null)return`href:${s}`}function O8(a,c,s,h){let i=[...a].filter(r=>r.tagName===c.tagName),n=s(c);return i.find(r=>r===c)??(n===void 0?i.find(r=>s(r)===void 0&&h(r,c)):i.find(r=>s(r)===n))}function W8(a,c){if(!c||c==="none"||c==="auto"||c==="match-element"||!CSS.supports("view-transition-name",c))return;let s=["view-transition-name","view-transition-class"],h=s.map(n=>[a.style.getPropertyValue(n),a.style.getPropertyPriority(n)]);a.style.setProperty("view-transition-name",c),a.style.setProperty("view-transition-class","lg-navbar-live");let i=document.createElement("style");{let n=CSS.escape(c);i.textContent=`
      ::view-transition-group(${n}) { animation: none; }
      ::view-transition-image-pair(${n}) { isolation: auto; }
      ::view-transition-old(${n}) { display: none; }
      ::view-transition-new(${n}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(i)}return()=>{i.remove(),s.forEach((n,r)=>a.style.setProperty(n,...h[r]))}}var K8={distance:30,ratio:1.5,duration:0,delay:0},Y8=["up","down","left","right"],U8=a=>a==="left"||a==="right"?"x":"y",J8={up:0,right:90,down:180,left:-90};function F2(a,c){let s=new AbortController,{signal:h}=s,i=Z8(h),n=new WeakMap;for(let t of[a,...a.querySelectorAll("*")])n.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let r=document.createElement("span");r.className="lg-navbar__lens",r.setAttribute("aria-hidden","true"),a.classList.add("lg-navbar"),a.prepend(r);let m=W8(a,c.viewTransitionName);m&&i.add(m);let u=G8(),p=u&&(u!=="copy"||c.refractionSources!==!1)?j8(a,u,c.refractionSources||void 0):void 0,b=w8(a,i,p),M=L8(()=>D0("badges")),f=c.position,w=!1,g,z,E=!1,D=-1/0,F=c.layout??"row",K=c.maxRows,q=Q4(c.overflow),L=!1,J=new Set,$=new Map,t1=c.enabled??(()=>!0),H=()=>f==="left"||f==="right",S=t=>!e0.state?.replace||!!t.closest(`[${B3}]`),j=()=>[a,...a.querySelectorAll(Z2)].filter(t=>t===a||S(t)),C=()=>[...j().flatMap(X1),...G1().flatMap(t=>X1(t.host))].filter(S),X=()=>C().filter(t=>f1(t)&&!k3(t)),v1=0,x=matchMedia("(prefers-reduced-motion: reduce)"),Z=K1(0,t=>{r.style.translate=H()?`0 ${t}px`:`${t}px 0`,I&&C1()},{response:.38,dampingRatio:.78,onRest:P}),N,U=0,k=()=>a.getBoundingClientRect().top+a.clientTop,G=()=>U+(N===void 0?0:k()-N),r1=t=>{r.style.top=`${t-G()}px`},A=K1(0,t=>{r1(t),I&&C1()},{response:.38,dampingRatio:.9,onRest:P});function P(){!z?.dragging&&!Z.moving&&!A.moving&&w1()}let I,W="inset(0 100% 0 0)",c1=t=>t?getComputedStyle(t).color:"",B=t=>({label:c1(t?.querySelector("[data-navbar-label]")),icon:c1(t?.querySelector("[data-navbar-icon]"))}),T=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function Y(){return C().filter(t=>f1(t)&&!R2(t))}function Q(t,e){if(!e.getClientRects().length)return;let l=[e.style.translate,e.style.scale,t.style.scale];e.style.translate="none",e.style.scale="none",t.style.scale="none";let o=e.getBoundingClientRect(),v=t.getBoundingClientRect();[e.style.translate,e.style.scale,t.style.scale]=l;for(let V of[e,t])V.getAttribute("style")||V.removeAttribute("style");let d=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(o.left-v.left)/d-t.clientLeft,top:(o.top-v.top)/d-t.clientTop,width:o.width/d,height:o.height/d}}function s1(t,e,l,o){let v=t.map(V=>{let _=V===n1?void 0:V.querySelector("[data-navbar-label]")??void 0,R=V.querySelector("[data-navbar-icon]")??void 0;return{item:V,label:_,icon:R,labelPlace:_&&Q(V,_),iconPlace:R&&Q(V,R)}}),d=(V,_,R,e1)=>{if(!_)return;let y;return R&&(y=_.cloneNode(!0),y.removeAttribute("id"),y.querySelectorAll("[id]").forEach(i1=>i1.removeAttribute("id")),y.setAttribute("aria-hidden","true"),y.classList.add("lg-navbar__ink"),y.style.left=`${R.left}px`,y.style.top=`${R.top}px`,y.style.width=`${R.width}px`,y.style.height=`${R.height}px`,y.style.color=e1,y.style.clipPath=W,V.append(y)),{element:_,copy:y,painted:""}};return v.map(({item:V,label:_,icon:R,labelPlace:e1,iconPlace:y})=>({item:V,label:d(V,_,e1,e.label),icon:d(V,R,y,e.icon),base:o&&!T(V)?l:B(V)}))}function o1(){if(I||r.hidden)return;let t=Y(),e=t.find(T),l=B(e),o=l;if(e){let v=e.hasAttribute("class");e.classList.add("lg-navbar__preview"),o=B(e),e.classList.remove("lg-navbar__preview"),v||e.removeAttribute("class")}I={tabs:s1(t,o,l,!!e),accent:o,unselected:l},a.classList.add("lg-navbar--inking")}function g1(t,e,l){if((l?Math.min(t.right,e.right)-Math.max(t.left,e.left):Math.min(t.bottom,e.bottom)-Math.max(t.top,e.top))<=0)return;let v=l?e.top:e.left,d=l?e.height:e.width;if(!d)return;let V=((l?t.top:t.left)-v)/d,_=((l?t.bottom:t.right)-v)/d,R=Math.max(0,Math.min(1,V)),e1=Math.max(0,Math.min(1,_));return e1>R?[R,e1]:void 0}function C1(){if(!I)return;if(r.hidden||a.classList.contains("lg-navbar--lens-away")){for(let o of I.tabs)F1(o,void 0,void 0);return}let t=r.getBoundingClientRect(),e=H(),l=I.tabs.map(o=>({label:o.label?.element.getBoundingClientRect(),icon:o.icon?.element.getBoundingClientRect()}));I.tabs.forEach((o,v)=>{let d=l[v];F1(o,d.label&&g1(t,d.label,e),d.icon&&g1(t,d.icon,e))})}function F1(t,e,l){Y1(t.label,t.base.label,e),Y1(t.icon,t.base.icon,l)}function Y1(t,e,l){if(!t||(t.element.style.color!==e&&t.element.style.setProperty("color",e),!t.copy))return;let[o,v]=l??[0,0],d=_=>`${(_*100).toFixed(2)}%`,V=v<=o?W:H()?`inset(${d(o)} 0 ${d(1-v)} 0)`:`inset(0 ${d(1-v)} 0 ${d(o)})`;V!==t.painted&&(t.painted=V,t.copy.style.clipPath=V)}function R1(t,...e){if(t instanceof HTMLElement||t instanceof SVGElement){for(let l of e)t.style.removeProperty(l);t.getAttribute("style")===""&&t.removeAttribute("style")}}function _0(){if(!I)return;let t=Y(),e=I.tabs.filter(o=>t.includes(o.item));for(let o of I.tabs)e.includes(o)||I0(o);let l=t.filter(o=>!e.some(v=>v.item===o));I.tabs=[...e,...s1(l,I.accent,I.unselected,!0)],C1()}function I0(t){for(let e of[t.label,t.icon])e&&(R1(e.element,"color"),e.copy?.remove())}function w1(){if(I){for(let t of I.tabs)I0(t);I=void 0,a.classList.remove("lg-navbar--inking")}}let t0,a0=[];function B1(t){let e=a.getBoundingClientRect(),l=t.getBoundingClientRect(),o=v0.get(t),v=o?.spring.value??0;return{left:l.left-e.left-a.clientLeft+a.scrollLeft-(o?.dx??0)*v,top:l.top-e.top-a.clientTop+a.scrollTop-(o?.dy??0)*v,width:l.width,height:l.height}}function b0(t){let e=B1(t);return H()?{start:e.top,size:e.height}:{start:e.left,size:e.width}}function E0(t,e,l=!1){let o=B1(t),v=H()?o.width:e??o.width,d=H()?e??o.height:o.height;r.style.width=`${v}px`,r.style.height=`${d}px`,r.style.left=H()?`${o.left}px`:"0";let V=(H()?0:o.top)+G();l&&!r.hidden?(Math.abs(A.target-V)>.05&&A.to(V),r1(A.value)):A.set(V),v1=H()?d:v,r.hidden=!1}function V7(){for(let t of C()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let e=t.querySelector("[data-navbar-label]")?.textContent?.trim();e&&(t.setAttribute("aria-label",e),J.add(t))}}let w0=new Map,G1=()=>[...w0.values()],E1=t=>t&&G1().find(e=>e.button===t||e.host.contains(t)),R2=t=>!!(E1(t)?.host.matches(".lg-navbar__overflow--menu")&&E1(t)?.host.contains(t)),c0=t=>E1(t)?.button===t,G2=()=>G1().find(t=>t.popover.open),n2=()=>G1().forEach(t=>t.popover.hide()),R0=t=>{let e=M0(t);return h0(e===a?t:e)??1},M0=t=>D1.get(t)??t.parentElement??a,D1=new Map,j2=new Map,N2=new Map,G0=new WeakMap,m2=[];function y7(t){let e=w0.get(t);if(e)return e;let l=q??{},o=l.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let a1 of["data-navbar-action","data-navbar-generated"])v.setAttribute(a1,"");v.setAttribute("data-navbar-overflow","never");let d=l.trigger==="dots",V=l.icon?l.icon.cloneNode(!0):D3(d?A8:H8);(d||l.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",l.label??"More")),V.setAttribute("data-navbar-icon",""),V.setAttribute("aria-hidden","true");let _=document.createElement("span");_.setAttribute("data-navbar-label",""),_.textContent=l.label??"More";let R=document.createElement("span");R.className="lg-navbar__badge",R.dataset.kind="dot",R.setAttribute("aria-hidden","true"),R.hidden=!0,v.append(V,_,R);let e1=document.createElement("div");e1.className=`lg-navbar__overflow lg-navbar__overflow--${o}`,o==="expand"&&e1.classList.add(`lg-navbar__overflow--${l.surface??"shared"}`);let y=X4(v,e1,{container:a,label:l.label??"More",className:`lg-navbar__popover lg-navbar__popover--${o}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:o==="expand"?12:10,...l.boundary?{boundary:l.boundary}:{},spring:()=>D0("popovers"),get closeOnScroll(){return q?.closeOnScroll??!1},onOpen:()=>M1(),onClose:()=>M1()}),i1={button:v,dot:R,host:e1,popover:y};return w0.set(t,i1),i1}function O2(t){for(let[e,l]of w0)if(!(t!==void 0&&t!==e)){for(let o of X1(l.host))W2(o);w0.delete(e),l.popover.destroy(),p0(l.button),l.button.remove()}}function v2(){let t=e=>{let l=new Set(X1(e).filter(o=>!c0(o)&&S(o)));return[...e.childNodes].flatMap(o=>{let v=N2.get(o);return v&&S(v)?[v]:l.has(o)?[o]:e===a&&o instanceof HTMLElement&&o.hasAttribute("data-navbar-section")?t(o):[]})};return t(a)}function W2(t){let e=j2.get(t);e?.parentNode?e.replaceWith(t):(D1.get(t)??a).append(t),e&&N2.delete(e),j2.delete(t),D1.delete(t)}function i4(){for(let t of G1())for(let e of X1(t.host))W2(e)}function K2(t){let e=getComputedStyle(t),l=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,y1.value)):1,o=0;for(let d of t.children){if(d.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let V=d.getBoundingClientRect().width/l;o=Math.max(o,V,d instanceof HTMLElement?d.scrollWidth:0)}let v=o+I1(e.paddingLeft)+I1(e.paddingRight)+I1(e.borderLeftWidth)+I1(e.borderRightWidth);return Math.ceil(Math.max(I1(e.minWidth),v)*100)/100}let Y2=t=>[a.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function o4(t){if(!k7(t))return 0;let e=G0.get(t),l=e&&e.key===Y2(t)?e.width:void 0;if(t.parentElement&&!E1(t)?.host.contains(t)){if(L)return l??K2(t);let o=K2(t);return G0.set(t,{key:Y2(t),width:o}),o}return l}function k7(t){return t.hidden||!D1.has(t)&&t.closest("[hidden]")||D1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:E1(t)?.host.contains(t)||t.getClientRects().length>0}function Z7(){if(f==="top"||f==="bottom"){let l=getComputedStyle(a),o=I1(l.getPropertyValue("--lg-nav-offset"))||12;return F7(l.position).clientWidth-2*o}let t=a.parentElement;if(!t)return 1/0;let e=getComputedStyle(t);return t.clientWidth-I1(e.paddingLeft)-I1(e.paddingRight)}function F7(t){if(t!=="fixed")return a.offsetParent??document.documentElement;for(let e=a.parentElement;e&&e!==document.body;e=e.parentElement){let l=getComputedStyle(e);if(l.transform!=="none"||l.filter!=="none"||l.backdropFilter!=="none"||/paint|layout|strict|content/.test(l.contain)||l.containerType!=="normal")return e}return document.documentElement}let U2=t=>{let e=getComputedStyle(t);return{pad:I1(e.paddingLeft)+I1(e.paddingRight)+I1(e.borderLeftWidth)+I1(e.borderRightWidth),gap:I1(e.columnGap)}};function J2(t,e,l,o,v,d=!1){if(v)return t.length?[t]:[];let V=[],_=[],R=o,e1=t[0]?.row;for(let y of t){let i1=(_.length?l:0)+y.width,a1=_.length>0&&y.row!==void 0&&y.row!==e1;_.length&&(a1||!d&&R+i1>e+.5)&&(V.push(_),_=[],R=o),y.row!==void 0&&(e1=y.row),R+=(_.length?l:0)+y.width,_.push(y)}return _.length&&V.push(_),V}let Q2=(t,e,l)=>l+t.reduce((o,v)=>o+v.width,0)+e*Math.max(0,t.length-1),j0=()=>!H()&&F!=="row",X2=()=>q?.style==="scroll"&&!j0(),S7=()=>!H()&&q!==void 0&&q.style!=="scroll",E7=()=>j().length>1,g2=new Set,B0=[],j1=[];function r4(){for(let t of g2)t.style.removeProperty("order");g2=new Set,B0.splice(0).forEach(t=>t.remove());for(let t of j1.filter(e=>e.parentElement===a))t.remove(),j1.splice(j1.indexOf(t),1);a.style.removeProperty("--_lg-rows-width"),a.style.removeProperty("--_lg-equal-width")}let $2=new Set;function n4(){for(let t of $2)t.style.removeProperty("--_lg-section-equal-width");$2.clear()}function B7(){if(a.classList.toggle("lg-navbar--scroll-overflow",X2()),e0.state)return;let t=j0(),e=t&&F==="rows"&&U0().some(l1=>h0(l1)!==void 0),l=E7(),o=e&&!l,v=S7(),d=v&&e,V=v&&t&&F==="rows"&&q?.perRow===!0;a.classList.toggle("lg-navbar--multirow",t),a.classList.toggle("lg-navbar--wrap",t&&F==="wrap"),a.classList.toggle("lg-navbar--split",o),r8(),n4();let _=[...u0.keys()].filter(l1=>l1.classList.contains("lg-navbar__collapse-hidden"));_.forEach(l1=>l1.classList.remove("lg-navbar__collapse-hidden"));let R=v2(),e1=R.map(o4);e1.some(l1=>l1===void 0)&&(i4(),R=v2(),e1=R.map(o4));let y=e1.map(l1=>l1??0),i1=a.classList.contains("lg-navbar--equal")||g0,a1=i1?Math.max(0,...y):0;i1&&t?(y=y.map(l1=>l1?a1:0),a.style.setProperty("--_lg-equal-width",`${a1}px`)):a.style.removeProperty("--_lg-equal-width");let O=new Map(R.map((l1,p1)=>[l1,y[p1]??0])),h1=R.filter(l1=>(O.get(l1)??0)>0),u1=V?[...new Set(h1.map(R0))].sort((l1,p1)=>l1-p1):v?[0]:[];for(let l1 of w0.keys())u1.includes(l1)||O2(l1);let m1=Z7(),d1=U2(a),U1=v?K??(t?1/0:1):1/0;function x1(l1){return e?R0(l1):t?h0(M0(l1)===a?l1:M0(l1)):void 0}function n0(l1,p1,T1,y0=0,$0=0){let J1=[],z0=new Map;for(let L1 of l1){let S1=M0(L1),P1=O.get(L1)??0;if(S1===a)J1.push({element:L1,width:P1,row:x1(L1)});else{let _1=z0.get(S1)??[];_1.push(P1),z0.set(S1,_1)}}let y2=l1.at(-1),k2=V?$0:n1?J0():y2&&x1(y2);p1&&T1===a?J1.push({element:p1.button,width:y0,row:k2}):p1&&T1&&z0.set(T1,[...z0.get(T1)??[],y0]);let l0=new Map;for(let L1 of j().slice(1)){let S1=z0.get(L1);if(!S1?.length)continue;let P1=U2(L1),_1=P1.pad+P1.gap*(S1.length-1),Q1=L1.hasAttribute("data-navbar-equal")&&!H(),W1=Q1?Math.max(...S1):0;Q1&&l0.set(L1,{count:S1.length,overhead:_1,natural:W1}),J1.push({element:L1,width:_1+(Q1?W1*S1.length:S1.reduce((b1,O1)=>b1+O1,0)),row:e?h0(L1)??1:t?h0(L1):void 0})}let t2=new Map;for(let L1 of J1){let S1=L1.row??1;t2.set(S1,[...t2.get(S1)??[],L1])}for(let L1 of t2.values()){let P1=d1.pad+d1.gap*Math.max(0,L1.length-1),_1=0;for(let W1 of L1){let b1=l0.get(W1.element);b1?(P1+=b1.overhead,_1+=b1.natural*b1.count):P1+=W1.width}let Q1=_1?Math.min(1,Math.max(0,(m1-P1)/_1)):1;for(let W1 of L1){let b1=l0.get(W1.element);if(!b1)continue;let O1=Math.max(1,b1.natural*Q1);W1.width=b1.overhead+b1.count*O1,W1.equalItemWidth=O1}}return J1.sort((L1,S1)=>(L1.row??1)-(S1.row??1))}let p8=l1=>{let p1=J2(l1,m1,d1.gap,d1.pad,!t,d);return p1.length<=U1&&p1.every(T1=>Q2(T1,d1.gap,d1.pad)<=m1+.5)},V3=[],A2=[];v||A2.push(...n0(h1));for(let l1 of u1){let p1=y7(l1),T1=V?h1.filter(b1=>R0(b1)===l1):h1,y0=T1.at(-1)?M0(T1.at(-1)):a;p1.button.parentElement!==y0&&!p1.button.parentElement?.isConnected&&y0.append(p1.button),V&&y0===a?p1.button.dataset.navbarRow=String(l1):delete p1.button.dataset.navbarRow;let $0=Math.max(T7(p1),a1),J1=T1.filter(b1=>b1.getAttribute("data-navbar-overflow")!=="never"),z0=z1&&e&&!V?[...J1].sort((b1,O1)=>Number(A0(b1))-Number(A0(O1))):J1,y2=D7(V?q?.rowLimits?.[l1]??q?.maxVisible:q?.maxVisible),k2=new Map,l0=new Set(z0.filter(b1=>{let O1=M0(b1),a2=k2.get(O1)??0;return a2>=q7(O1)?!1:(k2.set(O1,a2+1),!0)}).slice(0,y2)),t2=new Set(T1.filter(b1=>!J1.includes(b1))),L1=()=>T1.filter(b1=>t2.has(b1)||l0.has(b1)),S1=n1?.parentElement??void 0,P1=!V&&S1?S1:y0,_1,Q1;for(;Q1=l0.size<J1.length,_1=n0(L1(),Q1?p1:void 0,P1,$0,l1),!p8(_1);){!Q1&&l0.size&&(_1=n0(L1(),p1,P1,$0,l1));let O1=J2(_1,m1,d1.gap,d1.pad,!t,d).find(c2=>Q2(c2,d1.gap,d1.pad)>m1+.5)?.[0]?.row,a2=z0.findLast(c2=>l0.has(c2)&&(O1===void 0||x1(c2)===O1));if(!a2)break;l0.delete(a2)}let W1=J1.filter(b1=>!l0.has(b1));A2.push(...n0(L1(),Q1?p1:void 0,P1,$0,l1)),V3.push(Q1?{entry:p1,away:W1,host:P1}:{entry:p1,away:W1})}for(let[l1]of D1)V3.find(({away:T1})=>T1.includes(l1))?.entry.host.contains(l1)||W2(l1);_.forEach(l1=>l1.classList.add("lg-navbar__collapse-hidden"));for(let l1 of V3)P7(l1.entry,l1.away,l1.host);let V2=R.filter(l1=>D1.has(l1));(V2.length!==m2.length||V2.some((l1,p1)=>m2[p1]!==l1))&&(m2=V2,c.onOverflowChange?.([...V2]));for(let{element:l1,equalItemWidth:p1}of A2)p1!==void 0&&($2.add(l1),l1.style.setProperty("--_lg-section-equal-width",`${p1}px`));let d8=A2.filter(({element:l1,row:p1})=>!(y1.value===0&&s0(l1,p1)));t?_7(J2(d8,m1,d1.gap,d1.pad,!1,d),d1,o):r4(),H0()}function D7(t){return q3(t,window.innerWidth)}function q7(t){return t===a?1/0:F8(t.dataset.navbarMaxVisible,window.innerWidth)}function T7({button:t}){let e=t.hidden;t.hidden=!1;let l=G0.get(t),o=Y2(t),v=L&&l?.key===o?l.width:K2(t);return L||G0.set(t,{key:o,width:v}),t.hidden=e,v}function P7(t,e,l){let o=document.activeElement,{button:v,host:d,popover:V}=t;for(let[_,R]of e.entries()){if(!d.contains(R)){q0(R);let e1=document.createComment("navbar overflow");D1.set(R,M0(R)),R.before(e1),j2.set(R,e1),N2.set(e1,R)}d.children[_]!==R&&d.insertBefore(R,d.children[_]??null)}v.hidden=!l,l&&(v.parentElement!==l||v.nextElementSibling)&&l.append(v),(!l||k1&&s0(l))&&V.open&&V.hide(),o instanceof HTMLElement&&o!==document.activeElement&&o.isConnected&&d.contains(o)&&(V.open?o:v).focus({preventScroll:!0}),t.dot.hidden=!e.some(_=>M.entries.has(_))}function _7(t,e,l){let o=Math.max(0,...t.map(d=>Q2(d,e.gap,e.pad)));a.style.setProperty("--_lg-rows-width",`${Math.ceil(o+1)}px`);let v=new Set;t.forEach((d,V)=>{for(let _ of d)v.add(_.element),_.element.style.order!==String(V*2)&&(_.element.style.order=String(V*2))});for(let d of g2)v.has(d)||d.style.removeProperty("order");for(g2=v;B0.length<t.length-1;){let d=document.createElement("span");d.className="lg-navbar__break",d.setAttribute("aria-hidden","true"),a.append(d),B0.push(d)}B0.splice(Math.max(0,t.length-1)).forEach(d=>d.remove()),B0.forEach((d,V)=>{d.style.order=String(V*2+1)}),w2=t,H0(),y4(l?t:[],e.pad/2)}function t3(t,e,l){let o=j1.filter(v=>v.parentElement===e);for(;o.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),e.insertBefore(v,e===a?r.nextSibling:e.firstChild),j1.push(v),o.push(v)}for(let v of o.splice(t.length))v.remove(),j1.splice(j1.indexOf(v),1);t.forEach((v,d)=>{let V=o[d];if(!V)return;let _=v.map(a1=>e===a?B1(a1):{left:a1.offsetLeft,top:a1.offsetTop,width:a1.offsetWidth,height:a1.offsetHeight}),R=Math.min(..._.map(a1=>a1.left))-l,e1=Math.min(..._.map(a1=>a1.top))-l,y=Math.max(..._.map(a1=>a1.left+a1.width))+l,i1=Math.max(..._.map(a1=>a1.top+a1.height))+l;Object.assign(V.style,{left:`${R}px`,top:`${e1}px`,width:`${y-R}px`,height:`${i1-e1}px`})})}function I7(t){let e=X1(a).filter(f1),l=t&&e.length>0&&!a.classList.contains("lg-navbar--multirow");a.classList.toggle("lg-navbar--mixed",l);for(let o of X1(a))o.removeAttribute("data-lg-navbar-run");if(!l){if(!a.classList.contains("lg-navbar--split"))for(let o of j1.filter(v=>v.parentElement===a))o.remove(),j1.splice(j1.indexOf(o),1);return}e[0]?.setAttribute("data-lg-navbar-run",e.length===1?"only":"start"),e.length>1&&e[e.length-1]?.setAttribute("data-lg-navbar-run","end"),t3([e],a,4)}function R7({focus:t=!1,row:e}={}){let l=e===void 0?G1().findLast(({button:o})=>f1(o)):w0.get(e);l&&a3(l,t)}function a3(t,e=!1){if(f1(t.button)){for(let l of G1())l!==t&&l.popover.hide();t.popover.show({focus:e})}}let c3={reflow:!1,popovers:!1,tap:!1,badges:!1},m4=!1,D0=t=>c3[t]&&!x.matches;function v4(t){let e=t===!0,l=typeof t=="object"?t:{};c3={reflow:e||!!l.reflow,popovers:e||!!l.popovers,tap:e||!!l.tap,badges:e||!!l.badges},a.classList.toggle("lg-navbar--anim-tap",c3.tap)}let v0=new Map,G7=()=>m4&&D0("reflow")&&!z?.dragging&&!a.classList.contains("lg-navbar--compacting")&&t1();function e3(){let t=new Map;for(let e of C())!E1(e)?.host.contains(e)&&f1(e)&&t.set(e,e.getBoundingClientRect());return t}function s3(t){for(let e of C()){if(E1(e)?.host.contains(e)||!f1(e))continue;let l=e.getBoundingClientRect(),o=v0.get(e),v=o?.spring.value??0,d=l.left-(o?o.dx*v:0),V=l.top-(o?o.dy*v:0),_=t.get(e),R=_?_.left-d:0,e1=_?_.top-V:10;if(_&&Math.abs(R)<.5&&Math.abs(e1)<.5)continue;let y=o??{dx:0,dy:0,entering:!_,translate:e.style.translate,opacity:e.style.opacity,spring:K1(0,i1=>{let a1=v0.get(e);a1&&(e.style.translate=`${(a1.dx*i1).toFixed(2)}px ${(a1.dy*i1).toFixed(2)}px`,a1.entering&&(e.style.opacity=String(Math.min(1,Math.max(0,1-i1)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>q0(e)})};y.dx=R,y.dy=e1,v0.set(e,y),y.spring.set(1),y.spring.to(0)}}let N0=new Map;function g4(t,e){if(!e||x.matches||!t1())return;O0(t);let l=t.cloneNode(!0);for(let R of[l,...l.querySelectorAll("[id]")])R.removeAttribute("id");for(let{name:R}of[...l.attributes])(R.startsWith("data-")||R==="aria-current")&&l.removeAttribute(R);let{left:o,top:v}=a.getBoundingClientRect(),d=getComputedStyle(t);Object.assign(l.style,{position:"absolute",left:`${e.left-o-a.clientLeft}px`,top:`${e.top-v-a.clientTop}px`,width:`${e.width}px`,height:`${e.height}px`,boxSizing:"border-box",color:d.color,pointerEvents:"none",order:"",translate:"none",display:d.display,justifyItems:d.justifyItems,alignContent:d.alignContent,gap:d.gap,padding:d.padding,background:"transparent",border:"0",font:d.font}),l.inert=!0,l.setAttribute("aria-hidden","true"),l.setAttribute("data-navbar-generated","");let V=document.createElement("span");V.style.display="contents",V.append(l),a.append(V);let _=K1(1,R=>{l.style.opacity=String(R),l.style.translate=`0 ${(1-R)*8}px`},{precision:.002,onRest:()=>O0(t)});N0.set(t,{overlay:V,motion:_}),_.to(0)}function O0(t){let e=N0.get(t);e&&(e.motion.stop(),e.overlay.remove(),N0.delete(t))}function q0(t){let e=v0.get(t);e&&(e.spring.stop(),t.style.translate=e.translate,t.style.opacity=e.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),v0.delete(t))}function j7(t){if(!C().includes(t))throw new Error("The button does not belong to this navbar.")}let l3=new WeakSet;function N7(t,e){if(j7(t),l3.add(t),t.hidden===e)return;e||O0(t);let l=!x.matches&&t1()&&!z?.dragging&&!y1.moving?e3():void 0;e&&(g4(t,l?.get(t)),t.contains(document.activeElement)&&C().find(v=>v!==t&&a.contains(v)&&f1(v))?.focus({preventScroll:!0}),$.get(t)?.hide(),q0(t)),t.hidden=e,r0(!1),l&&s3(l)}let h3=!1;function O7(t,e={}){let{key:l,animate:o=!0}=e;if(h.aborted||t===a||a.contains(t))return;e0.hide(!1);let v=document.activeElement,d=o&&!x.matches&&t1()?e3():void 0,V=v instanceof HTMLElement&&a.contains(v);n2(),i4(),w1(),h3=!0;try{W7(t,l,d),e.layout!==void 0&&(F=e.layout),e.maxRows!==void 0&&(K=e.maxRows??void 0),e.collapsible!==void 0&&m8(e.collapsible)}finally{h3=!1}r0(!d),d&&s3(d),V&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:w3()??n1??G1().at(-1)?.button)?.focus({preventScroll:!0})}function W7(t,e,l){let o=new Set(C().filter(O=>O!==n1&&!c0(O)));for(let O of o)q0(O);let v=j().slice(1),d=t.ownerDocument!==document||!t.isConnected,V=O=>e?.(O)??N8(O),_=(O,h1)=>O8(O,h1,V,i1);function R(O,h1,u1){if(O!==h1){for(let{name:m1}of[...O.attributes])!u1.has(m1)&&!h1.hasAttribute(m1)&&O.removeAttribute(m1);for(let{name:m1,value:d1}of h1.attributes)!u1.has(m1)&&O.getAttribute(m1)!==d1&&O.setAttribute(m1,d1)}}let e1=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],y="lg-navbar__glass--busy",i1=(O,h1)=>{let u1=O.cloneNode(!0);if(u1.style.removeProperty("order"),u1.removeAttribute("data-lg-navbar-run"),u1.getAttribute("style")===""&&u1.removeAttribute("style"),O instanceof HTMLButtonElement||O instanceof HTMLAnchorElement){J.has(O)&&u1.removeAttribute("aria-label");for(let m1 of u1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))m1.remove()}if(O.hasAttribute("data-navbar-section")){u1.classList.remove(y),!u1.className&&!h1.hasAttribute("class")&&u1.removeAttribute("class");for(let m1 of e1)h1.style.getPropertyValue(m1)||u1.style.removeProperty(m1);return u1.getAttribute("style")||u1.removeAttribute("style"),u1.cloneNode(!1).isEqualNode(h1.cloneNode(!1))}return u1.isEqualNode(h1)};function a1(O){let h1=_(o,O);if(!h1){let x1=d?O:O.cloneNode(!0);return x1.getAttribute("data-navbar-hidden")==="false"&&(x1.hidden=!1),x1}o.delete(h1),p0(h1),J.delete(h1)&&h1.removeAttribute("aria-label");let u1=M.entries.get(h1),m1=new Set(["data-lg-navbar-run"]);u1&&m1.add("aria-describedby"),$.has(h1)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(x1=>m1.add(x1));let d1=O.getAttribute("data-navbar-hidden");(O.hidden||d1==="false")&&l3.delete(h1),l3.has(h1)&&m1.add("hidden"),R(h1,O,m1),d1==="false"&&(h1.hidden=!1);let U1=Array.from(h1.childNodes).filter(x1=>x1!==u1?.badge&&x1!==u1?.text);if(U1.length!==O.childNodes.length||U1.some((x1,n0)=>!x1.isEqualNode(O.childNodes[n0]))){for(let x1 of U1)x1.parentNode?.removeChild(x1);h1.prepend(...Array.from(O.childNodes,x1=>x1.cloneNode(!0)))}return G0.delete(h1),h1}for(let O of t.querySelectorAll(`${Z2}, ${$4}`)){if(!O.hasAttribute("data-navbar-section")){a.append(a1(O));continue}let h1=_(v,O),u1=h1??(d?O:O.cloneNode(!1));if(h1){v.splice(v.indexOf(h1),1),p0(h1);let d1=h1.classList.contains(y),U1=e1.map(x1=>[x1,h1.style.getPropertyValue(x1)]);R(h1,O,new Set),d1&&h1.classList.add(y);for(let[x1,n0]of U1)n0&&!h1.style.getPropertyValue(x1)&&h1.style.setProperty(x1,n0)}let m1=u1===O?null:u1.querySelector(":scope > [data-navbar-generated]");for(let d1 of X1(O)){let U1=a1(d1);u1!==O?u1.insertBefore(U1,m1):U1!==d1&&d1.replaceWith(U1)}a.append(u1)}for(let O of o){g4(O,l?.get(O)),$.get(O)?.destroy();let h1=M.entries.get(O);h1&&(h1.badge.remove(),h1.text.remove(),h1.describedBy===null?O.removeAttribute("aria-describedby"):O.setAttribute("aria-describedby",h1.describedBy),M.forget(O)),J.delete(O)&&O.removeAttribute("aria-label"),p0(O),O.remove(),D1.delete(O),C0.get(O)?.stop(),C0.delete(O),V0.get(O)?.stop(),V0.delete(O)}v.forEach(O=>{p0(O),O.remove()})}let u2=!1;function M1(t=!1){if(h3||h.aborted||u2)return;let e=G7()&&!y1.moving?e3():void 0;r0(e?!1:t),e&&s3(e)}function r0(t){if(!(h.aborted||u2)){u2=!0;try{K7(t)}finally{u2=!1}}}function K7(t){I&&!Z.moving&&!A.moving&&!z?.dragging&&w1();let e=t1();a.classList.toggle("lg-navbar--enabled",e),V7();let l=j().slice(1);a.classList.toggle("lg-navbar--sectioned",l.length>0),L&&a.classList.contains("lg-navbar--compacting")||B7(),I7(l.length>0);let o=a.classList.contains("lg-navbar--split"),v=l.length?l:o?j1.filter(e1=>e1.parentElement===a):[a],d=G2();if(d&&(d.host.classList.contains("lg-navbar__overflow--individual")&&t3(X1(d.host).map(e1=>[e1]),d.host,0),d.host.classList.contains("lg-navbar__overflow--shared")?v.push(d.host):d.host.classList.contains("lg-navbar__overflow--individual")&&v.push(...j1.filter(e1=>e1.parentElement===d.host))),p?.sync(e?v:[]),e8(),a.classList.toggle("lg-navbar--free",u4()),b.update(),V4())return;let V=w3();if(!V){r.hidden=!0,Z.stop(),A.stop(),w1();return}E0(V,void 0,!t&&e);let{start:_}=b0(V),R=t0&&performance.now()-t0.at<600?t0.value:void 0;t0=void 0,t||!e?(z?.dragging||w1(),Z.set(_)):((Math.abs(Z.value-_)>.5||Z.moving||A.moving)&&o1(),(Math.abs(Z.target-_)>.05||!Z.moving&&Math.abs(Z.value-_)>.05||R!==void 0)&&Z.to(_,R))}function u4(){return H()||w?!1:a.classList.contains("lg-navbar--multirow")||G1().some(({button:t})=>!t.hidden)||$.size>0}function W0(t){let e=t.target instanceof Element?t.target.closest("button, a[href]"):null;return e&&C().includes(e)&&f1(e)?e:null}function f0(t){let e=a.getBoundingClientRect();return{x:t.clientX-e.left-a.clientLeft,y:t.clientY-e.top-a.clientTop}}function p4(t){let e=f0(t);return H()?e.y:e.x}function p2(t){return t.parentElement?X1(t.parentElement):[]}function d4(t){if(t.length===0)return;let e=t[0].parentElement,l=p2(t[0]).filter(d=>!c0(d));if(!e||t.length!==l.length||new Set(t).size!==t.length||t.some(d=>!l.includes(d)||!C().includes(d)))throw new Error("Pass every button in one navbar section exactly once.");let o=document.activeElement;l.map(d=>{let V=document.createComment("navbar reorder");return d.before(V),V}).forEach((d,V)=>d.replaceWith(t[V])),(o instanceof HTMLButtonElement||o instanceof HTMLAnchorElement)&&t.includes(o)&&o.focus({preventScroll:!0}),c.onReorder?.([...t],e),M1(!0)}function z4(t,e){if(t===e)return;let l=p2(t).filter(v=>!c0(v)),o=l.indexOf(e);o<0||(l.splice(l.indexOf(t),1),l.splice(o,0,t),d4(l))}let C0=new Map;function Y7(t){let e=C0.get(t);return e||(e=K1(0,l=>{Math.abs(l)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",l.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),C0.set(t,e)),e}function d2(){for(let t of C0.values())t.to(0)}let z2=new Map;function U7(t){if(!D0("tap"))return;let e=t.querySelector("[data-navbar-icon]");if(!e)return;let l=z2.get(e);l||(l=K1(0,o=>{Math.abs(o)<.001?e.style.removeProperty("--_lg-bounce"):e.style.setProperty("--_lg-bounce",o.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),z2.set(e,l)),l.set(1),l.to(0)}function i3(t){t.getAttribute("aria-current")!=="page"&&U7(t);for(let e of a.querySelectorAll('[aria-current="page"]'))e.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function J7(t){c.autoSelect!==!1&&i3(t),c.onSelect?.(t)}function b4(t,{keyboard:e=!1,swipe:l=!1,keepOpen:o=!1}={}){if(t===n1){Z4();return}let v=E1(t);if(v?.button===t){!o&&v.popover.open?v.popover.hide({reason:"trigger"}):a3(v,e);return}let d=e0.state;if(d?.back&&t===d.back){let{onBack:R}=d;e0.hide(e),R?.();return}let V=$.get(t);if(V){o?V.show():V.toggle({focus:e});return}let _=v?.host.contains(t);k3(t)?c.onAction?.(t):l&&t instanceof HTMLAnchorElement?t.click():J7(t),_&&v?.popover.hide({reason:"selection",restoreFocus:e})}function w4(t,e){let l=t.map(({start:o,size:v})=>o+v/2);if(e<=l[0])return t[0].size;for(let o=1;o<t.length;o++)if(e<=l[o]){let v=(e-l[o-1])/(l[o]-l[o-1]||1);return t[o-1].size+(t[o].size-t[o-1].size)*v}return t[t.length-1].size}function Q7(t){if(t.length<2)return 0;let e=t[0],l=t[t.length-1],o=(l.time-e.time)/1e3;return o>0?(l.position-e.position)/o:0}function K0(){return z?.draggedItem?p2(z.draggedItem).filter(t=>f1(t)&&!c0(t)):C().filter(t=>f1(t)&&(Z3(t)||t===n1))}function M4(t,e){return t.reduce((l,o)=>{let{start:v,size:d}=b0(o);if(!l)return o;let V=b0(l);return Math.abs(v+d/2-e)<Math.abs(V.start+V.size/2-e)?o:l},void 0)}function f4(t,e){let l,o=1/0;for(let v of t){let d=B1(v),V=Math.max(d.left-e.x,0,e.x-d.left-d.width),_=Math.max(d.top-e.y,0,e.y-d.top-d.height),R=V*V+_*_*1.4;R<o&&(l=v,o=R)}return l}let X7=(t,e)=>{let l=B1(t);return H()?e.y>=l.top&&e.y<=l.top+l.height:e.x>=l.left&&e.x<=l.left+l.width},x0=(t,e,l)=>{let o=B1(t);return e.x>=o.left-l&&e.x<=o.left+o.width+l&&e.y>=o.top-l&&e.y<=o.top+o.height+l};function $7(t){let e=t.getAttribute("data-navbar-item-swipe");if(e===null)return[];let l=e.split(/\s+/).filter(Boolean);return l.length?Y8.filter(o=>l.includes(o)):H()?["left","right"]:["up","down"]}function o3(t,e,l){let{distance:o,ratio:v,duration:d,delay:V}={...K8,...c.itemSwipe},_=t.clientX-e.x,R=t.clientY-e.y,e1=l.axis??(Math.abs(_)>Math.abs(R)?"x":"y"),[y,i1]=e1==="x"?[_,R]:[R,_],a1=e1==="x"?y<0?"left":"right":y<0?"up":"down",O=l.movedAt??l.pressedAt,h1=O-l.pressedAt>=V&&(d<=0||performance.now()-O<=d)&&Math.abs(y)>=o&&Math.abs(y)>=Math.abs(i1)*v&&l.directions.includes(a1),u1=Math.abs(y);return{direction:a1,distance:u1,progress:Math.min(1,u1/(o||1)),ready:h1}}let N1;function t8(t,e){if(!c.itemSwipe?.indicator)return;if(!e){N1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}N1||(N1=document.createElement("span"),N1.className="lg-navbar__swipe-hint",N1.setAttribute("aria-hidden","true"),a.append(N1));let l=B1(t),o=6,v={up:{x:l.left+l.width/2,y:l.top-o},down:{x:l.left+l.width/2,y:l.top+l.height+o},left:{x:l.left-o,y:l.top+l.height/2},right:{x:l.left+l.width+o,y:l.top+l.height/2}}[e.direction],d=10+22*e.progress;N1.style.setProperty("--_lg-hint-x",`${v.x}px`),N1.style.setProperty("--_lg-hint-y",`${v.y}px`),N1.style.setProperty("--_lg-hint-length",`${d}px`),N1.style.setProperty("--_lg-hint-angle",`${J8[e.direction]}deg`),N1.classList.add("lg-navbar__swipe-hint--on"),N1.classList.toggle("lg-navbar__swipe-hint--ready",e.ready)}function r3(t,e){t8(t,e),c.onItemSwipeProgress?.(t,e)}function n3(t,e=!1){if(!z||z.id!==t.pointerId)return;let{dragging:l,draggedItem:o,free:v,openedOverflow:d,collapseBeforePreview:V,swipe:_,origin:R}=z;if(_?.active){z=void 0,a.classList.remove("lg-navbar--pressed"),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),D=performance.now();let a1=e?void 0:o3(t,R,_);a1?.ready&&c.onItemSwipe?.(_.item,a1.direction),r3(_.item,null);return}let e1=f0(t),y=l&&!e?v?m3(K0(),e1):M4(K0(),p4(t)):void 0;y&&(c0(y)||y===n1)&&!x0(y,e1,4)&&(y=void 0),y&&E1(y)?.host.contains(y)&&!x0(y,e1,4)&&(y=void 0),z=void 0,l&&(t0={value:Q7(a0),at:performance.now()}),a0=[],a.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),H3=!1,C().forEach(a1=>a1.classList.remove("lg-navbar__preview")),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),l&&(E=!0);let i1=V!==void 0&&y!==void 0&&(y===n1||V&&A0(y)&&x0(y,e1,4));V!==void 0&&(i1?n8(k1):(f2(V),y&&A0(y)&&V&&(y=void 0))),y&&!(i1&&y===n1)&&(o?z4(o,y):b4(y,{swipe:!0,keepOpen:d?.button===y})),d&&y!==d.button&&!(y&&d.host.contains(y))&&d.popover.hide({reason:"selection"}),M1(),g!==void 0&&f3(g)}a.addEventListener("dragstart",t=>{t1()&&W0(t)&&t.preventDefault()},{signal:h}),a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;E=!1,D=-1/0;let e=W0(t);if(!e||!t1())return;let l=w||Z3(e)&&!X2(),o=w?[]:$7(e);!l&&!o.length||(z={id:t.pointerId,start:H()?t.clientY:t.clientX,crossStart:H()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:u4(),dragging:!1,draggedItem:w?e:null,lens:l,...o.length?{swipe:{item:e,directions:o,active:!1,pressedAt:performance.now()}}:{}},l&&a.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!z||z.id!==t.pointerId)return;let{swipe:e}=z;if(e&&!z.dragging){if(e.active){r3(e.item,o3(t,z.origin,e));return}let i1=Math.abs(t.clientX-z.origin.x),a1=Math.abs(t.clientY-z.origin.y),O=i1>a1?"x":"y";if(Math.max(i1,a1)>=6&&e.directions.some(h1=>U8(h1)===O)){e.active=!0,e.axis=O,e.movedAt=performance.now();try{a.setPointerCapture(t.pointerId)}catch{}a.classList.remove("lg-navbar--pressed"),d2(),r3(e.item,o3(t,z.origin,e));return}}if(!z.lens)return;let l=K0(),o=l.some(c0);if(l.length<2&&!o)return;if(!z.dragging){if(z.free){if(Math.hypot(t.clientX-z.origin.x,t.clientY-z.origin.y)<6)return}else{let i1=Math.abs((H()?t.clientY:t.clientX)-z.start),a1=Math.abs((H()?t.clientX:t.clientY)-z.crossStart);if(i1<6||i1<a1)return}z.dragging=!0;try{a.setPointerCapture(t.pointerId)}catch{}o1(),d2(),a.classList.add("lg-navbar--dragging")}if(H3)return;if(z.free)return c8(t,l);let v=p4(t),d=M4(l,v);if(!d)return;a0=[...a0.filter(i1=>t.timeStamp-i1.time<100),{position:v,time:t.timeStamp}],l=l.filter(i1=>!E1(i1)?.host.contains(i1));let V=l.map(b0).sort((i1,a1)=>i1.start-a1.start),_=w4(V,v),R=v-_/2,e1=V[0].start,y=V[V.length-1].start+V[V.length-1].size-_;E0(d,_),Z.set(J4(R,e1,y,_)),C().forEach(i1=>i1.classList.toggle("lg-navbar__preview",i1===d))},{passive:!0,signal:h});function m3(t,e){let l=G2();if(l&&!x0(l.host,e,12)){let o=t.filter(v=>!l.host.contains(v));if(o.length)return f4(o,e)}return f4(t,e)}function a8(t){if(!n1)return!1;let e=B1(n1);return U0().some(l=>{if(!s0(l)||!l.getClientRects().length)return!1;let o=B1(l);return x0(l,t,12)?!0:o.top<e.top&&t.y>=o.top&&t.y<=e.top+e.height/3&&t.x>=Math.min(o.left,e.left)-12&&t.x<=Math.max(o.left+o.width,e.left+e.width)+12})}function c8(t,e){if(!z)return;let l=f0(t),o=m3(e,l);if(!o)return;let v=n1&&o===n1&&x0(n1,l,4);if(v&&z.collapseBeforePreview===void 0)z.collapseBeforePreview=k1,f2(!k1),e=K0(),l=f0(t);else if(!v&&z.collapseBeforePreview!==void 0&&!(z.collapseBeforePreview&&a8(l))){let d1=z.collapseBeforePreview;if(delete z.collapseBeforePreview,f2(d1),e=K0(),l=f0(t),o=m3(e,l),!o)return}let d=E1(o),V=d?.button===o&&X7(o,l),_=z.openedOverflow,R=_?.host.contains(o)&&x0(_.host,l,12);V&&!d.popover.open?(a3(d),d.popover.open&&(z.openedOverflow=d),_0()):_?.popover.open&&!V&&!R&&(_.popover.hide({reason:"selection"}),_0()),a0=[...a0.filter(m1=>t.timeStamp-m1.time<100),{position:l.x,time:t.timeStamp}],C().forEach(m1=>m1.classList.toggle("lg-navbar__preview",m1===o));let e1=R2(o);if(a.classList.toggle("lg-navbar--lens-away",e1),e1)return;let y=B1(o),a1=e.filter(m1=>E1(m1)?.host.contains(m1)!==d?.host.contains(o)?!1:Math.abs(B1(m1).top-y.top)<4).map(m1=>({start:B1(m1).left,size:B1(m1).width})).sort((m1,d1)=>m1.start-d1.start),O=w4(a1,l.x),h1=a1[0].start,u1=a1[a1.length-1].start+a1[a1.length-1].size-O;E0(o,O),Z.set(J4(l.x-O/2,h1,u1,O))}a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!D0("tap"))return;let e=W0(t);e&&Y7(e).to(1)},{signal:h}),window.addEventListener("pointerup",d2,{signal:h}),window.addEventListener("pointercancel",d2,{signal:h}),window.addEventListener("pointerup",t=>n3(t),{signal:h}),window.addEventListener("pointercancel",t=>n3(t,!0),{signal:h}),a.addEventListener("lostpointercapture",t=>{t.target===a&&n3(t,!0)},{signal:h}),a.addEventListener("click",t=>{t.detail===0||performance.now()-D>1e3||(D=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),a.addEventListener("click",t=>{if(E&&t.detail>0){E=!1,t.stopPropagation();return}let e=W0(t);!e||w||(b4(e,{keyboard:t.detail===0}),M1())},{signal:h}),a.addEventListener("focusin",t=>{if(!X2()||!(t.target instanceof HTMLElement))return;let e=t.target.getBoundingClientRect(),l=a.getBoundingClientRect();H()?a.scrollTop+=Math.min(0,e.top-l.top)+Math.max(0,e.bottom-l.bottom):a.scrollLeft+=Math.min(0,e.left-l.left)+Math.max(0,e.right-l.right)},{signal:h}),k8(a,h,i,c,{vertical:H,buttonAt:W0,reorderPeers:t=>p2(t).filter(e=>f1(e)&&!c0(e)),moveTo:z4});function C4(t){f=t,t?a.dataset.lgNavbarPosition=t:delete a.dataset.lgNavbarPosition,a.classList.toggle("lg-navbar--vertical",H()),M1(!0)}let g0=!1,T0="natural";function e8(){a.classList.toggle("lg-navbar--equal",g0),a.classList.toggle("lg-navbar--equal-truncate",g0&&T0==="truncate"),a.classList.toggle("lg-navbar--equal-grow",g0&&T0==="grow"),g0&&T0==="natural"&&!a.classList.contains("lg-navbar--multirow")&&C().some(t=>f1(t)&&!E1(t)?.host.contains(t)&&!s8(t))&&a.classList.remove("lg-navbar--equal")}function s8(t){let e=getComputedStyle(t),l=t.getBoundingClientRect().width-parseFloat(e.paddingLeft)-parseFloat(e.paddingRight);return[...t.children].every(o=>o.classList.contains("lg-navbar__badge")||o.classList.contains("lg-navbar__sr")||o.getBoundingClientRect().width<=l+1)}function l8(t,e=T0){g0=t,T0=e,M1(!0)}function h8(t){a.classList.toggle("lg-navbar--no-labels",!t),M1(!0)}function x4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?a.style.removeProperty("--lg-nav-background"):a.style.setProperty("--lg-nav-background",t)}function L4({style:t,accent:e,background:l,radius:o,blur:v,pressScale:d,dragScale:V}={}){function _(y){if(y===void 0)return;let i1=typeof y=="number"?[y]:y;if(i1.some(a1=>!Number.isFinite(a1)||a1<=0))throw new RangeError("Lens scales must be positive finite numbers.");return i1.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");let R=_(d),e1=_(V);t?r.dataset.navbarLens=t:delete r.dataset.navbarLens;for(let[y,i1]of[["--lg-nav-lens-accent",e],["--lg-nav-lens-background",l],["--lg-nav-lens-radius",o],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",R],["--lg-nav-lens-drag-scale",e1]])i1===void 0?r.style.removeProperty(y):r.style.setProperty(y,i1)}let v3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},e0=V8(a,v3,{items:C,closePopovers:()=>{n2();for(let t of $.values())t.hide()},markCurrent:i3,sync:()=>M1(!0),lastMore:()=>G1().at(-1)?.button}),i8=new Map(Object.values(v3).map(t=>[t,{value:a.style.getPropertyValue(t),priority:a.style.getPropertyPriority(t)}]));function g3(t={}){for(let[e,l]of Object.entries(v3)){let o=t[e];if(o)a.style.setProperty(l,o);else{let v=i8.get(l);v?.value?a.style.setProperty(l,v.value,v.priority):a.style.removeProperty(l)}}H4()}function H4(){I&&(w1(),o1(),C1())}let z1=c.collapsible===!0?{}:c.collapsible||void 0,k1=z1?.initial==="collapsed",L0=k1,Y0=!1,u3=!1,b2,p3=K1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{u3=!1,M1()}}),w2=[],n1,d3,u0=new Map,A4=0,z3=!1,y1=K1(k1?0:1,()=>{z3||(H0(),a.classList.contains("lg-navbar--split")&&y4(w2,U2(a).pad/2),V4()||B4(!0))},{response:.4,dampingRatio:1,...z1?.spring,precision:.001,onRest:M2});function M2(){if(U=G(),N=void 0,b2&&z?.collapseBeforePreview===void 0){let{value:t}=b2;b2=void 0,E4(t)}else r0(x.matches);z?.collapseBeforePreview!==void 0||!Y0||(Y0=!1,c.onCollapseEnd?.(L0))}let b3=[];function o8(){let t=v2().filter(e=>e.getAttribute("aria-current")==="page");return c.warnOnMultipleCurrent&&t.length>1&&(t.length!==b3.length||t.some((e,l)=>e!==b3[l]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',a),b3=t,t.reduce((e,l)=>!e||F==="rows"&&R0(l)>R0(e)?l:e,void 0)}function w3(){let t=o8(),e=E1(t);for(let{button:d}of G1())d.toggleAttribute("data-navbar-overflow-current",e?.button===d);let l=G2();if(l&&f1(l.button))return l.button;let o=n1 instanceof HTMLButtonElement||n1 instanceof HTMLAnchorElement?n1:void 0;if(u3&&o&&a.contains(o)&&f1(o))return o;if(t&&A0(t)&&(k1||!f1(e?.button??t))){let d=e?.button??t;return!k1&&y1.value>.35&&d.getClientRects().length&&!d.hidden?d:v2().find(V=>V.hasAttribute("data-navbar-collapsed-current")&&!A0(V)&&f1(V)&&!D1.has(V))??(o&&a.contains(o)&&f1(o)?o:void 0)??(e&&f1(e.button)?e.button:void 0)??X().find(V=>!A0(V)&&!D1.has(V))}let v=e?.button??t;return v&&f1(v)?v:void 0}function V4(){if(!z?.dragging||z.collapseBeforePreview===void 0)return!1;let t=C().find(e=>e.classList.contains("lg-navbar__preview")&&f1(e));if(t&&!E1(t)?.host.contains(t)&&(E0(t,v1),t===n1)){let{start:e,size:l}=b0(t);Z.set(e+(l-v1)/2)}return!0}function y4(t,e){if(t3(t.map(v=>v.map(({element:d})=>d)),a,e),!z1)return;let l=j1.filter(v=>v.parentElement===a),o=J0();t.forEach((v,d)=>{let V=v.every(({element:_,row:R})=>s0(_,R,o));l[d]?.style.setProperty("opacity",V?String(y1.value):"1")})}function U0(){let t=[...D1.keys()].filter(e=>D1.get(e)===a);return[...a.querySelectorAll(Z2),...X1(a),...t].filter(e=>e!==n1&&!c0(e))}function J0(){return Math.max(1,...U0().map(t=>h0(t)??1))}function s0(t,e=h0(t)??1,l=J0()){return!!(z1&&j0()&&F==="rows"&&t!==n1&&(!c0(t)||q?.perRow===!0)&&!t.contains(n1??null)&&(z1.rows?.includes(e)??e<l))}function r8(){if(!z1||!n1?.hasAttribute("data-navbar-generated"))return;let t=J0(),e=[...a.querySelectorAll(Z2)].reverse().find(o=>!o.hidden&&(h0(o)??1)===t)??a,l=G1().find(({button:o})=>o.parentElement===e)?.button??null;(n1.parentElement!==e||e!==a&&n1.nextElementSibling!==l)&&e.insertBefore(n1,l),e===a?n1.dataset.navbarRow=String(t):delete n1.dataset.navbarRow,n1.hidden=!j0()||F!=="rows"||!U0().some(o=>s0(o,h0(o)??1,t))}function p0(t){let e=u0.get(t);e&&(t.inert=e.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),u0.delete(t))}function H0(t=!1){let e=Math.min(1,Math.max(0,y1.value)),l=e>0&&e<1,o=!!(z1&&j0()&&F==="rows"&&!e0.state),v=J0(),d=o?[...U0(),...G1().filter(({button:y})=>y.parentElement===a&&!y.hidden).map(({button:y})=>y)].filter(y=>!E1(y)?.host.contains(y)&&s0(y,h0(y)??1,v)):[];for(let y of u0.keys())(!d.includes(y)||!l&&!k1&&e===1)&&p0(y);if(!o){a.classList.remove("lg-navbar--collapsing");return}l&&!a.classList.contains("lg-navbar--collapsing")&&(A4=I1(getComputedStyle(a).rowGap)*2),a.classList.toggle("lg-navbar--collapsing",l),a.style.setProperty("--_lg-collapse-progress",String(e));let V=e>0&&d.some(y=>t||!y.style.getPropertyValue("--_lg-collapse-height")),_=z1?.anchor,R=typeof _=="string"?a.querySelector(_):_,e1=V?(R??n1)?.getBoundingClientRect():void 0;for(let y of d)if(!(!k1&&e===1)){if(u0.has(y)||u0.set(y,{inert:y.inert}),(t||!y.style.getPropertyValue("--_lg-collapse-height"))&&e>0){y.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let i1=getComputedStyle(y),a1=y.getBoundingClientRect();if(y.style.setProperty("--_lg-collapse-height",`${a1.height}px`),y.style.removeProperty("--_lg-collapse-x"),y.style.removeProperty("--_lg-collapse-y"),e1){y.style.setProperty("--_lg-collapse-x",`${e1.left+(e1.width-a1.width)/2-a1.left}px`);let O=Math.sign(e1.top-a1.top)*Math.min(20,Math.abs(e1.top-a1.top));y.style.setProperty("--_lg-collapse-y",`${O}px`)}y.style.setProperty("--_lg-collapse-padding",i1.paddingTop)}y.inert=!0,y.classList.toggle("lg-navbar__collapse-hidden",e===0),y.classList.toggle("lg-navbar__collapse-unit",l)}B0.forEach((y,i1)=>{let O=[w2[i1],w2[i1+1]].some(h1=>h1?.every(({element:u1,row:m1})=>s0(u1,m1,v)));l?y.style.height=`${A4*(O?e:1)}px`:y.style.removeProperty("height")})}function A0(t){let e=D1.get(t)??t.closest("[data-navbar-section]");return s0(e&&e!==a?e:t)}function k4(t){if(!z1||h.aborted)return;z&&delete z.collapseBeforePreview;let e=L0!==t;e&&(Y0=!0),L0=t,f2(t),e&&c.onCollapse?.(t),y1.moving||M2()}function n8(t){L0!==t&&(Y0=!0,L0=t,c.onCollapse?.(t)),y1.moving||M2()}function Z4(){!x.matches&&t1()&&(u3=!0,p3.set(0),p3.to(1)),k4(!k1),M1()}function f2(t){if(!(!z1||t===k1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let e=document.activeElement,l=C().find(v=>v===e||v.contains(e)),o=l&&(D1.get(l)??l.closest("[data-navbar-section]")??l);o&&s0(o)&&(n1??X().find(v=>!s0(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(k1=t,n2(),C2(),x.matches||!t1()||F!=="rows"||H())y1.set(t?0:1),r0(!0);else{if(N??=k(),!t&&y1.value===0){for(let e of u0.keys())p0(e);z3=!0,y1.set(1e-4),z3=!1,r0(!1),H0(!0)}else y1.moving||H0(!0);y1.to(t?0:1)}}}function C2(){if(!n1||!z1||(n1.setAttribute("aria-expanded",String(!k1)),!n1.classList.contains("lg-navbar__collapse-toggle")))return;let t=k1?z1.showLabel??"Show":z1.hideLabel??"Hide";n1.setAttribute("aria-label",t);let e=n1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");e&&(e.textContent=t);let l=n1.querySelector(".lg-navbar__collapse-sizing");l&&(l.dataset.label=k1?z1.hideLabel??"Hide":z1.showLabel??"Show")}function F4(){if(!(!z1||z1.toggle===!1)){if(z1.toggle instanceof HTMLElement){n1=z1.toggle;let t=n1,e=new AbortController,l=["data-navbar-action","data-navbar-overflow","aria-expanded"],o=l.map(v=>t.getAttribute(v));d3=()=>{e.abort(),l.forEach((v,d)=>{let V=o[d];V===null?t.removeAttribute(v):t.setAttribute(v,V)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),Z4()},{signal:e.signal})}else{let t=document.createElement("button");n1=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let e=D3("M6 9l6 6 6-6");e.setAttribute("data-navbar-icon",""),e.setAttribute("aria-hidden","true");let l=document.createElement("span");l.setAttribute("data-navbar-label","");let o=l.cloneNode();o.className="lg-navbar__collapse-sizing",o.setAttribute("aria-hidden","true"),t.append(e,l,o)}n1.setAttribute("data-navbar-action",""),n1.setAttribute("data-navbar-overflow","never"),C2()}}function S4(){n1?.hasAttribute("data-navbar-generated")&&n1.remove(),d3?.(),d3=void 0,n1=void 0}function m8(t){let e=z1;z1=t===!0?{}:t||void 0,(!e||!z1||(e.toggle??"auto")!==(z1.toggle??"auto"))&&(S4(),F4());let l=z1?e?L0:z1.initial==="collapsed":!1;(!z1||!e)&&(k1=L0=l,Y0=!1,y1.set(l?0:1)),C2(),H0(!0)}function E4(t){let e=Q4(t);(e?.style!==q?.style||e?.surface!==q?.surface||e?.trigger!==q?.trigger||e?.label!==q?.label||e?.icon!==q?.icon||e?.moreLabel!==q?.moreLabel||e?.boundary!==q?.boundary)&&O2(),q=e,M1(!1)}let x2,L2=new Set,P0=K1(0,t=>{a.style.setProperty("--_lg-compact",t.toFixed(4)),B4()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>M3(t>.5)});function B4(t=!1){let e=w3();if(z?.dragging)return;if(!e?.getClientRects().length){r.hidden=!0;return}E0(e,void 0,t&&!x.matches);let l=b0(e).start;t&&!x.matches?Math.abs(l-Z.target)>.05&&(o1(),Z.to(l)):(Z.set(l),w1())}function M3(t){a.classList.toggle("lg-navbar--compact",t),a.classList.remove("lg-navbar--compacting"),a.style.removeProperty("--_lg-compact");for(let e of L2)e.style.removeProperty("--_lg-label-w"),e.style.removeProperty("--_lg-label-h");L2.clear(),M1(!0),y1.moving&&H0(!0)}function f3(t){if(z?.dragging){g=t;return}if(g=void 0,t!==L){if(L=t,c.onCompactChange?.(t),x.matches||!t1()){P0.set(t?1:0),M3(t);return}a.classList.contains("lg-navbar--compacting")||(P0.set(t?0:1),a.style.setProperty("--_lg-compact",t?"0":"1")),a.classList.add("lg-navbar--compacting"),a.classList.remove("lg-navbar--compact");for(let e of a.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))L2.add(e),e.style.setProperty("--_lg-label-w",`${e.scrollWidth+1}px`),e.style.setProperty("--_lg-label-h",`${e.scrollHeight}px`);P0.to(t?1:0),t||M1(!0)}}function D4(t){x2?.(),x2=void 0,a.classList.toggle("lg-navbar--compactable",!!t),t&&(x2=T3(t===!0?{}:t,f3))}let d0,V0=new Map,q4,Q0=0;function v8(t){let e=V0.get(t);return e||(e=K1(0,l=>{l<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",l.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),V0.set(t,e)),e}function T4(){if(Q0=0,!d0)return;let t=q4,e=d0.range;for(let l of C()){let o=0,v=R2(l);if(t&&f1(l)&&!v){let V=B1(l),_=t.x-(V.left+V.width/2),R=t.y-(V.top+V.height/2),e1=H()?Math.abs(R):Math.abs(_),y=Math.max(0,H()?Math.abs(_)-V.width/2:Math.abs(R)-V.height/2),i1=Math.hypot(e1,y*1.5),a1=!!z?.dragging&&y>0;o=i1<e&&!a1?(1+Math.cos(Math.PI*i1/e))/2:0}let d=V0.get(l);(o>0||d&&d.target!==0)&&v8(l).to(o)}}function X0(t){if(!(!d0||x.matches)){if(q4=t,!t){T4();return}Q0||(Q0=i.frame(T4))}}function C3(){cancelAnimationFrame(Q0),Q0=0;for(let[t,e]of V0)e.stop(),t.style.removeProperty("--_lg-magnify");V0.clear()}function P4(t){let e=t===!0?{}:t||void 0;d0=e?{scale:e.scale??1.4,lift:e.lift??10,range:e.range??110}:void 0,a.classList.toggle("lg-navbar--magnify",!!d0),d0?(a.style.setProperty("--_lg-magnify-scale",String(d0.scale)),a.style.setProperty("--_lg-magnify-lift",`${d0.lift}px`)):(a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),C3())}a.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!z&&X0(f0(t))},{signal:h,passive:!0}),a.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!z&&X0(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!z||z.id!==t.pointerId)return;let e=f0(t);if(z.dragging&&!r.hidden&&!a.classList.contains("lg-navbar--lens-away")){let l=B1(r);H()?e.x=l.left+l.width/2:e.y=l.top+l.height/2}X0(e)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&X0(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>X0(void 0),{signal:h}),x.addEventListener("change",()=>{if(x.matches){C3(),y1.moving&&(y1.set(k1?0:1),M2()),P0.moving&&(P0.stop(),M3(L)),(Z.moving||A.moving)&&r0(!0);for(let t of v0.keys())q0(t);for(let t of N0.keys())O0(t)}},{signal:h});let _4=!1,x3=0,H2,I4=i.observe(new ResizeObserver(()=>{h.aborted||x3||(x3=i.frame(()=>{x3=0,!z?.dragging&&!y1.moving&&!a.classList.contains("lg-navbar--compacting")&&(_4?M1(!0):r0(!0)),_4=!0;let{width:t,height:e}=a.getBoundingClientRect();(!H2||H2.width!==t||H2.height!==e)&&(H2={width:t,height:e},c.onResize?.({width:t,height:e}))}))}));I4.observe(a),a.parentElement&&I4.observe(a.parentElement);let L3=0;addEventListener("resize",()=>{L3||(L3=i.frame(()=>{L3=0,(g0||q||F!=="row")&&!z?.dragging&&M1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>M1(!0),{signal:h}),g0=c.equalWidth??!1,T0=c.equalWidthOverflow??"natural",L=c.compact??!1,a.classList.toggle("lg-navbar--compact",L),a.classList.toggle("lg-navbar--no-labels",!(c.labels??!0)),x4(c.background),b.setTransparency(c.transparency),g3(c.colors);let H3=!1,A3;function g8(t){t!==A3&&(A3?.classList.remove("lg-navbar__preview"),A3=t,t?(a.classList.add("lg-navbar--dragging"),o1(),E0(t),Z.to(b0(t).start),t.classList.add("lg-navbar__preview")):(a.classList.remove("lg-navbar--dragging"),w1(),M1()))}function u8(t){if(H3=t,a.classList.toggle("lg-navbar--lens-away",t),t){for(let e of C())e.classList.remove("lg-navbar__preview");w1()}else z?.dragging&&o1()}let R4=c.hoverNavigation&&y8(a,c.hoverNavigation===!0?{}:c.hoverNavigation,t=>{let e=t?.closest("button, a[href]");return e&&C().includes(e)&&f1(e)&&!k3(e)&&Z3(e)&&!e.closest("[data-navbar-no-hover]")?e:void 0},()=>t1()&&!w,h,{handoff:g8,away:u8});L4(c.lens),b.setContrast(c.contrast),D4(c.scrollCompact),P4(c.magnify),v4(c.animations);let G4=k1;return G4&&(k1=!1,y1.set(1)),F4(),C4(f),G4&&(k1=!0,C2(),y1.set(0),r0(!0)),m4=!0,{sync:()=>M1(),setPosition:C4,setLabels:h8,setEqualWidth:l8,setBackground:x4,setTransparency:b.setTransparency,refreshRefraction:()=>p?.refreshSources(),setColors:g3,refreshColors:H4,setLens:L4,setCollapsed:k4,get collapsed(){return z?.collapseBeforePreview??k1},setItemHidden:N7,update:O7,setItemVisibility(t,{icon:e,label:l}){if(!C().includes(t))throw new Error("The button does not belong to this navbar.");e!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!e),l!==void 0&&t.toggleAttribute("data-navbar-hide-label",!l),M1(!0)},setReorderMode(t){w=!!(c.reorderable&&t),a.classList.toggle("lg-navbar--reordering",w),M1(!0)},reorder:d4,select(t){if(!C().includes(t))throw new Error("The button does not belong to this navbar.");i3(t),M1()},setLayout(t,e){F=t,K=e,M1(!0)},setOverflow(t){y1.moving?b2={value:t}:E4(t)},get overflowItems(){return[...m2]},openOverflow:R7,closeOverflow(){n2()},setBadge(t,e){if(!C().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");M.set(t,e),M1(!0)},setCompact:f3,setScrollCompact:D4,get compact(){return L},setContrast:b.setContrast,setBackdrop:b.setBackdrop,showContextActions:(t,e)=>e0.show(t,e),hideContextActions:()=>e0.hide(),get contextActive(){return e0.state!==void 0},setMagnify:P4,setAnimations:v4,createPopover(t,e,l={}){if(!C().includes(t))throw new Error("The button does not belong to this navbar.");$.get(t)?.destroy();let o=X4(t,e,{container:a,anchor:t.parentElement??a,spring:()=>D0("popovers"),...l,bindTrigger:!1,className:`lg-navbar__popover${l.className?` ${l.className}`:""}`}),v=o.destroy,d=Object.assign(Object.create(o),{destroy(){v(),$.get(t)===d&&$.delete(t),M1(!0)}});return $.set(t,d),M1(!0),d},destroy(){R4&&R4(),e0.hide(!1);for(let t of[...$.values()])t.destroy();M.destroy(),w1();for(let t of v0.keys())q0(t);for(let t of N0.keys())O0(t);for(let[t,e]of C0)e.stop(),t.style.removeProperty("--_lg-press");C0.clear();for(let[t,e]of z2)e.stop(),t.style.removeProperty("--_lg-bounce");z2.clear(),s.abort(),y1.stop(),A.stop(),Z.stop();for(let t of u0.keys())p0(t);a.style.removeProperty("--_lg-collapse-progress"),p3.stop(),S4(),b.destroy(),x2?.(),P0.stop();for(let t of L2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");a.style.removeProperty("--_lg-compact"),C3(),a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),O2(),r4(),n4(),p?.destroy(),Z.stop(),z&&a.hasPointerCapture(z.id)&&a.releasePointerCapture(z.id),C().forEach(t=>t.classList.remove("lg-navbar__preview")),J.forEach(t=>t.removeAttribute("aria-label")),delete a.dataset.lgNavbarPosition,a.removeAttribute("data-lg-navbar-backdrop"),a.style.removeProperty("--lg-nav-background"),a.style.removeProperty("--lg-nav-tint"),g3();for(let t of[...a.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&a.classList.remove(t);r.remove(),N1?.remove();for(let t of[a,...a.querySelectorAll("*")]){let e=n.get(t);for(let l of["class","style"])!e?.[l]&&t.getAttribute(l)?.trim()===""&&t.removeAttribute(l)}}}}var a5=`.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 4px;
  gap: 1px;
  background: none;
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
.lg-navbar--enabled:not(.lg-navbar--sectioned)::before,
.lg-navbar--enabled > [data-navbar-section]::before,
.lg-navbar--enabled .lg-navbar__surface::before,
.lg-navbar--enabled .lg-navbar__overflow--shared::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  border: 1px solid var(--lg-nav-rim, rgb(255 255 255 / .7));
  border-radius: 999px;
  box-shadow: inset 0 1px 0 var(--lg-nav-highlight, rgb(255 255 255 / .9)), 0 10px 28px var(--lg-nav-shadow, rgb(22 37 56 / .24));
  -webkit-backdrop-filter: blur(calc(16px * var(--lg-nav-tint, .4))) saturate(calc(1 + .55 * var(--lg-nav-tint, .4)));
  backdrop-filter: var(--lg-nav-refraction-filter, blur(0px)) blur(calc(var(--lg-nav-blur, 16px) * var(--lg-nav-tint, .4))) saturate(calc(1 + .55 * var(--lg-nav-tint, .4)));
  pointer-events: none;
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
  background: var(--lg-nav-background, var(--lg-nav-tint-surface, var(--lg-nav-surface, rgb(245 249 255 / .78))));
  opacity: var(--lg-nav-tint, 1);
  pointer-events: none;
}
.lg-navbar--custom-tint { --lg-nav-tint-surface: var(--lg-nav-opaque, #f5f9ff); }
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
  z-index: 1;
  pointer-events: none;
  --_lg-lens-icon-color: var(--lg-nav-icon-accent, var(--lg-nav-accent, #2152a5));
  --_lg-lens-accent: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 85%, white));
  --_lg-lens-rim: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 75%, var(--lg-nav-highlight, white)));
  --_lg-lens-drag-rim: var(--lg-nav-lens-accent, color-mix(in oklab, var(--_lg-lens-icon-color) 70%, white));
  border-radius: var(--lg-nav-lens-radius, 999px);
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill,
    color-mix(in srgb, var(--_lg-lens-accent) calc(45% * var(--lg-nav-tint, .4)), transparent)));
  box-shadow: inset 0 1px 0 var(--lg-nav-highlight, rgb(255 255 255 / .9)), inset 0 0 0 var(--_lg-lens-rim-width, 1px) var(--_lg-lens-rim), 0 2px 6px var(--lg-nav-shadow, rgb(22 37 56 / .24));
  transition: scale .32s var(--lg-nav-spring, cubic-bezier(.2, 1.4, .4, 1)), box-shadow .2s var(--lg-nav-ease, ease);
}
.lg-navbar--enabled.lg-navbar--pressed .lg-navbar__lens {
  scale: var(--lg-nav-lens-press-scale, 1.08 1.05);
  box-shadow: inset 0 1px 0 var(--lg-nav-highlight, rgb(255 255 255 / .9)), inset 0 0 0 var(--_lg-lens-rim-width, 1px) var(--_lg-lens-rim), 0 6px 16px var(--lg-nav-shadow, rgb(22 37 56 / .24));
}
.lg-navbar--enabled.lg-navbar--dragging .lg-navbar__lens {
  /* iOS: while dragged, the lens swells past the bar into a clear bubble with a faint rainbow rim. */
  scale: var(--lg-nav-lens-drag-scale, 1.22 1.38);
  background: var(--lg-nav-lens-background, var(--_lg-lens-fill,
    radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / .22), transparent 60%),
    color-mix(in srgb, var(--_lg-lens-accent) 18%, transparent)));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / .85),
    inset 0 0 0 var(--_lg-lens-rim-width, 1px) var(--_lg-lens-drag-rim),
    inset 2px 0 3px -1px rgb(255 60 170 / .45),
    inset -2px 0 3px -1px rgb(40 200 255 / .5),
    inset 0 -2px 3px -1px rgb(120 255 190 / .35),
    0 8px 22px var(--lg-nav-shadow, rgb(22 37 56 / .24));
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
}
@media (prefers-reduced-transparency: reduce) {
  .lg-navbar--enabled.lg-navbar--dragging .lg-navbar__lens {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .lg-navbar__lens[data-navbar-lens="tinted"] {
    --_lg-lens-fill: color-mix(in srgb, var(--_lg-lens-accent) 24%, var(--lg-nav-tint-surface, var(--lg-nav-opaque, #f5f9ff)));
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
    background: var(--lg-nav-opaque, #f5f9ff);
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
  color: var(--lg-nav-accent, #2152a5);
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
  color: var(--lg-nav-icon-accent, var(--lg-nav-accent, #2152a5));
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
.lg-navbar--enabled .lg-navbar__more[data-navbar-overflow-current] { color: var(--lg-nav-accent, #2152a5); }

/* Anchored popovers */
.lg-popover {
  position: absolute;
  z-index: var(--lg-popover-z, 20);
  box-sizing: border-box;
  min-width: 150px;
  width: max-content;
  max-width: min(280px, var(--_lg-popover-room, calc(100vw - 16px)));
  padding: 4px;
  border: 1px solid var(--lg-nav-rim, rgb(255 255 255 / .7));
  border-radius: var(--lg-popover-radius, 16px);
  background: var(--lg-popover-background, var(--lg-nav-opaque, #f5f9ff));
  color: var(--lg-popover-color, var(--lg-nav-muted, #1b2a40));
  box-shadow: 0 10px 28px var(--lg-nav-shadow, rgb(22 37 56 / .24));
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
  background: color-mix(in srgb, var(--lg-nav-accent, #2152a5) 13%, transparent);
  color: var(--lg-nav-accent, #2152a5);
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
  background: var(--lg-nav-surface, rgb(245 249 255 / .78));
  border: 1px solid var(--lg-nav-rim, rgb(255 255 255 / .7));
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
.lg-navbar--context > :not([data-navbar-context], .lg-navbar__lens, .lg-navbar__refraction-assets) { display: none !important; }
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
.lg-navbar--enabled[data-lg-navbar-backdrop="dark"] {
  --lg-nav-rim: var(--lg-nav-on-dark-rim, rgb(255 255 255 / .4));
  --lg-nav-highlight: var(--lg-nav-on-dark-highlight, rgb(255 255 255 / .45));
  --lg-nav-tint-surface: var(--lg-nav-on-dark-surface, #263a52);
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
  outline: 2px solid var(--lg-nav-focus, var(--lg-nav-accent, #2152a5));
  outline-offset: -2px;
}

/* Increase Contrast: an almost opaque surface, a solid rim, a stronger lens ring and full-strength labels. */
@media (prefers-contrast: more) {
  .lg-navbar--enabled {
    --lg-nav-tint: 1;
    --lg-nav-rim: color-mix(in srgb, currentColor 55%, transparent);
    --lg-nav-surface: var(--lg-nav-opaque, rgb(245 249 255 / .97));
    --lg-nav-muted: currentColor;
  }
  .lg-navbar--enabled .lg-navbar__lens:not([hidden]) { --_lg-lens-rim-width: 2px; }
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
  .lg-navbar__ink { display: none; }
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
`;var H1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',A1='</title><path d="',V1='"/></svg>';var c5={title:".NET",slug:"dotnet",get svg(){return H1+".NET"+A1+this.path+V1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var e5={title:"C",slug:"c",get svg(){return H1+"C"+A1+this.path+V1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},s5={title:"C++",slug:"cplusplus",get svg(){return H1+"C++"+A1+this.path+V1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var l5={title:"Crystal",slug:"crystal",get svg(){return H1+"Crystal"+A1+this.path+V1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var h5={title:"Dart",slug:"dart",get svg(){return H1+"Dart"+A1+this.path+V1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var i5={title:"Discord",slug:"discord",get svg(){return H1+"Discord"+A1+this.path+V1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var o5={title:"Elixir",slug:"elixir",get svg(){return H1+"Elixir"+A1+this.path+V1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var r5={title:"F#",slug:"fsharp",get svg(){return H1+"F#"+A1+this.path+V1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var n5={title:"GNU Bash",slug:"gnubash",get svg(){return H1+"GNU Bash"+A1+this.path+V1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var m5={title:"Go",slug:"go",get svg(){return H1+"Go"+A1+this.path+V1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var v5={title:"Haxe",slug:"haxe",get svg(){return H1+"Haxe"+A1+this.path+V1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var g5={title:"JavaScript",slug:"javascript",get svg(){return H1+"JavaScript"+A1+this.path+V1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var u5={title:"Julia",slug:"julia",get svg(){return H1+"Julia"+A1+this.path+V1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var p5={title:"Kotlin",slug:"kotlin",get svg(){return H1+"Kotlin"+A1+this.path+V1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var d5={title:"Lua",slug:"lua",get svg(){return H1+"Lua"+A1+this.path+V1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var z5={title:"Nim",slug:"nim",get svg(){return H1+"Nim"+A1+this.path+V1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var b5={title:"OpenJDK",slug:"openjdk",get svg(){return H1+"OpenJDK"+A1+this.path+V1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var w5={title:"PHP",slug:"php",get svg(){return H1+"PHP"+A1+this.path+V1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var M5={title:"Python",slug:"python",get svg(){return H1+"Python"+A1+this.path+V1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var f5={title:"Ruby",slug:"ruby",get svg(){return H1+"Ruby"+A1+this.path+V1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var C5={title:"Rust",slug:"rust",get svg(){return H1+"Rust"+A1+this.path+V1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var x5={title:"Scala",slug:"scala",get svg(){return H1+"Scala"+A1+this.path+V1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var L5={title:"Swift",slug:"swift",get svg(){return H1+"Swift"+A1+this.path+V1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var H5={title:"TypeScript",slug:"typescript",get svg(){return H1+"TypeScript"+A1+this.path+V1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var A5={title:"Zig",slug:"zig",get svg(){return H1+"Zig"+A1+this.path+V1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var V5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P3=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var W5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var W6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var K6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var Y6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var U6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var J6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var xt={"issue-open":O6,"issue-closed":W6,"pull-open":K6,"pull-closed":Y6,"pull-merged":U6,"pull-draft":J6,"book-open":I5,package:R5,blocks:G5,"circle-dot":j5,"git-pull-request":N5,pencil:O5,settings:M6,"arrow-left":z6,"layout-grid":W5,library:K5,monitor:Y5,sun:U5,moon:J5,palette:Q5,user:X5,shield:$5,inbox:t6,wrench:a6,"chevron-right":c6,"message-square-plus":e6,play:s6,pause:l6,"rotate-ccw":h6,"arrow-right":d6,"arrow-up":m6,"arrow-down":v6,history:g6,ellipsis:u6,"chevron-left":p6,tag:n6,house:r6,"chevrons-down":i6,"chevrons-up":o6,code:P3,github:w6,"external-link":b6,"git-commit":f6,"heart-pulse":x6,sparkles:C6,"calendar-clock":L6,"thumbs-up":H6,"thumbs-down":A6,gauge:V6,"trending-up":y6,users:k6,activity:Z6,"shield-check":F6,newspaper:S6,info:E6,"circle-plus":B6,layers:D6,image:q6,shuffle:T6,"chart-bar":P6,"arrow-up-right":_6,discord:i5.svg,"volume-2":I6,"badge-check":R6,zap:G6,"zoom-in":j6,"zoom-out":N6,search:V5,star:q5,calendar:P5,boxes:_5,"git-fork":T5,"sliders-horizontal":y5,"refresh-cw":k5,plus:Z5,x:F5,check:S5,minus:E5,"alert-triangle":B5,"list-filter":D5},Q6={c:e5,"c++":s5,"c#":c5,"f#":r5,crystal:l5,dart:h5,elixir:o5,go:m5,haxe:v5,java:b5,javascript:g5,julia:u5,kotlin:p5,lua:d5,nim:z5,php:w5,python:M5,ruby:f5,rust:C5,scala:x5,shell:n5,swift:L5,typescript:H5,zig:A5},Lt={java:"E76F00"};function _3(a){let c=a.toLowerCase(),s=Lt[c]??Q6[c]?.hex;return s?`#${s}`:void 0}function i0(a=document){for(let c of a.querySelectorAll("[data-icon], [data-language-icon]")){let s=c.dataset.languageIcon,h=s&&Q6[s.toLowerCase()];c.innerHTML=s?h?h.svg:P3:xt[c.dataset.icon??""]??"",c.setAttribute("aria-hidden","true");let i=s&&_3(s);i&&c.closest(".language-pill, .info-language")?.style.setProperty("--language-color",i)}}function o0(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function s2(a,c,{response:s=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/s)**2,m=4*Math.PI*h/s,u=a,p=0,b=a,M=0,f=0,w=()=>{u=b,p=0,M=0,c(u),n?.(u)},g=z=>{let E=Math.min((z-f)/1e3,.1);f=z;let D=Math.max(4,Math.ceil(E*240));for(let F=0;F<D;F++){let K=E/D;p+=(-r*(u-b)-m*p)*K,u+=p*K}if(Math.abs(p)<i*10&&Math.abs(u-b)<i){w();return}c(u),M=requestAnimationFrame(g)};return{to(z,E){if(b=z,o0()){cancelAnimationFrame(M),w();return}E!==void 0&&(p=E),M||(f=performance.now(),M=requestAnimationFrame(g))},set(z){cancelAnimationFrame(M),M=0,u=b=z,p=0,c(u)},stop(){cancelAnimationFrame(M),M=0,p=0},get value(){return u},get target(){return b},get moving(){return M!==0}}}function X6(){let a=[];return{add(c,s=performance.now()){a.push({position:c,time:s}),a=a.filter(h=>s-h.time<=100)},velocity(c=performance.now()){let s=a.filter(n=>c-n.time<=100),h=s[0],i=s.at(-1);return!h||!i||i.time===h.time?0:(i.position-h.position)/(i.time-h.time)*1e3},reset(){a=[]}}}var Q3=document.createElement("style");Q3.dataset.liquidGlassNavbar="";Q3.textContent=a5;document.head.append(Q3);var q1=new Map,G3=()=>"startViewTransition"in document&&!o0();async function j3(a){let c=()=>{delete document.documentElement.dataset.navDirection};if(!G3()){a(),c();return}let s=document.startViewTransition(a);s.finished.finally(c),await s.updateCallbackDone.catch(()=>{})}function $6(a){let c=a.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),s=c?.parentElement,h=s?.dataset.navbarKey;if(!s||!h||!c)return;let i=[...s.querySelectorAll(":scope > [data-catalog-destination]")];return[h,D2(i,h,n=>n.dataset.catalogDestination??"").indexOf(c)]}var t7=new WeakMap;function Ht(a=document){for(let c of a.querySelectorAll("input.switch")){let s=t7.get(c);s?s.set(c.checked?1:0):(s=s2(c.checked?1:0,h=>c.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),t7.set(c,s),s.set(c.checked?1:0),c.addEventListener("change",()=>s?.to(c.checked?1:0)))}}function At(a=document){for(let c of a.querySelectorAll(".segmented")){if(c.dataset.sprung)continue;c.dataset.sprung="1";let s=document.createElement("span");s.className="segmented__thumb",s.setAttribute("aria-hidden","true"),c.prepend(s);let h=s2(0,m=>s.style.setProperty("--x",`${m}px`),{response:.36,dampingRatio:.9}),i=s2(0,m=>s.style.setProperty("--w",`${m}px`),{response:.36,dampingRatio:1}),n=!1,r=()=>{let m=c.querySelector("input:checked")?.closest("label");if(!m){s.hidden=!0;return}s.hidden=!1;let u=m.offsetLeft,p=m.offsetWidth;n?(h.to(u),i.to(p)):(h.set(u),i.set(p),n=!0)};c.addEventListener("change",r),new ResizeObserver(()=>{n=!1,r()}).observe(c),r()}}var n7=matchMedia("(prefers-color-scheme: dark)"),$1=document.querySelector(".catalog-floating-navigation"),Vt=["device","light","dark"];function _2(a,c,s){try{let h=localStorage.getItem(a);return h&&c.includes(h)?h:s}catch{return s}}var m7=()=>_2("discord-libraries-mode",Vt,"device");try{for(let a of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(a)}catch{}function v7(){let a=m7(),c=document.documentElement;a==="device"?delete c.dataset.theme:c.dataset.theme=a,delete c.dataset.palette,delete c.dataset.corners,c.dataset.catalogFont="system",N3(),q1.forEach(g7)}function g7(a){a.setBackground(void 0),a.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var yt=["matte","discord","nord","solarized","rose-pine","midnight","burgundy"],kt=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function u7(){try{let a=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return kt.includes(a)?a:""}catch{return""}}function Zt(a){let[c,s,h]=[1,3,5].map(n=>{let r=parseInt(a.slice(n,n+2),16)/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4}),i=.2126*c+.7152*s+.0722*h;return(i+.05)/.05>1.05/(i+.05)?"#060607":"#ffffff"}function Ft(a){let c=document.documentElement.style;a?(c.setProperty("--accent",a),c.setProperty("--on-accent",Zt(a))):(c.removeProperty("--accent"),c.removeProperty("--on-accent"))}function N3(){Ft(u7()),q1.forEach(a=>a.refreshColors())}var St=matchMedia("(min-width: 900px)"),Et=()=>St.matches?"top":"bottom",X3=()=>_2("catalog-navbar-position",["top","bottom","left","right"],Et());function p7(a){a==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=a}function o2(){let a=u7();for(let n of document.querySelectorAll('input[name="catalog-accent"]'))n.checked=n.value.toLowerCase()===a;for(let n of document.querySelectorAll('input[name="catalog-mode"]'))n.checked=n.value===m7();let c=document.documentElement.dataset.style??"default";for(let n of document.querySelectorAll('input[name="catalog-style"]'))n.checked=n.value===c;let s=document.querySelector('input[name="catalog-style-gradient"]');s&&(s.checked=document.documentElement.hasAttribute("data-style-gradient"));let h=document.querySelector('input[name="catalog-navbar-sticky"]');h&&(h.checked=document.documentElement.dataset.navbarSticky!=="off");let i=X3();for(let n of document.querySelectorAll('input[name="catalog-navbar-position"]'))n.checked=n.value===i}var Bt=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function d7(a=document){let c=new Date,s=n=>`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`,h=new Date(c.getTime()-864e5);for(let n of a.querySelectorAll("time[data-relative-day]"))n.dateTime===s(c)?n.textContent="Today":n.dateTime===s(h)&&(n.textContent="Yesterday");let i=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let n of a.querySelectorAll("time[data-relative-time]")){let r=new Date(n.dateTime);if(Number.isNaN(r.getTime()))continue;let m=(r.getTime()-Date.now())/1e3,[u,p]=i.find(([,b])=>Math.abs(m)>=b)??["second",1];n.textContent=Bt.format(Math.round(m/p),u),n.title=r.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function Z1(a,c,s){try{c===s?localStorage.removeItem(a):localStorage.setItem(a,c)}catch{}}n7.addEventListener("change",v7);var Dt=()=>!0,O3=()=>X3()==="bottom"?{threshold:24}:!1,a7=null;function c7(){let a=O3(),c=!!a;if(a7!==c){a7=c;for(let[s,h]of q1)s.hasAttribute("data-settings-nav")||h.setScrollCompact(a)}}var m0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),i2=()=>_2("catalog-bars",["open","collapsed"],"open")==="collapsed";function $3(a){let c=$1?.querySelector("[data-filter-strip]");c&&(c.hidden=a)}var W3=!1;function t4(a=!1){let c=m0()||scrollY>=innerHeight*.5;for(let s of q1.keys()){let h=s.querySelector("[data-scroll-jump]");if(!h)continue;let i=i2(),n=h.querySelector("[data-navbar-icon]");n&&(n.dataset.icon=c?"arrow-up":i?"chevrons-down":"chevrons-up"),i0(h);let r=c?"Back to the top":i?"Show navigation":"Hide navigation";h.setAttribute("aria-label",r);let m=m0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${r}. ${m}`,h.setAttribute("aria-description",m);let u=h.querySelector("[data-scroll-jump-label]");u&&(u.textContent=c?"Top":i?"Show":"Hide")}}function K3(){let a=!i2();Z1("catalog-bars",a?"collapsed":"open","open");for(let[c,s]of q1)c.querySelector("[data-scroll-jump]")&&s.setCollapsed(a);$3(a),t4(!0)}function e7(a,c,{signal:s,selector:h}={}){let i=matchMedia("(max-width: 899px)"),n;a.addEventListener("pointerdown",r=>{r instanceof PointerEvent&&(!i.matches||r.pointerType!=="touch"||!r.isPrimary||h&&(!(r.target instanceof Element)||!r.target.closest(h))||(n={id:r.pointerId,x:r.clientX,y:r.clientY}))},{signal:s}),a.addEventListener("pointerup",r=>{if(!(r instanceof PointerEvent)||!n||n.id!==r.pointerId)return;let m=r.clientX-n.x,u=r.clientY-n.y;n=void 0,Math.abs(u)>=44&&Math.abs(u)>Math.abs(m)*1.5&&c(u<0?-1:1)},{signal:s}),a.addEventListener("pointercancel",r=>{r instanceof PointerEvent&&n?.id===r.pointerId&&(n=void 0)},{signal:s})}function S2(a){scrollTo({top:a?document.documentElement.scrollHeight:0,behavior:o0()?"auto":"smooth"})}var z7=-1/0;document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-jump]")||(a.preventDefault(),a.stopImmediatePropagation(),!(a.detail!==0&&performance.now()-z7<500)&&(m0()||scrollY>=innerHeight*.5?S2(!1):K3()))},{capture:!0});function B2(a=!1){t4(a);let c=scrollY>innerHeight*.9;if(!(c===W3&&!a)){W3=c;for(let[s,h]of q1){let i=s.querySelector("[data-scroll-top]");i&&h.setItemHidden(i,!c)}}}addEventListener("scroll",()=>requestAnimationFrame(()=>B2()),{passive:!0});document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-top]")||(a.preventDefault(),a.stopImmediatePropagation(),scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",a=>{let c=a.target;if(!(c instanceof HTMLInputElement)||c.name!=="within")return;let s=document.querySelector("#catalog-search-input");s&&(s.placeholder=c.checked?s.dataset.tabPlaceholder??s.placeholder:"Search everything\u2026")});document.addEventListener("change",a=>{let c=a.target;if(c instanceof HTMLInputElement&&c.name==="catalog-accent"){Z1("discord-libraries-accent",c.value,""),N3(),o2();return}if(c instanceof HTMLInputElement&&c.name==="catalog-style-gradient"){Z1("catalog-style-gradient",c.checked?"on":"off","off"),document.documentElement.toggleAttribute("data-style-gradient",c.checked);return}if(c instanceof HTMLInputElement&&c.name==="catalog-navbar-sticky"){Z1("catalog-navbar-sticky",c.checked?"on":"off","on"),c.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",c7();return}if(!(!(c instanceof HTMLInputElement)||c.type!=="radio")){if(c.name==="catalog-navbar-position"){let s=c.value;Z1("catalog-navbar-position",s,""),p7(s),c7();for(let[h,i]of q1)r2(h),i.setOverflow(m0()?!1:{}),i.sync();t4(!0);return}if(c.name==="catalog-style"){Z1("catalog-style",c.value,"default"),j3(()=>{yt.includes(c.value)?document.documentElement.dataset.style=c.value:delete document.documentElement.dataset.style,N3()});return}c.name==="catalog-mode"&&(Z1("discord-libraries-mode",c.value,"device"),j3(v7))}});addEventListener("pageshow",()=>o2());document.addEventListener("click",a=>{if(!(a.target instanceof Element)||a.button!==0)return;if(a.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(a.preventDefault(),a.stopImmediatePropagation(),history.back());return}let s=a.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(s){if(a.preventDefault(),a.stopImmediatePropagation(),s==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(s==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:"smooth"})}}},{capture:!0});var b7=matchMedia("(max-width: 899px)"),I2=new WeakMap;function D2(a,c,s){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${c}`)??"null")}catch{return a}if(!Array.isArray(h))return a;let i=new Map(h.map((n,r)=>[n,r]));return a.sort((n,r)=>(i.get(s(n))??h.length)-(i.get(s(r))??h.length))}function q2(a,c){return _2(`catalog-navbar-placement-${a}-${c}`,["auto","bar","more","hidden"],"auto")}function a4(a){for(let c of a.querySelectorAll("[data-navbar-section][data-navbar-key]")){let s=[...c.querySelectorAll(":scope > [data-catalog-destination]")],h=D2([...s],c.dataset.navbarKey??"",n=>n.dataset.catalogDestination??"");h.some((n,r)=>n!==s[r])&&c.append(...h);for(let n of h)q2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"")==="hidden"&&n.remove();if(!["preferences","library-bar"].includes(c.dataset.navbarKey??""))continue;let i=c.cloneNode(!1);i.dataset.navbarKey+="-more",i.removeAttribute("data-phone-cap"),i.dataset.navbarMaxVisible="0";for(let n of h){let r=q2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"");r==="bar"&&(n.dataset.navbarOverflow="never"),r==="more"&&(n.dataset.navbarOverflow="auto",i.append(n))}i.childElementCount&&c.after(i)}}function qt(a){let c=document.querySelector('[data-detail-content="settings-navbar"]'),s=c?.querySelector("[data-navbar-edit]"),h=c?.querySelector("[data-navbar-save]"),i=c?.querySelector("[data-navbar-exit]");if(!c||!s||!h||!i)return;let n=!1,r=m=>{n=m,c.toggleAttribute("data-navbar-editing",m),s.hidden=m,h.hidden=i.hidden=!m;for(let u of c.querySelectorAll("[data-navbar-drag-label]"))u.draggable=m;(m?h:s).focus()};s.addEventListener("click",()=>r(!0),{signal:a}),h.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-save-draft")),r(!1)},{signal:a}),i.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-discard-draft")),r(!1)},{signal:a});for(let m of document.querySelectorAll("[data-navbar-order-settings]")){let u=m.dataset.navbarOrderSettings??"",p=m.querySelector("ol"),b=m.querySelector("[data-navbar-order-status]");if(!p||!b)continue;let M=[...p.querySelectorAll("[data-navbar-order-item]")],f=L=>L.dataset.navbarOrderItem??"",w=D2([...M],u,f),g=()=>{p.append(...w),w.forEach((L,J)=>{L.querySelector('[data-navbar-move="-1"]').disabled=J===0,L.querySelector('[data-navbar-move="1"]').disabled=J===w.length-1})},z=()=>{for(let[L,J]of q1){let $=I2.get(L);if(!$||!$.querySelector(`[data-navbar-key="${CSS.escape(u)}"]`))continue;let t1=$.cloneNode(!0);a4(t1),r2(t1),J.update(t1,{key:C7})}};c.addEventListener("navbar-save-draft",()=>{Z1(`catalog-navbar-order-${u}`,JSON.stringify(w.map(f)),JSON.stringify(M.map(f)));for(let L of M){let J=L.querySelector("[data-navbar-placement]");J&&Z1(`catalog-navbar-placement-${u}-${f(L)}`,J.value,"auto")}z()},{signal:a}),c.addEventListener("navbar-discard-draft",()=>{w=D2([...M],u,f);for(let L of M){let J=L.querySelector("[data-navbar-placement]");J&&(J.value=q2(u,f(L)))}g()},{signal:a});let E,D,F=(L,J)=>{D?.removeAttribute("data-navbar-drop-target");let $=L?.closest("[data-navbar-order-item], [data-navbar-drop]");if(D=$&&m.contains($)?$:void 0,!D)return;let t1=D.getBoundingClientRect();D.dataset.navbarDropTarget=D.hasAttribute("data-navbar-drop")?"zone":J<t1.top+t1.height/2?"before":"after"},K=()=>{m.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),F(null,0),E=void 0};a.addEventListener("abort",K,{once:!0}),m.addEventListener("dragstart",L=>{!n||!(L.target instanceof HTMLElement)||(E=L.target.closest("[data-navbar-order-item]")??void 0,E&&(L.dataTransfer?.setData("text/plain",f(E)),E.dataset.navbarDragging="mouse"))},{signal:a}),m.addEventListener("dragend",K,{signal:a}),m.addEventListener("dragover",L=>{E&&L.target instanceof Element&&L.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(L.preventDefault(),F(L.target,L.clientY))},{signal:a});let q=(L,J,$)=>{let t1=J.closest("[data-navbar-drop]"),H=J.closest("[data-navbar-order-item]");if(t1&&m.contains(t1)){let j=L.querySelector("[data-navbar-placement]");return j?(j.value=t1.dataset.navbarDrop??"auto",j.dispatchEvent(new Event("change")),!0):!1}if(!H||H===L||!w.includes(H))return!1;w.splice(w.indexOf(L),1);let S=H.getBoundingClientRect();return w.splice(w.indexOf(H)+ +($>S.top+S.height/2),0,L),g(),!0};m.addEventListener("drop",L=>{!E||!(L.target instanceof Element)||(q(E,L.target,L.clientY)&&L.preventDefault(),K())},{signal:a});for(let L of M){let J=L.querySelector("[data-navbar-placement]");J&&(J.value=q2(u,f(L)));let $;L.addEventListener("pointerdown",S=>{!n||S.pointerType!=="touch"||!S.isPrimary||!(S.target instanceof Element)||!S.target.closest('[draggable="true"]')||($={id:S.pointerId,x:S.clientX,y:S.clientY},L.setPointerCapture(S.pointerId))},{signal:a});let t1=L.querySelector("[data-navbar-drag-label]"),H=()=>{$=void 0,t1?.style.removeProperty("translate"),K()};L.addEventListener("pointermove",S=>{if(!$||$.id!==S.pointerId)return;let j=S.clientX-$.x,C=S.clientY-$.y;!L.hasAttribute("data-navbar-dragging")&&Math.hypot(j,C)<8||(L.dataset.navbarDragging="touch",t1&&(t1.style.translate=`${j}px ${C}px`),F(document.elementFromPoint(S.clientX,S.clientY),S.clientY))},{signal:a}),L.addEventListener("pointerup",S=>{if(!$||$.id!==S.pointerId)return;let j=S.clientX-$.x,C=S.clientY-$.y;if(H(),Math.abs(C)>=30&&Math.abs(C)>Math.abs(j)){let X=document.elementFromPoint(S.clientX,S.clientY);X&&q(L,X,S.clientY);return}!J?.querySelector('option[value="more"]')||Math.abs(j)<40||Math.abs(j)<1.5*Math.abs(C)||(J.value=j<0?"more":"bar",J.dispatchEvent(new Event("change")),b.textContent=j<0?"Moved to More.":"Moved to the bar.")},{signal:a}),L.addEventListener("pointercancel",H,{signal:a})}g(),m.addEventListener("click",L=>{if(!n||!(L.target instanceof Element))return;let J=L.target.closest("[data-navbar-move]"),$=J?.closest("[data-navbar-order-item]");if(J&&$){let t1=w.indexOf($),H=t1+Number(J.dataset.navbarMove);if(t1<0||H<0||H>=w.length)return;[w[t1],w[H]]=[w[H],w[t1]],b.textContent=`${$.querySelector("span")?.textContent} moved to position ${H+1}.`}else if(L.target.closest("[data-navbar-order-reset]")){w=[...M];for(let t1 of M){let H=t1.querySelector("[data-navbar-placement]");H&&(H.value="auto")}b.textContent="Default order restored."}else return;g(),$&&(J?.disabled?$.querySelector("button:not(:disabled)"):J)?.focus()},{signal:a})}}function r2(a){let c=m0();for(let s of a.querySelectorAll("[data-phone-cap]"))b7.matches&&!c?s.dataset.navbarMaxVisible=s.dataset.phoneCap:delete s.dataset.navbarMaxVisible}b7.addEventListener("change",()=>{let a=X3();p7(a),o2();for(let[c,s]of q1)r2(c),s.sync()});var I3={magnify:!1,animations:{reflow:!0,popovers:!0,tap:!0,badges:!0},lens:{pressScale:[1.04,1.04],dragScale:[1.08,1.08]},contrast:{halo:!1,glow:!1},refractionSources:!1};function c4(a){for(let[c,s]of q1)c.isConnected||(s.destroy(),q1.delete(c));for(let c of a.querySelectorAll("[data-catalog-navbar]")){if(q1.has(c))continue;I2.set(c,c.cloneNode(!0)),a4(c);let s;if(c.hasAttribute("data-settings-nav"))s=F2(c,{layout:"row",...I3});else if(c.hasAttribute("data-filter-strip"))s=F2(c,{layout:"row",...I3,scrollCompact:O3(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),c.hidden=i2();else{let h=c.hasAttribute("data-navbar-rows"),i=c.hasAttribute("data-library-nav"),n=h&&i2();r2(c),s=F2(c,{layout:h?"rows":"row",...h?{maxRows:2}:{},...I3,scrollCompact:O3(),overflow:m0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(r,m)=>{r.hasAttribute("data-scroll-jump")&&(z7=performance.now(),m==="up"||m==="down"?S2(m==="down"):m0()?S2(!1):K3())},onAction:r=>{r.hasAttribute("data-scroll-jump")&&(m0()||scrollY>=innerHeight*.5?S2(!1):K3())},...h&&c.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:n?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:r=>{Z1("catalog-bars",r?"collapsed":"open","open"),$3(r)}}:{}})}q1.set(c,s),g7(s)}B2(!0)}if($1){let a=0;new ResizeObserver(()=>{let c=$1.offsetHeight;if(c<=0)return;(!$1.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||a===0)&&(a=c,document.documentElement.style.setProperty("--catalog-navigation-space",`${c+20}px`))}).observe($1)}var s7=!1;function Tt(a){let c=document.querySelector("[data-scroll-jump]");if(!c||s7||!matchMedia("(any-pointer: coarse)").matches)return;let s,h,i=()=>{window.clearTimeout(n),window.clearTimeout(h),s?.remove()},n=window.setTimeout(()=>{let r=c.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||document.hidden)return;s7=!0;let m=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];m0()||m.push("Swipe sideways to show or hide the extra row."),s=document.createElement("p"),s.className="catalog-swipe-tip",s.setAttribute("role","tooltip"),s.textContent=m[Math.floor(Math.random()*m.length)],document.body.append(s);let u=s.offsetWidth,p=s.offsetHeight;s.style.left=`${Math.max(12,Math.min(r.right-u,innerWidth-u-12))}px`,s.style.top=`${r.top>p+12?r.top-p-8:r.bottom+8}px`,h=window.setTimeout(i,3200)},2e3+Math.random()*2500);c.addEventListener("pointerdown",i,{once:!0,signal:a}),a.addEventListener("abort",i,{once:!0})}var T2,Y3,w7="catalog-banner-tones",l2=null,h2=[],U3=0;function M7(){if(l2)return l2;try{l2=JSON.parse(localStorage.getItem(w7)||"{}")||{}}catch{l2={}}return l2}function Pt(a,c){let s=M7();s[a]=c;let h=Object.keys(s);for(let i of h.slice(0,Math.max(0,h.length-600)))delete s[i];try{localStorage.setItem(w7,JSON.stringify(s))}catch{}}async function _t(a){let c=await fetch(`${S0}/banner/${encodeURIComponent(a)}`,{credentials:"same-origin"});if(!c.ok)return null;let s=URL.createObjectURL(await c.blob());try{let h=new Image;h.decoding="async",h.src=s,await h.decode();let i=document.createElement("canvas");i.width=i.height=40;let n=i.getContext("2d",{willReadFrequently:!0});if(!n)return null;n.drawImage(h,0,0,40,40);let r=n.getImageData(0,0,40,40).data,m=0,u=0;for(let p=0;p<r.length;p+=4){let b=r[p+3]/255;m+=b*(.2126*r[p]+.7152*r[p+1]+.0722*r[p+2])/255,u+=b}return u<r.length/4*.15?"dark":m/u>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(s)}}async function It(){U3+=1;try{for(let a=h2.shift();a;a=h2.shift()){let c=a.dataset.bannerId,s=a.dataset.bannerSrc;if(!c||!s)continue;let h=await _t(c).catch(()=>null);if(h){Pt(s,h);for(let i of document.querySelectorAll(".banner-frame[data-banner-src]"))i.dataset.bannerSrc===s&&(i.dataset.tone=h)}}}finally{U3-=1}}function R3(a){let c=a.dataset.theme==="dark"||!a.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,s=M7(),h=new Set(h2.map(i=>i.dataset.bannerSrc));for(let i of document.querySelectorAll(".banner-frame[data-banner-src]")){let n=i.dataset.bannerSrc;if(s[n]){i.dataset.tone=s[n];continue}!c||a.dataset.cardBannerTheme==="off"||h.has(n)||(h.add(n),h2.push(i))}for(;U3<3&&h2.length;)It()}function J3(a,c){let s=a.querySelector("[data-feature-sheet-body]"),h=a.querySelector("#feature-sheet-title"),i=document.getElementById(`feature-sheet-content-${c.dataset.featureSheetOpen}`);return!s||!h||!(i instanceof HTMLTemplateElement)?null:(a.dataset.featureSheetCurrent=c.dataset.featureSheetOpen,h.textContent=c.querySelector(".feature-adoption-chart__name")?.textContent??c.textContent?.trim()??"",history.replaceState(history.state,"",c.href),s.replaceChildren(i.content.cloneNode(!0)),i0(s),s)}function f7(a){let c=document.querySelector("[data-feature-sheet]");if(!c||c.open)return;let s=J3(c,a);s&&(c.showModal(),s.scrollTop=0,c.addEventListener("close",()=>{c.open||(s.replaceChildren(),c.isConnected&&c.dataset.featureSheetListUrl&&history.replaceState(history.state,"",c.dataset.featureSheetListUrl))},{once:!0}))}function Rt(a){let c=document.querySelector("[data-feature-sheet]"),s=c?.querySelector("[data-feature-sheet-grabber]");if(!c||!s)return;let h=.56,i=.29,n=.95,r=document.documentElement,m=k=>Math.min(n,Math.max(i,k)),p=s2(h,k=>{c.style.setProperty("--feature-sheet-height",`${k*100}dvh`),c.toggleAttribute("data-feature-sheet-full",k>=n);let G=Math.round(k*100);s.setAttribute("aria-valuenow",String(G)),s.setAttribute("aria-valuetext",`${G}% of the screen`);let r1=Math.max(0,(k-h)/(n-h));r.style.setProperty("--feature-sheet-lift",r1.toFixed(4))},{precision:.001}),b=X6(),M=0,f=h,w=1,g=!1,z,E=()=>{if(!z){if(o0()){c.close();return}p.stop(),c.dataset.closing="",r.style.setProperty("--feature-sheet-lift","0"),z=c.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:240,easing:"cubic-bezier(.4, 0, .8, .25)",fill:"both"}),z.onfinish=()=>c.close()}};c.addEventListener("cancel",k=>{k.preventDefault(),E()},{signal:a}),c.addEventListener("click",k=>{k.target!==c&&!(k.target instanceof Element&&k.target.closest("[data-dialog-close]"))||(k.stopPropagation(),E())},{signal:a}),s.addEventListener("pointerdown",k=>{k.button!==0||!k.isPrimary||z||(p.stop(),f=p.value,w=innerHeight,M=k.clientY,g=!1,b.reset(),b.add(M),s.setPointerCapture(k.pointerId))},{signal:a}),s.addEventListener("pointermove",k=>{if(!s.hasPointerCapture(k.pointerId))return;let G=k.clientY-M;Math.abs(G)>4&&(g=!0),b.add(k.clientY),g&&p.set(m(f-G/w))},{signal:a}),s.addEventListener("pointerup",k=>{if(!s.hasPointerCapture(k.pointerId))return;let G=k.clientY-M;b.add(k.clientY),G>35&&b.velocity()>750&&E()},{signal:a}),s.addEventListener("keydown",k=>{if(k.key!=="ArrowUp"&&k.key!=="ArrowDown")return;k.preventDefault();let G=k.key==="ArrowUp"?.06:-.06;p.to(m(p.target+G))},{signal:a});let D=[...document.querySelectorAll(".feature-card__title[data-feature-sheet-open]")],F=c.querySelector("[data-feature-sheet-body]"),K=c.querySelector("[data-feature-sheet-page]"),q=K?.querySelector("header"),L=c.querySelector("[data-feature-sheet-peek]");if(!F||!K||!q||!L)return;let J=[],$=()=>!z&&!J.length&&c.hasAttribute("data-feature-sheet-full"),t1=k=>{let G=D.findIndex(r1=>r1.dataset.featureSheetOpen===c.dataset.featureSheetCurrent);return G<0?void 0:D[G+k]},H=k=>{if(!$())return!1;let G=t1(k);return!G||!J3(c,G)?!1:(F.scrollTop=0,o0()||F.firstElementChild?.animate([{opacity:.35,transform:`translateX(${k*36}px)`},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"}),!0)},S,j,C=0,X=0,v1=()=>{for(let k of J)k.cancel();J=[],S=void 0,j=void 0,C=0,K.style.removeProperty("transform"),L.style.removeProperty("transform"),L.hidden=!0,L.replaceChildren()},x=(k,G)=>{k.style.transform=`translateX(${G}px)`},Z=k=>{if(S=void 0,!C){v1();return}let G=k?j:void 0,r1=()=>{G&&c.open&&!z&&(J3(c,G),F.scrollTop=0),v1()};if(o0()){r1();return}let A=G?Math.sign(C)*K.clientWidth:0,P=(I,W,c1)=>I.animate([{transform:`translateX(${W}px)`},{transform:`translateX(${c1}px)`}],{duration:210,easing:"cubic-bezier(.2, .75, .3, 1)",fill:"both"});J=[P(K,C,A),P(L,C+X,A+X)],J[0].onfinish=r1},N="pre, table, video, [data-media-view], button, summary, [data-feature-sheet-grabber]";c.addEventListener("touchstart",k=>{if(S=void 0,!$()||k.touches.length!==1||!(k.target instanceof Element)||k.target.closest(N))return;let G=k.touches[0];S={id:G.identifier,x:G.clientX,y:G.clientY,horizontal:!1}},{signal:a,passive:!0}),c.addEventListener("touchmove",k=>{if(!S||!$())return;let G=[...k.touches].find(c1=>c1.identifier===S?.id);if(!G||k.touches.length!==1){v1();return}let r1=G.clientX-S.x,A=G.clientY-S.y;if(!S.horizontal){if(Math.max(Math.abs(r1),Math.abs(A))<8)return;if(Math.abs(r1)<=Math.abs(A)*1.5){S=void 0;return}S.horizontal=!0}k.cancelable&&k.preventDefault();let P=r1<0?1:-1,I=t1(P);if(I!==j&&(j=I,L.hidden=!0,I)){let c1=document.getElementById(`feature-sheet-content-${I.dataset.featureSheetOpen}`);if(c1 instanceof HTMLTemplateElement){let B=q.cloneNode(!0),T=B.querySelector("h2");T&&(T.removeAttribute("id"),T.removeAttribute("aria-live"),T.textContent=I.textContent),B.querySelector("[autofocus]")?.removeAttribute("autofocus");let Y=document.createElement("div");Y.className="feature-sheet__body",Y.append(c1.content.cloneNode(!0)),L.replaceChildren(B,Y),i0(L),L.hidden=!1}}let W=K.clientWidth;C=I?Math.sign(r1)*Math.min(Math.abs(r1),W):r1*.18,X=P*W,x(K,C),x(L,C+X)},{signal:a,passive:!1}),c.addEventListener("touchend",k=>{!S||![...k.changedTouches].some(G=>G.identifier===S?.id)||(S.horizontal&&k.cancelable&&k.preventDefault(),Z(!!j&&Math.abs(C)>=55))},{signal:a}),c.addEventListener("touchcancel",()=>{S&&Z(!1)},{signal:a,passive:!0}),c.addEventListener("keydown",k=>{k.key!=="ArrowLeft"&&k.key!=="ArrowRight"||k.target instanceof Element&&k.target.closest("video, pre, table")||H(k.key==="ArrowRight"?1:-1)&&k.preventDefault()},{signal:a}),c.addEventListener("close",()=>{v1(),z?.cancel(),z=void 0,delete c.dataset.closing,p.set(h),r.style.removeProperty("--feature-sheet-lift")},{signal:a}),a.addEventListener("abort",()=>{v1(),z?.cancel(),p.stop(),r.style.removeProperty("--feature-sheet-lift")},{once:!0});let U=document.querySelector("[data-feature-sheet-initial]");U&&f7(U)}function E2(){T2?.();let a=new AbortController;T2=()=>a.abort();let c=x=>document.cookie.split(";").some(Z=>Z.trim()===`catalog-health-${x}=off`);for(let x of document.querySelectorAll("[data-health-signal]")){let Z=x.dataset.healthSignal??"";x.checked=!c(Z),x.addEventListener("change",()=>{document.cookie=`catalog-health-${Z}=off; Max-Age=${x.checked?0:31536e3}; Path=/; SameSite=Lax; Secure`},{signal:a.signal})}let s=document.querySelector("[data-health-view-url]")?.dataset.healthViewUrl;if(s&&!c("views")){let x=`catalog-health-view:${s}`,Z=new Date().toISOString().slice(0,10);try{sessionStorage.getItem(x)!==Z&&(sessionStorage.setItem(x,Z),fetch(s,{method:"POST",keepalive:!0}).then(N=>{N.ok||sessionStorage.removeItem(x)}).catch(()=>sessionStorage.removeItem(x)))}catch{}}let h=document.querySelector("[data-feedback-rating]"),i=h?.querySelector('input[type="range"]'),n=h?.querySelector("[data-feedback-rating-value]");if(h&&i&&n){let x=h.querySelectorAll("[data-preview-star]"),Z=()=>{let U=i.valueAsNumber;x.forEach((k,G)=>{k.dataset.fill=U>=G+1?"full":U>=G+.5?"half":"empty"}),n.textContent=`${U} / 5`,i.setAttribute("aria-valuetext",`${U} out of 5 stars`)};Z(),i.addEventListener("input",Z,{signal:a.signal});let N=U=>{let k=i.getBoundingClientRect(),G=(U.clientX-k.left)/k.width,r1=Math.min(10,Math.max(1,Math.ceil(G*10)));i.valueAsNumber=r1/2,Z()};i.addEventListener("pointerdown",U=>{!U.isPrimary||U.button!==0||(U.preventDefault(),i.focus({preventScroll:!0}),i.setPointerCapture(U.pointerId),N(U))},{signal:a.signal}),i.addEventListener("pointermove",U=>{i.hasPointerCapture(U.pointerId)&&N(U)},{signal:a.signal})}let r=document.querySelector("[data-feedback-confirmation]"),m=r?.querySelector("[data-confirmation-title]"),u=r?.querySelector("[data-confirmation-copy]"),p=r?.querySelector("[data-confirmation-identity]"),b=r?.querySelector("[data-confirmation-accept]");if(r&&m&&u&&p&&b){let x;r.addEventListener("close",()=>{let Z=x;x=void 0;let N=Z?.querySelector('input[name="confirm"]');Z&&N&&r.returnValue==="yes"&&(N.value="yes",Z.requestSubmit(),N.value="")},{signal:a.signal});for(let Z of document.querySelectorAll("[data-feedback-action]")){let N=Z.querySelector('button[type="submit"]'),U=Z.querySelector('input[name="confirm"]');if(!N||!U)continue;let k=Z.querySelector("textarea"),G=Z.dataset.feedbackAction==="edit",r1=Z.querySelector('input[name="rating"]'),A=r1?.value,P=k?.defaultValue,I=Z.querySelector("[data-feedback-validation]"),W=()=>{let c1=k?.value.trim()??"",B=!!(k&&c1&&j4(c1));N.disabled=!!(k&&(!c1||c1.length>2e3||B||G&&c1===P&&r1?.value===A)),I&&(I.textContent=B?"Please remove profanity before posting.":"")};W(),k?.addEventListener("input",W,{signal:a.signal}),r1?.addEventListener("input",W,{signal:a.signal}),Z.addEventListener("submit",c1=>{if(N.disabled){c1.preventDefault();return}if(U.value==="yes"){N.disabled=!0,Z.setAttribute("aria-busy","true");return}c1.preventDefault();let B=Z.dataset.feedbackAction==="clear-samples",T=B||Z.dataset.feedbackAction==="delete";m.textContent=B?"Remove sample reviews?":T?"Delete your review?":G?"Save your edit?":"Publish your review?",u.textContent=B?"This removes the generated reviews and their votes from this library.":T?"Your review will be removed from the catalog.":G?"You can edit this review once. You can still delete it after saving.":"Your avatar, display name, username and Discord ID will be visible to people who can view the catalog.",p.hidden=T||G,b.textContent=B?"Remove samples":T?"Delete review":G?"Save edit":"Publish review",b.classList.toggle("feedback-confirmation__danger",T),x=Z,r.returnValue="cancel",r.showModal()},{signal:a.signal})}}N4(a.signal),K4(a.signal);let M=document.querySelector("[data-review-setting]");if(M){let x=document.documentElement;M.checked=x.dataset.catalogReviews!=="off",M.addEventListener("change",()=>{let Z=M.checked?"on":"off";Z1("catalog-reviews",Z,"on"),x.dataset.catalogReviews=Z},{signal:a.signal})}let f=document.querySelector("[data-review-filters]");if(f){let x=f.querySelectorAll("[data-review-filter]"),Z=document.querySelectorAll("[data-review-list]"),N=document.querySelector("[data-all-reviews]");f.hidden=!1;for(let U of x)U.addEventListener("click",()=>{for(let k of x)k.setAttribute("aria-pressed",String(k===U));for(let k of Z)k.hidden=k.dataset.reviewList!==U.dataset.reviewFilter;if(N){let k=new URL(N.href);U.dataset.reviewFilter==="popular"?k.searchParams.set("review_sort","popular"):k.searchParams.delete("review_sort"),N.href=k.href}},{signal:a.signal})}let w=document.querySelector("[data-surprise-notice], [data-feedback-notice]");if(w){let x=new URL(location.href);x.searchParams.delete(w.hasAttribute("data-feedback-notice")?"feedback_result":"surprise"),history.replaceState(history.state,"",x);let Z=w.querySelector("[data-dismiss-surprise], [data-dismiss-notice]"),N=!1,U=()=>{if(N)return;if(N=!0,o0()){w.remove();return}w.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>w.remove(),()=>w.remove())};Z&&(Z.hidden=!1,Z.addEventListener("click",U,{signal:a.signal}));let k=window.setTimeout(()=>{w.matches(":focus-within")||U()},9e3);a.signal.addEventListener("abort",()=>window.clearTimeout(k),{once:!0})}i0(),Rt(a.signal),c4(document),Tt(a.signal),qt(a.signal),o2(),d7(),Ht(),At();let g=document.getElementById("catalog-filters"),z=document.getElementById("open-catalog-filters"),E=document.getElementById("close-catalog-filters"),D=document.querySelector("[data-catalog-controls]");if(g&&z instanceof HTMLButtonElement&&E instanceof HTMLButtonElement&&D){let x=()=>g.style.setProperty("--filters-top",`${Math.round(D.getBoundingClientRect().bottom)}px`),Z=[z,...document.querySelectorAll("[data-open-filters]")],N=()=>{for(let T of Z)T.setAttribute("aria-expanded",String(!g.hidden))},U=[],k=z,G=document.documentElement,r1=0,A=T=>{k=T;for(let Q=g;Q.parentElement&&Q!==document.body;Q=Q.parentElement)for(let s1 of Q.parentElement.children)!(s1 instanceof HTMLElement)||s1===Q||s1.inert||s1.matches(".filter-backdrop, script")||(s1.inert=!0,U.push(s1));r1=window.scrollY,G.style.setProperty("--catalog-filters-scroll-top",`-${r1}px`),G.setAttribute("data-catalog-filters-open",""),x(),g.hidden=!1,N();let Y=g.querySelector("#catalog-filter-title");Y&&(Y.tabIndex=-1,Y.focus({preventScroll:!0}))},P=(T=!0)=>{if(!g.hidden){g.hidden=!0,G.removeAttribute("data-catalog-filters-open"),G.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:r1,behavior:"instant"}),N();for(let Y of U.splice(0))Y.inert=!1;T&&k.focus({preventScroll:!0})}};Y3=()=>P(!1),a.signal.addEventListener("abort",()=>{P(!1),Y3=void 0},{once:!0});let I=T=>g.hidden?A(T):P();g.hidden=!0,N();let W=-1/0;e7(z,T=>{T!==-1||!g.hidden||(W=performance.now(),A(z))},{signal:a.signal});let c1=g.querySelector("[data-filter-swipe-handle]");c1&&e7(c1,T=>{T===1&&P()},{signal:a.signal}),z.addEventListener("click",T=>{(T.detail===0||performance.now()-W>400)&&I(z)},{signal:a.signal});for(let T of Z.slice(1))T.addEventListener("click",()=>I(T),{signal:a.signal});E.addEventListener("click",()=>P(),{signal:a.signal}),document.addEventListener("keydown",T=>{if(!g.hidden){if(T.key==="Escape")T.preventDefault(),P();else if(T.key==="Tab"){let Y=[...g.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(g1=>g1.getClientRects().length&&(!(g1 instanceof HTMLInputElement)||g1.type!=="radio"||g1.checked)),Q=Y[0],s1=Y.at(-1),o1=document.activeElement;Q&&s1&&(T.shiftKey&&(o1===Q||!(o1 instanceof HTMLElement&&Y.includes(o1)))||!T.shiftKey&&o1===s1)&&(T.preventDefault(),(T.shiftKey?s1:Q).focus())}}},{signal:a.signal}),document.addEventListener("pointerdown",T=>{g.hidden||!(T.target instanceof Element)||T.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||P()},{signal:a.signal});let B=()=>{g.hidden||requestAnimationFrame(x)};addEventListener("scroll",B,{passive:!0,signal:a.signal}),addEventListener("resize",B,{signal:a.signal}),new ResizeObserver(B).observe(D)}let F=document.querySelector("[data-catalog-controls]");if(F){let x=()=>{F.hasAttribute("data-compact")||(F.style.minHeight="",F.style.minHeight=`${Math.ceil(F.getBoundingClientRect().height)}px`)};x();let Z=F.querySelector("[data-filter-count]"),N=F.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;Z&&(Z.textContent=String(N),Z.hidden=N===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",N?`Filters, ${N} active`:"Filters"));let U=F.querySelector(".catalog-controls__chips"),k=new ResizeObserver(x);U&&k.observe(U),a.signal.addEventListener("abort",()=>k.disconnect());let G=()=>[...F.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],r1=(s1,o1)=>{let g1=o0()?void 0:new Map(G().map(F1=>[F1,F1.getBoundingClientRect()]));if(s1(),!g1)return;let C1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[F1,Y1]of g1){let R1=F1.getBoundingClientRect();if(F1.classList.contains("catalog-controls__chips")){R1.width&&F1.animate([{opacity:0,transform:`translateY(${o1?-6:6}px)`},{opacity:1,transform:"none"}],C1);continue}Y1.width&&R1.width&&Math.abs(Y1.width-R1.width)>1&&F1.animate([{width:`${Y1.width}px`,flexBasis:`${Y1.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${R1.width}px`,flexBasis:`${R1.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],C1)}if(o1)for(let F1 of F.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))F1.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},A=s1=>{s1!==F.hasAttribute("data-compact")&&r1(()=>{F.toggleAttribute("data-compact",s1),s1||F.removeAttribute("data-search-open")},!s1)},P=s1=>{s1!==F.hasAttribute("data-search-open")&&r1(()=>F.toggleAttribute("data-search-open",s1),s1)},I=F.querySelector(".catalog-search"),W=I?.querySelector('input[type="search"]'),c1=!1,B=()=>{let s1=getComputedStyle(F);if(s1.position!=="sticky")return!1;let o1=parseFloat(s1.top)||0;return F.getBoundingClientRect().top<=o1+1},T=()=>{if(W&&document.activeElement===W||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let s1=c1&&B();s1&&x(),A(s1)},Y=T3({threshold:24},s1=>{c1=s1,T()}),Q=0;addEventListener("scroll",()=>{Q||(Q=requestAnimationFrame(()=>{Q=0,F.hasAttribute("data-compact")!==(c1&&B())&&T()}))},{passive:!0,signal:a.signal}),a.signal.addEventListener("abort",Y),I?.addEventListener("click",()=>{!F.hasAttribute("data-compact")||F.hasAttribute("data-search-open")||(P(!0),W?.focus({preventScroll:!0}))},{signal:a.signal}),W?.addEventListener("blur",()=>{W.value||P(!1),requestAnimationFrame(T)},{signal:a.signal})}let K=document.querySelector("#catalog-search-input"),q=document.getElementById("catalog-suggestions");if(K&&q){let x=new URL(location.href);x.searchParams.set("autocomplete","1");let Z,N,U,k=[],G=-1;K.setAttribute("role","combobox"),K.setAttribute("aria-autocomplete","list"),K.setAttribute("aria-controls",q.id),K.setAttribute("aria-expanded","false");let r1=()=>{q.hidden=!0,G=-1,K.setAttribute("aria-expanded","false"),K.removeAttribute("aria-activedescendant")},A=Y=>{G=(Y+k.length)%k.length,k.forEach((s1,o1)=>s1.parentElement?.setAttribute("aria-selected",String(o1===G)));let Q=k[G].parentElement;Q&&(K.setAttribute("aria-activedescendant",Q.id),Q.scrollIntoView({block:"nearest"}))},P=Y=>{if(!Y.length)return r1();q.replaceChildren(),k=Y.map((Q,s1)=>{let o1=document.createElement("li");o1.id=`catalog-option-${s1}`,o1.setAttribute("role","option"),o1.setAttribute("aria-selected","false");let g1=document.createElement("a");g1.href=Q.href,g1.className="button",g1.tabIndex=-1;let C1=document.createElement("span");C1.className="suggestion-avatar",C1.setAttribute("aria-hidden","true");let F1=document.createElement("span");if(F1.dataset.icon="github",C1.append(F1),Q.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let w1=document.createElement("img");w1.alt="",w1.decoding="async",w1.referrerPolicy="no-referrer",w1.addEventListener("error",()=>w1.remove(),{once:!0}),w1.src=Q.avatar,C1.append(w1)}let Y1=document.createElement("span");Y1.className="suggestion-text";let R1=document.createElement("span");R1.className="suggestion-heading";let _0=document.createElement("strong");if(_0.textContent=Q.name,R1.append(_0),Q.lang){let w1=document.createElement("span");w1.className="language-pill suggestion-language",w1.textContent=Q.lang;let t0=_3(Q.lang);t0&&w1.style.setProperty("--language-color",t0),R1.append(w1)}for(let[w1,t0]of[["fork","Fork"],["addon","Add-on"]]){if(!Q[w1])continue;let a0=document.createElement("span");a0.className=`kind-badge kind-badge--${w1}`,a0.textContent=t0,R1.append(a0)}let I0=document.createElement("small");return I0.textContent=Q.repo,Y1.append(R1,I0),g1.append(C1,Y1),o1.append(g1),q.append(o1),g1}),G=-1,i0(q),q.hidden=!1,K.setAttribute("aria-expanded","true"),K.removeAttribute("aria-activedescendant")},I=()=>{clearTimeout(U),U=void 0,N?.abort(),N=void 0},W=async Y=>{U=void 0;let Q=new AbortController;N=Q,x.searchParams.set("q",Y);try{let s1=await fetch(x,{signal:Q.signal});if(!s1.ok)return;let o1=await s1.json();if(Q.signal.aborted)return;Z={query:Y,matches:o1},P(o1)}catch{}finally{N===Q&&(N=void 0)}},c1=(Y=0)=>{I(),r1();let Q=K.value.trim();if(!(Q.length<2)){if(Z?.query===Q){P(Z.matches);return}Y?U=window.setTimeout(()=>{W(Q)},Y):W(Q)}},B=()=>{I(),r1()},T={signal:a.signal};a.signal.addEventListener("abort",I,{once:!0}),K.addEventListener("input",Y=>{Y instanceof InputEvent&&Y.isComposing?B():c1(90)},T),K.addEventListener("focus",()=>c1(),T),K.addEventListener("blur",B,T),q.addEventListener("mousedown",Y=>Y.preventDefault(),T),K.addEventListener("keydown",Y=>{if(Y.key==="Escape"&&(!q.hidden||U!==void 0||N))Y.preventDefault(),B();else if(Y.key==="ArrowDown"||Y.key==="ArrowUp"){if(q.hidden&&U===void 0&&!N&&c1(),q.hidden||!k.length)return;Y.preventDefault(),A(Y.key==="ArrowDown"?G+1:G<0?k.length-1:G-1)}else Y.key==="Enter"&&!q.hidden&&G>=0&&(Y.preventDefault(),k[G].click(),r1())},T),q.addEventListener("click",B,T)}for(let x of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let Z=x.dataset.healthSetting?`health-${x.dataset.healthSetting}`:`card-${x.dataset.cardSetting}`,N=`catalog-${Z}`,U=`data-${Z}`,k=x.dataset.healthDefault??x.dataset.cardDefault??"on";try{x.checked=(localStorage.getItem(N)??k)==="on"}catch{}x.addEventListener("change",()=>{let G=x.checked?"on":"off";Z1(N,G,k),G===k?document.documentElement.removeAttribute(U):document.documentElement.setAttribute(U,G),Z==="card-banner"&&(v1(),R3(L)),Z==="card-banner-theme"&&R3(L)},{signal:a.signal})}let L=document.documentElement,J=document.querySelector("[data-news-teaser-toggle]");if(J){let x=()=>{let Z=L.dataset.newsTeaser==="collapsed";J.setAttribute("aria-expanded",String(!Z));let N=Z?"Expand recent releases":"Collapse recent releases";J.setAttribute("aria-label",N),J.title=N};x(),J.addEventListener("click",()=>{let N=L.dataset.newsTeaser==="collapsed"?"on":"collapsed";Z1("catalog-news-teaser",N,"on"),N==="collapsed"?L.dataset.newsTeaser="collapsed":delete L.dataset.newsTeaser,x()},{signal:a.signal})}let $=document.querySelector("[data-news-teaser-hide]");$&&$.addEventListener("click",()=>{Z1("catalog-news-teaser","off","on"),L.dataset.newsTeaser="off"},{signal:a.signal});let t1=document.querySelector("#catalog-news-teaser-show");if(t1){try{t1.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}t1.addEventListener("change",()=>{t1.checked?(Z1("catalog-news-teaser","on","on"),delete L.dataset.newsTeaser):(Z1("catalog-news-teaser","off","on"),L.dataset.newsTeaser="off")},{signal:a.signal})}let H=document.querySelector("#catalog-card-review-style");H&&(H.value=L.dataset.cardReviewStyle??"compact",H.addEventListener("change",()=>{let x=H.value;Z1("catalog-card-review-style",x,"compact"),x==="compact"?delete L.dataset.cardReviewStyle:L.dataset.cardReviewStyle=x},{signal:a.signal}));let S=document.querySelector("#catalog-health-score-style");S&&(S.value=L.dataset.healthScoreStyle==="minimal"?"minimal":"round",S.addEventListener("change",()=>{let x=S.value;Z1("catalog-health-score-style",x,"round"),x==="minimal"?L.dataset.healthScoreStyle=x:delete L.dataset.healthScoreStyle},{signal:a.signal}));let j=document.querySelector("#catalog-banner-size");j&&(j.value=L.dataset.bannerSize??"medium",j.addEventListener("change",()=>{let x=j.value;Z1("catalog-banner-size",x,"medium"),x==="medium"?delete L.dataset.bannerSize:L.dataset.bannerSize=x},{signal:a.signal}));let C=document.querySelector("[data-card-preview-toggle]");if(C){let x=()=>C.setAttribute("aria-expanded",String(L.dataset.cardPreview!=="collapsed"));x(),C.addEventListener("click",()=>{let Z=L.dataset.cardPreview!=="collapsed";Z?L.dataset.cardPreview="collapsed":delete L.dataset.cardPreview,Z1("catalog-card-preview",Z?"collapsed":"open","open"),x()},{signal:a.signal})}let X=()=>{let x=document.getElementById("banner-theme-setting");if(!x)return!1;let Z=document.querySelector(".card-preview"),N=Z&&getComputedStyle(Z).position==="sticky"?Z.getBoundingClientRect().height:0,U=innerHeight-N,k=x.getBoundingClientRect();return scrollTo({top:scrollY+k.top-N-Math.max(16,(U-k.height)/2),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),x.classList.remove("setting-row--highlight"),x.offsetWidth,x.classList.add("setting-row--highlight"),x.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>X(),60),document.addEventListener("click",x=>{x.target instanceof Element&&x.target.closest(".banner-adapted")&&(x.preventDefault(),x.stopPropagation(),X()||location.assign(`${S0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:a.signal});let v1=()=>{if(L.dataset.cardBanner!=="off")for(let x of document.querySelectorAll("template[data-card-banner]")){let Z=x.content.firstElementChild?.cloneNode(!0),N=Z instanceof HTMLElement?Z.querySelector("img"):null;!(Z instanceof HTMLElement)||!N||(N.addEventListener("error",()=>Z.remove(),{once:!0}),x.replaceWith(Z))}};v1(),R3(L);for(let x of document.querySelectorAll(".repo-avatar")){let Z=()=>{x.hidden=!0,x.parentElement?.classList.remove("has-avatar")};x.addEventListener("error",Z,{once:!0}),x.complete&&!x.naturalWidth&&Z()}}var C7=a=>a.dataset.catalogDestination??a.getAttribute("aria-label")??void 0;function l7(a,c,s=!1){if(!$1)return;let h=$1.querySelector(a),i=c.querySelector(`.catalog-floating-navigation ${a}`),n=h?q1.get(h):void 0;if(h&&i&&n&&h.hasAttribute("data-navbar-rows")===i.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===i.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===i.hasAttribute("data-navbar-collapsible")){i0(i),I2.set(h,i.cloneNode(!0)),a4(i),r2(i),h4(i);let m=i.querySelector("[data-scroll-top]");m&&(m.hidden=!W3),n.update(i,{key:C7});return}h&&(n?.destroy(),q1.delete(h),h.remove()),i&&(s?$1.prepend(i):$1.append(i),i0(i),c4($1))}function h7(a){l7("[data-filter-strip]",a,!0),l7("[data-catalog-navbar]:not([data-filter-strip])",a),$3(i2())}var F0,i7,o7=new Map,S0=(document.body.dataset.catalogBase||"/discord/libraries").replace(/\/+$/,""),Gt=a=>{let c=a.replace(/\/+$/,"")||"/";return c!==S0&&!c.startsWith(`${S0}/`)?!1:!c.startsWith(`${S0}/assets/`)&&c!==`${S0}/summary.json`};function x7(a){return new DOMParser().parseFromString(a,"text/html")}async function jt(a){let c=[...a.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(r=>r.getAttribute("href")).filter(r=>!!r),s=new Set(c),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],i=new Set(h.map(r=>r.getAttribute("href")??"")),n=[];for(let r of c){if(i.has(r))continue;let m=document.createElement("link");m.rel="stylesheet",m.href=r,m.setAttribute("data-page-style",""),n.push(new Promise(u=>{m.addEventListener("load",()=>u(),{once:!0}),m.addEventListener("error",()=>u(),{once:!0})})),document.head.append(m)}return n.length&&await Promise.all(n),()=>{for(let r of h){let m=r.getAttribute("href")??"";s.has(m)||r.remove()}}}var Nt=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],r7=a=>{let c=(a.dataset.detailContent??"").split("-").pop()??"";return Nt.indexOf(["pulls","commits","stars","changes"].includes(c)?"issues":c)};function Ot(a,c){let s=r7(a),h=r7(c);o0()||(c.style.setProperty("--tab-shift",s<0||h<0||s===h?"0px":h>s?"18px":"-18px"),c.classList.add("catalog-tab-in"),c.addEventListener("animationend",()=>c.classList.remove("catalog-tab-in"),{once:!0})),a.replaceWith(c)}function L7(a){let c=a.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),s=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";c&&s.includes(c)&&localStorage.setItem(h,c);let i=localStorage.getItem(h);if(!i||!s.includes(i))return;for(let n of a.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let r=new URL(n.getAttribute("href")??"",location.href),m=r.pathname.match(/^(.*\/library\/(?:\d+|[^/]+\/[^/]+))(?:\/[^/]+)?$/);m?r.pathname=`${m[1]}/${i}`:r.searchParams.set("tab",i),n.setAttribute("href",r.pathname+r.search+r.hash)}}catch{}}function H7(a){let c=document.querySelector("main"),s=a.querySelector("main");if(!c||!s)return!1;L7(a);let h=c.querySelector("[data-detail-content]"),i=s.querySelector("[data-detail-content]"),n=!!(h&&i&&h.dataset.detailContent===i.dataset.detailContent),r=c.querySelector(".library-page[data-library]"),m=s.querySelector(".library-page[data-library]");if(!n&&h&&i&&r&&m&&r.dataset.library===m.dataset.library)return Ot(h,i),document.title=a.title,h7(a),E2(),B2(!0),!0;if(n&&h&&i){G3()||i.classList.add("catalog-swapped"),h.replaceWith(i),c.querySelector("[data-scan-status]")?.remove();let u=s.querySelector("[data-scan-status]");u&&i.before(u),i0(i),d7(i),c4(i),(i.dataset.detailContent?.startsWith("settings")||i.querySelector("#review-list, [data-review-prompt]"))&&E2()}else T2?.(),T2=void 0,G3()||s.classList.add("catalog-swapped"),c.replaceWith(s),E2();return document.title=a.title,document.body.toggleAttribute("data-catalog-busy",a.body.hasAttribute("data-catalog-busy")),h7(a),o2(),B2(!0),n}function e4(){clearTimeout(i7),document.body.hasAttribute("data-catalog-busy")&&(i7=window.setTimeout(Wt,2500))}async function Wt(){let a=location.href;try{let c=await fetch(a,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(c.ok&&location.href===a&&!F0){let s=x7(await c.text());!s.body.hasAttribute("data-catalog-busy")&&location.href===a&&!F0&&H7(s)}}catch{}finally{e4()}}function Kt(a){let c=a?document.getElementById(decodeURIComponent(a.slice(1))):null;if(!c)return!1;let s=c.closest("details");return s&&(s.open=!0),c.scrollIntoView(),!0}async function s4(a,c,s){Y3?.(),F0?.abort();let h=new AbortController;F0=h;let i=document.querySelector("main");i?.setAttribute("aria-busy","true");try{let n=await fetch(a,{method:s?"POST":"GET",body:s,signal:h.signal,cache:"no-store"});if(!n.ok)throw new Error("Catalog request failed.");let r=x7(await n.text());if(h.signal.aborted)return;if(!r.querySelector("main")||!r.querySelector(".catalog-floating-navigation"))throw new Error("Catalog response was incomplete.");let m=await jt(r);if(h.signal.aborted)return;let u=w=>(new URL(w).pathname.replace(/\/+$/,"")||"/")===S0,p=Dt()&&u(location.href)&&u(a.href)?scrollY:null;if(c==="push"){o7.set(location.href,scrollY);let w=new URL(n.url);w.hash=a.hash,w.href!==location.href&&history.pushState({catalogVisit:!0},"",w)}let b=()=>{let w=H7(r);if(m(),c==="pop")scrollTo(0,o7.get(location.href)??0);else if(!Kt(location.hash)&&!s)if(p!==null)scrollTo(0,p);else if(w){let g=document.querySelector("[data-detail-content]");g&&g.getBoundingClientRect().top<0&&g.scrollIntoView({block:"start"})}else{scrollTo(0,0);let g=document.querySelector("main h1");g?.setAttribute("tabindex","-1"),g?.focus({preventScroll:!0})}},M=document.querySelector(".library-page[data-library]")?.dataset.library,f=M!==void 0&&M===r.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,f)b();else{let w=$1?.querySelector(".site-navbar"),g=w&&$6(I2.get(w)??w),z=r.querySelector(".catalog-floating-navigation .site-navbar"),E=z&&$6(z);g&&E&&g[0]===E[0]&&g[1]!==E[1]&&(document.documentElement.dataset.navDirection=E[1]>g[1]?"forward":"back"),await j3(b)}}catch{if(!h.signal.aborted)if(!s)location.assign(a);else{let n=document.createElement("p");n.className="status",n.setAttribute("role","alert"),n.textContent="Could not start the GitHub refresh. Try again in a moment.",i?.prepend(n)}}finally{F0===h&&(F0=void 0,i?.removeAttribute("aria-busy"),e4())}}document.addEventListener("click",a=>{let c=a.target instanceof Element?a.target:null;if(!c)return;let s=c.closest("[data-widget-embed]");if(s){let m=s.dataset.widgetEmbed,u=s.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(m&&u){let p=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&n7.matches,b=document.createElement("iframe");b.src=`https://discord.com/widget?id=${encodeURIComponent(m)}&theme=${p?"dark":"light"}`,b.title="Discord server widget",b.width="100%",b.height="420",b.setAttribute("allowtransparency","true"),b.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),u.replaceChildren(b),u.hidden=!1,s.remove()}return}let h=c.closest("[data-media-view]");if(h){a.preventDefault(),a.stopPropagation();let m=document.querySelector("[data-media-lightbox]");if(m&&!m.open){let u=h.dataset.mediaGroup,p=u?[...document.querySelectorAll(`[data-media-view][data-media-group="${CSS.escape(u)}"]`)]:[h],b=Math.max(0,p.indexOf(h)),M=1,f=0,w=0,g=null,z=0,E=0,D=0,F=0,K=m.querySelector("[data-lightbox-stage]"),q=m.querySelector("[data-lightbox-img]"),L=m.querySelector("[data-lightbox-caption]"),J=m.querySelector("[data-lightbox-count]"),$=m.querySelector("[data-lightbox-open]"),t1=m.querySelector('[data-lightbox-step="-1"]'),H=m.querySelector('[data-lightbox-step="1"]'),S=m.querySelector('[data-lightbox-zoom="out"]'),j=m.querySelector('[data-lightbox-zoom="in"]'),C=m.querySelector('[data-lightbox-zoom="reset"]'),X=m.querySelector('[data-lightbox-zoom="reset-btn"]'),v1=(B=!1)=>{if(M<=1)f=0,w=0;else if(K&&q){let T=Math.max(0,(q.offsetWidth*M-K.clientWidth)/2+40),Y=Math.max(0,(q.offsetHeight*M-K.clientHeight)/2+40);f=Math.min(T,Math.max(-T,f)),w=Math.min(Y,Math.max(-Y,w))}q&&(q.dataset.animate=B?"1":"",q.style.transform=M===1&&f===0&&w===0?"":`translate3d(${f}px, ${w}px, 0) scale(${M})`,q.dataset.zoomed=M>1?"1":""),C&&(C.textContent=`${Math.round(M*100)}%`),S&&(S.disabled=M<=1),j&&(j.disabled=M>=4),X&&(X.disabled=M===1&&f===0&&w===0)},x=(B,T=!1)=>{M=Math.min(4,Math.max(1,Math.round(B*4)/4)),v1(T)},Z=(B=!1)=>{M=1,f=0,w=0,v1(B)},N=p.map(B=>{let T=new Image;return T.decoding="async",T.src=B.dataset.mediaSrc||"",T}),U=0,k=B=>{b=(B+p.length)%p.length;let T=p[b],Y=T.dataset.mediaSrc||"",Q=T.dataset.mediaAlt||"",s1=T.dataset.mediaCaption||Q;L&&(L.textContent=s1),$&&($.href=Y);let o1=p.length>1;if(J&&(J.textContent=`${b+1} / ${p.length}`,J.hidden=!o1),t1&&(t1.hidden=!o1),H&&(H.hidden=!o1),Z(!1),q){let g1=++U;if(q.alt=Q,q.getAttribute("src")!==Y){q.dataset.loading="1";let C1=()=>{g1===U&&(q.dataset.loading="")};q.addEventListener("load",C1,{once:!0}),q.addEventListener("error",C1,{once:!0}),q.src=Y,q.complete&&q.naturalWidth>0&&C1()}}},G=B=>{let T=B.target instanceof Element?B.target.closest("[data-lightbox-step]"):null;if(T){B.preventDefault(),B.stopPropagation(),k(b+Number(T.dataset.lightboxStep||0));return}let Y=B.target instanceof Element?B.target.closest("[data-lightbox-zoom]"):null;if(!Y)return;B.preventDefault(),B.stopPropagation();let Q=Y.dataset.lightboxZoom;Q==="in"?x(M+.5,!0):Q==="out"?x(M-.5,!0):Z(!0)},r1=B=>{B.key==="+"||B.key==="="?(B.preventDefault(),x(M+.5,!0)):B.key==="-"||B.key==="_"?(B.preventDefault(),x(M-.5,!0)):B.key==="0"?(B.preventDefault(),Z(!0)):p.length>1&&B.key==="ArrowLeft"?(B.preventDefault(),k(b-1)):p.length>1&&B.key==="ArrowRight"&&(B.preventDefault(),k(b+1))},A=B=>{B.preventDefault(),x(M+(B.deltaY<0?.25:-.25),!1)},P=()=>{M>1?Z(!0):x(2,!0)},I=B=>{M<=1||B.button!==0||!q||(g=B.pointerId,z=B.clientX,E=B.clientY,D=f,F=w,q.dataset.dragging="1",q.setPointerCapture(B.pointerId))},W=B=>{g===B.pointerId&&(f=D+(B.clientX-z),w=F+(B.clientY-E),v1(!1))},c1=B=>{g===B.pointerId&&(g=null,q&&(q.dataset.dragging="",q.hasPointerCapture(B.pointerId)&&q.releasePointerCapture(B.pointerId)))};m.addEventListener("click",G),m.addEventListener("keydown",r1),K?.addEventListener("wheel",A,{passive:!1}),q?.addEventListener("dblclick",P),q?.addEventListener("pointerdown",I),q?.addEventListener("pointermove",W),q?.addEventListener("pointerup",c1),q?.addEventListener("pointercancel",c1),m.addEventListener("close",()=>{m.removeEventListener("click",G),m.removeEventListener("keydown",r1),K?.removeEventListener("wheel",A),q?.removeEventListener("dblclick",P),q?.removeEventListener("pointerdown",I),q?.removeEventListener("pointermove",W),q?.removeEventListener("pointerup",c1),q?.removeEventListener("pointercancel",c1)},{once:!0}),k(b),m.showModal()}return}let i=c.closest("[data-feature-sheet-open]");if(i&&a.button===0&&!a.metaKey&&!a.ctrlKey&&!a.altKey&&!a.shiftKey){a.preventDefault(),f7(i);return}let n=c.closest("[data-dialog-open]");if(n){let m=n.dataset.dialogOpen,u=m?document.getElementById(m):null;u instanceof HTMLDialogElement&&(u.addEventListener("close",()=>{for(let p of u.querySelectorAll("video"))p.pause()},{once:!0}),u.showModal());return}let r=c.closest("[data-dialog-close]");if(r){let m=r.closest("dialog");m instanceof HTMLDialogElement&&m.close();return}c instanceof HTMLDialogElement&&(c.classList.contains("feature-dialog")||c.classList.contains("media-lightbox"))&&c.close()});document.addEventListener("keydown",a=>{if(a.key!=="Enter"&&a.key!==" ")return;let c=a.target instanceof HTMLElement?a.target.closest("[data-media-view]"):null;!c||c.tagName==="BUTTON"||c.tagName==="A"||(a.preventDefault(),c.click())});document.addEventListener("click",a=>{if(a.defaultPrevented||a.button!==0||a.metaKey||a.ctrlKey||a.altKey||a.shiftKey)return;let c=a.target instanceof Element?a.target.closest("a[href]"):null;if(!c||c.target||c.hasAttribute("download"))return;let s=new URL(c.href);s.origin!==location.origin||!Gt(s.pathname)||s.pathname===location.pathname&&s.search===location.search&&s.hash||(a.preventDefault(),s.href!==location.href&&s4(s,"push"))});document.addEventListener("change",a=>{let c=a.target;c instanceof HTMLSelectElement&&c.hasAttribute("data-submit-on-change")&&c.form?.requestSubmit()});document.addEventListener("submit",a=>{let c=a.target;if(!(c instanceof HTMLFormElement))return;let s=a.submitter instanceof HTMLButtonElement?a.submitter.value:"",h=c.method==="post"&&["discover","refresh-all","refresh-features","refresh"].includes(s);if(c.id!=="catalog-query"&&!c.hasAttribute("data-catalog-quick-filter")&&!h||(a.preventDefault(),h&&(F0||document.body.hasAttribute("data-catalog-busy"))))return;let i=new URLSearchParams;for(let[r,m]of new FormData(c,a.submitter))typeof m=="string"&&i.append(r,m);let n=new URL(c.getAttribute("action")||location.href,location.href);h||(n.search=i.toString()),s4(n,"push",h?i:void 0)});window.addEventListener("popstate",()=>{s4(new URL(location.href),"pop")});L7(document);E2();e4();function Yt(a,c){let s=a.getBoundingClientRect(),h=c.offsetWidth,i=Math.min(Math.max(8,s.left+s.width/2-h/2),innerWidth-h-8),n=s.bottom+12+c.offsetHeight<=innerHeight;c.style.left=`${i}px`,c.style.top=`${n?s.bottom+12:Math.max(8,s.top-12-c.offsetHeight)}px`,c.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,s.left+s.width/2-i),h-16)}px`),c.dataset.side=n?"below":"above"}function l4(a){for(let c of document.querySelectorAll(".health-peek:popover-open"))a instanceof Node&&(c.contains(a)||document.querySelector(`[popovertarget="${c.id}"]`)?.contains(a))||c.hidePopover()}document.addEventListener("pointerdown",a=>l4(a.target),!0);addEventListener("scroll",()=>l4(),{passive:!0,capture:!0});addEventListener("resize",()=>l4());document.addEventListener("toggle",a=>{let c=a.target;if(!(c instanceof HTMLElement)||!c.classList.contains("health-peek")||!c.matches(":popover-open"))return;let s=document.querySelector(`[popovertarget="${c.id}"]`);s&&Yt(s,c)},!0);var A7=matchMedia("(hover: hover) and (pointer: fine)"),P2=0;document.addEventListener("pointerover",a=>{if(!A7.matches)return;let c=a.target.closest("[data-health-peek]");c&&(clearTimeout(P2),P2=window.setTimeout(()=>{let s=document.getElementById(c.getAttribute("popovertarget")??"");s&&!s.matches(":popover-open")&&s.showPopover()},250))});document.addEventListener("pointerout",a=>{if(!A7.matches)return;let c=a.target.closest("[data-health-peek], .health-peek"),s=a.relatedTarget?.closest("[data-health-peek], .health-peek");!c||s||(clearTimeout(P2),P2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function h4(a=document){let c=a.querySelector("[data-whats-new-tour]");if(!c||c.dataset.bound)return;c.dataset.bound="1";let s=c.dataset.latest??"",h=c.querySelector("[data-tour-slides]"),i=c.querySelector("[data-tour-count]"),n=c.querySelector('[data-tour-step="-1"]'),r=c.querySelector('[data-tour-step="1"]'),m=h.children.length,u=0,p=0,b=()=>Math.min(m-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),M=()=>{i.textContent=`${u+1} of ${m}`,n.disabled=u===0,r.textContent=u===m-1?r.dataset.doneLabel:r.dataset.nextLabel},f=()=>{Z1("catalog-whats-new-seen",s,""),c.hidden=!0,document.documentElement.removeAttribute("data-tour-showing")},w=D=>{let F=u+D;if(F>=m)return f();u=Math.max(0,F),M(),p=Date.now(),h.scrollTo({left:u*h.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},g=0;h.addEventListener("scroll",()=>{clearTimeout(g),g=window.setTimeout(()=>{Date.now()-p<700||(u=b(),c.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),M())},120)},{passive:!0}),n.addEventListener("click",()=>w(-1)),r.addEventListener("click",()=>w(1));for(let D of c.querySelectorAll("[data-tour-close], [data-tour-done]"))D.addEventListener("click",f);c.addEventListener("keydown",D=>{D.key==="Escape"?f():D.key==="ArrowRight"?w(1):D.key==="ArrowLeft"&&w(-1)});let z=()=>{i0(c),c.hidden=!1,document.documentElement.setAttribute("data-tour-showing",""),u=0,h.scrollTo({left:0}),M(),r.focus({preventScroll:!0})};c.addEventListener("tour:open",z);let E=!1;try{E=localStorage.getItem("catalog-whats-new-seen")===s}catch{E=!0}c.hasAttribute("data-autoshow")&&!E&&z()}h4();document.addEventListener("click",a=>{if(!a.target.closest("[data-tour-open]"))return;let c=document.querySelector("[data-whats-new-tour]");c&&(h4(c.parentElement??document),c.dispatchEvent(new Event("tour:open")))});

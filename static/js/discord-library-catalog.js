var t9=new Set(["asshole","assholes","bastard","bastards","bitch","bitches","bitching","bullshit","cunt","cunts","fuck","fucked","fucker","fuckers","fucking","fucks","motherfucker","motherfuckers","motherfucking","shit","shits","shitting","shitty"]);function z5(t){return(t.normalize("NFKC").replace(/\p{Cf}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).some(l=>t9.has(l))}function b5(t){for(let z of document.querySelectorAll("[data-review-text]"))z.addEventListener("click",()=>{let{reviewEndpoint:M,reviewLibrary:f,reviewAuthor:b}=z.dataset;if(!M||!f||!b)return;let T=new URLSearchParams({action:"read",kind:"review",library:f,author:b});fetch(M,{method:"POST",body:T,keepalive:!0}).catch(()=>{})},{signal:t});let c=document.getElementById("review-list");if(!c)return;let s=document.querySelector("[data-review-vote-notice]"),l=s?.querySelector("[data-review-vote-title]"),i=s?.querySelector("[data-review-vote-copy]");if(s&&l&&i){let z,M=()=>{window.clearTimeout(z),s.hidden=!0};s.querySelector("[data-dismiss-review-vote]")?.addEventListener("click",M,{signal:t}),t.addEventListener("abort",M,{once:!0});for(let f of c.querySelectorAll("[data-review-vote-hint]"))f.addEventListener("click",()=>{M();let b=f.dataset.reviewVoteHint==="own";s.hidden=!1,l.textContent=b?"That\u2019s your review":"Sign in to vote",i.textContent=b?"You can vote on other people\u2019s reviews.":"Use your Discord account to like or dislike a review.",z=window.setTimeout(M,4500)},{signal:t})}let n=Array.from(c.querySelectorAll("[data-review-row]")),r=[...n].sort((z,M)=>(M.dataset.reviewPosted??"").localeCompare(z.dataset.reviewPosted??"")||z.id.localeCompare(M.id)),o=document.querySelectorAll("[data-review-order]"),g=document.querySelector("[data-review-vote-error]"),p=new URL(location.href).searchParams.get("review_sort")==="popular"?"popular":"latest";function d(){let z=p==="latest"?r:[...r].sort((M,f)=>Number(f.dataset.reviewLikes)-Number(M.dataset.reviewLikes)||Number(M.dataset.reviewDislikes)-Number(f.dataset.reviewDislikes));for(let[M,f]of z.entries()){let b=c?.children[M];if(b!==f){let T=f.contains(document.activeElement)?document.activeElement:null;c?.insertBefore(f,b??null),T instanceof HTMLElement&&T.focus({preventScroll:!0})}}}for(let z of o)z.addEventListener("click",M=>{if(!(M.button!==0||M.ctrlKey||M.metaKey||M.shiftKey||M.altKey)){M.preventDefault(),M.stopPropagation(),p=z.dataset.reviewOrder==="popular"?"popular":"latest";for(let f of o)f===z?f.setAttribute("aria-current","true"):f.removeAttribute("aria-current");history.replaceState(history.state,"",z.href),d()}},{signal:t});for(let z of n){let u=function(){let E=f.likes+ +(b===1)-+(f.value===1),G=f.dislikes+ +(b===-1)-+(f.value===-1);z.dataset.reviewLikes=String(E),z.dataset.reviewDislikes=String(G);for(let _ of M.querySelectorAll('button[name="vote"]')){let C=_.value==="1",U=C?E:G;_.setAttribute("aria-pressed",String(Number(_.value)===b)),_.setAttribute("aria-label",`${C?"Like":"Dislike"} review (${U})`);let t1=_.querySelector("[data-vote-count]");t1&&(t1.textContent=String(U))}p==="popular"&&d()},M=z.querySelector("[data-review-vote]");if(!M)continue;let f={likes:Number(z.dataset.reviewLikes),dislikes:Number(z.dataset.reviewDislikes),value:Number(M.dataset.reviewVote)},b=f.value,T=!1;async function L(E){if(!T){T=!0;try{for(;b!==f.value;){let G=new FormData(E);G.set("vote",String(b));let _=await fetch(E.getAttribute("action")??location.href,{method:"POST",body:G,headers:{Accept:"application/json"},redirect:"error"});if(!_.ok)throw new Error("Vote failed");f=await _.json(),t.aborted||u()}}catch{b=f.value,t.aborted||(u(),g&&(g.textContent="Your vote couldn\u2019t be saved. Try again.",g.hidden=!1))}finally{T=!1}}}M.addEventListener("submit",E=>{if(!(E.submitter instanceof HTMLButtonElement))return;E.preventDefault();let G=Number(E.submitter.value);b=b===G?0:G,g&&(g.hidden=!0),u(),L(M)},{signal:t})}}function N3(t){try{return localStorage.getItem(t)}catch{return null}}function w5(t,c){try{localStorage.setItem(t,c)}catch{}}function M5(t,c,s=""){let l=document.body.dataset.catalogBase;if(l===void 0)return;let i=`${l}/review/events`,n=new URLSearchParams({event:t,kind:c,library:s});navigator.sendBeacon?.(i,n)||fetch(i,{method:"POST",body:n,keepalive:!0}).catch(()=>{})}function f5(t){for(let u of document.querySelectorAll("[data-review-embeds]"))u.addEventListener("click",()=>M5("embeds_clicked","site"),{signal:t});let c=document.querySelector("[data-review-prompt]");if(!c||window.top!==window.self)return;let s=c.querySelector(".site-review-invite"),l=s.querySelector("[data-review-open]"),i=c.querySelector("dialog"),n=c.dataset.reviewPrompt??"site",r=u=>M5(u,n,c.dataset.reviewLibrary),o=new URLSearchParams(location.search).get("review-preview"),g=c.hasAttribute("data-review-preview-enabled")&&(n==="repository"?o==="repository":o==="card"||o==="split"),p=`catalog-review-${n}-off`,d="catalog-review-last-shown",z=()=>N3(p)||n==="site"&&/(?:^|; )catalog-site-reviewed=1/.test(document.cookie)||n==="repository"&&document.documentElement.dataset.catalogReviews==="off",M=null,f;function b(){s.contains(document.activeElement)&&M&&M!==document.body&&M.focus({preventScroll:!0}),s.hidden=!0}if(s.querySelector("[data-review-dismiss]")?.addEventListener("click",()=>{r("dismissed"),b()},{signal:t}),s.querySelector("[data-review-opt-out]")?.addEventListener("click",()=>{w5(p,"1"),r("opted_out"),b()},{signal:t}),window.addEventListener("storage",u=>{u.key===p&&u.newValue&&b()},{signal:t}),i?(l.addEventListener("click",u=>{u.metaKey||u.ctrlKey||u.altKey||u.shiftKey||typeof i.showModal=="function"&&(u.preventDefault(),i.showModal(),r("opened"))},{signal:t}),i.querySelector("[data-review-close]")?.addEventListener("click",()=>i.close(),{signal:t}),i.addEventListener("close",()=>{r("closed"),s.hidden||l.focus({preventScroll:!0})},{signal:t})):l.addEventListener("click",()=>r("repository_clicked"),{signal:t}),!s.hidden||z()||!g&&(Date.now()-Number(N3(d))<2592e5||Math.random()>=.5))return;function T(){if(!(!c?.isConnected||z()||!g&&Date.now()-Number(N3(d))<2592e5)){if(document.visibilityState!=="visible"||[...document.querySelectorAll('dialog:modal, [role="dialog"]:not(dialog)[aria-modal="true"]')].some(u=>u.getClientRects().length>0)||document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')){f=window.setTimeout(T,4e3);return}M=document.activeElement instanceof HTMLElement?document.activeElement:null,s.hidden=!1,r("shown"),c.querySelector("[data-review-announcement]").textContent=l.textContent,g||w5(d,String(Date.now()))}}f=window.setTimeout(T,g?250:1e4),t.addEventListener("abort",()=>window.clearTimeout(f),{once:!0})}function a4(t,c){let l=(typeof t.source=="function"?t.source:()=>t.source)()??window,i=Math.max(1,t.threshold??16),n=new AbortController,r=()=>{if(l instanceof HTMLElement)return Math.max(0,Math.min(l.scrollTop,l.scrollHeight-l.clientHeight));let d=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,d.scrollHeight-innerHeight))},o=!1,g=r(),p=0;return l.addEventListener("scroll",()=>{p||(p=requestAnimationFrame(()=>{p=0;let d=r();if(o){if(g=Math.max(g,d),g-d<i&&d>0)return;o=!1}else{if(g=Math.min(g,d),d-g<i)return;o=!0}g=d,c(o)}))},{passive:!0,signal:n.signal}),()=>{n.abort(),cancelAnimationFrame(p)}}var Q3=new WeakMap;function a9(){Q3=new WeakMap}function c9(t){let c=Q3.get(t);if(c)return c;c=[];for(let s=t.parentElement;s&&s!==document.body;s=s.parentElement){let l=getComputedStyle(s);(l.overflowX!=="visible"||l.overflowY!=="visible")&&c.push(s)}return Q3.set(t,c),c}function e9(t,c){let s=t.getBoundingClientRect(),l=s.width*s.height,i=0,n=0,r=!1;if(!l)return{tone:"light",busy:!1};for(let o of c){if(t.contains(o))continue;let g=(o.getAttribute("data-navbar-backdrop")??"").split(/\s+/),p=o.getBoundingClientRect(),d=Math.max(p.left,s.left),z=Math.min(p.right,s.right),M=Math.max(p.top,s.top),f=Math.min(p.bottom,s.bottom);if(z<=d||f<=M)continue;for(let T of c9(o)){if(T.contains(t))continue;let u=T.getBoundingClientRect();if(d=Math.max(d,u.left),z=Math.min(z,u.right),M=Math.max(M,u.top),f=Math.min(f,u.bottom),z<=d||f<=M)break}if(z<=d||f<=M)continue;let b=(z-d)*(f-M)/l;g.includes("dark")&&(i+=b),g.includes("light")&&(n+=b),g.includes("busy")&&b>.18&&(r=!0)}return{tone:i>=.5&&i>n?"dark":"light",busy:r}}function s9(t,c,s){let l,i,n,r={tone:"light",busy:!1},o=null,g,p=0;function d(){let b=i?.adaptiveTint,T=typeof b=="object"?b.busy??34:34,u=b&&r.busy?Math.min(l??60,T):l;u!==o&&(o=u,t.classList.toggle("lg-navbar--custom-tint",u!==void 0),t.classList.toggle("lg-navbar--clear",u===100),s?.setTransparency(u),u===void 0?t.style.removeProperty("--lg-nav-tint"):t.style.setProperty("--lg-nav-tint",String(1-u/100)))}function z(){let b=i?.regions??"[data-navbar-backdrop]";return typeof b=="string"?document.querySelectorAll(b):b()}function M(){if(!i&&!n){t.hasAttribute("data-lg-navbar-backdrop")&&t.removeAttribute("data-lg-navbar-backdrop"),t.classList.remove("lg-navbar--busy"),r={tone:"light",busy:!1},d();return}let b=i?e9(t,z()):{tone:"light",busy:!1};r={tone:n?.tone??b.tone,busy:n?.busy??b.busy},t.getAttribute("data-lg-navbar-backdrop")!==r.tone&&t.setAttribute("data-lg-navbar-backdrop",r.tone),t.classList.toggle("lg-navbar--busy",r.busy),d()}function f(){p||(p=c.frame(()=>{p=0,M()}))}return{setTransparency(b){if(b!==void 0&&(!Number.isFinite(b)||b<0||b>100))throw new RangeError("Navbar transparency must be between 0 and 100.");l=b,d()},setContrast(b){if(i=b===!0?{}:b||void 0,t.classList.toggle("lg-navbar--no-halo",i?.halo===!1),t.classList.toggle("lg-navbar--no-glow",i?.glow===!1),g?.abort(),g=void 0,i){g=new AbortController;let T={passive:!0,capture:!0,signal:g.signal};addEventListener("scroll",f,T),addEventListener("resize",()=>{a9(),f()},T)}M()},setBackdrop(b){n=b&&(b.tone!==void 0||b.busy!==void 0)?{...b}:void 0,M()},update:M,destroy(){g?.abort()}}}var l9=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,v2=new Set,C5=!1;function h9(t){v2.add(t),!(C5||typeof document>"u")&&(C5=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let c of[...v2])c()}))}function P1(t,c,{response:s=.35,dampingRatio:l=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/s)**2,o=4*Math.PI*l/s,g=t,p=0,d=t,z=0,M=0,f=()=>{cancelAnimationFrame(z),b()},b=()=>{v2.delete(f),g=d,p=0,z=0,c(g),n?.(g)},T=u=>{let L=Math.min((u-M)/1e3,.1);M=u;let E=Math.max(4,Math.ceil(L*240));for(let G=0;G<E;G++){let _=L/E;p+=(-r*(g-d)-o*p)*_,g+=p*_}if(Math.abs(p)<i*10&&Math.abs(g-d)<i){b();return}c(g),z=requestAnimationFrame(T)};return{to(u,L){if(d=u,l9()){cancelAnimationFrame(z),b();return}L!==void 0&&(p=L),z||(M=performance.now(),z=requestAnimationFrame(T),h9(f))},set(u){v2.delete(f),cancelAnimationFrame(z),z=0,g=d=u,p=0,c(g)},stop(){v2.delete(f),cancelAnimationFrame(z),z=0,p=0},get value(){return g},get target(){return d},get moving(){return z!==0}}}var i9=.55;function x5(t,c,s=i9){if(c<=0||t===0)return 0;let l=(1-1/(s*Math.abs(t)/c+1))*c;return t<0?-l:l}function L5(t,c,s,l){return t>s?s+x5(t-s,l):t<c?c-x5(c-t,l):t}var o9=0;function r9(t){let c=new Map;function s(i,n,r,o){if(!t()){o?.();return}let g=P1(n,p=>{i.style.scale=String(Math.max(0,p))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{i.style.removeProperty("scale"),o?.()}});g.set(n),g.to(r)}function l(i,n){let r=c.get(i),o=n&&!("count"in n&&n.count<=0)?n:null;if(r&&(r.text.remove(),r.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",r.describedBy),c.delete(i),!o)){let M=r.badge;s(M,1,0,()=>M.remove())}if(!o)return;let g=r?.badge??document.createElement("span"),p=g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"");g.className="lg-navbar__badge",g.setAttribute("aria-hidden","true"),delete g.dataset.tone;let d=document.createElement("span");if(d.className="lg-navbar__sr",d.id=`lg-navbar-badge-${++o9}`,"count"in o){let M=o.max??99;g.dataset.kind="count",g.textContent=o.count>M?`${M}+`:String(o.count),d.textContent=o.label??`${o.count} new`}else"dot"in o?(g.dataset.kind="dot",g.textContent="",d.textContent=o.label??"New"):(g.dataset.kind="status",g.dataset.tone=o.status,g.textContent="",d.textContent=o.label);let z=i.getAttribute("aria-describedby");r||i.append(g),i.append(d),i.setAttribute("aria-describedby",[z,d.id].filter(Boolean).join(" ")),c.set(i,{badge:g,text:d,describedBy:z}),r?p!==g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"")&&s(g,1.35,1):s(g,0,1)}return{entries:c,set:l,forget:i=>{c.delete(i)},destroy(){for(let[i,n]of c)n.badge.remove(),n.text.remove(),n.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",n.describedBy);c.clear()}}}var k5=":scope > button, :scope > a[href]",X3="data-navbar-context",n9="M5 12h.01M12 12h.01M19 12h.01",m9="M12 5h.01M12 12h.01M12 19h.01",G2=":scope > [data-navbar-section]",t0=t=>[...t.querySelectorAll(k5)],O3=t=>t.hasAttribute("data-navbar-action"),W3=t=>!t.closest("[data-navbar-no-swipe]"),x1=t=>!t.hidden&&!(t instanceof HTMLButtonElement&&t.disabled)&&!t.closest("[inert]")&&t.getClientRects().length>0&&!(t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")),i0=t=>{let c=Number(t.getAttribute("data-navbar-row"));return Number.isFinite(c)&&c>0?c:void 0},j1=t=>parseFloat(t)||0;function $3(t){let c="http://www.w3.org/2000/svg",s=document.createElementNS(c,"svg");for(let[i,n]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))s.setAttribute(i,n);s.setAttribute("data-navbar-icon","");let l=document.createElementNS(c,"path");return l.setAttribute("d",t),s.append(l),s}function H5(t){if(t)return t===!0?{style:"menu"}:typeof t=="string"?{style:t}:t}function v9(t,c,s){let l;function i(r,o={}){l&&n(!1),s.closePopovers();let g=t.contains(document.activeElement),p=o.placement??"replace",d=p instanceof HTMLElement?p:void 0;if(d&&(!t.contains(d)||d===t))throw new Error("The placement must be a section or item of this navbar.");let z=d!==void 0&&!d.hasAttribute("data-navbar-section"),M=r.map(L=>({node:L,className:L.className,style:L.getAttribute("style")})),f;if(o.back){let L=o.back===!0?{}:o.back;f=document.createElement("button"),f.type="button",f.className="lg-navbar__back";for(let _ of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])f.setAttribute(_,_==="data-navbar-overflow"?"never":"");let E=L.icon?L.icon.cloneNode(!0):$3("M15 5l-7 7 7 7");E.setAttribute("data-navbar-icon",""),E.setAttribute("aria-hidden","true");let G=document.createElement("span");G.setAttribute("data-navbar-label",""),G.textContent=L.label??"Back",f.append(E,G)}let b=[],T=f?[f,...r]:[...r];if(z)b.push(...T);else{let L;for(let E of T){if(E.hasAttribute("data-navbar-section")){L=void 0,b.push(E);continue}L||(L=document.createElement("div"),L.setAttribute("data-navbar-section",""),L.setAttribute("data-navbar-generated",""),b.push(L)),L.append(E)}}let u=o.look;for(let L of b)if(L.setAttribute(X3,""),o.className&&L.classList.add(...o.className.split(/\s+/).filter(Boolean)),!!u){for(let[E,G]of Object.entries(c)){let _=u.colors?.[E];_&&L.style.setProperty(G,_)}u.background!==void 0&&CSS.supports("background",u.background)&&L.style.setProperty("--lg-nav-background",u.background),u.transparency!==void 0&&L.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,u.transparency))/100))}if(l={inserted:b,restore:M,back:f,replace:p==="replace",hidden:d,onBack:o.onBack,current:s.items().find(L=>L.getAttribute("aria-current")==="page"),label:t.getAttribute("aria-label")},p==="replace")t.append(...b),t.classList.add("lg-navbar--context"),t.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),t.style.removeProperty("--_lg-rows-width");else if(p==="start"){let L=[...t.children].find(E=>E.matches("[data-navbar-section], button, a[href]"));for(let E of b)t.insertBefore(E,L??null)}else p==="end"?t.append(...b):d&&(d.after(...b),d.setAttribute("data-navbar-context-hidden",""));o.label&&t.setAttribute("aria-label",o.label),s.sync(),g&&(f??s.items().find(L=>b.some(E=>E.contains(L))&&x1(L)))?.focus({preventScroll:!0})}function n(r=!0){if(!l)return;let{inserted:o,restore:g,current:p,label:d,hidden:z,back:M}=l,f=o.some(b=>b.contains(document.activeElement));for(let b of o){for(let T of b.querySelectorAll('[aria-current="page"]'))T.removeAttribute("aria-current");b.getAttribute("aria-current")==="page"&&b.removeAttribute("aria-current"),b.remove()}M?.remove();for(let{node:b,className:T,style:u}of g)b.remove(),b.removeAttribute(X3),b.className=T,u===null?b.removeAttribute("style"):b.setAttribute("style",u);z?.removeAttribute("data-navbar-context-hidden"),l=void 0,t.classList.remove("lg-navbar--context"),d===null?t.removeAttribute("aria-label"):t.setAttribute("aria-label",d),p?.isConnected&&s.markCurrent(p),s.sync(),r&&f&&(p&&x1(p)?p:s.lastMore()??s.items().find(x1))?.focus({preventScroll:!0})}return{get state(){return l},show:i,hide:n}}var K3=new Map;function g9(t,c,s,l,i,n){let r=c.group?K3.get(c.group)??new Set:void 0,o={itemAt:s,enabled:l,hooks:n};r&&c.group&&(c.swipe!==!1&&t.classList.add("lg-navbar--hover-group"),r.add(o),K3.set(c.group,r));function g(k,x){let Q=s(k);if(Q||!x||!r)return Q;for(let F of r){if(F===o||!F.enabled())continue;let R=F.itemAt(k);if(R)return R}}let p=matchMedia("(prefers-reduced-motion: reduce)"),d,z,M,f,b,T,u=!1,L=0,E=0,G;function _(k){let x=k&&r&&!s(k)?[...r].find(Q=>Q!==o&&Q.enabled()&&Q.itemAt(k)):void 0;G&&G!==x&&G.hooks?.handoff(void 0),x&&x.hooks?.handoff(k),!!x!=!!G&&n?.away(!!x),G=x}function C(k){_(void 0),clearTimeout(b),f=void 0;let x=T;if(T=void 0,!!u&&(u=!1,k&&!c.keep)){for(let{scroller:Q,x:F,y:R}of x??[])Q.scrollTo({left:F,top:R,behavior:p.matches?"instant":"smooth"});c.onPreviewEnd?.()}}function U(k,x){if(c.onPreview){u=!0,c.onPreview(k);return}if(!(k instanceof HTMLAnchorElement))return;let Q=new URL(k.href),F=new URL(location.href);if(!Q.hash||Q.origin!==F.origin||Q.pathname!==F.pathname||Q.search!==F.search)return;let R;try{R=decodeURIComponent(Q.hash.slice(1))}catch{return}let v1=document.getElementById(R);if(v1){T??(T=[{scroller:window,x:scrollX,y:scrollY}]);for(let H=v1.parentElement;H&&H!==document.scrollingElement;H=H.parentElement)!T.some(({scroller:S})=>S===H)&&(H.scrollHeight>H.clientHeight||H.scrollWidth>H.clientWidth)&&T.push({scroller:H,x:H.scrollLeft,y:H.scrollTop});u=!0,v1.scrollIntoView({block:"start",behavior:x||p.matches?"instant":"smooth"})}}function t1(k,x=!1){L=k.clientX,E=k.clientY;let Q=l()?g(document.elementFromPoint(L,E),x):void 0;if(!Q){C(!0);return}if(x&&_(Q),f===Q)return;clearTimeout(b),f=Q;let F=Number.isFinite(c.delay)?Math.max(0,c.delay??0):0,R=()=>{l()&&g(document.elementFromPoint(L,E),x)===Q&&U(Q,x)};F?b=setTimeout(R,F):R()}let $=k=>{k.pointerType!=="touch"&&!k.buttons&&t1(k)};return t.addEventListener("pointerover",$,{signal:i}),t.addEventListener("pointermove",$,{signal:i}),t.addEventListener("pointerleave",()=>{!d&&!M&&C(!0)},{signal:i}),t.addEventListener("pointerdown",k=>{C(!1),c.swipe!==!1&&k.pointerType==="touch"&&k.isPrimary&&(z=k.pointerId),c.swipe!==!1&&k.pointerType!=="touch"&&k.isPrimary&&k.button===0&&k.target instanceof Element&&s(k.target)&&(d={id:k.pointerId,x:k.clientX,y:k.clientY})},{signal:i}),window.addEventListener("pointermove",k=>{d?.id===k.pointerId&&Math.hypot(d.x-k.clientX,d.y-k.clientY)>=8&&t1(k,!0)},{signal:i,passive:!0}),window.addEventListener("pointerup",k=>{if(d?.id!==k.pointerId&&!(M&&z===k.pointerId))return;let x=document.elementFromPoint(k.clientX,k.clientY),Q=s(x),F=l()?g(x,!0):void 0,R=d??M;d=void 0,F&&!Q&&R&&Math.hypot(k.clientX-R.x,k.clientY-R.y)>=8?(M=void 0,k.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:k.pointerId})),F.click(),C(!1)):k.pointerType!=="touch"&&C(!Q)},{capture:!0,signal:i}),window.addEventListener("pointercancel",k=>{d?.id===k.pointerId&&(d=void 0,C(!0))},{signal:i}),t.addEventListener("touchstart",k=>{if(c.swipe===!1||!l()||k.touches.length!==1||!(k.target instanceof Element)||!s(k.target))return;let x=k.touches[0];M={id:x.identifier,x:x.clientX,y:x.clientY}},{signal:i,passive:!0}),t.addEventListener("touchmove",k=>{let x=k.touches.length===1?k.touches[0]:void 0;M&&x?.identifier===M.id&&Math.hypot(x.clientX-M.x,x.clientY-M.y)>=8&&t1(x,!0)},{signal:i,passive:!0}),t.addEventListener("touchend",k=>{if(!M)return;let x=[...k.changedTouches].find(H=>H.identifier===M?.id);if(!x)return;let Q=M;M=void 0;let F=document.elementFromPoint(x.clientX,x.clientY),R=s(F),v1=l()?g(F,!0):void 0;v1&&!R&&Math.hypot(x.clientX-Q.x,x.clientY-Q.y)>=8?(z!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:z})),k.cancelable&&k.preventDefault(),v1.click(),C(!1)):C(!R),z=void 0},{signal:i}),t.addEventListener("touchcancel",()=>{M&&(M=void 0,C(!0))},{signal:i}),window.addEventListener("wheel",()=>C(!1),{signal:i,passive:!0}),t.addEventListener("click",()=>C(!1),{signal:i,capture:!0}),()=>{d=M=void 0,C(!1),r&&c.group&&(t.classList.remove("lg-navbar--hover-group"),r.delete(o),r.size||K3.delete(c.group))}}function u9(t,c,s,l,i){function n(p){let d=p.closest(".lg-popover");return[...(d??t).querySelectorAll("button, a[href]")].filter(M=>M.closest("[inert]")||M.hidden||!M.getClientRects().length||M instanceof HTMLButtonElement&&M.disabled?!1:!!d||!M.closest(".lg-popover"))}function r(p,d){let z=p.map(f=>({control:f,box:f.getBoundingClientRect()}));z.sort((f,b)=>f.box.top-b.box.top);let M=[];for(let f of z){let b=M.at(-1),T=f.box.top+f.box.height/2;b&&T<b[0].box.bottom?b.push(f):M.push([f])}return M.map(f=>f.sort((b,T)=>d?T.box.left-b.box.left:b.box.left-T.box.left).map(({control:b})=>b))}t.addEventListener("keydown",p=>{if(l.keyboardNavigation===!1||p.altKey||p.ctrlKey||p.metaKey||p.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(p.key))return;let d=p.target instanceof HTMLElement?p.target.closest("button, a[href]"):null;if(!d||!t.contains(d))return;let z=n(d);if(!z.includes(d))return;let M=getComputedStyle(t).direction==="rtl",b=!!d.closest(".lg-popover")||i.vertical(),T=b?[z]:r(z,M),u=T.flat(),L;if(p.key==="Home")L=u[0];else if(p.key==="End")L=u.at(-1);else if(b){let E=p.key==="ArrowDown"?1:p.key==="ArrowUp"?-1:0;if(!E)return;L=u[(u.indexOf(d)+E+u.length)%u.length]}else if(p.key==="ArrowLeft"||p.key==="ArrowRight"){let E=p.key==="ArrowRight"!==M;L=u[(u.indexOf(d)+(E?1:-1)+u.length)%u.length]}else{let E=T.findIndex(U=>U.includes(d)),G=T[E+(p.key==="ArrowDown"?1:-1)];if(!G)return;let _=d.getBoundingClientRect(),C=_.left+_.width/2;L=G.reduce((U,t1)=>{let $=k=>{let x=k.getBoundingClientRect();return Math.abs(x.left+x.width/2-C)};return $(t1)<$(U)?t1:U})}!L||L===d||(p.preventDefault(),L.focus())},{signal:c});let o;function g(p){o||(o=document.createElement("span"),o.className="lg-navbar__sr",o.setAttribute("role","status"),o.setAttribute("aria-live","polite"),t.append(o),s.add(()=>o?.remove())),o.textContent="",s.frame(()=>{o&&(o.textContent=p)})}t.addEventListener("keydown",p=>{if(!l.reorderable||!p.altKey)return;let d=i.buttonAt(p);if(!d)return;let z=!i.vertical()&&getComputedStyle(t).direction==="rtl",M=p.key===(i.vertical()?"ArrowUp":"ArrowLeft")?-1:p.key===(i.vertical()?"ArrowDown":"ArrowRight")?1:0,f=z?-M:M,b=i.reorderPeers(d),T=b[b.indexOf(d)+f];if(!f||!T)return;p.preventDefault(),i.moveTo(d,T);let u=i.reorderPeers(d),L=u.indexOf(d)+1;g(l.reorderAnnouncement?.(d,L,u.length)??`Moved ${d.getAttribute("aria-label")||d.textContent?.trim()||"item"} to position ${L} of ${u.length}`)},{signal:c})}function p9(t){let c=[],s=new Set,l=t.aborted,i=()=>{l=!0;for(let n of s)cancelAnimationFrame(n);s.clear();for(let n of c.splice(0).reverse())try{n()}catch(r){queueMicrotask(()=>{throw r})}};return l||t.addEventListener("abort",i,{once:!0}),{add(n){return l?n():c.push(n),n},frame(n){if(l)return 0;let r=requestAnimationFrame(o=>{s.delete(r),n(o)});return s.add(r),r},observe(n){return l?n.disconnect():c.push(()=>n.disconnect()),n},get disposed(){return l}}}function t4(t,c){let s=typeof t=="function"?t(c):typeof t=="object"?Object.entries(t).filter(([l])=>Number(l)<=c).sort(([l],[i])=>Number(i)-Number(l))[0]?.[1]:t;return s===void 0||Number.isNaN(s)?1/0:Math.max(0,Math.floor(s))}function d9(t,c){let s=t?.trim();if(!s)return 1/0;if(!s.includes(":"))return t4(Number(s),c);let l={};for(let i of s.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))l[Number(i[1])]=i[2]==="none"?1/0:Number(i[2]);return t4(l,c)}var z9=0,b9=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,w9='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function A5(t,c,s={}){let l=new AbortController,{signal:i}=l,n=s.container??t.closest(".lg-navbar")??document.body,r=n===document.body,o=document.createElement("div");o.className=`lg-popover${s.className?` ${s.className}`:""}`,o.id=`lg-popover-${++z9}`,o.hidden=!0,o.setAttribute("role","group");let g=s.label??t.getAttribute("aria-label")??t.textContent?.trim();g&&o.setAttribute("aria-label",g),r&&(o.style.position="fixed");let p=document.createElement("div");if(p.className="lg-popover__body",o.append(p),s.pointer!==!1){let F=document.createElement("span");F.className="lg-popover__pointer",F.setAttribute("aria-hidden","true"),o.append(F)}n.append(o);let d={controls:t.getAttribute("aria-controls"),expanded:t.getAttribute("aria-expanded"),popup:t.getAttribute("aria-haspopup")};t.setAttribute("aria-controls",o.id),t.setAttribute("aria-expanded","false");let z=!1,M=0;function f(F){p.replaceChildren(...F instanceof Node?[F]:F),z&&T()}f(c);function b(){if(s.boundary)return s.boundary.getBoundingClientRect();let F=window.visualViewport,R=F?.offsetLeft??0,v1=F?.offsetTop??0,H=R+(F?.width??document.documentElement.clientWidth),S=v1+(F?.height??innerHeight);for(let I=n.parentElement;I&&I!==document.body;I=I.parentElement){if(getComputedStyle(I).overflow==="visible")continue;let J=I.getBoundingClientRect();R=Math.max(R,J.left),v1=Math.max(v1,J.top),H=Math.min(H,J.right),S=Math.min(S,J.bottom)}return new DOMRect(R,v1,Math.max(0,H-R),Math.max(0,S-v1))}function T(){if(!z)return;let F=b(),R=t.getBoundingClientRect(),H=((typeof s.anchor=="function"?s.anchor():s.anchor)??t).getBoundingClientRect(),S=s.gap??10,I=8,J=H.top-F.top-I,A=F.bottom-H.bottom-I;p.style.maxHeight=`${Math.max(120,Math.max(J,A)-S-10)}px`,o.style.setProperty("--_lg-popover-room",`${Math.max(120,F.width-2*I)}px`);let W=o.offsetWidth,r1=o.offsetHeight,V=s.placement==="below"?"below":s.placement==="above"||R.top+R.height/2>F.top+F.height/2?"above":"below";V==="above"&&J<r1+S&&A>J?V="below":V==="below"&&A<r1+S&&J>A&&(V="above");let P=R.left+R.width/2,O=Math.max(F.left+I,Math.min(P-W/2,F.right-I-W)),Y=V==="above"?H.top-S-r1:H.bottom+S,a1=0,B=0;if(!r){let o1=n.getBoundingClientRect();a1=o1.left+n.clientLeft-n.scrollLeft,B=o1.top+n.clientTop-n.scrollTop}o.style.left=`${Math.round(O-a1)}px`,o.style.top=`${Math.round(Y-B)}px`,o.dataset.side=V;let D=parseFloat(getComputedStyle(o).borderTopLeftRadius)||12,i1=Math.min(W/2,Math.max(10,Math.min(D,r1/2)));o.style.setProperty("--lg-popover-pointer-x",`${Math.max(i1,Math.min(W-i1,P-O))}px`)}function u(){M||(M=requestAnimationFrame(()=>{M=0,T()}))}let L,E,G=()=>typeof s.spring=="function"?s.spring():!!s.spring;function _(F){let R=G();if(!L||E!==R){let v1=L?.value??0;L?.stop(),E=R,L=P1(v1,H=>{let S=o.dataset.side==="below"?-6:6;o.style.opacity=String(Math.max(0,Math.min(1,H))),o.style.transform=`translateY(${(S*(1-H)).toFixed(2)}px) scale(${(.9+.1*H).toFixed(4)})`},{response:R?.34:.26,dampingRatio:R?.72:1,precision:.002,onRest:H=>{if(H<.5)return C();o.style.removeProperty("opacity"),o.style.removeProperty("transform")}})}o.hidden=!1,o.style.pointerEvents=F?"":"none",F?o.removeAttribute("inert"):o.setAttribute("inert",""),L.moving||L.set(L.value),L.to(F?1:0)}function C(){L?.stop();for(let F of["opacity","transform","pointer-events"])o.style.removeProperty(F);o.removeAttribute("inert"),o.hidden=!0}function U(F){if(b9()){C(),L=void 0,o.hidden=!F;return}_(F)}function t1({focus:F=!1}={}){i.aborted||(z||(z=!0,t.setAttribute("aria-expanded","true"),o.hidden=!1,T(),U(!0),s.onOpen?.()),F&&o.querySelector(w9)?.focus({preventScroll:!0}))}function $({restoreFocus:F,reason:R="api"}={}){if(!z)return;let v1=o.contains(document.activeElement);z=!1,t.setAttribute("aria-expanded","false"),U(!1),(F??v1)&&t.focus({preventScroll:!0}),s.onClose?.(R)}function k(F){z?$({reason:"trigger"}):t1(F)}s.bindTrigger!==!1&&t.addEventListener("click",F=>k({focus:F.detail===0}),{signal:i});let x;document.addEventListener("pointerdown",F=>{!z||!(F.target instanceof Node)||o.contains(F.target)||t.contains(F.target)||(s.closeOnScroll||F.pointerType==="mouse"?$({reason:"outside"}):x={id:F.pointerId,x:F.clientX,y:F.clientY})},{capture:!0,signal:i}),document.addEventListener("pointermove",F=>{x?.id===F.pointerId&&Math.hypot(F.clientX-x.x,F.clientY-x.y)>10&&(x=void 0)},{capture:!0,passive:!0,signal:i}),document.addEventListener("pointercancel",()=>{x=void 0},{capture:!0,signal:i}),document.addEventListener("pointerup",F=>{x?.id===F.pointerId&&(x=void 0,z&&$({reason:"outside"}))},{capture:!0,signal:i}),addEventListener("scroll",F=>{x&&(x=void 0),s.closeOnScroll&&z&&!(F.target instanceof Node&&o.contains(F.target))&&$({reason:"scroll"})},{passive:!0,capture:!0,signal:i}),document.addEventListener("keydown",F=>{if(!z||F.key!=="Escape")return;let R=o.contains(document.activeElement)||t===document.activeElement;$({reason:"escape",restoreFocus:R})},{signal:i}),o.addEventListener("focusout",F=>{let R=F.relatedTarget;z&&R instanceof Node&&!o.contains(R)&&!t.contains(R)&&$({reason:"outside",restoreFocus:!1})},{signal:i}),o.addEventListener("click",F=>{if(s.closeOnSelect===!1||!(F.target instanceof Element))return;let R=F.target.closest("button, a[href]");R&&o.contains(R)&&$({reason:"selection",restoreFocus:F.detail===0})},{signal:i}),addEventListener("resize",u,{passive:!0,signal:i}),addEventListener("scroll",u,{passive:!0,capture:!0,signal:i});let Q=new ResizeObserver(u);return Q.observe(o),Q.observe(t),{element:o,body:p,trigger:t,get open(){return z},show:t1,hide:$,toggle:k,position:T,setContent:f,destroy(){l.abort(),Q.disconnect(),cancelAnimationFrame(M),L?.stop(),o.remove();for(let[F,R]of[["aria-controls",d.controls],["aria-expanded",d.expanded],["aria-haspopup",d.popup]])R===null?t.removeAttribute(F):t.setAttribute(F,R)}}}var M9="http://www.w3.org/2000/svg",f9=0;function o0(t,c){let s=document.createElementNS(M9,t);for(let[l,i]of Object.entries(c))s.setAttribute(l,String(i));return s}var C9=1.5,y5=1,x9=.5,W0=128,Y3=t=>(1-(1-t)**4)**.25;function L9(){let t=new Float64Array(W0+1),c=1/W0;for(let s=0;s<=W0;s++){let l=Math.min(1,Math.max(c/4,s*c)),i=Math.max(0,l-c/4),n=Math.min(1,l+c/4),r=(Y3(n)-Y3(i))/(n-i)*y5,o=Math.atan(r),g=Math.asin(Math.sin(o)/C9);t[s]=Math.tan(o-g)*(Y3(l)*y5+x9)}return t[W0]=0,t}var j2;function Z5(t){j2??(j2=L9());let c=Math.min(1,Math.max(0,t))*W0,s=Math.min(W0-1,Math.floor(c));return j2[s]+(j2[s+1]-j2[s])*(c-s)}function F5(t,c){if(c==="clear"){let l=Math.max(6,Math.min(48,t*.95));return{rim:l,scale:Math.ceil(l*1.05),kind:c}}if(c==="fold")return{rim:Math.max(6,t*.7),scale:Math.round(t*3),kind:c};let s=Math.max(6,t*.8);return{rim:s,scale:Math.ceil(2*s*Z5(0))+1,kind:c}}function H9(t,c,s,l){let i=new Uint8ClampedArray(t*c*4),n=Math.max(4,Math.min(s,t/2,c/2)),{rim:r,scale:o}=F5(n,l),g=(f,b)=>Math.sign(f)*Math.max(0,Math.abs(f)-b),p=t/2-n,d=c/2-n,z=Math.max(0,Math.ceil(n-.5)),M=(f,b,T,u)=>{let L=(b*t+f)*4;i[L]=T,i[L+1]=u,i[L+2]=128,i[L+3]=255};for(let f=0;f<Math.ceil(c/2);f++){let b=f+.5-c/2,T=g(b,d),u=c-1-f;for(let L=0;L<Math.ceil(t/2);L++){if(L>z){let x=(f*t+z)*4,Q=(u*t+z)*4;M(L,f,i[x],i[x+1]),M(t-1-L,f,i[x],i[x+1]),M(L,u,i[Q],i[Q+1]),M(t-1-L,u,i[Q],i[Q+1]);continue}let E=L+.5-t/2,G=g(E,p),_=Math.hypot(G,T),C;if(l==="clear"){let x=Math.min(r,Math.max(0,n-_));C=x-r*(x/r)**4}else if(l==="fold"){let x=Math.min(1,Math.max(0,(_-n+r)/r));C=-(1-Math.sqrt(1-x*x))*o/2}else C=-Z5((n-_)/r)*r;let U=C*255/o/(_||1),t1=G*U,$=T*U,k=x=>Math.min(255,Math.max(0,x));M(L,f,k(128+t1),k(128+$)),M(t-1-L,f,k(128-t1),k(128+$)),M(L,u,k(128+t1),k(128-$)),M(t-1-L,u,k(128-t1),k(128-$))}}return i}var E0=new Map,A9=24;function y9(t,c,s,l){let i=`${t}x${c}r${s}${l}`,n=E0.get(i);if(n)return E0.delete(i),E0.set(i,n),n;let r=V9(t,c,s,l);return r&&(E0.set(i,r),E0.size>A9&&E0.delete(E0.keys().next().value)),r}function V9(t,c,s,l){let i=document.createElement("canvas");i.width=t,i.height=c;let n=i.getContext("2d");if(!n)return null;let r=n.createImageData(t,c);return r.data.set(H9(t,c,s,l)),n.putImageData(r,0,0),i.toDataURL()}function k9(t,c){let s=(i,n)=>o0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:i,result:n});if(c)return[s(t,"bent")];let l=(i,n,r)=>o0("feColorMatrix",{in:n,type:"matrix",result:r,values:[0,1,2].map(o=>[0,1,2,3,4].map(g=>o===i&&g===o?1:0).join(" ")).concat("0 0 0 1 0").join(" ")});return[s(t*(1-V5),"red"),l(0,"red","r"),s(t,"green"),l(1,"green","g"),s(t*(1+V5),"blue"),l(2,"blue","b"),o0("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),o0("feBlend",{in:"rg",in2:"b",mode:"screen"})]}var V5=.06,U3="--lg-nav-refraction-filter",J3="--lg-nav-blur";function Z9(){return navigator.userAgentData?.brands?.some(({brand:c})=>c==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function F9(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&Z9())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function S9(t,c,s){let l=s??"[data-navbar-refract]",i=o0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),n=new Map,r=matchMedia("(prefers-reduced-transparency: reduce)"),o=new AbortController,g,p=0;function d(V){let P=`lg-navbar-refraction-${++f9}`,O=c==="copy"?"objectBoundingBox":"userSpaceOnUse",Y=o0("filter",{id:P,filterUnits:O,primitiveUnits:O,"color-interpolation-filters":"sRGB"});i.append(Y),W.observe(V);let a1={filter:Y,version:0,width:0,height:0,radius:0,clear:!1};if(c==="copy"){a1.copy=document.createElement("span"),a1.copy.className="lg-navbar__refraction-copy",a1.copy.setAttribute("aria-hidden","true");let B=document.createElement("span");B.className="lg-navbar__refraction-lens";let D=document.createElement("span");D.className="lg-navbar__refraction-frame",B.append(D),a1.copy.append(B),V.prepend(a1.copy),G(a1.copy)}return a1}let z=V=>!!V&&V!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(V);function M(V){for(let P=V;P;P=P.parentElement){let O=getComputedStyle(P).backgroundColor;if(z(O))return O}return"canvas"}function f(V){for(let P=V;P;P=P.parentElement){let O=getComputedStyle(P).position;if(O==="fixed")return!0;if(O==="sticky")return!1}return!1}function b(){return[...typeof l=="string"?document.querySelectorAll(l):l()].filter(P=>!t.contains(P)&&(s!==void 0||P.getAttribute("data-navbar-refract")==="scroll"||f(P)))}let T=V=>V.firstElementChild,u=V=>T(V).firstElementChild;function L(V){if(!V.copy||!V.version)return;let P=V.flipped&&V.twin?V.twin:V.filter;T(V.copy).style.filter=`url(#${P.id})`}let E=new Map;function G(V){let P=[];for(let O of b()){let Y=O.cloneNode(!0);Y.removeAttribute("id");for(let a1 of Y.querySelectorAll("[id]"))a1.removeAttribute("id");Y.inert=!0,z(getComputedStyle(O).backgroundColor)||(Y.style.backgroundColor=M(O)),P.push([O,Y])}u(V).replaceChildren(...P.map(([,O])=>O)),E.set(V,P)}function _(){C=0;for(let[V,P]of n){if(!P.copy)continue;let O=V.getBoundingClientRect();P.flipped=!P.flipped,L(P);for(let[Y,a1]of E.get(P.copy)??[]){let B=Y.getBoundingClientRect(),D=a1.style;D.setProperty("position","absolute","important"),D.setProperty("inset","auto","important"),D.setProperty("margin","0","important"),D.setProperty("box-sizing","border-box","important"),D.left="0",D.top="0",D.width=`${B.width}px`,D.height=`${B.height}px`;let i1=B.left-O.left,o1=B.top-O.top;D.translate=`${i1}px ${o1}px`;let N=Y.firstElementChild,e1=a1.firstElementChild;if(N&&e1){let g1=N.getBoundingClientRect(),b1=e1.getBoundingClientRect();i1+=g1.left-b1.left,o1+=g1.top-b1.top,(i1!==B.left-O.left||o1!==B.top-O.top)&&(D.translate=`${i1}px ${o1}px`)}}}}let C=0;function U(){C||(C=requestAnimationFrame(_))}function t1(){p=0;let V=g===void 0?!r.matches:g>0,P=g===100;for(let[O,Y]of n){if(!V||Y.copy&&!E.get(Y.copy)?.length){O.style.removeProperty(U3),O.style.removeProperty(J3),Y.copy&&T(Y.copy).style.removeProperty("filter");continue}let a1=O.getBoundingClientRect(),B=Math.round(a1.width),D=Math.round(a1.height);if(B<8||D<8)continue;let i1=Math.round(Math.min(parseFloat(getComputedStyle(O).borderTopLeftRadius)||1/0,B/2,D/2));if(B!==Y.width||D!==Y.height||i1!==Y.radius||P!==Y.clear){let o1=P?"clear":Y.copy?"fold":"lens",N=y9(B,D,i1,o1);if(!N)continue;Y.width=B,Y.height=D,Y.radius=i1,Y.clear=P;let e1=F5(i1,o1).scale;if(Y.copy)A(Y,N,B,D,e1);else{let g1=Math.ceil(i1*1.7);for(let[b1,p1]of Object.entries({x:-g1,y:-g1,width:B+2*g1,height:D+2*g1}))Y.filter.setAttribute(b1,String(p1));Y.filter.replaceChildren(o0("feImage",{href:N,x:0,y:0,width:B,height:D,preserveAspectRatio:"none",result:"rim"}),...k9(e1,P))}}Y.copy?L(Y):O.style.setProperty(U3,`url(#${Y.filter.id})`),O.style.setProperty(J3,"0px")}}function $(V){if(V instanceof HTMLImageElement||V instanceof HTMLVideoElement||V instanceof HTMLCanvasElement||V instanceof SVGSVGElement||V instanceof HTMLIFrameElement)return!0;for(let P of V.childNodes)if(P.nodeType===Node.TEXT_NODE&&P.textContent?.trim())return!0;return getComputedStyle(V).backgroundImage!=="none"}let k=new Map;function x(V){let P=k.get(V);if(P===void 0){let O=new Image;new URL(V,location.href).origin!==location.origin&&(O.crossOrigin="anonymous"),O.src=V,k.set(V,O.decode().then(()=>{let Y=document.createElement("canvas");Y.width=Y.height=8;let a1=Y.getContext("2d",{willReadFrequently:!0});if(!a1)throw new Error("no canvas");a1.drawImage(O,0,0,8,8);let B=a1.getImageData(0,0,8,8).data,D=0,i1=0,o1=0,N=0;for(let e1=0;e1<B.length;e1+=4){let g1=B[e1+3]/255;D+=B[e1]*g1,i1+=B[e1+1]*g1,o1+=B[e1+2]*g1,N+=g1}k.set(V,N?[D/N,i1/N,o1/N]:null),S()}).catch(()=>{k.set(V,null)}));return}return P instanceof Promise?void 0:P}function Q(V){return V instanceof HTMLImageElement?V.currentSrc||V.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(V).backgroundImage)?.[1]}function F(V){let P=V.getBoundingClientRect();if(!P.width||!P.height)return{busy:!1};let O=!1,Y=0,a1=0,B=0,D=0;for(let i1 of[.2,.5,.8])for(let o1=0;o1<7;o1++){let N=P.left+P.width*(o1+.5)/7,e1=P.top+P.height*i1;for(let g1 of document.elementsFromPoint(N,e1)){if(t.contains(g1)||g1===document.documentElement||g1===document.body||!$(g1))continue;O=!0;let b1=Q(g1),p1=b1?x(b1):void 0;p1&&(Y+=p1[0],a1+=p1[1],B+=p1[2],D++);break}}return D>=5?{busy:O,color:[Y/D,a1/D,B/D]}:{busy:O}}let R=(V,P,O)=>V.map(Y=>Math.round(Y+(P-Y)*O)).join(" "),v1=0;function H(){v1=0;for(let V of n.keys()){let{busy:P,color:O}=F(V);if(V.classList.toggle("lg-navbar__glass--busy",P),O)V.style.setProperty("--lg-nav-rim",`rgb(${R(O,255,.45)} / .8)`),V.style.setProperty("--lg-nav-highlight",`rgb(${R(O,255,.7)} / .95)`),V.style.setProperty("--lg-nav-shadow",`rgb(${R(O,0,.35)} / .38)`);else for(let Y of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])V.style.removeProperty(Y)}}function S(){v1||(v1=requestAnimationFrame(H))}let I=!1;function J(){if(document.hidden){I=!0;return}p||(p=requestAnimationFrame(t1)),U(),S()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(p),cancelAnimationFrame(C),cancelAnimationFrame(v1),(p||C||v1)&&(I=!0),p=C=v1=0):I&&(I=!1,J())},{signal:o.signal});async function A(V,P,O,Y,a1){let B=new Image;B.src=P;try{await B.decode()}catch{return}if(V.width!==O||V.height!==Y||!V.copy)return;let D=Math.min(O,Y),i1=D/O,o1=D/Y;for(let[e1,g1]of Object.entries({x:0,y:0,width:1,height:1}))V.filter.setAttribute(e1,String(g1));V.filter.replaceChildren(o0("feImage",{href:P,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),o0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${i1} 0 0 0 ${(1-i1)/2} 0 ${o1} 0 0 ${(1-o1)/2} 0 0 1 0 0 0 0 0 1 0`}),o0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:a1/D})),V.filter.id=`${V.filter.id.replace(/-v\d+$/,"")}-v${++V.version}`,V.twin?.remove(),V.twin=V.filter.cloneNode(!0),V.twin.id=`${V.filter.id}-b`,V.filter.after(V.twin);let N=()=>L(V);N(),setTimeout(N,60),setTimeout(N,250)}let W=new ResizeObserver(J);r.addEventListener("change",J,{signal:o.signal}),addEventListener("scroll",S,{capture:!0,passive:!0,signal:o.signal}),c==="copy"&&(addEventListener("scroll",_,{capture:!0,passive:!0,signal:o.signal}),W.observe(document.documentElement),addEventListener("resize",U,{passive:!0,signal:o.signal})),t.after(i);function r1(V,P){W.unobserve(V),P.filter.remove(),P.twin?.remove(),V.style.removeProperty(U3),V.style.removeProperty(J3),V.classList.remove("lg-navbar__glass--busy");for(let O of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])V.style.removeProperty(O);P.copy&&(E.delete(P.copy),P.copy.remove()),n.delete(V)}return{sync(V){for(let[P,O]of n)V.includes(P)||r1(P,O);for(let P of V)n.has(P)||n.set(P,d(P));J()},refreshSources(){for(let V of n.values())V.copy&&G(V.copy);J()},setTransparency(V){g=V,J()},destroy(){o.abort(),W.disconnect(),cancelAnimationFrame(p),cancelAnimationFrame(C),cancelAnimationFrame(v1);for(let[V,P]of n)r1(V,P);i.remove()}}}function E9(){let t=new Map;return{sync(c){for(let[s,l]of t)c.includes(s)||(l.remove(),t.delete(s));for(let s of c){let l=t.get(s);l||(l=document.createElement("span"),l.className="lg-navbar__rim",l.setAttribute("aria-hidden","true"),t.set(s,l)),l.parentElement!==s&&s.prepend(l)}},destroy(){for(let c of t.values())c.remove();t.clear()}}}function B9(t){if(t.dataset.navbarKey!==void 0)return`key:${t.dataset.navbarKey}`;if(t.id)return`id:${t.id}`;let c=t.getAttribute("data-navbar-row");if(t.hasAttribute("data-navbar-section")&&c)return`row:${c}`;let s=t.getAttribute("href");if(s!==null)return`href:${s}`}function D9(t,c,s,l){let i=[...t].filter(r=>r.tagName===c.tagName),n=s(c);return i.find(r=>r===c)??(n===void 0?i.find(r=>s(r)===void 0&&l(r,c)):i.find(r=>s(r)===n))}function q9(t,c){if(!c||c==="none"||c==="auto"||c==="match-element"||!CSS.supports("view-transition-name",c))return;let s=["view-transition-name","view-transition-class"],l=s.map(n=>[t.style.getPropertyValue(n),t.style.getPropertyPriority(n)]);t.style.setProperty("view-transition-name",c),t.style.setProperty("view-transition-class","lg-navbar-live");let i=document.createElement("style");{let n=CSS.escape(c);i.textContent=`
      ::view-transition-group(${n}) { animation: none; }
      ::view-transition-image-pair(${n}) { isolation: auto; }
      ::view-transition-old(${n}) { display: none; }
      ::view-transition-new(${n}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(i)}return()=>{i.remove(),s.forEach((n,r)=>t.style.setProperty(n,...l[r]))}}var T9={distance:30,ratio:1.5,duration:0,delay:0},P9=["up","down","left","right"],_9=t=>t==="left"||t==="right"?"x":"y",I9={up:0,right:90,down:180,left:-90};function N2(t,c){let s=new AbortController,{signal:l}=s,i=p9(l),n=new WeakMap;for(let a of[t,...t.querySelectorAll("*")])n.set(a,{class:a.hasAttribute("class"),style:a.hasAttribute("style")});let r=document.createElement("span");r.className="lg-navbar__lens",r.setAttribute("aria-hidden","true"),t.classList.add("lg-navbar"),t.prepend(r);let o=q9(t,c.viewTransitionName);o&&i.add(o);let g=F9(),p=g&&(g!=="copy"||c.refractionSources!==!1)?S9(t,g,c.refractionSources||void 0):void 0,d=E9(),z=s9(t,i,p),M=r9(()=>G0("badges")),f=c.position,b=!1,T,u,L=!1,E=-1/0,G=c.layout??"row",_=c.maxRows,C=H5(c.overflow),U=!1,t1=new Set,$=new Map,k=c.enabled??(()=>!0),x=()=>f==="left"||f==="right",Q=a=>!J1.state?.replace||!!a.closest(`[${X3}]`),F=()=>[t,...t.querySelectorAll(G2)].filter(a=>a===t||Q(a)),R=()=>[...F().flatMap(t0),...O1().flatMap(a=>t0(a.host))].filter(Q),v1=()=>R().filter(a=>x1(a)&&!O3(a)),H=0,S=matchMedia("(prefers-reduced-motion: reduce)"),I=P1(0,a=>{r.style.translate=x()?`0 ${a}px`:`${a}px 0`,w1&&M2(),V(a)},{response:.38,dampingRatio:.92,onRest:N1}),J=.12,A,W=0,r1=P1(0,a=>{if(Math.abs(a)<.001){r.style.removeProperty("transform");return}let e=1+a,h=1-a*.5;r.style.transform=x()?`scale(${h}, ${e})`:`scale(${e}, ${h})`},{response:.3,dampingRatio:.7,precision:.001});i.add(()=>{clearTimeout(W),r1.set(0)});function V(a){if(!J||S.matches||r.hidden)return;let e=performance.now();if(A&&e-A.time<8)return;if(A){let m=Math.abs(a-A.offset)/((e-A.time)/1e3),v=Math.min(J,m/1500*J);r1.set(r1.value+(v-r1.value)*.4)}let h=A?e-A.time:0;A={offset:a,time:e},clearTimeout(W),W=window.setTimeout(()=>{A=void 0,r1.to(0)},Math.max(80,h*1.5))}let P=()=>{let a=O.value,e=Y.value;Math.abs(a-1)<.001&&Math.abs(e-1)<.001?r.style.removeProperty("scale"):r.style.scale=`${a.toFixed(4)} ${e.toFixed(4)}`},O=P1(1,P,{response:.32,dampingRatio:.72,precision:.001}),Y=P1(1,P,{response:.32,dampingRatio:.72,precision:.001}),a1=(a,e)=>{let h=getComputedStyle(r).getPropertyValue(a).trim().split(/\s+/).map(Number);return!h.length||h.some(m=>!Number.isFinite(m)||m<=0)?e:[h[0],h[1]??h[0]]},B="",D=()=>{let a=t.classList.contains("lg-navbar--dragging")?"drag":t.classList.contains("lg-navbar--pressed")?"press":"rest";if(a===B)return;B=a;let[e,h]=a==="drag"?a1("--lg-nav-lens-drag-scale",[1.22,1.38]):a==="press"?a1("--lg-nav-lens-press-scale",[1.08,1.05]):[1,1];if(S.matches){O.set(1),Y.set(1);return}O.to(e),Y.to(h)},i1=new MutationObserver(D);i1.observe(t,{attributes:!0,attributeFilter:["class"]}),i.add(()=>{i1.disconnect(),O.set(1),Y.set(1),r.style.removeProperty("scale")});let o1,N=0,e1=()=>t.getBoundingClientRect().top+t.clientTop,g1=()=>N+(o1===void 0?0:e1()-o1),b1=a=>{r.style.top=`${a-g1()}px`},p1=P1(0,a=>{b1(a),w1&&M2()},{response:.38,dampingRatio:.9,onRest:N1});function N1(){!u?.dragging&&!I.moving&&!p1.moving&&e0()}let w1,D0="inset(0 100% 0 0)",u0=a=>a?getComputedStyle(a).color:"",q0=a=>({label:u0(a?.querySelector("[data-navbar-label]")),icon:u0(a?.querySelector("[data-navbar-icon]"))}),Y0=a=>a.getAttribute("aria-current")!=="page"&&!a.classList.contains("lg-navbar__preview");function E1(){return R().filter(a=>x1(a)&&!c3(a))}function f0(a,e){if(!e.getClientRects().length)return;let h=[e.style.translate,e.style.scale,a.style.scale];e.style.translate="none",e.style.scale="none",a.style.scale="none";let m=e.getBoundingClientRect(),v=a.getBoundingClientRect();[e.style.translate,e.style.scale,a.style.scale]=h;for(let y of[e,a])y.getAttribute("style")||y.removeAttribute("style");let w=a.offsetWidth&&Math.abs(v.width-a.offsetWidth)>1?v.width/a.offsetWidth:1;return{left:(m.left-v.left)/w-a.clientLeft,top:(m.top-v.top)/w-a.clientTop,width:m.width/w,height:m.height/w}}function T0(a,e,h,m){let v=a.map(y=>{let q=y===n1?void 0:y.querySelector("[data-navbar-label]")??void 0,j=y.querySelector("[data-navbar-icon]")??void 0;return{item:y,label:q,icon:j,labelPlace:q&&f0(y,q),iconPlace:j&&f0(y,j)}}),w=(y,q,j,c1)=>{if(!q)return;let Z;return j&&(Z=q.cloneNode(!0),Z.removeAttribute("id"),Z.querySelectorAll("[id]").forEach(h1=>h1.removeAttribute("id")),Z.setAttribute("aria-hidden","true"),Z.classList.add("lg-navbar__ink"),Z.style.left=`${j.left}px`,Z.style.top=`${j.top}px`,Z.style.width=`${j.width}px`,Z.style.height=`${j.height}px`,Z.style.color=c1,Z.style.clipPath=D0,y.append(Z)),{element:q,copy:Z,painted:""}};return v.map(({item:y,label:q,icon:j,labelPlace:c1,iconPlace:Z})=>({item:y,label:w(y,q,c1,e.label),icon:w(y,j,Z,e.icon),base:m&&!Y0(y)?h:q0(y)}))}function P0(){if(w1||r.hidden)return;let a=E1(),e=a.find(Y0),h=q0(e),m=h;if(e){let v=e.hasAttribute("class");e.classList.add("lg-navbar__preview"),m=q0(e),e.classList.remove("lg-navbar__preview"),v||e.removeAttribute("class")}w1={tabs:T0(a,m,h,!!e),accent:m,unselected:h},t.classList.add("lg-navbar--inking")}function Z4(a,e,h){if((h?Math.min(a.right,e.right)-Math.max(a.left,e.left):Math.min(a.bottom,e.bottom)-Math.max(a.top,e.top))<=0)return;let v=h?e.top:e.left,w=h?e.height:e.width;if(!w)return;let y=((h?a.top:a.left)-v)/w,q=((h?a.bottom:a.right)-v)/w,j=Math.max(0,Math.min(1,y)),c1=Math.max(0,Math.min(1,q));return c1>j?[j,c1]:void 0}function M2(){if(!w1)return;if(r.hidden||t.classList.contains("lg-navbar--lens-away")){for(let m of w1.tabs)F4(m,void 0,void 0);return}let a=r.getBoundingClientRect(),e=x(),h=w1.tabs.map(m=>({label:m.label?.element.getBoundingClientRect(),icon:m.icon?.element.getBoundingClientRect()}));w1.tabs.forEach((m,v)=>{let w=h[v];F4(m,w.label&&Z4(a,w.label,e),w.icon&&Z4(a,w.icon,e))})}function F4(a,e,h){S4(a.label,a.base.label,e),S4(a.icon,a.base.icon,h)}function S4(a,e,h){if(!a||(a.element.style.color!==e&&a.element.style.setProperty("color",e),!a.copy))return;let[m,v]=h??[0,0],w=q=>`${(q*100).toFixed(2)}%`,y=v<=m?D0:x()?`inset(${w(m)} 0 ${w(1-v)} 0)`:`inset(0 ${w(1-v)} 0 ${w(m)})`;y!==a.painted&&(a.painted=y,a.copy.style.clipPath=y)}function o8(a,...e){if(a instanceof HTMLElement||a instanceof SVGElement){for(let h of e)a.style.removeProperty(h);a.getAttribute("style")===""&&a.removeAttribute("style")}}function E4(){if(!w1)return;let a=E1(),e=w1.tabs.filter(m=>a.includes(m.item));for(let m of w1.tabs)e.includes(m)||B4(m);let h=a.filter(m=>!e.some(v=>v.item===m));w1.tabs=[...e,...T0(h,w1.accent,w1.unselected,!0)],M2()}function B4(a){for(let e of[a.label,a.icon])e&&(o8(e.element,"color"),e.copy?.remove())}function e0(){if(w1){for(let a of w1.tabs)B4(a);w1=void 0,t.classList.remove("lg-navbar--inking")}}let U0,_0=[];function q1(a){let e=t.getBoundingClientRect(),h=a.getBoundingClientRect(),m=p0.get(a),v=m?.spring.value??0;return{left:h.left-e.left-t.clientLeft+t.scrollLeft-(m?.dx??0)*v,top:h.top-e.top-t.clientTop+t.scrollTop-(m?.dy??0)*v,width:h.width,height:h.height}}function C0(a){let e=q1(a);return x()?{start:e.top,size:e.height}:{start:e.left,size:e.width}}function I0(a,e,h=!1){let m=q1(a),v=x()?m.width:e??m.width,w=x()?e??m.height:m.height;r.style.width=`${v}px`,r.style.height=`${w}px`,r.style.left=x()?`${m.left}px`:"0";let y=(x()?0:m.top)+g1();h&&!r.hidden?(Math.abs(p1.target-y)>.05&&p1.to(y),b1(p1.value)):p1.set(y),H=x()?w:v,r.hidden=!1}function r8(){for(let a of R()){if(a.hasAttribute("aria-label")||a.hasAttribute("aria-labelledby"))continue;let e=a.querySelector("[data-navbar-label]")?.textContent?.trim();e&&(a.setAttribute("aria-label",e),t1.add(a))}}let x0=new Map,O1=()=>[...x0.values()],B1=a=>a&&O1().find(e=>e.button===a||e.host.contains(a)),c3=a=>!!(B1(a)?.host.matches(".lg-navbar__overflow--menu")&&B1(a)?.host.contains(a)),s0=a=>B1(a)?.button===a,e3=()=>O1().find(a=>a.popover.open),f2=()=>O1().forEach(a=>a.popover.hide()),J0=a=>{let e=L0(a);return i0(e===t?a:e)??1},L0=a=>T1.get(a)??a.parentElement??t,T1=new Map,s3=new Map,l3=new Map,Q0=new WeakMap,C2=[];function n8(a){let e=x0.get(a);if(e)return e;let h=C??{},m=h.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let X of["data-navbar-action","data-navbar-generated"])v.setAttribute(X,"");v.setAttribute("data-navbar-overflow","never");let w=h.trigger==="dots",y=h.icon?h.icon.cloneNode(!0):$3(w?m9:n9);(w||h.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",h.label??"More")),y.setAttribute("data-navbar-icon",""),y.setAttribute("aria-hidden","true");let q=document.createElement("span");q.setAttribute("data-navbar-label",""),q.textContent=h.label??"More";let j=document.createElement("span");j.className="lg-navbar__badge",j.dataset.kind="dot",j.setAttribute("aria-hidden","true"),j.hidden=!0,v.append(y,q,j);let c1=document.createElement("div");c1.className=`lg-navbar__overflow lg-navbar__overflow--${m}`,m==="expand"&&c1.classList.add(`lg-navbar__overflow--${h.surface??"shared"}`);let Z=A5(v,c1,{container:t,label:h.label??"More",className:`lg-navbar__popover lg-navbar__popover--${m}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:m==="expand"?12:10,...h.boundary?{boundary:h.boundary}:{},spring:()=>G0("popovers"),get closeOnScroll(){return C?.closeOnScroll??!1},onOpen:()=>C1(),onClose:()=>C1()}),h1={button:v,dot:j,host:c1,popover:Z};return x0.set(a,h1),h1}function h3(a){for(let[e,h]of x0)if(!(a!==void 0&&a!==e)){for(let m of t0(h.host))i3(m);x0.delete(e),h.popover.destroy(),b0(h.button),h.button.remove()}}function x2(){let a=e=>{let h=new Set(t0(e).filter(m=>!s0(m)&&Q(m)));return[...e.childNodes].flatMap(m=>{let v=l3.get(m);return v&&Q(v)?[v]:h.has(m)?[m]:e===t&&m instanceof HTMLElement&&m.hasAttribute("data-navbar-section")?a(m):[]})};return a(t)}function i3(a){let e=s3.get(a);e?.parentNode?e.replaceWith(a):(T1.get(a)??t).append(a),e&&l3.delete(e),s3.delete(a),T1.delete(a)}function D4(){for(let a of O1())for(let e of t0(a.host))i3(e)}function o3(a){let e=getComputedStyle(a),h=a.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,k1.value)):1,m=0;for(let w of a.children){if(w.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let y=w.getBoundingClientRect().width/h;m=Math.max(m,y,w instanceof HTMLElement?w.scrollWidth:0)}let v=m+j1(e.paddingLeft)+j1(e.paddingRight)+j1(e.borderLeftWidth)+j1(e.borderRightWidth);return Math.ceil(Math.max(j1(e.minWidth),v)*100)/100}let r3=a=>[t.classList.contains("lg-navbar--no-labels"),a.hasAttribute("data-navbar-hide-icon"),a.hasAttribute("data-navbar-hide-label"),a.hidden,a.querySelector("[data-navbar-label]")?.textContent].join("|");function q4(a){if(!m8(a))return 0;let e=Q0.get(a),h=e&&e.key===r3(a)?e.width:void 0;if(a.parentElement&&!B1(a)?.host.contains(a)){if(U)return h??o3(a);let m=o3(a);return Q0.set(a,{key:r3(a),width:m}),m}return h}function m8(a){return a.hidden||!T1.has(a)&&a.closest("[hidden]")||T1.get(a)?.hidden||a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")?!1:B1(a)?.host.contains(a)||a.getClientRects().length>0}function v8(){if(f==="top"||f==="bottom"){let h=getComputedStyle(t),m=j1(h.getPropertyValue("--lg-nav-offset"))||12;return g8(h.position).clientWidth-2*m}let a=t.parentElement;if(!a)return 1/0;let e=getComputedStyle(a);return a.clientWidth-j1(e.paddingLeft)-j1(e.paddingRight)}function g8(a){if(a!=="fixed")return t.offsetParent??document.documentElement;for(let e=t.parentElement;e&&e!==document.body;e=e.parentElement){let h=getComputedStyle(e);if(h.transform!=="none"||h.filter!=="none"||h.backdropFilter!=="none"||/paint|layout|strict|content/.test(h.contain)||h.containerType!=="normal")return e}return document.documentElement}let n3=a=>{let e=getComputedStyle(a);return{pad:j1(e.paddingLeft)+j1(e.paddingRight)+j1(e.borderLeftWidth)+j1(e.borderRightWidth),gap:j1(e.columnGap)}};function m3(a,e,h,m,v,w=!1){if(v)return a.length?[a]:[];let y=[],q=[],j=m,c1=a[0]?.row;for(let Z of a){let h1=(q.length?h:0)+Z.width,X=q.length>0&&Z.row!==void 0&&Z.row!==c1;q.length&&(X||!w&&j+h1>e+.5)&&(y.push(q),q=[],j=m),Z.row!==void 0&&(c1=Z.row),j+=(q.length?h:0)+Z.width,q.push(Z)}return q.length&&y.push(q),y}let v3=(a,e,h)=>h+a.reduce((m,v)=>m+v.width,0)+e*Math.max(0,a.length-1),X0=()=>!x()&&G!=="row",g3=()=>C?.style==="scroll"&&!X0(),u8=()=>!x()&&C!==void 0&&C.style!=="scroll",p8=()=>F().length>1,L2=new Set,R0=[],W1=[];function T4(){for(let a of L2)a.style.removeProperty("order");L2=new Set,R0.splice(0).forEach(a=>a.remove());for(let a of W1.filter(e=>e.parentElement===t))a.remove(),W1.splice(W1.indexOf(a),1);t.style.removeProperty("--_lg-rows-width"),t.style.removeProperty("--_lg-equal-width")}let u3=new Set;function P4(){for(let a of u3)a.style.removeProperty("--_lg-section-equal-width");u3.clear()}function d8(){if(t.classList.toggle("lg-navbar--scroll-overflow",g3()),J1.state)return;let a=X0(),e=a&&G==="rows"&&s2().some(s1=>i0(s1)!==void 0),h=p8(),m=e&&!h,v=u8(),w=v&&e,y=v&&a&&G==="rows"&&C?.perRow===!0;t.classList.toggle("lg-navbar--multirow",a),t.classList.toggle("lg-navbar--wrap",a&&G==="wrap"),t.classList.toggle("lg-navbar--split",m),W8(),P4();let q=[...z0.keys()].filter(s1=>s1.classList.contains("lg-navbar__collapse-hidden"));q.forEach(s1=>s1.classList.remove("lg-navbar__collapse-hidden"));let j=x2(),c1=j.map(q4);c1.some(s1=>s1===void 0)&&(D4(),j=x2(),c1=j.map(q4));let Z=c1.map(s1=>s1??0),h1=t.classList.contains("lg-navbar--equal")||d0,X=h1?Math.max(0,...Z):0;h1&&a?(Z=Z.map(s1=>s1?X:0),t.style.setProperty("--_lg-equal-width",`${X}px`)):t.style.removeProperty("--_lg-equal-width");let K=new Map(j.map((s1,d1)=>[s1,Z[d1]??0])),l1=j.filter(s1=>(K.get(s1)??0)>0),u1=y?[...new Set(l1.map(J0))].sort((s1,d1)=>s1-d1):v?[0]:[];for(let s1 of x0.keys())u1.includes(s1)||h3(s1);let m1=v8(),z1=n3(t),Q1=v?_??(a?1/0:1):1/0;function L1(s1){return e?J0(s1):a?i0(L0(s1)===t?s1:L0(s1)):void 0}function n0(s1,d1,I1,S0=0,o2=0){let X1=[],M0=new Map;for(let H1 of s1){let S1=L0(H1),R1=K.get(H1)??0;if(S1===t)X1.push({element:H1,width:R1,row:L1(H1)});else{let G1=M0.get(S1)??[];G1.push(R1),M0.set(S1,G1)}}let I2=s1.at(-1),R2=y?o2:n1?l2():I2&&L1(I2);d1&&I1===t?X1.push({element:d1.button,width:S0,row:R2}):d1&&I1&&M0.set(I1,[...M0.get(I1)??[],S0]);let h0=new Map;for(let H1 of F().slice(1)){let S1=M0.get(H1);if(!S1?.length)continue;let R1=n3(H1),G1=R1.pad+R1.gap*(S1.length-1),$1=H1.hasAttribute("data-navbar-equal")&&!x(),U1=$1?Math.max(...S1):0;$1&&h0.set(H1,{count:S1.length,overhead:G1,natural:U1}),X1.push({element:H1,width:G1+($1?U1*S1.length:S1.reduce((f1,Y1)=>f1+Y1,0)),row:e?i0(H1)??1:a?i0(H1):void 0})}let r2=new Map;for(let H1 of X1){let S1=H1.row??1;r2.set(S1,[...r2.get(S1)??[],H1])}for(let H1 of r2.values()){let R1=z1.pad+z1.gap*Math.max(0,H1.length-1),G1=0;for(let U1 of H1){let f1=h0.get(U1.element);f1?(R1+=f1.overhead,G1+=f1.natural*f1.count):R1+=U1.width}let $1=G1?Math.min(1,Math.max(0,(m1-R1)/G1)):1;for(let U1 of H1){let f1=h0.get(U1.element);if(!f1)continue;let Y1=Math.max(1,f1.natural*$1);U1.width=f1.overhead+f1.count*Y1,U1.equalItemWidth=Y1}}return X1.sort((H1,S1)=>(H1.row??1)-(S1.row??1))}let X8=s1=>{let d1=m3(s1,m1,z1.gap,z1.pad,!a,w);return d1.length<=Q1&&d1.every(I1=>v3(I1,z1.gap,z1.pad)<=m1+.5)},j3=[],P2=[];v||P2.push(...n0(l1));for(let s1 of u1){let d1=n8(s1),I1=y?l1.filter(f1=>J0(f1)===s1):l1,S0=I1.at(-1)?L0(I1.at(-1)):t;d1.button.parentElement!==S0&&!d1.button.parentElement?.isConnected&&S0.append(d1.button),y&&S0===t?d1.button.dataset.navbarRow=String(s1):delete d1.button.dataset.navbarRow;let o2=Math.max(w8(d1),X),X1=I1.filter(f1=>f1.getAttribute("data-navbar-overflow")!=="never"),M0=M1&&e&&!y?[...X1].sort((f1,Y1)=>Number(Z0(f1))-Number(Z0(Y1))):X1,I2=z8(y?C?.rowLimits?.[s1]??C?.maxVisible:C?.maxVisible),R2=new Map,h0=new Set(M0.filter(f1=>{let Y1=L0(f1),n2=R2.get(Y1)??0;return n2>=b8(Y1)?!1:(R2.set(Y1,n2+1),!0)}).slice(0,I2)),r2=new Set(I1.filter(f1=>!X1.includes(f1))),H1=()=>I1.filter(f1=>r2.has(f1)||h0.has(f1)),S1=n1?.parentElement??void 0,R1=!y&&S1?S1:S0,G1,$1;for(;$1=h0.size<X1.length,G1=n0(H1(),$1?d1:void 0,R1,o2,s1),!X8(G1);){!$1&&h0.size&&(G1=n0(H1(),d1,R1,o2,s1));let Y1=m3(G1,m1,z1.gap,z1.pad,!a,w).find(m2=>v3(m2,z1.gap,z1.pad)>m1+.5)?.[0]?.row,n2=M0.findLast(m2=>h0.has(m2)&&(Y1===void 0||L1(m2)===Y1));if(!n2)break;h0.delete(n2)}let U1=X1.filter(f1=>!h0.has(f1));P2.push(...n0(H1(),$1?d1:void 0,R1,o2,s1)),j3.push($1?{entry:d1,away:U1,host:R1}:{entry:d1,away:U1})}for(let[s1]of T1)j3.find(({away:I1})=>I1.includes(s1))?.entry.host.contains(s1)||i3(s1);q.forEach(s1=>s1.classList.add("lg-navbar__collapse-hidden"));for(let s1 of j3)M8(s1.entry,s1.away,s1.host);let _2=j.filter(s1=>T1.has(s1));(_2.length!==C2.length||_2.some((s1,d1)=>C2[d1]!==s1))&&(C2=_2,c.onOverflowChange?.([..._2]));for(let{element:s1,equalItemWidth:d1}of P2)d1!==void 0&&(u3.add(s1),s1.style.setProperty("--_lg-section-equal-width",`${d1}px`));let $8=P2.filter(({element:s1,row:d1})=>!(k1.value===0&&l0(s1,d1)));a?f8(m3($8,m1,z1.gap,z1.pad,!1,w),z1,m):T4(),k0()}function z8(a){return t4(a,window.innerWidth)}function b8(a){return a===t?1/0:d9(a.dataset.navbarMaxVisible,window.innerWidth)}function w8({button:a}){let e=a.hidden;a.hidden=!1;let h=Q0.get(a),m=r3(a),v=U&&h?.key===m?h.width:o3(a);return U||Q0.set(a,{key:m,width:v}),a.hidden=e,v}function M8(a,e,h){let m=document.activeElement,{button:v,host:w,popover:y}=a;for(let[q,j]of e.entries()){if(!w.contains(j)){j0(j);let c1=document.createComment("navbar overflow");T1.set(j,L0(j)),j.before(c1),s3.set(j,c1),l3.set(c1,j)}w.children[q]!==j&&w.insertBefore(j,w.children[q]??null)}v.hidden=!h,h&&(v.parentElement!==h||v.nextElementSibling)&&h.append(v),(!h||Z1&&l0(h))&&y.open&&y.hide(),m instanceof HTMLElement&&m!==document.activeElement&&m.isConnected&&w.contains(m)&&(y.open?m:v).focus({preventScroll:!0}),a.dot.hidden=!e.some(q=>M.entries.has(q))}function f8(a,e,h){let m=Math.max(0,...a.map(w=>v3(w,e.gap,e.pad)));t.style.setProperty("--_lg-rows-width",`${Math.ceil(m+1)}px`);let v=new Set;a.forEach((w,y)=>{for(let q of w)v.add(q.element),q.element.style.order!==String(y*2)&&(q.element.style.order=String(y*2))});for(let w of L2)v.has(w)||w.style.removeProperty("order");for(L2=v;R0.length<a.length-1;){let w=document.createElement("span");w.className="lg-navbar__break",w.setAttribute("aria-hidden","true"),t.append(w),R0.push(w)}R0.splice(Math.max(0,a.length-1)).forEach(w=>w.remove()),R0.forEach((w,y)=>{w.style.order=String(y*2+1)}),F2=a,k0(),c5(h?a:[],e.pad/2)}function p3(a,e,h){let m=W1.filter(v=>v.parentElement===e);for(;m.length<a.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),e.insertBefore(v,e===t?r.nextSibling:e.firstChild),W1.push(v),m.push(v)}for(let v of m.splice(a.length))v.remove(),W1.splice(W1.indexOf(v),1);a.forEach((v,w)=>{let y=m[w];if(!y)return;let q=v.map(X=>e===t?q1(X):{left:X.offsetLeft,top:X.offsetTop,width:X.offsetWidth,height:X.offsetHeight}),j=Math.min(...q.map(X=>X.left))-h,c1=Math.min(...q.map(X=>X.top))-h,Z=Math.max(...q.map(X=>X.left+X.width))+h,h1=Math.max(...q.map(X=>X.top+X.height))+h;Object.assign(y.style,{left:`${j}px`,top:`${c1}px`,width:`${Z-j}px`,height:`${h1-c1}px`})})}function C8(a){let e=t0(t).filter(x1),h=a&&e.length>0&&!t.classList.contains("lg-navbar--multirow");t.classList.toggle("lg-navbar--mixed",h);for(let m of t0(t))m.removeAttribute("data-lg-navbar-run");if(!h){if(!t.classList.contains("lg-navbar--split"))for(let m of W1.filter(v=>v.parentElement===t))m.remove(),W1.splice(W1.indexOf(m),1);return}e[0]?.setAttribute("data-lg-navbar-run",e.length===1?"only":"start"),e.length>1&&e[e.length-1]?.setAttribute("data-lg-navbar-run","end"),p3([e],t,4)}function x8({focus:a=!1,row:e}={}){let h=e===void 0?O1().findLast(({button:m})=>x1(m)):x0.get(e);h&&d3(h,a)}function d3(a,e=!1){if(x1(a.button)){for(let h of O1())h!==a&&h.popover.hide();a.popover.show({focus:e})}}let z3={reflow:!1,popovers:!1,tap:!1,badges:!1},_4=!1,G0=a=>z3[a]&&!S.matches;function I4(a){let e=a===!0,h=typeof a=="object"?a:{};z3={reflow:e||!!h.reflow,popovers:e||!!h.popovers,tap:e||!!h.tap,badges:e||!!h.badges},t.classList.toggle("lg-navbar--anim-tap",z3.tap)}let p0=new Map,L8=()=>_4&&G0("reflow")&&!u?.dragging&&!t.classList.contains("lg-navbar--compacting")&&k();function b3(){let a=new Map;for(let e of R())!B1(e)?.host.contains(e)&&x1(e)&&a.set(e,e.getBoundingClientRect());return a}function w3(a){for(let e of R()){if(B1(e)?.host.contains(e)||!x1(e))continue;let h=e.getBoundingClientRect(),m=p0.get(e),v=m?.spring.value??0,w=h.left-(m?m.dx*v:0),y=h.top-(m?m.dy*v:0),q=a.get(e),j=q?q.left-w:0,c1=q?q.top-y:10;if(q&&Math.abs(j)<.5&&Math.abs(c1)<.5)continue;let Z=m??{dx:0,dy:0,entering:!q,translate:e.style.translate,opacity:e.style.opacity,spring:P1(0,h1=>{let X=p0.get(e);X&&(e.style.translate=`${(X.dx*h1).toFixed(2)}px ${(X.dy*h1).toFixed(2)}px`,X.entering&&(e.style.opacity=String(Math.min(1,Math.max(0,1-h1)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>j0(e)})};Z.dx=j,Z.dy=c1,p0.set(e,Z),Z.spring.set(1),Z.spring.to(0)}}let $0=new Map;function R4(a,e){if(!e||S.matches||!k())return;t2(a);let h=a.cloneNode(!0);for(let j of[h,...h.querySelectorAll("[id]")])j.removeAttribute("id");for(let{name:j}of[...h.attributes])(j.startsWith("data-")||j==="aria-current")&&h.removeAttribute(j);let{left:m,top:v}=t.getBoundingClientRect(),w=getComputedStyle(a);Object.assign(h.style,{position:"absolute",left:`${e.left-m-t.clientLeft}px`,top:`${e.top-v-t.clientTop}px`,width:`${e.width}px`,height:`${e.height}px`,boxSizing:"border-box",color:w.color,pointerEvents:"none",order:"",translate:"none",display:w.display,justifyItems:w.justifyItems,alignContent:w.alignContent,gap:w.gap,padding:w.padding,background:"transparent",border:"0",font:w.font}),h.inert=!0,h.setAttribute("aria-hidden","true"),h.setAttribute("data-navbar-generated","");let y=document.createElement("span");y.style.display="contents",y.append(h),t.append(y);let q=P1(1,j=>{h.style.opacity=String(j),h.style.translate=`0 ${(1-j)*8}px`},{precision:.002,onRest:()=>t2(a)});$0.set(a,{overlay:y,motion:q}),q.to(0)}function t2(a){let e=$0.get(a);e&&(e.motion.stop(),e.overlay.remove(),$0.delete(a))}function j0(a){let e=p0.get(a);e&&(e.spring.stop(),a.style.translate=e.translate,a.style.opacity=e.opacity,a.getAttribute("style")===""&&a.removeAttribute("style"),p0.delete(a))}function H8(a){if(!R().includes(a))throw new Error("The button does not belong to this navbar.")}let M3=new WeakSet;function A8(a,e){if(H8(a),M3.add(a),a.hidden===e)return;e||t2(a);let h=!S.matches&&k()&&!u?.dragging&&!k1.moving?b3():void 0;e&&(R4(a,h?.get(a)),a.contains(document.activeElement)&&R().find(v=>v!==a&&t.contains(v)&&x1(v))?.focus({preventScroll:!0}),$.get(a)?.hide(),j0(a)),a.hidden=e,r0(!1),h&&w3(h)}let f3=!1;function y8(a,e={}){let{key:h,animate:m=!0}=e;if(l.aborted||a===t||t.contains(a))return;J1.hide(!1);let v=document.activeElement,w=m&&!S.matches&&k()?b3():void 0,y=v instanceof HTMLElement&&t.contains(v);f2(),D4(),e0(),f3=!0;try{V8(a,h,w),e.layout!==void 0&&(G=e.layout),e.maxRows!==void 0&&(_=e.maxRows??void 0),e.collapsible!==void 0&&Y8(e.collapsible)}finally{f3=!1}r0(!w),w&&w3(w),y&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:D3()??n1??O1().at(-1)?.button)?.focus({preventScroll:!0})}function V8(a,e,h){let m=new Set(R().filter(K=>K!==n1&&!s0(K)));for(let K of m)j0(K);let v=F().slice(1),w=a.ownerDocument!==document||!a.isConnected,y=K=>e?.(K)??B9(K),q=(K,l1)=>D9(K,l1,y,h1);function j(K,l1,u1){if(K!==l1){for(let{name:m1}of[...K.attributes])!u1.has(m1)&&!l1.hasAttribute(m1)&&K.removeAttribute(m1);for(let{name:m1,value:z1}of l1.attributes)!u1.has(m1)&&K.getAttribute(m1)!==z1&&K.setAttribute(m1,z1)}}let c1=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],Z="lg-navbar__glass--busy",h1=(K,l1)=>{let u1=K.cloneNode(!0);if(u1.style.removeProperty("order"),u1.removeAttribute("data-lg-navbar-run"),u1.getAttribute("style")===""&&u1.removeAttribute("style"),K instanceof HTMLButtonElement||K instanceof HTMLAnchorElement){t1.has(K)&&u1.removeAttribute("aria-label");for(let m1 of u1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))m1.remove()}if(K.hasAttribute("data-navbar-section")){u1.classList.remove(Z),!u1.className&&!l1.hasAttribute("class")&&u1.removeAttribute("class");for(let m1 of c1)l1.style.getPropertyValue(m1)||u1.style.removeProperty(m1);return u1.getAttribute("style")||u1.removeAttribute("style"),u1.cloneNode(!1).isEqualNode(l1.cloneNode(!1))}return u1.isEqualNode(l1)};function X(K){let l1=q(m,K);if(!l1){let L1=w?K:K.cloneNode(!0);return L1.getAttribute("data-navbar-hidden")==="false"&&(L1.hidden=!1),L1}m.delete(l1),b0(l1),t1.delete(l1)&&l1.removeAttribute("aria-label");let u1=M.entries.get(l1),m1=new Set(["data-lg-navbar-run"]);u1&&m1.add("aria-describedby"),$.has(l1)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(L1=>m1.add(L1));let z1=K.getAttribute("data-navbar-hidden");(K.hidden||z1==="false")&&M3.delete(l1),M3.has(l1)&&m1.add("hidden"),j(l1,K,m1),z1==="false"&&(l1.hidden=!1);let Q1=Array.from(l1.childNodes).filter(L1=>L1!==u1?.badge&&L1!==u1?.text);if(Q1.length!==K.childNodes.length||Q1.some((L1,n0)=>!L1.isEqualNode(K.childNodes[n0]))){for(let L1 of Q1)L1.parentNode?.removeChild(L1);l1.prepend(...Array.from(K.childNodes,L1=>L1.cloneNode(!0)))}return Q0.delete(l1),l1}for(let K of a.querySelectorAll(`${G2}, ${k5}`)){if(!K.hasAttribute("data-navbar-section")){t.append(X(K));continue}let l1=q(v,K),u1=l1??(w?K:K.cloneNode(!1));if(l1){v.splice(v.indexOf(l1),1),b0(l1);let z1=l1.classList.contains(Z),Q1=c1.map(L1=>[L1,l1.style.getPropertyValue(L1)]);j(l1,K,new Set),z1&&l1.classList.add(Z);for(let[L1,n0]of Q1)n0&&!l1.style.getPropertyValue(L1)&&l1.style.setProperty(L1,n0)}let m1=u1===K?null:u1.querySelector(":scope > [data-navbar-generated]");for(let z1 of t0(K)){let Q1=X(z1);u1!==K?u1.insertBefore(Q1,m1):Q1!==z1&&z1.replaceWith(Q1)}t.append(u1)}for(let K of m){R4(K,h?.get(K)),$.get(K)?.destroy();let l1=M.entries.get(K);l1&&(l1.badge.remove(),l1.text.remove(),l1.describedBy===null?K.removeAttribute("aria-describedby"):K.setAttribute("aria-describedby",l1.describedBy),M.forget(K)),t1.delete(K)&&K.removeAttribute("aria-label"),b0(K),K.remove(),T1.delete(K),A0.get(K)?.stop(),A0.delete(K),F0.get(K)?.stop(),F0.delete(K)}v.forEach(K=>{b0(K),K.remove()})}let H2=!1;function C1(a=!1){if(f3||l.aborted||H2)return;let e=L8()&&!k1.moving?b3():void 0;r0(e?!1:a),e&&w3(e)}function r0(a){if(!(l.aborted||H2)){H2=!0;try{k8(a)}finally{H2=!1}}}function k8(a){w1&&!I.moving&&!p1.moving&&!u?.dragging&&e0();let e=k();t.classList.toggle("lg-navbar--enabled",e),r8();let h=F().slice(1);t.classList.toggle("lg-navbar--sectioned",h.length>0),U&&t.classList.contains("lg-navbar--compacting")||d8(),C8(h.length>0);let m=t.classList.contains("lg-navbar--split"),v=h.length?h:m?W1.filter(c1=>c1.parentElement===t):[t],w=e3();if(w&&(w.host.classList.contains("lg-navbar__overflow--individual")&&p3(t0(w.host).map(c1=>[c1]),w.host,0),w.host.classList.contains("lg-navbar__overflow--shared")?v.push(w.host):w.host.classList.contains("lg-navbar__overflow--individual")&&v.push(...W1.filter(c1=>c1.parentElement===w.host))),p?.sync(e?v:[]),d.sync(e?v:[]),I8(),t.classList.toggle("lg-navbar--free",G4()),z.update(),a5())return;let y=D3();if(!y){r.hidden=!0,I.stop(),p1.stop(),e0();return}I0(y,void 0,!a&&e);let{start:q}=C0(y),j=U0&&performance.now()-U0.at<600?U0.value:void 0;U0=void 0,a||!e?(u?.dragging||e0(),I.set(q)):((Math.abs(I.value-q)>.5||I.moving||p1.moving)&&P0(),(Math.abs(I.target-q)>.05||!I.moving&&Math.abs(I.value-q)>.05||j!==void 0)&&I.to(q,j))}function G4(){return x()||b?!1:t.classList.contains("lg-navbar--multirow")||O1().some(({button:a})=>!a.hidden)||$.size>0}function a2(a){let e=a.target instanceof Element?a.target.closest("button, a[href]"):null;return e&&R().includes(e)&&x1(e)?e:null}function H0(a){let e=t.getBoundingClientRect();return{x:a.clientX-e.left-t.clientLeft,y:a.clientY-e.top-t.clientTop}}function j4(a){let e=H0(a);return x()?e.y:e.x}function A2(a){return a.parentElement?t0(a.parentElement):[]}function N4(a){if(a.length===0)return;let e=a[0].parentElement,h=A2(a[0]).filter(w=>!s0(w));if(!e||a.length!==h.length||new Set(a).size!==a.length||a.some(w=>!h.includes(w)||!R().includes(w)))throw new Error("Pass every button in one navbar section exactly once.");let m=document.activeElement;h.map(w=>{let y=document.createComment("navbar reorder");return w.before(y),y}).forEach((w,y)=>w.replaceWith(a[y])),(m instanceof HTMLButtonElement||m instanceof HTMLAnchorElement)&&a.includes(m)&&m.focus({preventScroll:!0}),c.onReorder?.([...a],e),C1(!0)}function O4(a,e){if(a===e)return;let h=A2(a).filter(v=>!s0(v)),m=h.indexOf(e);m<0||(h.splice(h.indexOf(a),1),h.splice(m,0,a),N4(h))}let A0=new Map;function Z8(a){let e=A0.get(a);return e||(e=P1(0,h=>{Math.abs(h)<.001?a.style.removeProperty("--_lg-press"):a.style.setProperty("--_lg-press",h.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),A0.set(a,e)),e}function y2(){for(let a of A0.values())a.to(0)}let V2=new Map;function F8(a){if(!G0("tap"))return;let e=a.querySelector("[data-navbar-icon]");if(!e)return;let h=V2.get(e);h||(h=P1(0,m=>{Math.abs(m)<.001?e.style.removeProperty("--_lg-bounce"):e.style.setProperty("--_lg-bounce",m.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),V2.set(e,h)),h.set(1),h.to(0)}function C3(a){a.getAttribute("aria-current")!=="page"&&F8(a);for(let e of t.querySelectorAll('[aria-current="page"]'))e.removeAttribute("aria-current");a.setAttribute("aria-current","page")}function S8(a){c.autoSelect!==!1&&C3(a),c.onSelect?.(a)}function W4(a,{keyboard:e=!1,swipe:h=!1,keepOpen:m=!1}={}){if(a===n1){s5();return}let v=B1(a);if(v?.button===a){!m&&v.popover.open?v.popover.hide({reason:"trigger"}):d3(v,e);return}let w=J1.state;if(w?.back&&a===w.back){let{onBack:j}=w;J1.hide(e),j?.();return}let y=$.get(a);if(y){m?y.show():y.toggle({focus:e});return}let q=v?.host.contains(a);O3(a)?c.onAction?.(a):h&&a instanceof HTMLAnchorElement?a.click():S8(a),q&&v?.popover.hide({reason:"selection",restoreFocus:e})}let k2=null;function x3(){let a=typeof c.doubleTap=="object"?c.doubleTap.scroller:void 0;((typeof a=="function"?a():a)??window).scrollTo({top:0,behavior:S.matches?"auto":"smooth"})}function E8(a){if(c.doubleTap===!1||a===n1||B1(a)?.button===a||$.has(a)||J1.state?.back===a)return;let e=performance.now(),h=typeof c.doubleTap=="object"&&c.doubleTap.interval||350;if(k2?.item===a&&e-k2.time<=h){k2=null;let v=a.dataset.navbarDoubleTap||typeof c.doubleTap=="object"&&c.doubleTap.action||"top";v==="top"?x3():typeof v=="function"?v(a,x3):v!=="none"&&c.onItemDoubleTap?.(a,x3)}else k2={item:a,time:e}}function K4(a,e){let h=a.map(({start:m,size:v})=>m+v/2);if(e<=h[0])return a[0].size;for(let m=1;m<a.length;m++)if(e<=h[m]){let v=(e-h[m-1])/(h[m]-h[m-1]||1);return a[m-1].size+(a[m].size-a[m-1].size)*v}return a[a.length-1].size}function B8(a){if(a.length<2)return 0;let e=a[0],h=a[a.length-1],m=(h.time-e.time)/1e3;return m>0?(h.position-e.position)/m:0}function c2(){return u?.draggedItem?A2(u.draggedItem).filter(a=>x1(a)&&!s0(a)):R().filter(a=>x1(a)&&(W3(a)||a===n1))}function Y4(a,e){return a.reduce((h,m)=>{let{start:v,size:w}=C0(m);if(!h)return m;let y=C0(h);return Math.abs(v+w/2-e)<Math.abs(y.start+y.size/2-e)?m:h},void 0)}function U4(a,e){let h,m=1/0;for(let v of a){let w=q1(v),y=Math.max(w.left-e.x,0,e.x-w.left-w.width),q=Math.max(w.top-e.y,0,e.y-w.top-w.height),j=y*y+q*q*1.4;j<m&&(h=v,m=j)}return h}let D8=(a,e)=>{let h=q1(a);return x()?e.y>=h.top&&e.y<=h.top+h.height:e.x>=h.left&&e.x<=h.left+h.width},y0=(a,e,h)=>{let m=q1(a);return e.x>=m.left-h&&e.x<=m.left+m.width+h&&e.y>=m.top-h&&e.y<=m.top+m.height+h};function q8(a){let e=a.getAttribute("data-navbar-item-swipe");if(e===null)return[];let h=e.split(/\s+/).filter(Boolean);return h.length?P9.filter(m=>h.includes(m)):x()?["left","right"]:["up","down"]}function L3(a,e,h){let{distance:m,ratio:v,duration:w,delay:y}={...T9,...c.itemSwipe},q=a.clientX-e.x,j=a.clientY-e.y,c1=h.axis??(Math.abs(q)>Math.abs(j)?"x":"y"),[Z,h1]=c1==="x"?[q,j]:[j,q],X=c1==="x"?Z<0?"left":"right":Z<0?"up":"down",K=h.movedAt??h.pressedAt,l1=K-h.pressedAt>=y&&(w<=0||performance.now()-K<=w)&&Math.abs(Z)>=m&&Math.abs(Z)>=Math.abs(h1)*v&&h.directions.includes(X),u1=Math.abs(Z);return{direction:X,distance:u1,progress:Math.min(1,u1/(m||1)),ready:l1}}let K1;function T8(a,e){if(!c.itemSwipe?.indicator)return;if(!e){K1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}K1||(K1=document.createElement("span"),K1.className="lg-navbar__swipe-hint",K1.setAttribute("aria-hidden","true"),t.append(K1));let h=q1(a),m=6,v={up:{x:h.left+h.width/2,y:h.top-m},down:{x:h.left+h.width/2,y:h.top+h.height+m},left:{x:h.left-m,y:h.top+h.height/2},right:{x:h.left+h.width+m,y:h.top+h.height/2}}[e.direction],w=10+22*e.progress;K1.style.setProperty("--_lg-hint-x",`${v.x}px`),K1.style.setProperty("--_lg-hint-y",`${v.y}px`),K1.style.setProperty("--_lg-hint-length",`${w}px`),K1.style.setProperty("--_lg-hint-angle",`${I9[e.direction]}deg`),K1.classList.add("lg-navbar__swipe-hint--on"),K1.classList.toggle("lg-navbar__swipe-hint--ready",e.ready)}function H3(a,e){T8(a,e),c.onItemSwipeProgress?.(a,e)}function A3(a,e=!1){if(!u||u.id!==a.pointerId)return;let{dragging:h,draggedItem:m,free:v,openedOverflow:w,collapseBeforePreview:y,swipe:q,origin:j}=u;if(q?.active){u=void 0,t.classList.remove("lg-navbar--pressed"),t.hasPointerCapture(a.pointerId)&&t.releasePointerCapture(a.pointerId),E=performance.now();let X=e?void 0:L3(a,j,q);X?.ready&&c.onItemSwipe?.(q.item,X.direction),H3(q.item,null);return}let c1=H0(a),Z=h&&!e?v?y3(c2(),c1):Y4(c2(),j4(a)):void 0;Z&&(s0(Z)||Z===n1)&&!y0(Z,c1,4)&&(Z=void 0),Z&&B1(Z)?.host.contains(Z)&&!y0(Z,c1,4)&&(Z=void 0),u=void 0,h&&(U0={value:B8(_0),at:performance.now()}),_0=[],t.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),R3=!1,R().forEach(X=>X.classList.remove("lg-navbar__preview")),t.hasPointerCapture(a.pointerId)&&t.releasePointerCapture(a.pointerId),h&&(L=!0);let h1=y!==void 0&&Z!==void 0&&(Z===n1||y&&Z0(Z)&&y0(Z,c1,4));y!==void 0&&(h1?K8(Z1):(E2(y),Z&&Z0(Z)&&y&&(Z=void 0))),Z&&!(h1&&Z===n1)&&(m?O4(m,Z):W4(Z,{swipe:!0,keepOpen:w?.button===Z})),w&&Z!==w.button&&!(Z&&w.host.contains(Z))&&w.popover.hide({reason:"selection"}),C1(),T!==void 0&&T3(T)}t.addEventListener("dragstart",a=>{k()&&a2(a)&&a.preventDefault()},{signal:l}),t.addEventListener("pointerdown",a=>{if(!a.isPrimary||a.button!==0)return;L=!1,E=-1/0;let e=a2(a);if(!e||!k())return;let h=b||W3(e)&&!g3(),m=b?[]:q8(e);!h&&!m.length||(u={id:a.pointerId,start:x()?a.clientY:a.clientX,crossStart:x()?a.clientX:a.clientY,origin:{x:a.clientX,y:a.clientY},free:G4(),dragging:!1,draggedItem:b?e:null,lens:h,...m.length?{swipe:{item:e,directions:m,active:!1,pressedAt:performance.now()}}:{}},h&&t.classList.add("lg-navbar--pressed"))},{signal:l}),window.addEventListener("pointermove",a=>{if(!u||u.id!==a.pointerId)return;let{swipe:e}=u;if(e&&!u.dragging){if(e.active){H3(e.item,L3(a,u.origin,e));return}let h1=Math.abs(a.clientX-u.origin.x),X=Math.abs(a.clientY-u.origin.y),K=h1>X?"x":"y";if(Math.max(h1,X)>=6&&e.directions.some(l1=>_9(l1)===K)){e.active=!0,e.axis=K,e.movedAt=performance.now();try{t.setPointerCapture(a.pointerId)}catch{}t.classList.remove("lg-navbar--pressed"),y2(),H3(e.item,L3(a,u.origin,e));return}}if(!u.lens)return;let h=c2(),m=h.some(s0);if(h.length<2&&!m)return;if(!u.dragging){if(u.free){if(Math.hypot(a.clientX-u.origin.x,a.clientY-u.origin.y)<6)return}else{let h1=Math.abs((x()?a.clientY:a.clientX)-u.start),X=Math.abs((x()?a.clientX:a.clientY)-u.crossStart);if(h1<6||h1<X)return}u.dragging=!0;try{t.setPointerCapture(a.pointerId)}catch{}P0(),y2(),t.classList.add("lg-navbar--dragging")}if(R3)return;if(u.free)return _8(a,h);let v=j4(a),w=Y4(h,v);if(!w)return;_0=[..._0.filter(h1=>a.timeStamp-h1.time<100),{position:v,time:a.timeStamp}],h=h.filter(h1=>!B1(h1)?.host.contains(h1));let y=h.map(C0).sort((h1,X)=>h1.start-X.start),q=K4(y,v),j=v-q/2,c1=y[0].start,Z=y[y.length-1].start+y[y.length-1].size-q;I0(w,q),I.set(L5(j,c1,Z,q)),R().forEach(h1=>h1.classList.toggle("lg-navbar__preview",h1===w))},{passive:!0,signal:l});function y3(a,e){let h=e3();if(h&&!y0(h.host,e,12)){let m=a.filter(v=>!h.host.contains(v));if(m.length)return U4(m,e)}return U4(a,e)}function P8(a){if(!n1)return!1;let e=q1(n1);return s2().some(h=>{if(!l0(h)||!h.getClientRects().length)return!1;let m=q1(h);return y0(h,a,12)?!0:m.top<e.top&&a.y>=m.top&&a.y<=e.top+e.height/3&&a.x>=Math.min(m.left,e.left)-12&&a.x<=Math.max(m.left+m.width,e.left+e.width)+12})}function _8(a,e){if(!u)return;let h=H0(a),m=y3(e,h);if(!m)return;let v=n1&&m===n1&&y0(n1,h,4);if(v&&u.collapseBeforePreview===void 0)u.collapseBeforePreview=Z1,E2(!Z1),e=c2(),h=H0(a);else if(!v&&u.collapseBeforePreview!==void 0&&!(u.collapseBeforePreview&&P8(h))){let z1=u.collapseBeforePreview;if(delete u.collapseBeforePreview,E2(z1),e=c2(),h=H0(a),m=y3(e,h),!m)return}let w=B1(m),y=w?.button===m&&D8(m,h),q=u.openedOverflow,j=q?.host.contains(m)&&y0(q.host,h,12);y&&!w.popover.open?(d3(w),w.popover.open&&(u.openedOverflow=w),E4()):q?.popover.open&&!y&&!j&&(q.popover.hide({reason:"selection"}),E4()),_0=[..._0.filter(m1=>a.timeStamp-m1.time<100),{position:h.x,time:a.timeStamp}],R().forEach(m1=>m1.classList.toggle("lg-navbar__preview",m1===m));let c1=c3(m);if(t.classList.toggle("lg-navbar--lens-away",c1),c1)return;let Z=q1(m),X=e.filter(m1=>B1(m1)?.host.contains(m1)!==w?.host.contains(m)?!1:Math.abs(q1(m1).top-Z.top)<4).map(m1=>({start:q1(m1).left,size:q1(m1).width})).sort((m1,z1)=>m1.start-z1.start),K=K4(X,h.x),l1=X[0].start,u1=X[X.length-1].start+X[X.length-1].size-K;I0(m,K),I.set(L5(h.x-K/2,l1,u1,K))}t.addEventListener("pointerdown",a=>{if(!a.isPrimary||a.button!==0||!G0("tap"))return;let e=a2(a);e&&Z8(e).to(1)},{signal:l}),window.addEventListener("pointerup",y2,{signal:l}),window.addEventListener("pointercancel",y2,{signal:l}),window.addEventListener("pointerup",a=>A3(a),{signal:l}),window.addEventListener("pointercancel",a=>A3(a,!0),{signal:l}),t.addEventListener("lostpointercapture",a=>{a.target===t&&A3(a,!0)},{signal:l}),t.addEventListener("click",a=>{a.detail===0||performance.now()-E>1e3||(E=-1/0,a.preventDefault(),a.stopImmediatePropagation())},{capture:!0,signal:l}),t.addEventListener("click",a=>{if(L&&a.detail>0){L=!1,a.stopPropagation();return}let e=a2(a);!e||b||(W4(e,{keyboard:a.detail===0}),a.detail>0&&E8(e),C1())},{signal:l}),t.addEventListener("focusin",a=>{if(!g3()||!(a.target instanceof HTMLElement))return;let e=a.target.getBoundingClientRect(),h=t.getBoundingClientRect();x()?t.scrollTop+=Math.min(0,e.top-h.top)+Math.max(0,e.bottom-h.bottom):t.scrollLeft+=Math.min(0,e.left-h.left)+Math.max(0,e.right-h.right)},{signal:l}),u9(t,l,i,c,{vertical:x,buttonAt:a2,reorderPeers:a=>A2(a).filter(e=>x1(e)&&!s0(e)),moveTo:O4});function J4(a){f=a,a?t.dataset.lgNavbarPosition=a:delete t.dataset.lgNavbarPosition,t.classList.toggle("lg-navbar--vertical",x()),C1(!0)}let d0=!1,N0="natural";function I8(){t.classList.toggle("lg-navbar--equal",d0),t.classList.toggle("lg-navbar--equal-truncate",d0&&N0==="truncate"),t.classList.toggle("lg-navbar--equal-grow",d0&&N0==="grow"),d0&&N0==="natural"&&!t.classList.contains("lg-navbar--multirow")&&R().some(a=>x1(a)&&!B1(a)?.host.contains(a)&&!R8(a))&&t.classList.remove("lg-navbar--equal")}function R8(a){let e=getComputedStyle(a),h=a.getBoundingClientRect().width-parseFloat(e.paddingLeft)-parseFloat(e.paddingRight);return[...a.children].every(m=>m.classList.contains("lg-navbar__badge")||m.classList.contains("lg-navbar__sr")||m.getBoundingClientRect().width<=h+1)}function G8(a,e=N0){d0=a,N0=e,C1(!0)}function j8(a){t.classList.toggle("lg-navbar--no-labels",!a),C1(!0)}function Q4(a){if(a!==void 0&&!CSS.supports("background",a))throw new Error("Invalid navbar background.");a===void 0?t.style.removeProperty("--lg-nav-background"):t.style.setProperty("--lg-nav-background",a)}function X4({style:a,accent:e,background:h,radius:m,blur:v,pressScale:w,dragScale:y,stretch:q}={}){function j(h1){if(h1===void 0)return;let X=typeof h1=="number"?[h1]:h1;if(X.some(K=>!Number.isFinite(K)||K<=0))throw new RangeError("Lens scales must be positive finite numbers.");return X.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");if(q!==void 0&&(!Number.isFinite(q)||q<0||q>.5))throw new RangeError("Lens stretch must be between 0 and 0.5.");J=q??.12,J||r1.set(0);let c1=j(w),Z=j(y);a?r.dataset.navbarLens=a:delete r.dataset.navbarLens;for(let[h1,X]of[["--lg-nav-lens-accent",e],["--lg-nav-lens-background",h],["--lg-nav-lens-radius",m],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",c1],["--lg-nav-lens-drag-scale",Z]])X===void 0?r.style.removeProperty(h1):r.style.setProperty(h1,X)}let V3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},J1=v9(t,V3,{items:R,closePopovers:()=>{f2();for(let a of $.values())a.hide()},markCurrent:C3,sync:()=>C1(!0),lastMore:()=>O1().at(-1)?.button}),N8=new Map(Object.values(V3).map(a=>[a,{value:t.style.getPropertyValue(a),priority:t.style.getPropertyPriority(a)}]));function k3(a={}){for(let[e,h]of Object.entries(V3)){let m=a[e];if(m)t.style.setProperty(h,m);else{let v=N8.get(h);v?.value?t.style.setProperty(h,v.value,v.priority):t.style.removeProperty(h)}}$4()}function $4(){w1&&(e0(),P0(),M2())}let M1=c.collapsible===!0?{}:c.collapsible||void 0,Z1=M1?.initial==="collapsed",V0=Z1,e2=!1,Z3=!1,Z2,F3=P1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{Z3=!1,C1()}}),F2=[],n1,S3,z0=new Map,t5=0,E3=!1,k1=P1(Z1?0:1,()=>{E3||(k0(),t.classList.contains("lg-navbar--split")&&c5(F2,n3(t).pad/2),a5()||o5(!0))},{response:.4,dampingRatio:1,...M1?.spring,precision:.001,onRest:S2});function S2(){if(N=g1(),o1=void 0,Z2&&u?.collapseBeforePreview===void 0){let{value:a}=Z2;Z2=void 0,i5(a)}else r0(S.matches);u?.collapseBeforePreview!==void 0||!e2||(e2=!1,c.onCollapseEnd?.(V0))}let B3=[];function O8(){let a=x2().filter(e=>e.getAttribute("aria-current")==="page");return c.warnOnMultipleCurrent&&a.length>1&&(a.length!==B3.length||a.some((e,h)=>e!==B3[h]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',t),B3=a,a.reduce((e,h)=>!e||G==="rows"&&J0(h)>J0(e)?h:e,void 0)}function D3(){let a=O8(),e=B1(a);for(let{button:w}of O1())w.toggleAttribute("data-navbar-overflow-current",e?.button===w);let h=e3();if(h&&x1(h.button))return h.button;let m=n1 instanceof HTMLButtonElement||n1 instanceof HTMLAnchorElement?n1:void 0;if(Z3&&m&&t.contains(m)&&x1(m))return m;if(a&&Z0(a)&&(Z1||!x1(e?.button??a))){let w=e?.button??a;return!Z1&&k1.value>.35&&w.getClientRects().length&&!w.hidden?w:x2().find(y=>y.hasAttribute("data-navbar-collapsed-current")&&!Z0(y)&&x1(y)&&!T1.has(y))??(m&&t.contains(m)&&x1(m)?m:void 0)??(e&&x1(e.button)?e.button:void 0)??v1().find(y=>!Z0(y)&&!T1.has(y))}let v=e?.button??a;return v&&x1(v)?v:void 0}function a5(){if(!u?.dragging||u.collapseBeforePreview===void 0)return!1;let a=R().find(e=>e.classList.contains("lg-navbar__preview")&&x1(e));if(a&&!B1(a)?.host.contains(a)&&(I0(a,H),a===n1)){let{start:e,size:h}=C0(a);I.set(e+(h-H)/2)}return!0}function c5(a,e){if(p3(a.map(v=>v.map(({element:w})=>w)),t,e),!M1)return;let h=W1.filter(v=>v.parentElement===t),m=l2();a.forEach((v,w)=>{let y=v.every(({element:q,row:j})=>l0(q,j,m));h[w]?.style.setProperty("opacity",y?String(k1.value):"1")})}function s2(){let a=[...T1.keys()].filter(e=>T1.get(e)===t);return[...t.querySelectorAll(G2),...t0(t),...a].filter(e=>e!==n1&&!s0(e))}function l2(){return Math.max(1,...s2().map(a=>i0(a)??1))}function l0(a,e=i0(a)??1,h=l2()){return!!(M1&&X0()&&G==="rows"&&a!==n1&&(!s0(a)||C?.perRow===!0)&&!a.contains(n1??null)&&(M1.rows?.includes(e)??e<h))}function W8(){if(!M1||!n1?.hasAttribute("data-navbar-generated"))return;let a=l2(),e=[...t.querySelectorAll(G2)].reverse().find(m=>!m.hidden&&(i0(m)??1)===a)??t,h=O1().find(({button:m})=>m.parentElement===e)?.button??null;(n1.parentElement!==e||e!==t&&n1.nextElementSibling!==h)&&e.insertBefore(n1,h),e===t?n1.dataset.navbarRow=String(a):delete n1.dataset.navbarRow,n1.hidden=!X0()||G!=="rows"||!s2().some(m=>l0(m,i0(m)??1,a))}function b0(a){let e=z0.get(a);e&&(a.inert=e.inert,a.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),a.style.removeProperty("--_lg-collapse-height"),a.style.removeProperty("--_lg-collapse-padding"),a.style.removeProperty("--_lg-collapse-x"),a.style.removeProperty("--_lg-collapse-y"),z0.delete(a))}function k0(a=!1){let e=Math.min(1,Math.max(0,k1.value)),h=e>0&&e<1,m=!!(M1&&X0()&&G==="rows"&&!J1.state),v=l2(),w=m?[...s2(),...O1().filter(({button:Z})=>Z.parentElement===t&&!Z.hidden).map(({button:Z})=>Z)].filter(Z=>!B1(Z)?.host.contains(Z)&&l0(Z,i0(Z)??1,v)):[];for(let Z of z0.keys())(!w.includes(Z)||!h&&!Z1&&e===1)&&b0(Z);if(!m){t.classList.remove("lg-navbar--collapsing");return}h&&!t.classList.contains("lg-navbar--collapsing")&&(t5=j1(getComputedStyle(t).rowGap)*2),t.classList.toggle("lg-navbar--collapsing",h),t.style.setProperty("--_lg-collapse-progress",String(e));let y=e>0&&w.some(Z=>a||!Z.style.getPropertyValue("--_lg-collapse-height")),q=M1?.anchor,j=typeof q=="string"?t.querySelector(q):q,c1=y?(j??n1)?.getBoundingClientRect():void 0;for(let Z of w)if(!(!Z1&&e===1)){if(z0.has(Z)||z0.set(Z,{inert:Z.inert}),(a||!Z.style.getPropertyValue("--_lg-collapse-height"))&&e>0){Z.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let h1=getComputedStyle(Z),X=Z.getBoundingClientRect();if(Z.style.setProperty("--_lg-collapse-height",`${X.height}px`),Z.style.removeProperty("--_lg-collapse-x"),Z.style.removeProperty("--_lg-collapse-y"),c1){Z.style.setProperty("--_lg-collapse-x",`${c1.left+(c1.width-X.width)/2-X.left}px`);let K=Math.sign(c1.top-X.top)*Math.min(20,Math.abs(c1.top-X.top));Z.style.setProperty("--_lg-collapse-y",`${K}px`)}Z.style.setProperty("--_lg-collapse-padding",h1.paddingTop)}Z.inert=!0,Z.classList.toggle("lg-navbar__collapse-hidden",e===0),Z.classList.toggle("lg-navbar__collapse-unit",h)}R0.forEach((Z,h1)=>{let K=[F2[h1],F2[h1+1]].some(l1=>l1?.every(({element:u1,row:m1})=>l0(u1,m1,v)));h?Z.style.height=`${t5*(K?e:1)}px`:Z.style.removeProperty("height")})}function Z0(a){let e=T1.get(a)??a.closest("[data-navbar-section]");return l0(e&&e!==t?e:a)}function e5(a){if(!M1||l.aborted)return;u&&delete u.collapseBeforePreview;let e=V0!==a;e&&(e2=!0),V0=a,E2(a),e&&c.onCollapse?.(a),k1.moving||S2()}function K8(a){V0!==a&&(e2=!0,V0=a,c.onCollapse?.(a)),k1.moving||S2()}function s5(){!S.matches&&k()&&(Z3=!0,F3.set(0),F3.to(1)),e5(!Z1),C1()}function E2(a){if(!(!M1||a===Z1||l.aborted)){if(a&&document.activeElement instanceof HTMLElement){let e=document.activeElement,h=R().find(v=>v===e||v.contains(e)),m=h&&(T1.get(h)??h.closest("[data-navbar-section]")??h);m&&l0(m)&&(n1??v1().find(v=>!l0(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(Z1=a,f2(),B2(),S.matches||!k()||G!=="rows"||x())k1.set(a?0:1),r0(!0);else{if(o1??(o1=e1()),!a&&k1.value===0){for(let e of z0.keys())b0(e);E3=!0,k1.set(1e-4),E3=!1,r0(!1),k0(!0)}else k1.moving||k0(!0);k1.to(a?0:1)}}}function B2(){if(!n1||!M1||(n1.setAttribute("aria-expanded",String(!Z1)),!n1.classList.contains("lg-navbar__collapse-toggle")))return;let a=Z1?M1.showLabel??"Show":M1.hideLabel??"Hide";n1.setAttribute("aria-label",a);let e=n1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");e&&(e.textContent=a);let h=n1.querySelector(".lg-navbar__collapse-sizing");h&&(h.dataset.label=Z1?M1.hideLabel??"Hide":M1.showLabel??"Show")}function l5(){if(!(!M1||M1.toggle===!1)){if(M1.toggle instanceof HTMLElement){n1=M1.toggle;let a=n1,e=new AbortController,h=["data-navbar-action","data-navbar-overflow","aria-expanded"],m=h.map(v=>a.getAttribute(v));S3=()=>{e.abort(),h.forEach((v,w)=>{let y=m[w];y===null?a.removeAttribute(v):a.setAttribute(v,y)})},a.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),s5()},{signal:e.signal})}else{let a=document.createElement("button");n1=a,a.type="button",a.className="lg-navbar__collapse-toggle",a.setAttribute("data-navbar-generated",""),a.setAttribute("data-navbar-no-swipe","");let e=$3("M6 9l6 6 6-6");e.setAttribute("data-navbar-icon",""),e.setAttribute("aria-hidden","true");let h=document.createElement("span");h.setAttribute("data-navbar-label","");let m=h.cloneNode();m.className="lg-navbar__collapse-sizing",m.setAttribute("aria-hidden","true"),a.append(e,h,m)}n1.setAttribute("data-navbar-action",""),n1.setAttribute("data-navbar-overflow","never"),B2()}}function h5(){n1?.hasAttribute("data-navbar-generated")&&n1.remove(),S3?.(),S3=void 0,n1=void 0}function Y8(a){let e=M1;M1=a===!0?{}:a||void 0,(!e||!M1||(e.toggle??"auto")!==(M1.toggle??"auto"))&&(h5(),l5());let h=M1?e?V0:M1.initial==="collapsed":!1;(!M1||!e)&&(Z1=V0=h,e2=!1,k1.set(h?0:1)),B2(),k0(!0)}function i5(a){let e=H5(a);(e?.style!==C?.style||e?.surface!==C?.surface||e?.trigger!==C?.trigger||e?.label!==C?.label||e?.icon!==C?.icon||e?.moreLabel!==C?.moreLabel||e?.boundary!==C?.boundary)&&h3(),C=e,C1(!1)}let D2,q2=new Set,O0=P1(0,a=>{t.style.setProperty("--_lg-compact",a.toFixed(4)),o5()},{response:.34,dampingRatio:1,precision:.002,onRest:a=>q3(a>.5)});function o5(a=!1){let e=D3();if(u?.dragging)return;if(!e?.getClientRects().length){r.hidden=!0;return}I0(e,void 0,a&&!S.matches);let h=C0(e).start;a&&!S.matches?Math.abs(h-I.target)>.05&&(P0(),I.to(h)):(I.set(h),e0())}function q3(a){t.classList.toggle("lg-navbar--compact",a),t.classList.remove("lg-navbar--compacting"),t.style.removeProperty("--_lg-compact");for(let e of q2)e.style.removeProperty("--_lg-label-w"),e.style.removeProperty("--_lg-label-h");q2.clear(),C1(!0),k1.moving&&k0(!0)}function T3(a){if(u?.dragging){T=a;return}if(T=void 0,a!==U){if(U=a,c.onCompactChange?.(a),S.matches||!k()){O0.set(a?1:0),q3(a);return}t.classList.contains("lg-navbar--compacting")||(O0.set(a?0:1),t.style.setProperty("--_lg-compact",a?"0":"1")),t.classList.add("lg-navbar--compacting"),t.classList.remove("lg-navbar--compact");for(let e of t.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))q2.add(e),e.style.setProperty("--_lg-label-w",`${e.scrollWidth+1}px`),e.style.setProperty("--_lg-label-h",`${e.scrollHeight}px`);O0.to(a?1:0),a||C1(!0)}}function r5(a){D2?.(),D2=void 0,t.classList.toggle("lg-navbar--compactable",!!a),a&&(D2=a4(a===!0?{}:a,T3))}let w0,F0=new Map,n5,h2=0;function U8(a){let e=F0.get(a);return e||(e=P1(0,h=>{h<.001?a.style.removeProperty("--_lg-magnify"):a.style.setProperty("--_lg-magnify",h.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),F0.set(a,e)),e}function m5(){if(h2=0,!w0)return;let a=n5,e=w0.range;for(let h of R()){let m=0,v=c3(h);if(a&&x1(h)&&!v){let y=q1(h),q=a.x-(y.left+y.width/2),j=a.y-(y.top+y.height/2),c1=x()?Math.abs(j):Math.abs(q),Z=Math.max(0,x()?Math.abs(q)-y.width/2:Math.abs(j)-y.height/2),h1=Math.hypot(c1,Z*1.5),X=!!u?.dragging&&Z>0;m=h1<e&&!X?(1+Math.cos(Math.PI*h1/e))/2:0}let w=F0.get(h);(m>0||w&&w.target!==0)&&U8(h).to(m)}}function i2(a){if(!(!w0||S.matches)){if(n5=a,!a){m5();return}h2||(h2=i.frame(m5))}}function P3(){cancelAnimationFrame(h2),h2=0;for(let[a,e]of F0)e.stop(),a.style.removeProperty("--_lg-magnify");F0.clear()}function v5(a){let e=a===!0?{}:a||void 0;w0=e?{scale:e.scale??1.4,lift:e.lift??10,range:e.range??110}:void 0,t.classList.toggle("lg-navbar--magnify",!!w0),w0?(t.style.setProperty("--_lg-magnify-scale",String(w0.scale)),t.style.setProperty("--_lg-magnify-lift",`${w0.lift}px`)):(t.style.removeProperty("--_lg-magnify-scale"),t.style.removeProperty("--_lg-magnify-lift"),P3())}t.addEventListener("pointermove",a=>{a.pointerType==="mouse"&&!u&&i2(H0(a))},{signal:l,passive:!0}),t.addEventListener("pointerleave",a=>{a.pointerType==="mouse"&&!u&&i2(void 0)},{signal:l}),window.addEventListener("pointermove",a=>{if(!u||u.id!==a.pointerId)return;let e=H0(a);if(u.dragging&&!r.hidden&&!t.classList.contains("lg-navbar--lens-away")){let h=q1(r);x()?e.x=h.left+h.width/2:e.y=h.top+h.height/2}i2(e)},{signal:l,passive:!0}),window.addEventListener("pointerup",a=>{a.pointerType!=="mouse"&&i2(void 0)},{signal:l}),window.addEventListener("pointercancel",()=>i2(void 0),{signal:l}),S.addEventListener("change",()=>{if(S.matches){P3(),k1.moving&&(k1.set(Z1?0:1),S2()),O0.moving&&(O0.stop(),q3(U)),(I.moving||p1.moving)&&r0(!0);for(let a of p0.keys())j0(a);for(let a of $0.keys())t2(a)}},{signal:l});let g5=!1,_3=0,T2,u5=i.observe(new ResizeObserver(()=>{l.aborted||_3||(_3=i.frame(()=>{_3=0,!u?.dragging&&!k1.moving&&!t.classList.contains("lg-navbar--compacting")&&(g5?C1(!0):r0(!0)),g5=!0;let{width:a,height:e}=t.getBoundingClientRect();(!T2||T2.width!==a||T2.height!==e)&&(T2={width:a,height:e},c.onResize?.({width:a,height:e}))}))}));u5.observe(t),t.parentElement&&u5.observe(t.parentElement);let I3=0;addEventListener("resize",()=>{I3||(I3=i.frame(()=>{I3=0,(d0||C||G!=="row")&&!u?.dragging&&C1(!0)}))},{signal:l,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>C1(!0),{signal:l}),d0=c.equalWidth??!1,N0=c.equalWidthOverflow??"natural",U=c.compact??!1,t.classList.toggle("lg-navbar--compact",U),t.classList.toggle("lg-navbar--no-labels",!(c.labels??!0)),Q4(c.background),z.setTransparency(c.transparency),k3(c.colors);let R3=!1,G3;function J8(a){a!==G3&&(G3?.classList.remove("lg-navbar__preview"),G3=a,a?(t.classList.add("lg-navbar--dragging"),P0(),I0(a),I.to(C0(a).start),a.classList.add("lg-navbar__preview")):(t.classList.remove("lg-navbar--dragging"),e0(),C1()))}function Q8(a){if(R3=a,t.classList.toggle("lg-navbar--lens-away",a),a){for(let e of R())e.classList.remove("lg-navbar__preview");e0()}else u?.dragging&&P0()}let p5=c.hoverNavigation&&g9(t,c.hoverNavigation===!0?{}:c.hoverNavigation,a=>{let e=a?.closest("button, a[href]");return e&&R().includes(e)&&x1(e)&&!O3(e)&&W3(e)&&!e.closest("[data-navbar-no-hover]")?e:void 0},()=>k()&&!b,l,{handoff:J8,away:Q8});X4(c.lens),z.setContrast(c.contrast),r5(c.scrollCompact),v5(c.magnify),I4(c.animations);let d5=Z1;return d5&&(Z1=!1,k1.set(1)),l5(),J4(f),d5&&(Z1=!0,B2(),k1.set(0),r0(!0)),_4=!0,{sync:()=>C1(),setPosition:J4,setLabels:j8,setEqualWidth:G8,setBackground:Q4,setTransparency:z.setTransparency,refreshRefraction:()=>p?.refreshSources(),setColors:k3,refreshColors:$4,setLens:X4,setCollapsed:e5,get collapsed(){return u?.collapseBeforePreview??Z1},setItemHidden:A8,update:y8,setItemVisibility(a,{icon:e,label:h}){if(!R().includes(a))throw new Error("The button does not belong to this navbar.");e!==void 0&&a.toggleAttribute("data-navbar-hide-icon",!e),h!==void 0&&a.toggleAttribute("data-navbar-hide-label",!h),C1(!0)},setReorderMode(a){b=!!(c.reorderable&&a),t.classList.toggle("lg-navbar--reordering",b),C1(!0)},reorder:N4,select(a){if(!R().includes(a))throw new Error("The button does not belong to this navbar.");C3(a),C1()},setLayout(a,e){G=a,_=e,C1(!0)},setOverflow(a){k1.moving?Z2={value:a}:i5(a)},get overflowItems(){return[...C2]},openOverflow:x8,closeOverflow(){f2()},setBadge(a,e){if(!R().includes(a)&&!a.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");M.set(a,e),C1(!0)},setCompact:T3,setScrollCompact:r5,get compact(){return U},setContrast:z.setContrast,setBackdrop:z.setBackdrop,showContextActions:(a,e)=>J1.show(a,e),hideContextActions:()=>J1.hide(),get contextActive(){return J1.state!==void 0},setMagnify:v5,setAnimations:I4,createPopover(a,e,h={}){if(!R().includes(a))throw new Error("The button does not belong to this navbar.");$.get(a)?.destroy();let m=A5(a,e,{container:t,anchor:a.parentElement??t,spring:()=>G0("popovers"),...h,bindTrigger:!1,className:`lg-navbar__popover${h.className?` ${h.className}`:""}`}),v=m.destroy,w=Object.assign(Object.create(m),{destroy(){v(),$.get(a)===w&&$.delete(a),C1(!0)}});return $.set(a,w),C1(!0),w},destroy(){p5&&p5(),J1.hide(!1);for(let a of[...$.values()])a.destroy();M.destroy(),e0();for(let a of p0.keys())j0(a);for(let a of $0.keys())t2(a);for(let[a,e]of A0)e.stop(),a.style.removeProperty("--_lg-press");A0.clear();for(let[a,e]of V2)e.stop(),a.style.removeProperty("--_lg-bounce");V2.clear(),s.abort(),k1.stop(),p1.stop(),I.stop();for(let a of z0.keys())b0(a);t.style.removeProperty("--_lg-collapse-progress"),F3.stop(),h5(),z.destroy(),D2?.(),O0.stop();for(let a of q2)a.style.removeProperty("--_lg-label-w"),a.style.removeProperty("--_lg-label-h");t.style.removeProperty("--_lg-compact"),P3(),t.style.removeProperty("--_lg-magnify-scale"),t.style.removeProperty("--_lg-magnify-lift"),h3(),T4(),P4(),p?.destroy(),d.destroy(),I.stop(),u&&t.hasPointerCapture(u.id)&&t.releasePointerCapture(u.id),R().forEach(a=>a.classList.remove("lg-navbar__preview")),t1.forEach(a=>a.removeAttribute("aria-label")),delete t.dataset.lgNavbarPosition,t.removeAttribute("data-lg-navbar-backdrop"),t.style.removeProperty("--lg-nav-background"),t.style.removeProperty("--lg-nav-tint"),k3();for(let a of[...t.classList])(a==="lg-navbar"||a.startsWith("lg-navbar--"))&&t.classList.remove(a);r.remove(),K1?.remove();for(let a of[t,...t.querySelectorAll("*")]){let e=n.get(a);for(let h of["class","style"])!e?.[h]&&a.getAttribute(h)?.trim()===""&&a.removeAttribute(h)}}}}var S5=`/* Theme defaults, each behind its public variable. Pages that opt into dark mode (color-scheme) get dark glass. */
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
`;var A1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',y1='</title><path d="',V1='"/></svg>';var E5={title:".NET",slug:"dotnet",get svg(){return A1+".NET"+y1+this.path+V1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var B5={title:"C",slug:"c",get svg(){return A1+"C"+y1+this.path+V1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},D5={title:"C++",slug:"cplusplus",get svg(){return A1+"C++"+y1+this.path+V1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var q5={title:"Crystal",slug:"crystal",get svg(){return A1+"Crystal"+y1+this.path+V1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var T5={title:"Dart",slug:"dart",get svg(){return A1+"Dart"+y1+this.path+V1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var P5={title:"Discord",slug:"discord",get svg(){return A1+"Discord"+y1+this.path+V1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var _5={title:"Elixir",slug:"elixir",get svg(){return A1+"Elixir"+y1+this.path+V1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var I5={title:"F#",slug:"fsharp",get svg(){return A1+"F#"+y1+this.path+V1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var R5={title:"GNU Bash",slug:"gnubash",get svg(){return A1+"GNU Bash"+y1+this.path+V1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var G5={title:"Go",slug:"go",get svg(){return A1+"Go"+y1+this.path+V1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var j5={title:"Haxe",slug:"haxe",get svg(){return A1+"Haxe"+y1+this.path+V1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var N5={title:"JavaScript",slug:"javascript",get svg(){return A1+"JavaScript"+y1+this.path+V1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var O5={title:"Julia",slug:"julia",get svg(){return A1+"Julia"+y1+this.path+V1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var W5={title:"Kotlin",slug:"kotlin",get svg(){return A1+"Kotlin"+y1+this.path+V1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var K5={title:"Lua",slug:"lua",get svg(){return A1+"Lua"+y1+this.path+V1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var Y5={title:"Nim",slug:"nim",get svg(){return A1+"Nim"+y1+this.path+V1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var U5={title:"OpenJDK",slug:"openjdk",get svg(){return A1+"OpenJDK"+y1+this.path+V1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var J5={title:"PHP",slug:"php",get svg(){return A1+"PHP"+y1+this.path+V1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var Q5={title:"Python",slug:"python",get svg(){return A1+"Python"+y1+this.path+V1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var X5={title:"Ruby",slug:"ruby",get svg(){return A1+"Ruby"+y1+this.path+V1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var $5={title:"Rust",slug:"rust",get svg(){return A1+"Rust"+y1+this.path+V1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var t6={title:"Scala",slug:"scala",get svg(){return A1+"Scala"+y1+this.path+V1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var a6={title:"Swift",slug:"swift",get svg(){return A1+"Swift"+y1+this.path+V1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var c6={title:"TypeScript",slug:"typescript",get svg(){return A1+"TypeScript"+y1+this.path+V1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var e6={title:"Zig",slug:"zig",get svg(){return A1+"Zig"+y1+this.path+V1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c4=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var W6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var Q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f7=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var x7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var L7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var H7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var A7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var y7='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var ga={"issue-open":C7,"issue-closed":x7,"pull-open":L7,"pull-closed":H7,"pull-merged":A7,"pull-draft":y7,"book-open":z6,package:b6,blocks:w6,"circle-dot":M6,"git-pull-request":f6,pencil:C6,settings:Q6,"arrow-left":Y6,"layout-grid":x6,library:L6,monitor:H6,sun:A6,moon:y6,palette:V6,user:k6,shield:Z6,inbox:F6,wrench:S6,"chevron-right":E6,"message-square-plus":B6,play:D6,pause:q6,"rotate-ccw":T6,"arrow-right":K6,"arrow-up":G6,"arrow-down":j6,history:N6,ellipsis:O6,"chevron-left":W6,tag:R6,house:I6,"chevrons-down":P6,"chevrons-up":_6,code:c4,github:J6,"external-link":U6,"git-commit":X6,"heart-pulse":t7,sparkles:$6,"calendar-clock":a7,"thumbs-up":c7,"thumbs-down":e7,gauge:s7,"trending-up":l7,users:h7,activity:i7,"shield-check":o7,newspaper:r7,info:n7,"circle-plus":m7,layers:v7,image:g7,shuffle:u7,"chart-bar":p7,"arrow-up-right":d7,discord:P5.svg,"volume-2":z7,"badge-check":b7,zap:w7,"zoom-in":M7,"zoom-out":f7,search:s6,star:g6,calendar:p6,boxes:d6,"git-fork":u6,"sliders-horizontal":l6,"refresh-cw":h6,plus:i6,x:o6,check:r6,minus:n6,"alert-triangle":m6,"list-filter":v6},V7={c:B5,"c++":D5,"c#":E5,"f#":I5,crystal:q5,dart:T5,elixir:_5,go:G5,haxe:j5,java:U5,javascript:N5,julia:O5,kotlin:W5,lua:K5,nim:Y5,php:J5,python:Q5,ruby:X5,rust:$5,scala:t6,shell:R5,swift:a6,typescript:c6,zig:e6},ua={java:"E76F00"};function e4(t){let c=t.toLowerCase(),s=ua[c]??V7[c]?.hex;return s?`#${s}`:void 0}function a0(t=document){for(let c of t.querySelectorAll("[data-icon], [data-language-icon]")){let s=c.dataset.languageIcon,l=s&&V7[s.toLowerCase()];c.innerHTML=s?l?l.svg:c4:ga[c.dataset.icon??""]??"",c.setAttribute("aria-hidden","true");let i=s&&e4(s);i&&c.closest(".language-pill, .info-language")?.style.setProperty("--language-color",i)}}function D1(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function g2(t,c,{response:s=.35,dampingRatio:l=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/s)**2,o=4*Math.PI*l/s,g=t,p=0,d=t,z=0,M=0,f=()=>{g=d,p=0,z=0,c(g),n?.(g)},b=T=>{let u=Math.min((T-M)/1e3,.1);M=T;let L=Math.max(4,Math.ceil(u*240));for(let E=0;E<L;E++){let G=u/L;p+=(-r*(g-d)-o*p)*G,g+=p*G}if(Math.abs(p)<i*10&&Math.abs(g-d)<i){f();return}c(g),z=requestAnimationFrame(b)};return{to(T,u){if(d=T,D1()){cancelAnimationFrame(z),f();return}u!==void 0&&(p=u),z||(M=performance.now(),z=requestAnimationFrame(b))},set(T){cancelAnimationFrame(z),z=0,g=d=T,p=0,c(g)},stop(){cancelAnimationFrame(z),z=0,p=0},get value(){return g},get target(){return d},get moving(){return z!==0}}}function k7(){let t=[];return{add(c,s=performance.now()){t.push({position:c,time:s}),t=t.filter(l=>s-l.time<=100)},velocity(c=performance.now()){let s=t.filter(n=>c-n.time<=100),l=s[0],i=s[s.length-1];return!l||!i||i.time===l.time?0:(i.position-l.position)/(i.time-l.time)*1e3},reset(){t=[]}}}var b4=document.createElement("style");b4.dataset.liquidGlassNavbar="";b4.textContent=S5;document.head.append(b4);var _1=new Map,o4=()=>"startViewTransition"in document&&!D1();async function r4(t){let c=()=>{delete document.documentElement.dataset.navDirection};if(!o4()){t(),c();return}let s=document.startViewTransition(t);s.finished.finally(c),await s.updateCallbackDone.catch(()=>{})}function Z7(t){let c=t.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),s=c?.parentElement,l=s?.dataset.navbarKey;if(!s||!l||!c)return;let i=[...s.querySelectorAll(":scope > [data-catalog-destination]")];return[l,U2(i,l,n=>n.dataset.catalogDestination??"").indexOf(c)]}var F7=new WeakMap;function pa(t=document){for(let c of t.querySelectorAll("input.switch")){let s=F7.get(c);s?s.set(c.checked?1:0):(s=g2(c.checked?1:0,l=>c.style.setProperty("--thumb",l.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),F7.set(c,s),s.set(c.checked?1:0),c.addEventListener("change",()=>s?.to(c.checked?1:0)))}}function da(t=document){for(let c of t.querySelectorAll(".segmented")){if(c.dataset.sprung)continue;c.dataset.sprung="1";let s=document.createElement("span");s.className="segmented__thumb",s.setAttribute("aria-hidden","true"),c.prepend(s);let l=g2(0,o=>s.style.setProperty("--x",`${o}px`),{response:.36,dampingRatio:.9}),i=g2(0,o=>s.style.setProperty("--w",`${o}px`),{response:.36,dampingRatio:1}),n=!1,r=()=>{let o=c.querySelector("input:checked")?.closest("label");if(!o){s.hidden=!0;return}s.hidden=!1;let g=o.offsetLeft,p=o.offsetWidth;n?(l.to(g),i.to(p)):(l.set(g),i.set(p),n=!0)};c.addEventListener("change",r),new ResizeObserver(()=>{n=!1,r()}).observe(c),r()}}var N7=matchMedia("(prefers-color-scheme: dark)"),c0=document.querySelector(".catalog-floating-navigation"),za=["device","light","dark"];function t3(t,c,s){try{let l=localStorage.getItem(t);return l&&c.includes(l)?l:s}catch{return s}}var O7=()=>t3("discord-libraries-mode",za,"device");try{for(let t of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(t)}catch{}function W7(){let t=O7(),c=document.documentElement;t==="device"?delete c.dataset.theme:c.dataset.theme=t,delete c.dataset.palette,delete c.dataset.corners,c.dataset.catalogFont="system",n4(),_1.forEach(K7)}function K7(t){t.setBackground(void 0),t.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var ba=["matte","discord","nord","solarized","rose-pine","midnight","burgundy"],wa=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function Y7(){try{let t=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return wa.includes(t)?t:""}catch{return""}}function Ma(t){let[c,s,l]=[1,3,5].map(n=>{let r=parseInt(t.slice(n,n+2),16)/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4}),i=.2126*c+.7152*s+.0722*l;return(i+.05)/.05>1.05/(i+.05)?"#060607":"#ffffff"}function fa(t){let c=document.documentElement.style;t?(c.setProperty("--accent",t),c.setProperty("--on-accent",Ma(t))):(c.removeProperty("--accent"),c.removeProperty("--on-accent"))}function n4(){fa(Y7()),_1.forEach(t=>t.refreshColors())}var Ca=matchMedia("(min-width: 900px)"),xa=()=>Ca.matches?"top":"bottom",w4=()=>t3("catalog-navbar-position",["top","bottom","left","right"],xa());function U7(t){t==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=t}function b2(){let t=Y7();for(let n of document.querySelectorAll('input[name="catalog-accent"]'))n.checked=n.value.toLowerCase()===t;for(let n of document.querySelectorAll('input[name="catalog-mode"]'))n.checked=n.value===O7();let c=document.documentElement.dataset.style??"default";for(let n of document.querySelectorAll('input[name="catalog-style"]'))n.checked=n.value===c;let s=document.querySelector('input[name="catalog-style-gradient"]');s&&(s.checked=document.documentElement.hasAttribute("data-style-gradient"));let l=document.querySelector('input[name="catalog-navbar-sticky"]');l&&(l.checked=document.documentElement.dataset.navbarSticky!=="off");let i=w4();for(let n of document.querySelectorAll('input[name="catalog-navbar-position"]'))n.checked=n.value===i}var La=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function J7(t=document){let c=new Date,s=n=>`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`,l=new Date(c.getTime()-864e5);for(let n of t.querySelectorAll("time[data-relative-day]"))n.dateTime===s(c)?n.textContent="Today":n.dateTime===s(l)&&(n.textContent="Yesterday");let i=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let n of t.querySelectorAll("time[data-relative-time]")){let r=new Date(n.dateTime);if(Number.isNaN(r.getTime()))continue;let o=(r.getTime()-Date.now())/1e3,[g,p]=i.find(([,d])=>Math.abs(o)>=d)??["second",1];n.textContent=La.format(Math.round(o/p),g),n.title=r.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function F1(t,c,s){try{c===s?localStorage.removeItem(t):localStorage.setItem(t,c)}catch{}}N7.addEventListener("change",W7);var Ha=()=>!0,m4=()=>w4()==="bottom"?{threshold:40}:!1,S7=null;function E7(){let t=m4(),c=!!t;if(S7!==c){S7=c;for(let[s,l]of _1)s.hasAttribute("data-settings-nav")||l.setScrollCompact(t)}}var g0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),z2=()=>t3("catalog-bars",["open","collapsed"],"open")==="collapsed";function M4(t){let c=c0?.querySelector("[data-filter-strip]");c&&(c.hidden=t)}var v4=!1;function f4(t=!1){let c=g0()||scrollY>=innerHeight*.5;for(let s of _1.keys()){let l=s.querySelector("[data-scroll-jump]");if(!l)continue;let i=z2(),n=l.querySelector("[data-navbar-icon]");n&&(n.dataset.icon=c?"arrow-up":i?"chevrons-down":"chevrons-up"),a0(l);let r=c?"Back to the top":i?"Show navigation":"Hide navigation";l.setAttribute("aria-label",r);let o=g0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";l.title=`${r}. ${o}`,l.setAttribute("aria-description",o);let g=l.querySelector("[data-scroll-jump-label]");g&&(g.textContent=c?"Top":i?"Show":"Hide")}}function g4(){let t=!z2();F1("catalog-bars",t?"collapsed":"open","open");for(let[c,s]of _1)c.querySelector("[data-scroll-jump]")&&s.setCollapsed(t);M4(t),f4(!0)}function B7(t,c,{signal:s,selector:l}={}){let i=matchMedia("(max-width: 899px)"),n;t.addEventListener("pointerdown",r=>{r instanceof PointerEvent&&(!i.matches||r.pointerType!=="touch"||!r.isPrimary||l&&(!(r.target instanceof Element)||!r.target.closest(l))||(n={id:r.pointerId,x:r.clientX,y:r.clientY}))},{signal:s}),t.addEventListener("pointerup",r=>{if(!(r instanceof PointerEvent)||!n||n.id!==r.pointerId)return;let o=r.clientX-n.x,g=r.clientY-n.y;n=void 0,Math.abs(g)>=44&&Math.abs(g)>Math.abs(o)*1.5&&c(g<0?-1:1)},{signal:s}),t.addEventListener("pointercancel",r=>{r instanceof PointerEvent&&n?.id===r.pointerId&&(n=void 0)},{signal:s})}function O2(t){scrollTo({top:t?document.documentElement.scrollHeight:0,behavior:D1()?"auto":"smooth"})}var Q7=-1/0;document.addEventListener("click",t=>{!(t.target instanceof Element)||!t.target.closest("[data-scroll-jump]")||(t.preventDefault(),t.stopImmediatePropagation(),!(t.detail!==0&&performance.now()-Q7<500)&&(g0()||scrollY>=innerHeight*.5?O2(!1):g4()))},{capture:!0});function Y2(t=!1){f4(t);let c=scrollY>innerHeight*.9;if(!(c===v4&&!t)){v4=c;for(let[s,l]of _1){let i=s.querySelector("[data-scroll-top]");i&&l.setItemHidden(i,!c)}}}var s4=0;addEventListener("scroll",()=>{s4||(s4=requestAnimationFrame(()=>{s4=0,Y2()}))},{passive:!0});document.addEventListener("click",t=>{!(t.target instanceof Element)||!t.target.closest("[data-scroll-top]")||(t.preventDefault(),t.stopImmediatePropagation(),scrollTo({top:0,behavior:D1()?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",t=>{let c=t.target;if(!(c instanceof HTMLInputElement)||c.name!=="within")return;let s=document.querySelector("#catalog-search-input");s&&(s.placeholder=c.checked?s.dataset.tabPlaceholder??s.placeholder:"Search everything\u2026")});document.addEventListener("change",t=>{let c=t.target;if(c instanceof HTMLInputElement&&c.name==="catalog-accent"){F1("discord-libraries-accent",c.value,""),n4(),b2();return}if(c instanceof HTMLInputElement&&c.name==="catalog-style-gradient"){F1("catalog-style-gradient",c.checked?"on":"off","off"),document.documentElement.toggleAttribute("data-style-gradient",c.checked);return}if(c instanceof HTMLInputElement&&c.name==="catalog-navbar-sticky"){F1("catalog-navbar-sticky",c.checked?"on":"off","on"),c.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",E7();return}if(!(!(c instanceof HTMLInputElement)||c.type!=="radio")){if(c.name==="catalog-navbar-position"){let s=c.value;F1("catalog-navbar-position",s,""),U7(s),E7();for(let[l,i]of _1)w2(l),i.setOverflow(g0()?!1:{}),i.sync();f4(!0);return}if(c.name==="catalog-style"){F1("catalog-style",c.value,"default"),r4(()=>{ba.includes(c.value)?document.documentElement.dataset.style=c.value:delete document.documentElement.dataset.style,n4()});return}c.name==="catalog-mode"&&(F1("discord-libraries-mode",c.value,"device"),r4(W7))}});addEventListener("pageshow",()=>b2());document.addEventListener("click",t=>{if(!(t.target instanceof Element)||t.button!==0)return;if(t.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(t.preventDefault(),t.stopImmediatePropagation(),history.back());return}let s=t.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(s){if(t.preventDefault(),t.stopImmediatePropagation(),s==="search"){let l=document.querySelector("#catalog-search-input");l?.scrollIntoView({block:"center",behavior:D1()?"auto":"smooth"}),l?.focus({preventScroll:!0})}else if(s==="filters"){let l=document.querySelector("#open-catalog-filters");l&&!l.hidden?l.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:D1()?"auto":"smooth"})}}},{capture:!0});var X7=matchMedia("(max-width: 899px)"),a3=new WeakMap;function U2(t,c,s){let l;try{l=JSON.parse(localStorage.getItem(`catalog-navbar-order-${c}`)??"null")}catch{return t}if(!Array.isArray(l))return t;let i=new Map(l.map((n,r)=>[n,r]));return t.sort((n,r)=>(i.get(s(n))??l.length)-(i.get(s(r))??l.length))}function J2(t,c){return t3(`catalog-navbar-placement-${t}-${c}`,["auto","bar","more","hidden"],"auto")}function C4(t){for(let c of t.querySelectorAll("[data-navbar-section][data-navbar-key]")){let s=[...c.querySelectorAll(":scope > [data-catalog-destination]")],l=U2([...s],c.dataset.navbarKey??"",n=>n.dataset.catalogDestination??"");l.some((n,r)=>n!==s[r])&&c.append(...l);for(let n of l)c.dataset.navbarKey!=="catalog-presets"&&!(c.dataset.navbarKey==="catalog-links"&&n.dataset.navbarOverflow==="never")&&J2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"")==="hidden"&&n.remove();if(!["preferences","library-bar"].includes(c.dataset.navbarKey??""))continue;let i=c.cloneNode(!1);i.dataset.navbarKey+="-more",i.removeAttribute("data-phone-cap"),i.dataset.navbarMaxVisible="0";for(let n of l){let r=J2(c.dataset.navbarKey??"",n.dataset.catalogDestination??"");r==="bar"&&(n.dataset.navbarOverflow="never"),r==="more"&&(n.dataset.navbarOverflow="auto",i.append(n))}i.childElementCount&&c.after(i)}}function Aa(t){let c=document.querySelector('[data-detail-content="settings-navbar"]'),s=c?.querySelector("[data-navbar-edit]"),l=c?.querySelector("[data-navbar-save]"),i=c?.querySelector("[data-navbar-exit]");if(!c||!s||!l||!i)return;let n=!1,r=o=>{n=o,c.toggleAttribute("data-navbar-editing",o),s.hidden=o,l.hidden=i.hidden=!o;for(let g of c.querySelectorAll("[data-navbar-drag-label]"))g.draggable=o;(o?l:s).focus()};s.addEventListener("click",()=>r(!0),{signal:t}),l.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-save-draft")),r(!1)},{signal:t}),i.addEventListener("click",()=>{c.dispatchEvent(new Event("navbar-discard-draft")),r(!1)},{signal:t});for(let o of document.querySelectorAll("[data-navbar-order-settings]")){let g=o.dataset.navbarOrderSettings??"",p=o.querySelector("ol"),d=o.querySelector("[data-navbar-order-status]");if(!p||!d)continue;let z=[...p.querySelectorAll("[data-navbar-order-item]")],M=C=>C.dataset.navbarOrderItem??"",f=U2([...z],g,M),b=()=>{p.append(...f),f.forEach((C,U)=>{C.querySelector('[data-navbar-move="-1"]').disabled=U===0,C.querySelector('[data-navbar-move="1"]').disabled=U===f.length-1})},T=()=>{for(let[C,U]of _1){let t1=a3.get(C);if(!t1||!t1.querySelector(`[data-navbar-key="${CSS.escape(g)}"]`))continue;let $=t1.cloneNode(!0);C4($),w2($),U.update($,{key:c8})}};c.addEventListener("navbar-save-draft",()=>{F1(`catalog-navbar-order-${g}`,JSON.stringify(f.map(M)),JSON.stringify(z.map(M)));for(let C of z){let U=C.querySelector("[data-navbar-placement]");U&&F1(`catalog-navbar-placement-${g}-${M(C)}`,U.value,"auto")}T()},{signal:t}),c.addEventListener("navbar-discard-draft",()=>{f=U2([...z],g,M);for(let C of z){let U=C.querySelector("[data-navbar-placement]");U&&(U.value=J2(g,M(C)))}b()},{signal:t});let u,L,E=(C,U)=>{L?.removeAttribute("data-navbar-drop-target");let t1=C?.closest("[data-navbar-order-item], [data-navbar-drop]");if(L=t1&&o.contains(t1)?t1:void 0,!L)return;let $=L.getBoundingClientRect();L.dataset.navbarDropTarget=L.hasAttribute("data-navbar-drop")?"zone":U<$.top+$.height/2?"before":"after"},G=()=>{o.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),E(null,0),u=void 0};t.addEventListener("abort",G,{once:!0}),o.addEventListener("dragstart",C=>{!n||!(C.target instanceof HTMLElement)||(u=C.target.closest("[data-navbar-order-item]")??void 0,u&&(C.dataTransfer?.setData("text/plain",M(u)),u.dataset.navbarDragging="mouse"))},{signal:t}),o.addEventListener("dragend",G,{signal:t}),o.addEventListener("dragover",C=>{u&&C.target instanceof Element&&C.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(C.preventDefault(),E(C.target,C.clientY))},{signal:t});let _=(C,U,t1)=>{let $=U.closest("[data-navbar-drop]"),k=U.closest("[data-navbar-order-item]");if($&&o.contains($)){let Q=C.querySelector("[data-navbar-placement]");return Q?(Q.value=$.dataset.navbarDrop??"auto",Q.dispatchEvent(new Event("change")),!0):!1}if(!k||k===C||!f.includes(k))return!1;f.splice(f.indexOf(C),1);let x=k.getBoundingClientRect();return f.splice(f.indexOf(k)+ +(t1>x.top+x.height/2),0,C),b(),!0};o.addEventListener("drop",C=>{!u||!(C.target instanceof Element)||(_(u,C.target,C.clientY)&&C.preventDefault(),G())},{signal:t});for(let C of z){let U=C.querySelector("[data-navbar-placement]");U&&(U.value=J2(g,M(C)));let t1;C.addEventListener("pointerdown",x=>{!n||x.pointerType!=="touch"||!x.isPrimary||!(x.target instanceof Element)||!x.target.closest('[draggable="true"]')||(t1={id:x.pointerId,x:x.clientX,y:x.clientY},C.setPointerCapture(x.pointerId))},{signal:t});let $=C.querySelector("[data-navbar-drag-label]"),k=()=>{t1=void 0,$?.style.removeProperty("translate"),G()};C.addEventListener("pointermove",x=>{if(!t1||t1.id!==x.pointerId)return;let Q=x.clientX-t1.x,F=x.clientY-t1.y;!C.hasAttribute("data-navbar-dragging")&&Math.hypot(Q,F)<8||(C.dataset.navbarDragging="touch",$&&($.style.translate=`${Q}px ${F}px`),E(document.elementFromPoint(x.clientX,x.clientY),x.clientY))},{signal:t}),C.addEventListener("pointerup",x=>{if(!t1||t1.id!==x.pointerId)return;let Q=x.clientX-t1.x,F=x.clientY-t1.y;if(k(),Math.abs(F)>=30&&Math.abs(F)>Math.abs(Q)){let R=document.elementFromPoint(x.clientX,x.clientY);R&&_(C,R,x.clientY);return}!U?.querySelector('option[value="more"]')||Math.abs(Q)<40||Math.abs(Q)<1.5*Math.abs(F)||(U.value=Q<0?"more":"bar",U.dispatchEvent(new Event("change")),d.textContent=Q<0?"Moved to More.":"Moved to the bar.")},{signal:t}),C.addEventListener("pointercancel",k,{signal:t})}b(),o.addEventListener("click",C=>{if(!n||!(C.target instanceof Element))return;let U=C.target.closest("[data-navbar-move]"),t1=U?.closest("[data-navbar-order-item]");if(U&&t1){let $=f.indexOf(t1),k=$+Number(U.dataset.navbarMove);if($<0||k<0||k>=f.length)return;[f[$],f[k]]=[f[k],f[$]],d.textContent=`${t1.querySelector("span")?.textContent} moved to position ${k+1}.`}else if(C.target.closest("[data-navbar-order-reset]")){f=[...z];for(let $ of z){let k=$.querySelector("[data-navbar-placement]");k&&(k.value="auto")}d.textContent="Default order restored."}else return;b(),t1&&(U?.disabled?t1.querySelector("button:not(:disabled)"):U)?.focus()},{signal:t})}}function w2(t){let c=g0();for(let s of t.querySelectorAll("[data-phone-cap]"))X7.matches&&!c?s.dataset.navbarMaxVisible=s.dataset.phoneCap:delete s.dataset.navbarMaxVisible}X7.addEventListener("change",()=>{let t=w4();U7(t),b2();for(let[c,s]of _1)w2(c),s.sync()});var K0=document.documentElement.dataset.motion!=="off",l4={magnify:!1,animations:{reflow:K0,popovers:K0,tap:K0,badges:K0},lens:{pressScale:K0?1.04:1,dragScale:K0?1.08:1},contrast:{halo:!1,glow:!1},refractionSources:!1};function x4(t){for(let[c,s]of _1)c.isConnected||(s.destroy(),_1.delete(c));for(let c of t.querySelectorAll("[data-catalog-navbar]")){if(_1.has(c))continue;a3.set(c,c.cloneNode(!0)),C4(c);let s;if(c.hasAttribute("data-settings-nav"))s=N2(c,{layout:"row",...l4});else if(c.hasAttribute("data-filter-strip"))s=N2(c,{layout:"row",...l4,scrollCompact:m4(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),c.hidden=z2();else{let l=c.hasAttribute("data-navbar-rows"),i=c.hasAttribute("data-library-nav"),n=l&&z2();w2(c),s=N2(c,{layout:l?"rows":"row",...l?{maxRows:2}:{},...l4,scrollCompact:m4(),overflow:g0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(r,o)=>{r.hasAttribute("data-scroll-jump")&&(Q7=performance.now(),o==="up"||o==="down"?O2(o==="down"):g0()?O2(!1):g4())},onAction:r=>{r.hasAttribute("data-scroll-jump")&&(g0()||scrollY>=innerHeight*.5?O2(!1):g4())},...l&&c.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:n?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:r=>{F1("catalog-bars",r?"collapsed":"open","open"),M4(r)}}:{}})}_1.set(c,s),K7(s)}Y2(!0)}if(c0){let t=0;new ResizeObserver(()=>{let c=c0.offsetHeight;if(c<=0)return;(!c0.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||t===0)&&(t=c,document.documentElement.style.setProperty("--catalog-navigation-space",`${c+20}px`))}).observe(c0)}var D7=!1;function ya(t){let c=document.querySelector("[data-scroll-jump]");if(!c||D7||!matchMedia("(any-pointer: coarse)").matches)return;let s,l,i=()=>{window.clearTimeout(n),window.clearTimeout(l),s?.remove()},n=window.setTimeout(()=>{let r=c.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||document.hidden)return;D7=!0;let o=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];g0()||o.push("Swipe sideways to show or hide the extra row."),s=document.createElement("p"),s.className="catalog-swipe-tip",s.setAttribute("role","tooltip"),s.textContent=o[Math.floor(Math.random()*o.length)],document.body.append(s);let g=s.offsetWidth,p=s.offsetHeight;s.style.left=`${Math.max(12,Math.min(r.right-g,innerWidth-g-12))}px`,s.style.top=`${r.top>p+12?r.top-p-8:r.bottom+8}px`,l=window.setTimeout(i,3200)},2e3+Math.random()*2500);c.addEventListener("pointerdown",i,{once:!0,signal:t}),t.addEventListener("abort",i,{once:!0})}var Q2,u4,$7="catalog-banner-tones",u2=null,X2=[],p4=new Set,p2,d4=0;function L4(){if(u2)return u2;try{u2=JSON.parse(localStorage.getItem($7)||"{}")||{}}catch{u2={}}return u2}function Va(t,c){let s=L4();s[t]=c;let l=Object.keys(s);for(let i of l.slice(0,Math.max(0,l.length-600)))delete s[i];try{localStorage.setItem($7,JSON.stringify(s))}catch{}}async function ka(t){let c=await fetch(`${v0}/banner/${encodeURIComponent(t)}`,{credentials:"same-origin"});if(!c.ok)return null;let s=URL.createObjectURL(await c.blob());try{let l=new Image;l.decoding="async",l.src=s,await l.decode();let i=document.createElement("canvas");i.width=i.height=40;let n=i.getContext("2d",{willReadFrequently:!0});if(!n)return null;n.drawImage(l,0,0,40,40);let r=n.getImageData(0,0,40,40).data,o=0,g=0;for(let p=0;p<r.length;p+=4){let d=r[p+3]/255;o+=d*(.2126*r[p]+.7152*r[p+1]+.0722*r[p+2])/255,g+=d}return g<r.length/4*.15?"dark":o/g>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(s)}}async function Za(){d4+=1;try{for(let t=X2.shift();t;t=X2.shift()){let c=t.dataset.bannerId,s=t.dataset.bannerSrc;if(!s)continue;let l=c&&t.isConnected?await ka(c).catch(()=>null):null;if(p4.delete(s),!!l){Va(s,l);for(let i of document.querySelectorAll(".banner-frame[data-banner-src]"))i.dataset.bannerSrc===s&&(i.dataset.tone=l)}}}finally{d4-=1}}function q7(t){let c=t.dataset.bannerSrc;if(!(!c||p4.has(c)||L4()[c]))for(p4.add(c),X2.push(t);d4<3&&X2.length;)Za()}function h4(t){let c=t.dataset.theme==="dark"||!t.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,s=L4();p2?.disconnect(),c&&t.dataset.cardBannerTheme!=="off"&&"IntersectionObserver"in window&&(p2??(p2=new IntersectionObserver(l=>{for(let i of l)!i.isIntersecting||!i.target.isConnected||(p2?.unobserve(i.target),q7(i.target))},{rootMargin:"100px 0px"})));for(let l of document.querySelectorAll(".banner-frame[data-banner-src]")){let i=l.dataset.bannerSrc;if(s[i]){l.dataset.tone=s[i];continue}!c||t.dataset.cardBannerTheme==="off"||(p2?p2.observe(l):q7(l))}}function z4(t,c){let s=t.querySelector("[data-feature-sheet-body]"),l=t.querySelector("#feature-sheet-title"),i=document.getElementById(`feature-sheet-content-${c.dataset.featureSheetOpen}`);return!s||!l||!(i instanceof HTMLTemplateElement)?null:(t.dataset.featureSheetCurrent=c.dataset.featureSheetOpen,l.textContent=c.querySelector(".feature-adoption-chart__name")?.textContent??c.textContent?.trim()??"",history.replaceState(history.state,"",c.href),s.replaceChildren(i.content.cloneNode(!0)),a0(s),s)}function t8(t){let c=document.querySelector("[data-feature-sheet]");if(!c||c.open)return;let s=z4(c,t);s&&(c.showModal(),s.scrollTop=0,c.addEventListener("close",()=>{c.open||(s.replaceChildren(),c.isConnected&&c.dataset.featureSheetListUrl&&history.replaceState(history.state,"",c.dataset.featureSheetListUrl))},{once:!0}))}function Fa(t){let c=document.querySelector("[data-feature-sheet]"),s=c?.querySelector("[data-feature-sheet-grabber]");if(!c||!s)return;let l=.56,i=.29,n=.95,r=document.documentElement,o=A=>Math.min(n,Math.max(i,A)),p=g2(l,A=>{c.style.setProperty("--feature-sheet-height",`${A*100}dvh`),c.toggleAttribute("data-feature-sheet-full",A>=n);let W=Math.round(A*100);s.setAttribute("aria-valuenow",String(W)),s.setAttribute("aria-valuetext",`${W}% of the screen`);let r1=Math.max(0,(A-l)/(n-l));r.style.setProperty("--feature-sheet-lift",r1.toFixed(4))},{precision:.001}),d=k7(),z=0,M=l,f=1,b=!1,T,u=()=>{if(!T){if(D1()){c.close();return}p.stop(),c.dataset.closing="",r.style.setProperty("--feature-sheet-lift","0"),T=c.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:240,easing:"cubic-bezier(.4, 0, .8, .25)",fill:"both"}),T.onfinish=()=>c.close()}};c.addEventListener("cancel",A=>{A.preventDefault(),u()},{signal:t}),c.addEventListener("click",A=>{A.target!==c&&!(A.target instanceof Element&&A.target.closest("[data-dialog-close]"))||(A.stopPropagation(),u())},{signal:t}),s.addEventListener("pointerdown",A=>{A.button!==0||!A.isPrimary||T||(p.stop(),M=p.value,f=innerHeight,z=A.clientY,b=!1,d.reset(),d.add(z),s.setPointerCapture(A.pointerId))},{signal:t}),s.addEventListener("pointermove",A=>{if(!s.hasPointerCapture(A.pointerId))return;let W=A.clientY-z;Math.abs(W)>4&&(b=!0),d.add(A.clientY),b&&p.set(o(M-W/f))},{signal:t}),s.addEventListener("pointerup",A=>{if(!s.hasPointerCapture(A.pointerId))return;let W=A.clientY-z;d.add(A.clientY),W>35&&d.velocity()>750&&u()},{signal:t}),s.addEventListener("keydown",A=>{if(A.key!=="ArrowUp"&&A.key!=="ArrowDown")return;A.preventDefault();let W=A.key==="ArrowUp"?.06:-.06;p.to(o(p.target+W))},{signal:t});let L=[...document.querySelectorAll(".feature-card__title[data-feature-sheet-open]")],E=c.querySelector("[data-feature-sheet-body]"),G=c.querySelector("[data-feature-sheet-page]"),_=G?.querySelector("header"),C=c.querySelector("[data-feature-sheet-peek]");if(!E||!G||!_||!C)return;let U=[],t1=()=>!T&&!U.length&&c.hasAttribute("data-feature-sheet-full"),$=A=>{let W=L.findIndex(r1=>r1.dataset.featureSheetOpen===c.dataset.featureSheetCurrent);return W<0?void 0:L[W+A]},k=A=>{if(!t1())return!1;let W=$(A);return!W||!z4(c,W)?!1:(E.scrollTop=0,D1()||E.firstElementChild?.animate([{opacity:.35,transform:`translateX(${A*36}px)`},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"}),!0)},x,Q,F=0,R=0,v1=()=>{for(let A of U)A.cancel();U=[],x=void 0,Q=void 0,F=0,G.style.removeProperty("transform"),C.style.removeProperty("transform"),C.hidden=!0,C.replaceChildren()},H=(A,W)=>{A.style.transform=`translateX(${W}px)`},S=A=>{if(x=void 0,!F){v1();return}let W=A?Q:void 0,r1=()=>{W&&c.open&&!T&&(z4(c,W),E.scrollTop=0),v1()};if(D1()){r1();return}let V=W?Math.sign(F)*G.clientWidth:0,P=(O,Y,a1)=>O.animate([{transform:`translateX(${Y}px)`},{transform:`translateX(${a1}px)`}],{duration:210,easing:"cubic-bezier(.2, .75, .3, 1)",fill:"both"});U=[P(G,F,V),P(C,F+R,V+R)],U[0].onfinish=r1},I="pre, table, video, [data-media-view], button, summary, [data-feature-sheet-grabber]";c.addEventListener("touchstart",A=>{if(x=void 0,!t1()||A.touches.length!==1||!(A.target instanceof Element)||A.target.closest(I))return;let W=A.touches[0];x={id:W.identifier,x:W.clientX,y:W.clientY,horizontal:!1}},{signal:t,passive:!0}),c.addEventListener("touchmove",A=>{if(!x||!t1())return;let W=[...A.touches].find(a1=>a1.identifier===x?.id);if(!W||A.touches.length!==1){v1();return}let r1=W.clientX-x.x,V=W.clientY-x.y;if(!x.horizontal){if(Math.max(Math.abs(r1),Math.abs(V))<8)return;if(Math.abs(r1)<=Math.abs(V)*1.5){x=void 0;return}x.horizontal=!0}A.cancelable&&A.preventDefault();let P=r1<0?1:-1,O=$(P);if(O!==Q&&(Q=O,C.hidden=!0,O)){let a1=document.getElementById(`feature-sheet-content-${O.dataset.featureSheetOpen}`);if(a1 instanceof HTMLTemplateElement){let B=_.cloneNode(!0),D=B.querySelector("h2");D&&(D.removeAttribute("id"),D.removeAttribute("aria-live"),D.textContent=O.textContent),B.querySelector("[autofocus]")?.removeAttribute("autofocus");let i1=document.createElement("div");i1.className="feature-sheet__body",i1.append(a1.content.cloneNode(!0)),C.replaceChildren(B,i1),a0(C),C.hidden=!1}}let Y=G.clientWidth;F=O?Math.sign(r1)*Math.min(Math.abs(r1),Y):r1*.18,R=P*Y,H(G,F),H(C,F+R)},{signal:t,passive:!1}),c.addEventListener("touchend",A=>{!x||![...A.changedTouches].some(W=>W.identifier===x?.id)||(x.horizontal&&A.cancelable&&A.preventDefault(),S(!!Q&&Math.abs(F)>=55))},{signal:t}),c.addEventListener("touchcancel",()=>{x&&S(!1)},{signal:t,passive:!0}),c.addEventListener("keydown",A=>{A.key!=="ArrowLeft"&&A.key!=="ArrowRight"||A.target instanceof Element&&A.target.closest("video, pre, table")||k(A.key==="ArrowRight"?1:-1)&&A.preventDefault()},{signal:t}),c.addEventListener("close",()=>{v1(),T?.cancel(),T=void 0,delete c.dataset.closing,p.set(l),r.style.removeProperty("--feature-sheet-lift")},{signal:t}),t.addEventListener("abort",()=>{v1(),T?.cancel(),p.stop(),r.style.removeProperty("--feature-sheet-lift")},{once:!0});let J=document.querySelector("[data-feature-sheet-initial]");J&&t8(J)}function a8(t){let c=t.querySelector("[data-support-server-card]"),s=c?.dataset.supportServerCard;!c||!s||(delete c.dataset.supportServerCard,fetch(s).then(async l=>{if(l.status===204)c.remove();else if(l.ok){let i=await l.text();if(!c.isConnected)return;let n=document.createElement("template");n.innerHTML=i,a0(n.content),c.replaceWith(n.content)}}).catch(()=>{}))}function W2(){Q2?.();let t=new AbortController;Q2=()=>t.abort();let c=H=>document.cookie.split(";").some(S=>S.trim()===`catalog-health-${H}=off`);for(let H of document.querySelectorAll("[data-health-signal]")){let S=H.dataset.healthSignal??"";H.checked=!c(S),H.addEventListener("change",()=>{document.cookie=`catalog-health-${S}=off; Max-Age=${H.checked?0:31536e3}; Path=/; SameSite=Lax; Secure`},{signal:t.signal})}let s=document.querySelector("[data-health-view-url]")?.dataset.healthViewUrl;if(s&&!c("views")){let H=`catalog-health-view:${s}`,S=new Date().toISOString().slice(0,10);try{sessionStorage.getItem(H)!==S&&(sessionStorage.setItem(H,S),fetch(s,{method:"POST",keepalive:!0}).then(I=>{I.ok||sessionStorage.removeItem(H)}).catch(()=>sessionStorage.removeItem(H)))}catch{}}let l=document.querySelector("[data-feedback-rating]"),i=l?.querySelector('input[type="range"]'),n=l?.querySelector("[data-feedback-rating-value]");if(l&&i&&n){let H=l.querySelectorAll("[data-preview-star]"),S=()=>{let J=i.valueAsNumber;H.forEach((A,W)=>{A.dataset.fill=J>=W+1?"full":J>=W+.5?"half":"empty"}),n.textContent=`${J} / 5`,i.setAttribute("aria-valuetext",`${J} out of 5 stars`)};S(),i.addEventListener("input",S,{signal:t.signal});let I=J=>{let A=i.getBoundingClientRect(),W=(J.clientX-A.left)/A.width,r1=Math.min(10,Math.max(1,Math.ceil(W*10)));i.valueAsNumber=r1/2,S()};i.addEventListener("pointerdown",J=>{!J.isPrimary||J.button!==0||(J.preventDefault(),i.focus({preventScroll:!0}),i.setPointerCapture(J.pointerId),I(J))},{signal:t.signal}),i.addEventListener("pointermove",J=>{i.hasPointerCapture(J.pointerId)&&I(J)},{signal:t.signal})}let r=document.querySelector("[data-feedback-confirmation]"),o=r?.querySelector("[data-confirmation-title]"),g=r?.querySelector("[data-confirmation-copy]"),p=r?.querySelector("[data-confirmation-identity]"),d=r?.querySelector("[data-confirmation-accept]");if(r&&o&&g&&p&&d){let H;r.addEventListener("close",()=>{let S=H;H=void 0;let I=S?.querySelector('input[name="confirm"]');S&&I&&r.returnValue==="yes"&&(I.value="yes",S.requestSubmit(),I.value="")},{signal:t.signal});for(let S of document.querySelectorAll("[data-feedback-action]")){let I=S.querySelector('button[type="submit"]'),J=S.querySelector('input[name="confirm"]');if(!I||!J)continue;let A=S.querySelector("textarea"),W=S.dataset.feedbackAction==="edit",r1=S.querySelector('input[name="rating"]'),V=r1?.value,P=A?.defaultValue,O=S.querySelector("[data-feedback-validation]"),Y=()=>{let a1=A?.value.trim()??"",B=!!(A&&a1&&z5(a1));I.disabled=!!(A&&(!a1||a1.length>2e3||B||W&&a1===P&&r1?.value===V)),O&&(O.textContent=B?"Please remove profanity before posting.":"")};Y(),A?.addEventListener("input",Y,{signal:t.signal}),r1?.addEventListener("input",Y,{signal:t.signal}),S.addEventListener("submit",a1=>{if(I.disabled){a1.preventDefault();return}if(J.value==="yes"){I.disabled=!0,S.setAttribute("aria-busy","true");return}a1.preventDefault();let B=S.dataset.feedbackAction==="clear-samples",D=B||S.dataset.feedbackAction==="delete";o.textContent=B?"Remove sample reviews?":D?"Delete your review?":W?"Save your edit?":"Publish your review?",g.textContent=B?"This removes the generated reviews and their votes from this library.":D?"Your review will be removed from Shelf.":W?"You can edit this review once. You can still delete it after saving.":"Your avatar, display name, username and Discord ID will be visible to people who can view Shelf.",p.hidden=D||W,d.textContent=B?"Remove samples":D?"Delete review":W?"Save edit":"Publish review",d.classList.toggle("feedback-confirmation__danger",D),H=S,r.returnValue="cancel",r.showModal()},{signal:t.signal})}}b5(t.signal),f5(t.signal);let z=document.querySelector("[data-review-setting]");if(z){let H=document.documentElement;z.checked=H.dataset.catalogReviews!=="off",z.addEventListener("change",()=>{let S=z.checked?"on":"off";F1("catalog-reviews",S,"on"),H.dataset.catalogReviews=S},{signal:t.signal})}let M=document.querySelector("[data-review-filters]");if(M){let H=M.querySelectorAll("[data-review-filter]"),S=document.querySelectorAll("[data-review-list]"),I=document.querySelector("[data-all-reviews]");M.hidden=!1;for(let J of H)J.addEventListener("click",()=>{for(let A of H)A.setAttribute("aria-pressed",String(A===J));for(let A of S)A.hidden=A.dataset.reviewList!==J.dataset.reviewFilter;if(I){let A=new URL(I.href);J.dataset.reviewFilter==="popular"?A.searchParams.set("review_sort","popular"):A.searchParams.delete("review_sort"),I.href=A.href}},{signal:t.signal})}let f=document.querySelector("[data-surprise-notice], [data-feedback-notice]");if(f){let H=new URL(location.href);H.searchParams.delete(f.hasAttribute("data-feedback-notice")?"feedback_result":"surprise"),history.replaceState(history.state,"",H);let S=f.querySelector("[data-dismiss-surprise], [data-dismiss-notice]"),I=!1,J=()=>{if(I)return;if(I=!0,D1()){f.remove();return}f.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>f.remove(),()=>f.remove())};S&&(S.hidden=!1,S.addEventListener("click",J,{signal:t.signal}));let A=window.setTimeout(()=>{f.matches(":focus-within")||J()},9e3);t.signal.addEventListener("abort",()=>window.clearTimeout(A),{once:!0})}a0(),a8(document),Fa(t.signal),x4(document),ya(t.signal),Aa(t.signal),b2(),J7(),pa(),da();let b=document.getElementById("catalog-filters"),T=document.getElementById("open-catalog-filters"),u=document.getElementById("close-catalog-filters"),L=document.querySelector("[data-catalog-controls]");if(b&&T instanceof HTMLButtonElement&&u instanceof HTMLButtonElement&&L){b.setAttribute("role","dialog"),b.setAttribute("aria-modal","true"),document.documentElement.dataset.filterDialog="";let H=()=>b.style.setProperty("--filters-top",`${Math.round(L.getBoundingClientRect().bottom)}px`),S=[T,...document.querySelectorAll("[data-open-filters]")],I=()=>{for(let D of S)D.setAttribute("aria-expanded",String(!b.hidden))},J=[],A=T,W=document.documentElement,r1=0,V=D=>{A=D;for(let o1=b;o1.parentElement&&o1!==document.body;o1=o1.parentElement)for(let N of o1.parentElement.children)!(N instanceof HTMLElement)||N===o1||N.inert||N.matches(".filter-backdrop, script")||(N.inert=!0,J.push(N));r1=window.scrollY,W.style.setProperty("--catalog-filters-scroll-top",`-${r1}px`),W.setAttribute("data-catalog-filters-open",""),H(),b.hidden=!1,I();let i1=b.querySelector("#catalog-filter-title");i1&&(i1.tabIndex=-1,i1.focus({preventScroll:!0}))},P=(D=!0)=>{if(!b.hidden){b.hidden=!0,W.removeAttribute("data-catalog-filters-open"),W.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:r1,behavior:"instant"}),I();for(let i1 of J.splice(0))i1.inert=!1;D&&A.focus({preventScroll:!0})}};u4=()=>P(!1),t.signal.addEventListener("abort",()=>{P(!1),u4=void 0},{once:!0});let O=D=>b.hidden?V(D):P();b.hidden=!0,I();let Y=-1/0;B7(T,D=>{D!==-1||!b.hidden||(Y=performance.now(),V(T))},{signal:t.signal});let a1=b.querySelector("[data-filter-swipe-handle]");a1&&B7(a1,D=>{D===1&&P()},{signal:t.signal}),T.addEventListener("click",D=>{(D.detail===0||performance.now()-Y>400)&&O(T)},{signal:t.signal});for(let D of S.slice(1))D.addEventListener("click",()=>O(D),{signal:t.signal});u.addEventListener("click",()=>P(),{signal:t.signal}),document.addEventListener("keydown",D=>{if(!b.hidden){if(D.key==="Escape")D.preventDefault(),P();else if(D.key==="Tab"){let i1=[...b.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(g1=>g1.getClientRects().length&&(!(g1 instanceof HTMLInputElement)||g1.type!=="radio"||g1.checked)),o1=i1[0],N=i1[i1.length-1],e1=document.activeElement;o1&&N&&(D.shiftKey&&(e1===o1||!(e1 instanceof HTMLElement&&i1.includes(e1)))||!D.shiftKey&&e1===N)&&(D.preventDefault(),(D.shiftKey?N:o1).focus())}}},{signal:t.signal}),document.addEventListener("pointerdown",D=>{b.hidden||!(D.target instanceof Element)||D.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||P()},{signal:t.signal});let B=()=>{b.hidden||requestAnimationFrame(H)};addEventListener("scroll",B,{passive:!0,signal:t.signal}),addEventListener("resize",B,{signal:t.signal}),new ResizeObserver(B).observe(L)}let E=document.querySelector("[data-catalog-controls]");if(E){let H=()=>{E.hasAttribute("data-compact")||(E.style.minHeight="",E.style.minHeight=`${Math.ceil(E.getBoundingClientRect().height)}px`)};H();let S=E.querySelector("[data-filter-count]"),I=E.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;S&&(S.textContent=String(I),S.hidden=I===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",I?`Filters, ${I} active`:"Filters"));let J=E.querySelector(".catalog-controls__chips"),A=new ResizeObserver(H);J&&A.observe(J),t.signal.addEventListener("abort",()=>A.disconnect());let W=()=>[...E.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],r1=(N,e1)=>{let g1=D1()?void 0:new Map(W().map(p1=>[p1,p1.getBoundingClientRect()]));if(N(),!g1)return;let b1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[p1,N1]of g1){let w1=p1.getBoundingClientRect();if(p1.classList.contains("catalog-controls__chips")){w1.width&&p1.animate([{opacity:0,transform:`translateY(${e1?-6:6}px)`},{opacity:1,transform:"none"}],b1);continue}N1.width&&w1.width&&Math.abs(N1.width-w1.width)>1&&p1.animate([{width:`${N1.width}px`,flexBasis:`${N1.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${w1.width}px`,flexBasis:`${w1.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],b1)}if(e1)for(let p1 of E.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))p1.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},V=N=>{N!==E.hasAttribute("data-compact")&&r1(()=>{E.toggleAttribute("data-compact",N),N||E.removeAttribute("data-search-open")},!N)},P=N=>{N!==E.hasAttribute("data-search-open")&&r1(()=>E.toggleAttribute("data-search-open",N),N)},O=E.querySelector(".catalog-search"),Y=O?.querySelector('input[type="search"]'),a1=!1,B=()=>{let N=getComputedStyle(E);if(N.position!=="sticky")return!1;let e1=parseFloat(N.top)||0;return E.getBoundingClientRect().top<=e1+1},D=()=>{if(Y&&(document.activeElement===Y||Y.getAttribute("aria-expanded")==="true")||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let N=a1&&B();N&&H(),V(N)},i1=a4({threshold:24},N=>{a1=N,D()}),o1=0;addEventListener("scroll",()=>{o1||(o1=requestAnimationFrame(()=>{o1=0,E.hasAttribute("data-compact")!==(a1&&B())&&D()}))},{passive:!0,signal:t.signal}),t.signal.addEventListener("abort",i1),O?.addEventListener("click",()=>{!E.hasAttribute("data-compact")||E.hasAttribute("data-search-open")||(P(!0),Y?.focus({preventScroll:!0}))},{signal:t.signal}),Y?.addEventListener("blur",()=>{Y.value||P(!1),requestAnimationFrame(D)},{signal:t.signal})}let G=document.querySelector("#catalog-search-input"),_=document.getElementById("catalog-suggestions");if(G&&_){let H=new URL(location.href);H.searchParams.set("autocomplete","1");let S,I,J,A=[],W=-1;G.setAttribute("role","combobox"),G.setAttribute("aria-autocomplete","list"),G.setAttribute("aria-controls",_.id),G.setAttribute("aria-expanded","false");let r1=()=>{_.hidden=!0,W=-1,G.setAttribute("aria-expanded","false"),G.removeAttribute("aria-activedescendant")},V=N=>{W=(N+A.length)%A.length,A.forEach((g1,b1)=>g1.parentElement?.setAttribute("aria-selected",String(b1===W)));let e1=A[W].parentElement;e1&&(G.setAttribute("aria-activedescendant",e1.id),e1.scrollIntoView({block:"nearest"}))},P=N=>{if(!N.length)return r1();_.replaceChildren(),A=N.map((e1,g1)=>{let b1=document.createElement("li");b1.id=`catalog-option-${g1}`,b1.setAttribute("role","option"),b1.setAttribute("aria-selected","false");let p1=document.createElement("a");p1.href=e1.href,p1.className="button",p1.tabIndex=-1;let N1=document.createElement("span");N1.className="suggestion-avatar",N1.setAttribute("aria-hidden","true");let w1=document.createElement("span");if(w1.dataset.icon="github",N1.append(w1),e1.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let E1=document.createElement("img");E1.alt="",E1.decoding="async",E1.referrerPolicy="no-referrer",E1.addEventListener("error",()=>E1.remove(),{once:!0}),E1.src=e1.avatar,N1.append(E1)}let D0=document.createElement("span");D0.className="suggestion-text";let u0=document.createElement("span");u0.className="suggestion-heading";let q0=document.createElement("strong");if(q0.textContent=e1.name,u0.append(q0),e1.lang){let E1=document.createElement("span");E1.className="language-pill suggestion-language",E1.textContent=e1.lang;let f0=e4(e1.lang);f0&&E1.style.setProperty("--language-color",f0),u0.append(E1)}for(let[E1,f0]of[["fork","Fork"],["addon","Add-on"]]){if(!e1[E1])continue;let T0=document.createElement("span");T0.className=`kind-badge kind-badge--${E1}`,T0.textContent=f0,u0.append(T0)}let Y0=document.createElement("small");return Y0.textContent=e1.repo,D0.append(u0,Y0),p1.append(N1,D0),b1.append(p1),_.append(b1),p1}),W=-1,a0(_),_.hidden=!1,G.setAttribute("aria-expanded","true"),G.removeAttribute("aria-activedescendant")},O=()=>{clearTimeout(J),J=void 0,I?.abort(),I=void 0},Y=async N=>{J=void 0;let e1=new AbortController;I=e1,H.searchParams.set("q",N);try{let g1=await fetch(H,{signal:e1.signal});if(!g1.ok)return;let b1=await g1.json();if(e1.signal.aborted)return;S={query:N,matches:b1},P(b1)}catch{}finally{I===e1&&(I=void 0)}},a1=(N=0)=>{O(),r1();let e1=G.value.trim();if(!(e1.length<2)){if(S?.query===e1){P(S.matches);return}N?J=window.setTimeout(()=>{Y(e1)},N):Y(e1)}},B=()=>{O(),r1()},D={signal:t.signal},i1=G.closest(".catalog-search"),o1=N=>{N.target instanceof Node&&!i1?.contains(N.target)&&B()};t.signal.addEventListener("abort",O,{once:!0}),G.addEventListener("input",N=>{N instanceof InputEvent&&N.isComposing?B():a1(90)},D),G.addEventListener("focus",()=>{_.hidden&&J===void 0&&!I&&a1()},D),document.addEventListener("click",o1,{...D,capture:!0}),document.addEventListener("touchmove",o1,{...D,passive:!0}),document.addEventListener("wheel",N=>{!N.ctrlKey&&(N.deltaX||N.deltaY)&&o1(N)},{...D,passive:!0}),_.addEventListener("mousedown",N=>N.preventDefault(),D),G.addEventListener("keydown",N=>{if(N.key==="ArrowDown"||N.key==="ArrowUp"){if(_.hidden&&J===void 0&&!I&&a1(),_.hidden||!A.length)return;N.preventDefault(),V(N.key==="ArrowDown"?W+1:W<0?A.length-1:W-1)}else N.key==="Enter"&&!_.hidden&&W>=0&&(N.preventDefault(),A[W].click(),r1())},D),_.addEventListener("click",N=>{N.target instanceof Element&&N.target.closest("a")&&B()},D)}for(let H of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let S=H.dataset.healthSetting?`health-${H.dataset.healthSetting}`:`card-${H.dataset.cardSetting}`,I=`catalog-${S}`,J=`data-${S}`,A=H.dataset.healthDefault??H.dataset.cardDefault??"on";try{H.checked=(localStorage.getItem(I)??A)==="on"}catch{}H.addEventListener("change",()=>{let W=H.checked?"on":"off";F1(I,W,A),W===A?document.documentElement.removeAttribute(J):document.documentElement.setAttribute(J,W),S==="card-banner"&&(v1(),h4(C)),S==="card-banner-theme"&&h4(C)},{signal:t.signal})}let C=document.documentElement,U=document.querySelector("[data-news-teaser-toggle]");if(U){let H=()=>{let S=C.dataset.newsTeaser==="collapsed";U.setAttribute("aria-expanded",String(!S));let I=S?"Expand recent releases":"Collapse recent releases";U.setAttribute("aria-label",I),U.title=I};H(),U.addEventListener("click",()=>{let I=C.dataset.newsTeaser==="collapsed"?"on":"collapsed";F1("catalog-news-teaser",I,"on"),I==="collapsed"?C.dataset.newsTeaser="collapsed":delete C.dataset.newsTeaser,H()},{signal:t.signal})}let t1=document.querySelector("[data-news-teaser-hide]");t1&&t1.addEventListener("click",()=>{F1("catalog-news-teaser","off","on"),C.dataset.newsTeaser="off"},{signal:t.signal});let $=document.querySelector("#catalog-news-teaser-show");if($){try{$.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}$.addEventListener("change",()=>{$.checked?(F1("catalog-news-teaser","on","on"),delete C.dataset.newsTeaser):(F1("catalog-news-teaser","off","on"),C.dataset.newsTeaser="off")},{signal:t.signal})}let k=document.querySelector("#catalog-card-review-style");k&&(k.value=C.dataset.cardReviewStyle??"compact",k.addEventListener("change",()=>{let H=k.value;F1("catalog-card-review-style",H,"compact"),H==="compact"?delete C.dataset.cardReviewStyle:C.dataset.cardReviewStyle=H},{signal:t.signal}));let x=document.querySelector("#catalog-health-score-style");x&&(x.value=C.dataset.healthScoreStyle==="minimal"?"minimal":"round",x.addEventListener("change",()=>{let H=x.value;F1("catalog-health-score-style",H,"round"),H==="minimal"?C.dataset.healthScoreStyle=H:delete C.dataset.healthScoreStyle},{signal:t.signal}));let Q=document.querySelector("#catalog-banner-size");Q&&(Q.value=C.dataset.bannerSize??"medium",Q.addEventListener("change",()=>{let H=Q.value;F1("catalog-banner-size",H,"medium"),H==="medium"?delete C.dataset.bannerSize:C.dataset.bannerSize=H},{signal:t.signal}));let F=document.querySelector("[data-card-preview-toggle]");if(F){let H=()=>F.setAttribute("aria-expanded",String(C.dataset.cardPreview!=="collapsed"));H(),F.addEventListener("click",()=>{let S=C.dataset.cardPreview!=="collapsed";S?C.dataset.cardPreview="collapsed":delete C.dataset.cardPreview,F1("catalog-card-preview",S?"collapsed":"open","open"),H()},{signal:t.signal})}let R=()=>{let H=document.getElementById("banner-theme-setting");if(!H)return!1;let S=document.querySelector(".card-preview"),I=S&&getComputedStyle(S).position==="sticky"?S.getBoundingClientRect().height:0,J=innerHeight-I,A=H.getBoundingClientRect();return scrollTo({top:scrollY+A.top-I-Math.max(16,(J-A.height)/2),behavior:D1()?"auto":"smooth"}),H.classList.remove("setting-row--highlight"),H.offsetWidth,H.classList.add("setting-row--highlight"),H.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>R(),60),document.addEventListener("click",H=>{H.target instanceof Element&&H.target.closest(".banner-adapted")&&(H.preventDefault(),H.stopPropagation(),R()||location.assign(`${v0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:t.signal});let v1=()=>{if(!(C.dataset.cardBanner==="off"||"saveData"in C.dataset))for(let H of document.querySelectorAll("template[data-card-banner]")){let S=H.content.firstElementChild?.cloneNode(!0),I=S instanceof HTMLElement?S.querySelector("img"):null;!(S instanceof HTMLElement)||!I||(I.addEventListener("error",()=>S.remove(),{once:!0}),H.replaceWith(S))}};v1(),h4(C);for(let H of document.querySelectorAll(".repo-avatar")){let S=()=>{H.hidden=!0,H.parentElement?.classList.remove("has-avatar")};H.addEventListener("error",S,{once:!0}),H.complete&&!H.naturalWidth&&S()}}var c8=t=>t.dataset.catalogDestination??t.getAttribute("aria-label")??void 0;function T7(t,c,s=!1){if(!c0)return;let l=c0.querySelector(t),i=c.querySelector(`.catalog-floating-navigation ${t}`),n=l?_1.get(l):void 0;if(l&&i&&n&&l.hasAttribute("data-navbar-rows")===i.hasAttribute("data-navbar-rows")&&l.hasAttribute("data-library-nav")===i.hasAttribute("data-library-nav")&&l.hasAttribute("data-navbar-collapsible")===i.hasAttribute("data-navbar-collapsible")){a0(i),a3.set(l,i.cloneNode(!0)),C4(i),w2(i);let o=i.querySelector("[data-scroll-top]");o&&(o.hidden=!v4),n.update(i,{key:c8});return}l&&(n?.destroy(),_1.delete(l),l.remove()),i&&(s?c0.prepend(i):c0.append(i),a0(i),x4(c0))}function P7(t){T7("[data-filter-strip]",t,!0),T7("[data-catalog-navbar]:not([data-filter-strip])",t),M4(z2())}var B0,_7,I7=new Map,v0=(document.body.dataset.catalogBase??"/discord/libraries").replace(/\/+$/,""),Sa=t=>{let c=t.replace(/\/+$/,"")||"/";return c!==v0&&!c.startsWith(`${v0}/`)?!1:!c.startsWith(`${v0}/assets/`)&&c!==`${v0}/summary.json`},Ea=new Set(["q","language","sort","direction","kind","fork","status","license","feature","resources","activity","custom_activity","min_stars","parent","dependency","upstream","health","min_health","view","group","group_view","p","size","preview","tabsearch","within"]),m0=new Map,K2=t=>(t.pathname.replace(/\/+$/,"")||"/")===(v0||"/");function H4(t){if(!(t.origin!==location.origin||!K2(t))){for(let c of t.searchParams.keys())if(!Ea.has(c))return;return(v0||"/")+t.search}}function e8(t,c,s){let l=H4(t);if(!(!l||!c.querySelector("main.catalog-home")||c.body.hasAttribute("data-catalog-busy"))){if(m0.delete(l),m0.size>=3){let i=[...m0.keys()].find(n=>n!==(v0||"/"));i&&m0.delete(i)}m0.set(l,{html:s,expires:performance.now()+6e4,cookies:document.cookie})}}document.addEventListener("visibilitychange",()=>{document.hidden&&m0.clear()});document.addEventListener("submit",t=>{t.target instanceof HTMLFormElement&&t.target.method==="post"&&m0.clear()},{capture:!0});function s8(t){return new DOMParser().parseFromString(t,"text/html")}async function Ba(t){let c=[...t.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(r=>r.getAttribute("href")).filter(r=>!!r),s=new Set(c),l=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],i=new Set(l.map(r=>r.getAttribute("href")??"")),n=[];for(let r of c){if(i.has(r))continue;let o=document.createElement("link");o.rel="stylesheet",o.href=r,o.setAttribute("data-page-style",""),n.push(new Promise(g=>{o.addEventListener("load",()=>g(),{once:!0}),o.addEventListener("error",()=>g(),{once:!0})})),document.head.append(o)}return n.length&&await Promise.all(n),()=>{for(let r of l){let o=r.getAttribute("href")??"";s.has(o)||r.remove()}}}var Da=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],R7=t=>{let c=(t.dataset.detailContent??"").split("-").pop()??"";return Da.indexOf(["pulls","commits","stars","changes"].includes(c)?"issues":c)};function qa(t,c){let s=R7(t),l=R7(c);D1()||(c.style.setProperty("--tab-shift",s<0||l<0||s===l?"0px":l>s?"18px":"-18px"),c.classList.add("catalog-tab-in"),c.addEventListener("animationend",()=>c.classList.remove("catalog-tab-in"),{once:!0})),t.replaceWith(c)}function l8(t){let c=t.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),s=["issues","pulls","commits","stars","changes"];try{let l="catalog-activity-tab";c&&s.includes(c)&&localStorage.setItem(l,c);let i=localStorage.getItem(l);if(!i||!s.includes(i))return;for(let n of t.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let r=new URL(n.getAttribute("href")??"",location.href),o=r.pathname.match(/^(.*\/library\/(?:\d+|[^/]+\/[^/]+))(?:\/[^/]+)?$/);o?r.pathname=`${o[1]}/${i}`:r.searchParams.set("tab",i),n.setAttribute("href",r.pathname+r.search+r.hash)}}catch{}}function h8(t){let c=document.querySelector("main"),s=t.querySelector("main");if(!c||!s)return!1;l8(t);let l=c.querySelector("[data-detail-content]"),i=s.querySelector("[data-detail-content]"),n=!!(l&&i&&l.dataset.detailContent===i.dataset.detailContent),r=c.querySelector(".library-page[data-library]"),o=s.querySelector(".library-page[data-library]");if(!n&&l&&i&&r&&o&&r.dataset.library===o.dataset.library)return qa(l,i),document.title=t.title,P7(t),W2(),Y2(!0),!0;if(n&&l&&i){o4()||i.classList.add("catalog-swapped"),l.replaceWith(i),c.querySelector("[data-scan-status]")?.remove();let g=s.querySelector("[data-scan-status]");g&&i.before(g),a0(i),a8(i),J7(i),x4(i),(i.dataset.detailContent?.startsWith("settings")||i.querySelector("#review-list, [data-review-prompt]"))&&W2()}else Q2?.(),Q2=void 0,o4()||s.classList.add("catalog-swapped"),c.replaceWith(s),W2();return document.title=t.title,document.body.toggleAttribute("data-catalog-busy",t.body.hasAttribute("data-catalog-busy")),P7(t),k4(),b2(),Y2(!0),n}function A4(){clearTimeout(_7),document.body.hasAttribute("data-catalog-busy")&&(_7=window.setTimeout(Ta,2500))}async function Ta(){let t=location.href;try{let c=await fetch(t,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(c.ok&&location.href===t&&!B0){let s=s8(await c.text());!s.body.hasAttribute("data-catalog-busy")&&location.href===t&&!B0&&h8(s)}}catch{}finally{A4()}}function Pa(t){let c=t?document.getElementById(decodeURIComponent(t.slice(1))):null;if(!c)return!1;let s=c.closest("details");return s&&(s.open=!0),c.scrollIntoView(),!0}async function y4(t,c,s){u4?.(),B0?.abort();let l=new AbortController;B0=l;let i=document.querySelector("main");i?.setAttribute("aria-busy","true");try{let n=c==="pop"||!K2(new URL(location.href)),r=!s&&n?H4(t):void 0,o=r?m0.get(r):void 0,g=o&&o.expires>performance.now()&&o.cookies===document.cookie,p=t,d;if(g)d=o.html;else{let L=await fetch(t,{method:s?"POST":"GET",body:s,signal:l.signal,cache:"no-store"});if(!L.ok)throw new Error("Shelf request failed.");p=new URL(L.url),d=await L.text()}if(l.signal.aborted)return;let z=s8(d);if(!z.querySelector("main")||!z.querySelector(".catalog-floating-navigation"))throw new Error("Shelf response was incomplete.");!g&&!s&&e8(p,z,d);let M=await Ba(z);if(l.signal.aborted)return;let f=Ha()&&K2(new URL(location.href))&&K2(t)?scrollY:null;c==="push"&&(I7.set(location.href,scrollY),p=new URL(p),p.hash=t.hash,p.href!==location.href&&history.pushState({catalogVisit:!0},"",p));let b=()=>{let L=h8(z);if(M(),c==="pop")scrollTo(0,I7.get(location.href)??0);else if(!Pa(location.hash)&&!s)if(f!==null){scrollTo(0,f);let E=document.querySelector("[data-catalog-announcement]"),G=document.querySelector("#results > p")?.textContent?.trim();E&&G&&(E.textContent=G)}else if(L){let E=document.querySelector("[data-detail-content]");E&&E.getBoundingClientRect().top<0&&E.scrollIntoView({block:"start"})}else{scrollTo(0,0);let E=document.querySelector("main h1");E?.setAttribute("tabindex","-1"),E?.focus({preventScroll:!0})}},T=document.querySelector(".library-page[data-library]")?.dataset.library,u=T!==void 0&&T===z.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,u||g)b();else{let L=c0?.querySelector(".site-navbar"),E=L&&Z7(a3.get(L)??L),G=z.querySelector(".catalog-floating-navigation .site-navbar"),_=G&&Z7(G);E&&_&&E[0]===_[0]&&E[1]!==_[1]&&(document.documentElement.dataset.navDirection=_[1]>E[1]?"forward":"back"),await r4(b)}}catch{if(!l.signal.aborted)if(!s)location.assign(t);else{let n=document.createElement("p");n.className="status",n.setAttribute("role","alert"),n.textContent="Could not start the GitHub refresh. Try again in a moment.",i?.prepend(n)}}finally{B0===l&&(B0=void 0,i?.removeAttribute("aria-busy"),A4())}}document.addEventListener("click",t=>{let c=t.target instanceof Element?t.target:null;if(!c)return;let s=c.closest("[data-widget-embed]");if(s){let o=s.dataset.widgetEmbed,g=s.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(o&&g){let p=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&N7.matches,d=document.createElement("iframe");d.src=`https://discord.com/widget?id=${encodeURIComponent(o)}&theme=${p?"dark":"light"}`,d.title="Discord server widget",d.width="100%",d.height="420",d.setAttribute("allowtransparency","true"),d.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),g.replaceChildren(d),g.hidden=!1,s.remove()}return}let l=c.closest("[data-media-view]");if(l){t.preventDefault(),t.stopPropagation();let o=document.querySelector("[data-media-lightbox]");if(o&&!o.open){let g=l.dataset.mediaGroup,p=g?[...document.querySelectorAll(`[data-media-view][data-media-group="${CSS.escape(g)}"]`)]:[l],d=Math.max(0,p.indexOf(l)),z=1,M=0,f=0,b=null,T=0,u=0,L=0,E=0,G=o.querySelector("[data-lightbox-stage]"),_=o.querySelector("[data-lightbox-img]"),C=o.querySelector("[data-lightbox-caption]"),U=o.querySelector("[data-lightbox-count]"),t1=o.querySelector("[data-lightbox-open]"),$=o.querySelector('[data-lightbox-step="-1"]'),k=o.querySelector('[data-lightbox-step="1"]'),x=o.querySelector('[data-lightbox-zoom="out"]'),Q=o.querySelector('[data-lightbox-zoom="in"]'),F=o.querySelector('[data-lightbox-zoom="reset"]'),R=o.querySelector('[data-lightbox-zoom="reset-btn"]'),v1=(B=!1)=>{if(z<=1)M=0,f=0;else if(G&&_){let D=Math.max(0,(_.offsetWidth*z-G.clientWidth)/2+40),i1=Math.max(0,(_.offsetHeight*z-G.clientHeight)/2+40);M=Math.min(D,Math.max(-D,M)),f=Math.min(i1,Math.max(-i1,f))}_&&(_.dataset.animate=B?"1":"",_.style.transform=z===1&&M===0&&f===0?"":`translate3d(${M}px, ${f}px, 0) scale(${z})`,_.dataset.zoomed=z>1?"1":""),F&&(F.textContent=`${Math.round(z*100)}%`),x&&(x.disabled=z<=1),Q&&(Q.disabled=z>=4),R&&(R.disabled=z===1&&M===0&&f===0)},H=(B,D=!1)=>{z=Math.min(4,Math.max(1,Math.round(B*4)/4)),v1(D)},S=(B=!1)=>{z=1,M=0,f=0,v1(B)},I=p.map(B=>{let D=new Image;return D.decoding="async",D.src=B.dataset.mediaSrc||"",D}),J=0,A=B=>{d=(B+p.length)%p.length;let D=p[d],i1=D.dataset.mediaSrc||"",o1=D.dataset.mediaAlt||"",N=D.dataset.mediaCaption||o1;C&&(C.textContent=N),t1&&(t1.href=i1);let e1=p.length>1;if(U&&(U.textContent=`${d+1} / ${p.length}`,U.hidden=!e1),$&&($.hidden=!e1),k&&(k.hidden=!e1),S(!1),_){let g1=++J;if(_.alt=o1,_.getAttribute("src")!==i1){_.dataset.loading="1";let b1=()=>{g1===J&&(_.dataset.loading="")};_.addEventListener("load",b1,{once:!0}),_.addEventListener("error",b1,{once:!0}),_.src=i1,_.complete&&_.naturalWidth>0&&b1()}}},W=B=>{let D=B.target instanceof Element?B.target.closest("[data-lightbox-step]"):null;if(D){B.preventDefault(),B.stopPropagation(),A(d+Number(D.dataset.lightboxStep||0));return}let i1=B.target instanceof Element?B.target.closest("[data-lightbox-zoom]"):null;if(!i1)return;B.preventDefault(),B.stopPropagation();let o1=i1.dataset.lightboxZoom;o1==="in"?H(z+.5,!0):o1==="out"?H(z-.5,!0):S(!0)},r1=B=>{B.key==="+"||B.key==="="?(B.preventDefault(),H(z+.5,!0)):B.key==="-"||B.key==="_"?(B.preventDefault(),H(z-.5,!0)):B.key==="0"?(B.preventDefault(),S(!0)):p.length>1&&B.key==="ArrowLeft"?(B.preventDefault(),A(d-1)):p.length>1&&B.key==="ArrowRight"&&(B.preventDefault(),A(d+1))},V=B=>{B.preventDefault(),H(z+(B.deltaY<0?.25:-.25),!1)},P=()=>{z>1?S(!0):H(2,!0)},O=B=>{z<=1||B.button!==0||!_||(b=B.pointerId,T=B.clientX,u=B.clientY,L=M,E=f,_.dataset.dragging="1",_.setPointerCapture(B.pointerId))},Y=B=>{b===B.pointerId&&(M=L+(B.clientX-T),f=E+(B.clientY-u),v1(!1))},a1=B=>{b===B.pointerId&&(b=null,_&&(_.dataset.dragging="",_.hasPointerCapture(B.pointerId)&&_.releasePointerCapture(B.pointerId)))};o.addEventListener("click",W),o.addEventListener("keydown",r1),G?.addEventListener("wheel",V,{passive:!1}),_?.addEventListener("dblclick",P),_?.addEventListener("pointerdown",O),_?.addEventListener("pointermove",Y),_?.addEventListener("pointerup",a1),_?.addEventListener("pointercancel",a1),o.addEventListener("close",()=>{o.removeEventListener("click",W),o.removeEventListener("keydown",r1),G?.removeEventListener("wheel",V),_?.removeEventListener("dblclick",P),_?.removeEventListener("pointerdown",O),_?.removeEventListener("pointermove",Y),_?.removeEventListener("pointerup",a1),_?.removeEventListener("pointercancel",a1)},{once:!0}),A(d),o.showModal()}return}let i=c.closest("[data-feature-sheet-open]");if(i&&t.button===0&&!t.metaKey&&!t.ctrlKey&&!t.altKey&&!t.shiftKey){t.preventDefault(),t8(i);return}let n=c.closest("[data-dialog-open]");if(n){let o=n.dataset.dialogOpen,g=o?document.getElementById(o):null;g instanceof HTMLDialogElement&&(g.addEventListener("close",()=>{for(let p of g.querySelectorAll("video"))p.pause()},{once:!0}),g.showModal());return}let r=c.closest("[data-dialog-close]");if(r){let o=r.closest("dialog");o instanceof HTMLDialogElement&&o.close();return}c instanceof HTMLDialogElement&&(c.classList.contains("feature-dialog")||c.classList.contains("media-lightbox"))&&c.close()});document.addEventListener("keydown",t=>{if(t.key!=="Enter"&&t.key!==" ")return;let c=t.target instanceof HTMLElement?t.target.closest("[data-media-view]"):null;!c||c.tagName==="BUTTON"||c.tagName==="A"||(t.preventDefault(),c.click())});document.addEventListener("click",t=>{if(t.defaultPrevented||t.button!==0||t.metaKey||t.ctrlKey||t.altKey||t.shiftKey)return;let c=t.target instanceof Element?t.target.closest("a[href]"):null;if(!c||c.target||c.hasAttribute("download"))return;let s=new URL(c.href);s.origin!==location.origin||!Sa(s.pathname)||s.pathname===location.pathname&&s.search===location.search&&s.hash||(t.preventDefault(),s.href!==location.href&&y4(s,"push"))});document.addEventListener("change",t=>{let c=t.target;c instanceof HTMLSelectElement&&c.hasAttribute("data-submit-on-change")&&c.form?.requestSubmit()});var i4=0;function G7(t,c=!1){let s=document.querySelector("[data-favorite-notice]");if(!s)return;if(clearTimeout(i4),s.textContent=t,c&&s.dataset.favoritesUrl){let i=document.createElement("a");i.href=s.dataset.favoritesUrl,i.textContent="See all Favorites",s.append(" ",i)}let l=()=>{s.matches(":focus-within, :hover")?i4=window.setTimeout(l,1e3):s.textContent=""};i4=window.setTimeout(l,c?5500:3200)}document.addEventListener("submit",async t=>{let c=t.target,s=t.submitter;if(!(c instanceof HTMLFormElement)||!c.matches(".favorite-form")||!(s instanceof HTMLButtonElement))return;t.preventDefault();let l=new URLSearchParams;for(let[r,o]of new FormData(c,s))typeof o=="string"&&l.set(r,o);l.set("response","json");let i=c.getAttribute("action");if(!i)return;let n=[...document.querySelectorAll(".favorite-toggle")].filter(r=>r.form?.getAttribute("action")===i);n.forEach(r=>{r.disabled=!0});try{let r=await fetch(i,{method:"POST",body:l}),o=await r.json();if(r.status===401&&o.sign_in){location.assign(o.sign_in);return}if(!r.ok||typeof o.saved!="boolean")throw new Error("Favorite update failed");m0.clear();let g=o.saved,p=g?"Remove from favorites":"Add to favorites";for(let d of n){d.value=g?"remove":"save",d.toggleAttribute("data-favorited",g),d.title=p,d.setAttribute("aria-label",`${p}: ${d.form?.dataset.favoriteName}`);let z=d.querySelector("[data-favorite-label]");z&&(z.textContent=p),D1()||d.querySelector("svg")?.animate([{transform:"scale(1)"},{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:230,easing:"ease-out"})}if(!g&&l.get("return_to")==="favorites"){let d=c.closest(".library-card"),z=d?.parentElement;d?.remove();let M=document.querySelector("[data-favorites-empty]");M&&!z?.querySelector(".library-card")&&(M.hidden=!1)}G7(g?"Added to favorites":"Removed from favorites",!0)}catch{G7("Could not update favorites. Try again.")}finally{n.forEach(r=>{r.disabled=!1})}});document.addEventListener("submit",t=>{let c=t.target;if(!(c instanceof HTMLFormElement))return;let s=t.submitter instanceof HTMLButtonElement?t.submitter.value:"",l=c.method==="post"&&["discover","refresh-all","refresh-features","refresh"].includes(s);if(c.id!=="catalog-query"&&!c.hasAttribute("data-catalog-quick-filter")&&!l||(t.preventDefault(),l&&(B0||document.body.hasAttribute("data-catalog-busy"))))return;let i=new URLSearchParams;for(let[r,o]of new FormData(c,t.submitter))typeof o=="string"&&i.append(r,o);let n=new URL(c.getAttribute("action")||location.href,location.href);l||(n.search=i.toString()),y4(n,"push",l?i:void 0)});window.addEventListener("popstate",()=>{y4(new URL(location.href),"pop")});var j7=new URL(location.href);H4(j7)&&e8(j7,document,document.documentElement.outerHTML);l8(document);W2();A4();function _a(t,c){let s=t.getBoundingClientRect(),l=c.offsetWidth,i=Math.min(Math.max(8,s.left+s.width/2-l/2),innerWidth-l-8),n=s.bottom+12+c.offsetHeight<=innerHeight;c.style.left=`${i}px`,c.style.top=`${n?s.bottom+12:Math.max(8,s.top-12-c.offsetHeight)}px`,c.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,s.left+s.width/2-i),l-16)}px`),c.dataset.side=n?"below":"above"}function V4(t){for(let c of document.querySelectorAll(".health-peek:popover-open"))t instanceof Node&&(c.contains(t)||document.querySelector(`[popovertarget="${c.id}"]`)?.contains(t))||c.hidePopover()}document.addEventListener("pointerdown",t=>V4(t.target),!0);addEventListener("scroll",()=>V4(),{passive:!0,capture:!0});addEventListener("resize",()=>V4());document.addEventListener("toggle",t=>{let c=t.target;if(!(c instanceof HTMLElement)||!c.classList.contains("health-peek")||!c.matches(":popover-open"))return;let s=document.querySelector(`[popovertarget="${c.id}"]`);s&&_a(s,c)},!0);var i8=matchMedia("(hover: hover) and (pointer: fine)"),$2=0;document.addEventListener("pointerover",t=>{if(!i8.matches)return;let c=t.target.closest("[data-health-peek]");c&&(clearTimeout($2),$2=window.setTimeout(()=>{let s=document.getElementById(c.getAttribute("popovertarget")??"");s&&!s.matches(":popover-open")&&s.showPopover()},250))});document.addEventListener("pointerout",t=>{if(!i8.matches)return;let c=t.target.closest("[data-health-peek], .health-peek"),s=t.relatedTarget?.closest("[data-health-peek], .health-peek");!c||s||(clearTimeout($2),$2=window.setTimeout(()=>{for(let l of document.querySelectorAll(".health-peek:popover-open"))l.matches(":hover")||l.hidePopover()},200))});function Ia(t=document){let c=t.querySelector("[data-whats-new-tour]");if(!c||c.dataset.bound)return;c.dataset.bound="1";let s=c.dataset.latest??"",l=c.querySelector("[data-tour-slides]"),i=c.querySelector("[data-tour-count]"),n=c.querySelector('[data-tour-step="-1"]'),r=c.querySelector('[data-tour-step="1"]'),o=l.children.length,g=0,p=0,d=null,z=()=>Math.min(o-1,Math.max(0,Math.round(l.scrollLeft/Math.max(1,l.clientWidth)))),M=()=>{for(let[L,E]of Array.from(l.children).entries())E instanceof HTMLElement&&(L!==g&&E.contains(document.activeElement)&&l.focus({preventScroll:!0}),E.inert=L!==g);i.textContent=`${g+1} of ${o}`,n.disabled=g===0,r.textContent=g===o-1?r.dataset.doneLabel:r.dataset.nextLabel},f=()=>{F1("catalog-whats-new-seen",s,""),c.close(),document.documentElement.removeAttribute("data-tour-showing"),d?.isConnected&&d!==document.body&&d.focus({preventScroll:!0})},b=L=>{let E=g+L;if(E>=o)return f();g=Math.max(0,E),M(),p=Date.now(),l.scrollTo({left:g*l.clientWidth,behavior:D1()?"auto":"smooth"})},T=0;l.addEventListener("scroll",()=>{clearTimeout(T),T=window.setTimeout(()=>{Date.now()-p<700||(g=z(),c.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),M())},120)},{passive:!0}),n.addEventListener("click",()=>b(-1)),r.addEventListener("click",()=>b(1));for(let L of c.querySelectorAll("[data-tour-close], [data-tour-done]"))L.addEventListener("click",f);c.addEventListener("keydown",L=>{L.altKey||L.ctrlKey||L.metaKey||L.key!=="ArrowRight"&&L.key!=="ArrowLeft"||(L.preventDefault(),b(L.key==="ArrowRight"?1:-1))}),c.addEventListener("cancel",L=>{L.preventDefault(),f()});let u=()=>{c.open||typeof c.showModal!="function"||(d=document.activeElement instanceof HTMLElement?document.activeElement:null,a0(c),c.showModal(),document.documentElement.setAttribute("data-tour-showing",""),g=0,l.scrollTo({left:0}),M(),c.querySelector(".wn-tour__x")?.focus({preventScroll:!0}))};c.addEventListener("tour:open",u)}var d2;async function k4(t=!1){let c=document.querySelector("[data-tour-source]");if(!(!c||!t&&!c.hasAttribute("data-autoshow"))){if(!t){if("saveData"in document.documentElement.dataset||document.documentElement.dataset.motion==="off")return;try{if(localStorage.getItem("catalog-whats-new-seen")===c.dataset.latest)return}catch{return}}if(d2)return d2;d2=(async()=>{try{let s=document.querySelector("[data-whats-new-tour]"),l=c.dataset.tourStyle;if(!l)return;let i=new Promise((n,r)=>{if([...document.styleSheets].some(g=>g.href===new URL(l,location.href).href)){n();return}let o=document.createElement("link");o.rel="stylesheet",o.href=l,o.addEventListener("load",()=>n(),{once:!0}),o.addEventListener("error",()=>{o.remove(),r()},{once:!0}),document.head.append(o)});if(s?.dataset.latest!==c.dataset.latest){let n=c.dataset.tourSource;if(!n)return;let[r]=await Promise.all([fetch(n),i]);if(!r.ok||!c.isConnected)return;let o=document.createElement("template");o.innerHTML=await r.text();let g=o.content.querySelector("[data-whats-new-tour]");if(!g||!c.isConnected)return;s?.remove(),document.body.append(g),s=g}else await i;if(!c.isConnected)return;Ia(),s?.dispatchEvent(new Event("tour:open"))}catch{}})();try{await d2}finally{d2=void 0}}}k4();document.addEventListener("click",t=>{t.target instanceof Element&&t.target.closest("[data-tour-open]")&&k4(!0)});

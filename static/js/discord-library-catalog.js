var n8=new Set(["asshole","assholes","bastard","bastards","bitch","bitches","bitching","bullshit","cunt","cunts","fuck","fucked","fucker","fuckers","fucking","fucks","motherfucker","motherfuckers","motherfucking","shit","shits","shitting","shitty"]);function R4(a){return(a.normalize("NFKC").replace(/\p{Cf}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).some(i=>n8.has(i))}function G4(a){let e=document.getElementById("review-list");if(!e)return;let l=Array.from(e.querySelectorAll("[data-review-row]")),i=[...l].sort((g,u)=>(u.dataset.reviewPosted??"").localeCompare(g.dataset.reviewPosted??"")||g.id.localeCompare(u.id)),h=document.querySelectorAll("[data-review-order]"),n=document.querySelector("[data-review-vote-error]"),o=new URL(location.href).searchParams.get("review_sort")==="popular"?"popular":"latest";function m(){let g=o==="latest"?i:[...i].sort((u,p)=>Number(p.dataset.reviewLikes)-Number(u.dataset.reviewLikes)||Number(u.dataset.reviewDislikes)-Number(p.dataset.reviewDislikes));for(let[u,p]of g.entries()){let H=e?.children[u];if(H!==p){let V=p.contains(document.activeElement)?document.activeElement:null;e?.insertBefore(p,H??null),V instanceof HTMLElement&&V.focus({preventScroll:!0})}}}for(let g of h)g.addEventListener("click",u=>{if(!(u.button!==0||u.ctrlKey||u.metaKey||u.shiftKey||u.altKey)){u.preventDefault(),u.stopPropagation(),o=g.dataset.reviewOrder==="popular"?"popular":"latest";for(let p of h)p===g?p.setAttribute("aria-current","true"):p.removeAttribute("aria-current");history.replaceState(history.state,"",g.href),m()}},{signal:a});for(let g of l){let y=function(){let z=p.likes+ +(H===1)-+(p.value===1),F=p.dislikes+ +(H===-1)-+(p.value===-1);g.dataset.reviewLikes=String(z),g.dataset.reviewDislikes=String(F);for(let k of u.querySelectorAll('button[name="vote"]')){let P=k.value==="1",D=P?z:F;k.setAttribute("aria-pressed",String(Number(k.value)===H)),k.setAttribute("aria-label",`${P?"Like":"Dislike"} review (${D})`);let Y=k.querySelector("[data-vote-count]");Y&&(Y.textContent=String(D))}o==="popular"&&m()},u=g.querySelector("[data-review-vote]");if(!u)continue;let p={likes:Number(g.dataset.reviewLikes),dislikes:Number(g.dataset.reviewDislikes),value:Number(u.dataset.reviewVote)},H=p.value,V=!1;async function b(z){if(!V){V=!0;try{for(;H!==p.value;){let F=new FormData(z);F.set("vote",String(H));let k=await fetch(z.getAttribute("action")??location.href,{method:"POST",body:F,headers:{Accept:"application/json"},redirect:"error"});if(!k.ok)throw new Error("Vote failed");p=await k.json(),a.aborted||y()}}catch{H=p.value,a.aborted||(y(),n&&(n.textContent="Your vote couldn\u2019t be saved. Try again.",n.hidden=!1))}finally{V=!1}}}u.addEventListener("submit",z=>{if(!(z.submitter instanceof HTMLButtonElement))return;z.preventDefault();let F=Number(z.submitter.value);H=H===F?0:F,n&&(n.hidden=!0),y(),b(u)},{signal:a})}}function q3(a,e){let i=(typeof a.source=="function"?a.source:()=>a.source)()??window,h=Math.max(1,a.threshold??16),n=new AbortController,o=()=>{if(i instanceof HTMLElement)return Math.max(0,Math.min(i.scrollTop,i.scrollHeight-i.clientHeight));let p=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,p.scrollHeight-innerHeight))},m=!1,g=o(),u=0;return i.addEventListener("scroll",()=>{u||(u=requestAnimationFrame(()=>{u=0;let p=o();if(m){if(g=Math.max(g,p),g-p<h&&p>0)return;m=!1}else{if(g=Math.min(g,p),p-g<h)return;m=!0}g=p,e(m)}))},{passive:!0,signal:n.signal}),()=>{n.abort(),cancelAnimationFrame(u)}}function m8(a,e){let l=a.getBoundingClientRect(),i=l.width*l.height,h=0,n=0,o=!1;if(!i)return{tone:"light",busy:!1};for(let m of e){let g=(m.getAttribute("data-navbar-backdrop")??"").split(/\s+/),u=m.getBoundingClientRect(),p=Math.min(u.right,l.right)-Math.max(u.left,l.left),H=Math.min(u.bottom,l.bottom)-Math.max(u.top,l.top);if(p<=0||H<=0)continue;let V=p*H/i;g.includes("dark")&&(h+=V),g.includes("light")&&(n+=V),g.includes("busy")&&V>.18&&(o=!0)}return{tone:h>=.5&&h>n?"dark":"light",busy:o}}function v8(a,e,l){let i,h,n,o={tone:"light",busy:!1},m=null,g,u=0;function p(){let b=h?.adaptiveTint,z=typeof b=="object"?b.busy??34:34,F=b&&o.busy?Math.min(i??60,z):i;F!==m&&(m=F,a.classList.toggle("lg-navbar--custom-tint",F!==void 0),a.classList.toggle("lg-navbar--clear",F===100),l?.setTransparency(F),F===void 0?a.style.removeProperty("--lg-nav-tint"):a.style.setProperty("--lg-nav-tint",String(1-F/100)))}function H(){let b=h?.regions??"[data-navbar-backdrop]";return typeof b=="string"?document.querySelectorAll(b):b()}function V(){if(!h&&!n){a.hasAttribute("data-lg-navbar-backdrop")&&a.removeAttribute("data-lg-navbar-backdrop"),a.classList.remove("lg-navbar--busy"),o={tone:"light",busy:!1},p();return}let b=h?m8(a,H()):{tone:"light",busy:!1};o={tone:n?.tone??b.tone,busy:n?.busy??b.busy},a.getAttribute("data-lg-navbar-backdrop")!==o.tone&&a.setAttribute("data-lg-navbar-backdrop",o.tone),a.classList.toggle("lg-navbar--busy",o.busy),p()}function y(){u||(u=e.frame(()=>{u=0,V()}))}return{setTransparency(b){if(b!==void 0&&(!Number.isFinite(b)||b<0||b>100))throw new RangeError("Navbar transparency must be between 0 and 100.");i=b,p()},setContrast(b){if(h=b===!0?{}:b||void 0,a.classList.toggle("lg-navbar--no-halo",h?.halo===!1),a.classList.toggle("lg-navbar--no-glow",h?.glow===!1),g?.abort(),g=void 0,h){g=new AbortController;let z={passive:!0,capture:!0,signal:g.signal};addEventListener("scroll",y,z),addEventListener("resize",y,z)}V()},setBackdrop(b){n=b&&(b.tone!==void 0||b.busy!==void 0)?{...b}:void 0,V()},update:V,destroy(){g?.abort()}}}var g8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,e2=new Set,j4=!1;function u8(a){e2.add(a),!(j4||typeof document>"u")&&(j4=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let e of[...e2])e()}))}function K1(a,e,{response:l=.35,dampingRatio:i=1,precision:h=.1,onRest:n}={}){let o=(2*Math.PI/l)**2,m=4*Math.PI*i/l,g=a,u=0,p=a,H=0,V=0,y=()=>{cancelAnimationFrame(H),b()},b=()=>{e2.delete(y),g=p,u=0,H=0,e(g),n?.(g)},z=F=>{let k=Math.min((F-V)/1e3,.1);V=F;let P=Math.max(4,Math.ceil(k*240));for(let D=0;D<P;D++){let Y=k/P;u+=(-o*(g-p)-m*u)*Y,g+=u*Y}if(Math.abs(u)<h*10&&Math.abs(g-p)<h){b();return}e(g),H=requestAnimationFrame(z)};return{to(F,k){if(p=F,g8()){cancelAnimationFrame(H),b();return}k!==void 0&&(u=k),H||(V=performance.now(),H=requestAnimationFrame(z),u8(y))},set(F){e2.delete(y),cancelAnimationFrame(H),H=0,g=p=F,u=0,e(g)},stop(){e2.delete(y),cancelAnimationFrame(H),H=0,u=0},get value(){return g},get target(){return p},get moving(){return H!==0}}}var p8=.55;function N4(a,e,l=p8){if(e<=0||a===0)return 0;let i=(1-1/(l*Math.abs(a)/e+1))*e;return a<0?-i:i}function O4(a,e,l,i){return a>l?l+N4(a-l,i):a<e?e-N4(e-a,i):a}var d8=0;function z8(a){let e=new Map;function l(h,n,o,m){if(!a()){m?.();return}let g=K1(n,u=>{h.style.scale=String(Math.max(0,u))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{h.style.removeProperty("scale"),m?.()}});g.set(n),g.to(o)}function i(h,n){let o=e.get(h),m=n&&!("count"in n&&n.count<=0)?n:null;if(o&&(o.text.remove(),o.describedBy===null?h.removeAttribute("aria-describedby"):h.setAttribute("aria-describedby",o.describedBy),e.delete(h),!m)){let V=o.badge;l(V,1,0,()=>V.remove())}if(!m)return;let g=o?.badge??document.createElement("span"),u=g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"");g.className="lg-navbar__badge",g.setAttribute("aria-hidden","true"),delete g.dataset.tone;let p=document.createElement("span");if(p.className="lg-navbar__sr",p.id=`lg-navbar-badge-${++d8}`,"count"in m){let V=m.max??99;g.dataset.kind="count",g.textContent=m.count>V?`${V}+`:String(m.count),p.textContent=m.label??`${m.count} new`}else"dot"in m?(g.dataset.kind="dot",g.textContent="",p.textContent=m.label??"New"):(g.dataset.kind="status",g.dataset.tone=m.status,g.textContent="",p.textContent=m.label);let H=h.getAttribute("aria-describedby");o||h.append(g),h.append(p),h.setAttribute("aria-describedby",[H,p.id].filter(Boolean).join(" ")),e.set(h,{badge:g,text:p,describedBy:H}),o?u!==g.textContent+(g.dataset.kind??"")+(g.dataset.tone??"")&&l(g,1.35,1):l(g,0,1)}return{entries:e,set:i,forget:h=>{e.delete(h)},destroy(){for(let[h,n]of e)n.badge.remove(),n.text.remove(),n.describedBy===null?h.removeAttribute("aria-describedby"):h.setAttribute("aria-describedby",n.describedBy);e.clear()}}}var Y4=":scope > button, :scope > a[href]",E3="data-navbar-context",b8="M5 12h.01M12 12h.01M19 12h.01",w8="M12 5h.01M12 12h.01M12 19h.01",k2=":scope > [data-navbar-section]",X1=a=>[...a.querySelectorAll(Y4)],y3=a=>a.hasAttribute("data-navbar-action"),k3=a=>!a.closest("[data-navbar-no-swipe]"),f1=a=>!a.hidden&&!(a instanceof HTMLButtonElement&&a.disabled)&&!a.closest("[inert]")&&a.getClientRects().length>0&&!(a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")),h0=a=>{let e=Number(a.getAttribute("data-navbar-row"));return Number.isFinite(e)&&e>0?e:void 0},I1=a=>parseFloat(a)||0;function B3(a){let e="http://www.w3.org/2000/svg",l=document.createElementNS(e,"svg");for(let[h,n]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))l.setAttribute(h,n);l.setAttribute("data-navbar-icon","");let i=document.createElementNS(e,"path");return i.setAttribute("d",a),l.append(i),l}function W4(a){if(a)return a===!0?{style:"menu"}:typeof a=="string"?{style:a}:a}function M8(a,e,l){let i;function h(o,m={}){i&&n(!1),l.closePopovers();let g=a.contains(document.activeElement),u=m.placement??"replace",p=u instanceof HTMLElement?u:void 0;if(p&&(!a.contains(p)||p===a))throw new Error("The placement must be a section or item of this navbar.");let H=p!==void 0&&!p.hasAttribute("data-navbar-section"),V=o.map(k=>({node:k,className:k.className,style:k.getAttribute("style")})),y;if(m.back){let k=m.back===!0?{}:m.back;y=document.createElement("button"),y.type="button",y.className="lg-navbar__back";for(let Y of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])y.setAttribute(Y,Y==="data-navbar-overflow"?"never":"");let P=k.icon?k.icon.cloneNode(!0):B3("M15 5l-7 7 7 7");P.setAttribute("data-navbar-icon",""),P.setAttribute("aria-hidden","true");let D=document.createElement("span");D.setAttribute("data-navbar-label",""),D.textContent=k.label??"Back",y.append(P,D)}let b=[],z=y?[y,...o]:[...o];if(H)b.push(...z);else{let k;for(let P of z){if(P.hasAttribute("data-navbar-section")){k=void 0,b.push(P);continue}k||(k=document.createElement("div"),k.setAttribute("data-navbar-section",""),k.setAttribute("data-navbar-generated",""),b.push(k)),k.append(P)}}let F=m.look;for(let k of b)if(k.setAttribute(E3,""),m.className&&k.classList.add(...m.className.split(/\s+/).filter(Boolean)),!!F){for(let[P,D]of Object.entries(e)){let Y=F.colors?.[P];Y&&k.style.setProperty(D,Y)}F.background!==void 0&&CSS.supports("background",F.background)&&k.style.setProperty("--lg-nav-background",F.background),F.transparency!==void 0&&k.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,F.transparency))/100))}if(i={inserted:b,restore:V,back:y,replace:u==="replace",hidden:p,onBack:m.onBack,current:l.items().find(k=>k.getAttribute("aria-current")==="page"),label:a.getAttribute("aria-label")},u==="replace")a.append(...b),a.classList.add("lg-navbar--context"),a.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),a.style.removeProperty("--_lg-rows-width");else if(u==="start"){let k=[...a.children].find(P=>P.matches("[data-navbar-section], button, a[href]"));for(let P of b)a.insertBefore(P,k??null)}else u==="end"?a.append(...b):p&&(p.after(...b),p.setAttribute("data-navbar-context-hidden",""));m.label&&a.setAttribute("aria-label",m.label),l.sync(),g&&(y??l.items().find(k=>b.some(P=>P.contains(k))&&f1(k)))?.focus({preventScroll:!0})}function n(o=!0){if(!i)return;let{inserted:m,restore:g,current:u,label:p,hidden:H,back:V}=i,y=m.some(b=>b.contains(document.activeElement));for(let b of m){for(let z of b.querySelectorAll('[aria-current="page"]'))z.removeAttribute("aria-current");b.getAttribute("aria-current")==="page"&&b.removeAttribute("aria-current"),b.remove()}V?.remove();for(let{node:b,className:z,style:F}of g)b.remove(),b.removeAttribute(E3),b.className=z,F===null?b.removeAttribute("style"):b.setAttribute("style",F);H?.removeAttribute("data-navbar-context-hidden"),i=void 0,a.classList.remove("lg-navbar--context"),p===null?a.removeAttribute("aria-label"):a.setAttribute("aria-label",p),u?.isConnected&&l.markCurrent(u),l.sync(),o&&y&&(u&&f1(u)?u:l.lastMore()??l.items().find(f1))?.focus({preventScroll:!0})}return{get state(){return i},show:h,hide:n}}var Z3=new Map;function f8(a,e,l,i,h,n){let o=e.group?Z3.get(e.group)??new Set:void 0,m={itemAt:l,enabled:i,hooks:n};o&&e.group&&(e.swipe!==!1&&a.classList.add("lg-navbar--hover-group"),o.add(m),Z3.set(e.group,o));function g(f,E){let O=l(f);if(O||!E||!o)return O;for(let M of o){if(M===m||!M.enabled())continue;let X=M.itemAt(f);if(X)return X}}let u=matchMedia("(prefers-reduced-motion: reduce)"),p,H,V,y,b,z,F=!1,k=0,P=0,D;function Y(f){let E=f&&o&&!l(f)?[...o].find(O=>O!==m&&O.enabled()&&O.itemAt(f)):void 0;D&&D!==E&&D.hooks?.handoff(void 0),E&&E.hooks?.handoff(f),!!E!=!!D&&n?.away(!!E),D=E}function Z(f){Y(void 0),clearTimeout(b),y=void 0;let E=z;if(z=void 0,!!F&&(F=!1,f&&!e.keep)){for(let{scroller:O,x:M,y:X}of E??[])O.scrollTo({left:M,top:X,behavior:u.matches?"instant":"smooth"});e.onPreviewEnd?.()}}function j(f,E){if(e.onPreview){F=!0,e.onPreview(f);return}if(!(f instanceof HTMLAnchorElement))return;let O=new URL(f.href),M=new URL(location.href);if(!O.hash||O.origin!==M.origin||O.pathname!==M.pathname||O.search!==M.search)return;let X;try{X=decodeURIComponent(O.hash.slice(1))}catch{return}let m1=document.getElementById(X);if(m1){z??=[{scroller:window,x:scrollX,y:scrollY}];for(let w=m1.parentElement;w&&w!==document.scrollingElement;w=w.parentElement)!z.some(({scroller:A})=>A===w)&&(w.scrollHeight>w.clientHeight||w.scrollWidth>w.clientWidth)&&z.push({scroller:w,x:w.scrollLeft,y:w.scrollTop});F=!0,m1.scrollIntoView({block:"start",behavior:E||u.matches?"instant":"smooth"})}}function $(f,E=!1){k=f.clientX,P=f.clientY;let O=i()?g(document.elementFromPoint(k,P),E):void 0;if(!O){Z(!0);return}if(E&&Y(O),y===O)return;clearTimeout(b),y=O;let M=Number.isFinite(e.delay)?Math.max(0,e.delay??0):0,X=()=>{i()&&g(document.elementFromPoint(k,P),E)===O&&j(O,E)};M?b=setTimeout(X,M):X()}let t1=f=>{f.pointerType!=="touch"&&!f.buttons&&$(f)};return a.addEventListener("pointerover",t1,{signal:h}),a.addEventListener("pointermove",t1,{signal:h}),a.addEventListener("pointerleave",()=>{!p&&!V&&Z(!0)},{signal:h}),a.addEventListener("pointerdown",f=>{Z(!1),e.swipe!==!1&&f.pointerType==="touch"&&f.isPrimary&&(H=f.pointerId),e.swipe!==!1&&f.pointerType!=="touch"&&f.isPrimary&&f.button===0&&f.target instanceof Element&&l(f.target)&&(p={id:f.pointerId,x:f.clientX,y:f.clientY})},{signal:h}),window.addEventListener("pointermove",f=>{p?.id===f.pointerId&&Math.hypot(p.x-f.clientX,p.y-f.clientY)>=8&&$(f,!0)},{signal:h,passive:!0}),window.addEventListener("pointerup",f=>{if(p?.id!==f.pointerId&&!(V&&H===f.pointerId))return;let E=document.elementFromPoint(f.clientX,f.clientY),O=l(E),M=i()?g(E,!0):void 0,X=p??V;p=void 0,M&&!O&&X&&Math.hypot(f.clientX-X.x,f.clientY-X.y)>=8?(V=void 0,f.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:f.pointerId})),M.click(),Z(!1)):f.pointerType!=="touch"&&Z(!O)},{capture:!0,signal:h}),window.addEventListener("pointercancel",f=>{p?.id===f.pointerId&&(p=void 0,Z(!0))},{signal:h}),a.addEventListener("touchstart",f=>{if(e.swipe===!1||!i()||f.touches.length!==1||!(f.target instanceof Element)||!l(f.target))return;let E=f.touches[0];V={id:E.identifier,x:E.clientX,y:E.clientY}},{signal:h,passive:!0}),a.addEventListener("touchmove",f=>{let E=f.touches.length===1?f.touches[0]:void 0;V&&E?.identifier===V.id&&Math.hypot(E.clientX-V.x,E.clientY-V.y)>=8&&$(E,!0)},{signal:h,passive:!0}),a.addEventListener("touchend",f=>{if(!V)return;let E=[...f.changedTouches].find(w=>w.identifier===V?.id);if(!E)return;let O=V;V=void 0;let M=document.elementFromPoint(E.clientX,E.clientY),X=l(M),m1=i()?g(M,!0):void 0;m1&&!X&&Math.hypot(E.clientX-O.x,E.clientY-O.y)>=8?(H!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:H})),f.cancelable&&f.preventDefault(),m1.click(),Z(!1)):Z(!X),H=void 0},{signal:h}),a.addEventListener("touchcancel",()=>{V&&(V=void 0,Z(!0))},{signal:h}),window.addEventListener("wheel",()=>Z(!1),{signal:h,passive:!0}),a.addEventListener("click",()=>Z(!1),{signal:h,capture:!0}),()=>{p=V=void 0,Z(!1),o&&e.group&&(a.classList.remove("lg-navbar--hover-group"),o.delete(m),o.size||Z3.delete(e.group))}}function C8(a,e,l,i,h){function n(u){let p=u.closest(".lg-popover");return[...(p??a).querySelectorAll("button, a[href]")].filter(V=>V.closest("[inert]")||V.hidden||!V.getClientRects().length||V instanceof HTMLButtonElement&&V.disabled?!1:!!p||!V.closest(".lg-popover"))}function o(u,p){let H=u.map(y=>({control:y,box:y.getBoundingClientRect()}));H.sort((y,b)=>y.box.top-b.box.top);let V=[];for(let y of H){let b=V.at(-1),z=y.box.top+y.box.height/2;b&&z<b[0].box.bottom?b.push(y):V.push([y])}return V.map(y=>y.sort((b,z)=>p?z.box.left-b.box.left:b.box.left-z.box.left).map(({control:b})=>b))}a.addEventListener("keydown",u=>{if(i.keyboardNavigation===!1||u.altKey||u.ctrlKey||u.metaKey||u.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(u.key))return;let p=u.target instanceof HTMLElement?u.target.closest("button, a[href]"):null;if(!p||!a.contains(p))return;let H=n(p);if(!H.includes(p))return;let V=getComputedStyle(a).direction==="rtl",b=!!p.closest(".lg-popover")||h.vertical(),z=b?[H]:o(H,V),F=z.flat(),k;if(u.key==="Home")k=F[0];else if(u.key==="End")k=F.at(-1);else if(b){let P=u.key==="ArrowDown"?1:u.key==="ArrowUp"?-1:0;if(!P)return;k=F[(F.indexOf(p)+P+F.length)%F.length]}else if(u.key==="ArrowLeft"||u.key==="ArrowRight"){let P=u.key==="ArrowRight"!==V;k=F[(F.indexOf(p)+(P?1:-1)+F.length)%F.length]}else{let P=z.findIndex(j=>j.includes(p)),D=z[P+(u.key==="ArrowDown"?1:-1)];if(!D)return;let Y=p.getBoundingClientRect(),Z=Y.left+Y.width/2;k=D.reduce((j,$)=>{let t1=f=>{let E=f.getBoundingClientRect();return Math.abs(E.left+E.width/2-Z)};return t1($)<t1(j)?$:j})}!k||k===p||(u.preventDefault(),k.focus())},{signal:e});let m;function g(u){m||(m=document.createElement("span"),m.className="lg-navbar__sr",m.setAttribute("role","status"),m.setAttribute("aria-live","polite"),a.append(m),l.add(()=>m?.remove())),m.textContent="",l.frame(()=>{m&&(m.textContent=u)})}a.addEventListener("keydown",u=>{if(!i.reorderable||!u.altKey)return;let p=h.buttonAt(u);if(!p)return;let H=!h.vertical()&&getComputedStyle(a).direction==="rtl",V=u.key===(h.vertical()?"ArrowUp":"ArrowLeft")?-1:u.key===(h.vertical()?"ArrowDown":"ArrowRight")?1:0,y=H?-V:V,b=h.reorderPeers(p),z=b[b.indexOf(p)+y];if(!y||!z)return;u.preventDefault(),h.moveTo(p,z);let F=h.reorderPeers(p),k=F.indexOf(p)+1;g(i.reorderAnnouncement?.(p,k,F.length)??`Moved ${p.getAttribute("aria-label")||p.textContent?.trim()||"item"} to position ${k} of ${F.length}`)},{signal:e})}function x8(a){let e=[],l=new Set,i=a.aborted,h=()=>{i=!0;for(let n of l)cancelAnimationFrame(n);l.clear();for(let n of e.splice(0).reverse())try{n()}catch(o){queueMicrotask(()=>{throw o})}};return i||a.addEventListener("abort",h,{once:!0}),{add(n){return i?n():e.push(n),n},frame(n){if(i)return 0;let o=requestAnimationFrame(m=>{l.delete(o),n(m)});return l.add(o),o},observe(n){return i?n.disconnect():e.push(()=>n.disconnect()),n},get disposed(){return i}}}function D3(a,e){let l=typeof a=="function"?a(e):typeof a=="object"?Object.entries(a).filter(([i])=>Number(i)<=e).sort(([i],[h])=>Number(h)-Number(i))[0]?.[1]:a;return l===void 0||Number.isNaN(l)?1/0:Math.max(0,Math.floor(l))}function L8(a,e){let l=a?.trim();if(!l)return 1/0;if(!l.includes(":"))return D3(Number(l),e);let i={};for(let h of l.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))i[Number(h[1])]=h[2]==="none"?1/0:Number(h[2]);return D3(i,e)}var H8=0,A8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,V8='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function K4(a,e,l={}){let i=new AbortController,{signal:h}=i,n=l.container??a.closest(".lg-navbar")??document.body,o=n===document.body,m=document.createElement("div");m.className=`lg-popover${l.className?` ${l.className}`:""}`,m.id=`lg-popover-${++H8}`,m.hidden=!0,m.setAttribute("role","group");let g=l.label??a.getAttribute("aria-label")??a.textContent?.trim();g&&m.setAttribute("aria-label",g),o&&(m.style.position="fixed");let u=document.createElement("div");if(u.className="lg-popover__body",m.append(u),l.pointer!==!1){let M=document.createElement("span");M.className="lg-popover__pointer",M.setAttribute("aria-hidden","true"),m.append(M)}n.append(m);let p={controls:a.getAttribute("aria-controls"),expanded:a.getAttribute("aria-expanded"),popup:a.getAttribute("aria-haspopup")};a.setAttribute("aria-controls",m.id),a.setAttribute("aria-expanded","false");let H=!1,V=0;function y(M){u.replaceChildren(...M instanceof Node?[M]:M),H&&z()}y(e);function b(){if(l.boundary)return l.boundary.getBoundingClientRect();let M=window.visualViewport,X=M?.offsetLeft??0,m1=M?.offsetTop??0,w=X+(M?.width??document.documentElement.clientWidth),A=m1+(M?.height??innerHeight);for(let G=n.parentElement;G&&G!==document.body;G=G.parentElement){if(getComputedStyle(G).overflow==="visible")continue;let K=G.getBoundingClientRect();X=Math.max(X,K.left),m1=Math.max(m1,K.top),w=Math.min(w,K.right),A=Math.min(A,K.bottom)}return new DOMRect(X,m1,Math.max(0,w-X),Math.max(0,A-m1))}function z(){if(!H)return;let M=b(),X=a.getBoundingClientRect(),w=((typeof l.anchor=="function"?l.anchor():l.anchor)??a).getBoundingClientRect(),A=l.gap??10,G=8,K=w.top-M.top-G,e1=M.bottom-w.bottom-G;u.style.maxHeight=`${Math.max(120,Math.max(K,e1)-A-10)}px`,m.style.setProperty("--_lg-popover-room",`${Math.max(120,M.width-2*G)}px`);let i1=m.offsetWidth,u1=m.offsetHeight,x=l.placement==="below"?"below":l.placement==="above"||X.top+X.height/2>M.top+M.height/2?"above":"below";x==="above"&&K<u1+A&&e1>K?x="below":x==="below"&&e1<u1+A&&K>e1&&(x="above");let T=X.left+X.width/2,_=Math.max(M.left+G,Math.min(T-i1/2,M.right-G-i1)),W=x==="above"?w.top-A-u1:w.bottom+A,B=0,N=0;if(!o){let J=n.getBoundingClientRect();B=J.left+n.clientLeft-n.scrollLeft,N=J.top+n.clientTop-n.scrollTop}m.style.left=`${Math.round(_-B)}px`,m.style.top=`${Math.round(W-N)}px`,m.dataset.side=x;let q=parseFloat(getComputedStyle(m).borderTopLeftRadius)||12,U=Math.min(i1/2,Math.max(10,Math.min(q,u1/2)));m.style.setProperty("--lg-popover-pointer-x",`${Math.max(U,Math.min(i1-U,T-_))}px`)}function F(){V||(V=requestAnimationFrame(()=>{V=0,z()}))}let k,P,D=()=>typeof l.spring=="function"?l.spring():!!l.spring;function Y(M){let X=D();if(!k||P!==X){let m1=k?.value??0;k?.stop(),P=X,k=K1(m1,w=>{let A=m.dataset.side==="below"?-6:6;m.style.opacity=String(Math.max(0,Math.min(1,w))),m.style.transform=`translateY(${(A*(1-w)).toFixed(2)}px) scale(${(.9+.1*w).toFixed(4)})`},{response:X?.34:.26,dampingRatio:X?.72:1,precision:.002,onRest:w=>{if(w<.5)return Z();m.style.removeProperty("opacity"),m.style.removeProperty("transform")}})}m.hidden=!1,m.style.pointerEvents=M?"":"none",M?m.removeAttribute("inert"):m.setAttribute("inert",""),k.moving||k.set(k.value),k.to(M?1:0)}function Z(){k?.stop();for(let M of["opacity","transform","pointer-events"])m.style.removeProperty(M);m.removeAttribute("inert"),m.hidden=!0}function j(M){if(A8()){Z(),k=void 0,m.hidden=!M;return}Y(M)}function $({focus:M=!1}={}){h.aborted||(H||(H=!0,a.setAttribute("aria-expanded","true"),m.hidden=!1,z(),j(!0),l.onOpen?.()),M&&m.querySelector(V8)?.focus({preventScroll:!0}))}function t1({restoreFocus:M,reason:X="api"}={}){if(!H)return;let m1=m.contains(document.activeElement);H=!1,a.setAttribute("aria-expanded","false"),j(!1),(M??m1)&&a.focus({preventScroll:!0}),l.onClose?.(X)}function f(M){H?t1({reason:"trigger"}):$(M)}l.bindTrigger!==!1&&a.addEventListener("click",M=>f({focus:M.detail===0}),{signal:h});let E;document.addEventListener("pointerdown",M=>{!H||!(M.target instanceof Node)||m.contains(M.target)||a.contains(M.target)||(l.closeOnScroll||M.pointerType==="mouse"?t1({reason:"outside"}):E={id:M.pointerId,x:M.clientX,y:M.clientY})},{capture:!0,signal:h}),document.addEventListener("pointermove",M=>{E?.id===M.pointerId&&Math.hypot(M.clientX-E.x,M.clientY-E.y)>10&&(E=void 0)},{capture:!0,passive:!0,signal:h}),document.addEventListener("pointercancel",()=>{E=void 0},{capture:!0,signal:h}),document.addEventListener("pointerup",M=>{E?.id===M.pointerId&&(E=void 0,H&&t1({reason:"outside"}))},{capture:!0,signal:h}),addEventListener("scroll",M=>{E&&(E=void 0),l.closeOnScroll&&H&&!(M.target instanceof Node&&m.contains(M.target))&&t1({reason:"scroll"})},{passive:!0,capture:!0,signal:h}),document.addEventListener("keydown",M=>{if(!H||M.key!=="Escape")return;let X=m.contains(document.activeElement)||a===document.activeElement;t1({reason:"escape",restoreFocus:X})},{signal:h}),m.addEventListener("focusout",M=>{let X=M.relatedTarget;H&&X instanceof Node&&!m.contains(X)&&!a.contains(X)&&t1({reason:"outside",restoreFocus:!1})},{signal:h}),m.addEventListener("click",M=>{if(l.closeOnSelect===!1||!(M.target instanceof Element))return;let X=M.target.closest("button, a[href]");X&&m.contains(X)&&t1({reason:"selection",restoreFocus:M.detail===0})},{signal:h}),addEventListener("resize",F,{passive:!0,signal:h}),addEventListener("scroll",F,{passive:!0,capture:!0,signal:h});let O=new ResizeObserver(F);return O.observe(m),O.observe(a),{element:m,body:u,trigger:a,get open(){return H},show:$,hide:t1,toggle:f,position:z,setContent:y,destroy(){i.abort(),O.disconnect(),cancelAnimationFrame(V),k?.stop(),m.remove();for(let[M,X]of[["aria-controls",p.controls],["aria-expanded",p.expanded],["aria-haspopup",p.popup]])X===null?a.removeAttribute(M):a.setAttribute(M,X)}}}var y8="http://www.w3.org/2000/svg",k8=0;function y0(a,e){let l=document.createElementNS(y8,a);for(let[i,h]of Object.entries(e))l.setAttribute(i,String(h));return l}function U4(a,e){if(e){let l=Math.max(6,Math.min(48,a*.95));return{rim:l,scale:Math.ceil(l*1.05),bevel:!0}}return{rim:Math.max(6,a*.7),scale:Math.round(a*3),bevel:!1}}function Z8(a,e,l,i){let h=new Uint8ClampedArray(a*e*4),n=Math.max(4,Math.min(l,a/2,e/2)),{rim:o,scale:m,bevel:g}=U4(n,i),u=(b,z)=>Math.sign(b)*Math.max(0,Math.abs(b)-z),p=a/2-n,H=e/2-n,V=Math.max(0,Math.ceil(n-.5)),y=(b,z,F,k)=>{let P=(z*a+b)*4;h[P]=F,h[P+1]=k,h[P+2]=128,h[P+3]=255};for(let b=0;b<Math.ceil(e/2);b++){let z=b+.5-e/2,F=u(z,H),k=e-1-b;for(let P=0;P<Math.ceil(a/2);P++){if(P>V){let O=(b*a+V)*4,M=(k*a+V)*4;y(P,b,h[O],h[O+1]),y(a-1-P,b,h[O],h[O+1]),y(P,k,h[M],h[M+1]),y(a-1-P,k,h[M],h[M+1]);continue}let D=P+.5-a/2,Y=u(D,p),Z=Math.hypot(Y,F),j;if(g){let O=Math.min(o,Math.max(0,n-Z));j=O-o*(O/o)**4}else{let O=Math.min(1,Math.max(0,(Z-n+o)/o));j=-(1-Math.sqrt(1-O*O))*m/2}let $=j*255/m/(Z||1),t1=Y*$,f=F*$,E=O=>Math.min(255,Math.max(0,O));y(P,b,E(128+t1),E(128+f)),y(a-1-P,b,E(128-t1),E(128+f)),y(P,k,E(128+t1),E(128-f)),y(a-1-P,k,E(128-t1),E(128-f))}}return h}var k0=new Map,F8=24;function S8(a,e,l,i){let h=`${a}x${e}r${l}${i?"c":"t"}`,n=k0.get(h);if(n)return k0.delete(h),k0.set(h,n),n;let o=E8(a,e,l,i);return o&&(k0.set(h,o),k0.size>F8&&k0.delete(k0.keys().next().value)),o}function E8(a,e,l,i){let h=document.createElement("canvas");h.width=a,h.height=e;let n=h.getContext("2d");if(!n)return null;let o=n.createImageData(a,e);return o.data.set(Z8(a,e,l,i)),n.putImageData(o,0,0),h.toDataURL()}var F3="--lg-nav-refraction-filter",S3="--lg-nav-blur";function B8(){return navigator.userAgentData?.brands?.some(({brand:e})=>e==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function D8(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&B8())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function q8(a,e,l){let i=l??"[data-navbar-refract]",h=y0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),n=new Map,o=matchMedia("(prefers-reduced-transparency: reduce)"),m=new AbortController,g,u=0;function p(x){let T=`lg-navbar-refraction-${++k8}`,_=e==="copy"?"objectBoundingBox":"userSpaceOnUse",W=y0("filter",{id:T,filterUnits:_,primitiveUnits:_,"color-interpolation-filters":"sRGB"});h.append(W),i1.observe(x);let B={filter:W,version:0,width:0,height:0,radius:0,clear:!1};if(e==="copy"){B.copy=document.createElement("span"),B.copy.className="lg-navbar__refraction-copy",B.copy.setAttribute("aria-hidden","true");let N=document.createElement("span");N.className="lg-navbar__refraction-lens";let q=document.createElement("span");q.className="lg-navbar__refraction-frame",N.append(q),B.copy.append(N),x.prepend(B.copy),D(B.copy)}return B}let H=x=>!!x&&x!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(x);function V(x){for(let T=x;T;T=T.parentElement){let _=getComputedStyle(T).backgroundColor;if(H(_))return _}return"canvas"}function y(x){for(let T=x;T;T=T.parentElement){let _=getComputedStyle(T).position;if(_==="fixed")return!0;if(_==="sticky")return!1}return!1}function b(){return[...typeof i=="string"?document.querySelectorAll(i):i()].filter(T=>!a.contains(T)&&(l!==void 0||T.getAttribute("data-navbar-refract")==="scroll"||y(T)))}let z=x=>x.firstElementChild,F=x=>z(x).firstElementChild;function k(x){if(!x.copy||!x.version)return;let T=x.flipped&&x.twin?x.twin:x.filter;z(x.copy).style.filter=`url(#${T.id})`}let P=new Map;function D(x){let T=[];for(let _ of b()){let W=_.cloneNode(!0);W.removeAttribute("id");for(let B of W.querySelectorAll("[id]"))B.removeAttribute("id");W.inert=!0,H(getComputedStyle(_).backgroundColor)||(W.style.backgroundColor=V(_)),T.push([_,W])}F(x).replaceChildren(...T.map(([,_])=>_)),P.set(x,T)}function Y(){Z=0;for(let[x,T]of n){if(!T.copy)continue;let _=x.getBoundingClientRect();T.flipped=!T.flipped,k(T);for(let[W,B]of P.get(T.copy)??[]){let N=W.getBoundingClientRect(),q=B.style;q.setProperty("position","absolute","important"),q.setProperty("inset","auto","important"),q.setProperty("margin","0","important"),q.setProperty("box-sizing","border-box","important"),q.left="0",q.top="0",q.width=`${N.width}px`,q.height=`${N.height}px`;let U=N.left-_.left,J=N.top-_.top;q.translate=`${U}px ${J}px`;let a1=W.firstElementChild,o1=B.firstElementChild;if(a1&&o1){let v1=a1.getBoundingClientRect(),k1=o1.getBoundingClientRect();U+=v1.left-k1.left,J+=v1.top-k1.top,(U!==N.left-_.left||J!==N.top-_.top)&&(q.translate=`${U}px ${J}px`)}}}}let Z=0;function j(){Z||(Z=requestAnimationFrame(Y))}function $(){u=0;let x=g===void 0?!o.matches:g>0,T=g===100;for(let[_,W]of n){if(!x||W.copy&&!P.get(W.copy)?.length){_.style.removeProperty(F3),_.style.removeProperty(S3),W.copy&&z(W.copy).style.removeProperty("filter");continue}let B=_.getBoundingClientRect(),N=Math.round(B.width),q=Math.round(B.height);if(N<8||q<8)continue;let U=Math.round(Math.min(parseFloat(getComputedStyle(_).borderTopLeftRadius)||1/0,N/2,q/2));if(N!==W.width||q!==W.height||U!==W.radius||T!==W.clear){let J=S8(N,q,U,T);if(!J)continue;W.width=N,W.height=q,W.radius=U,W.clear=T;let a1=U4(U,T).scale;if(W.copy)e1(W,J,N,q,a1);else{let o1=Math.ceil(U*1.7);for(let[v1,k1]of Object.entries({x:-o1,y:-o1,width:N+2*o1,height:q+2*o1}))W.filter.setAttribute(v1,String(k1));W.filter.replaceChildren(y0("feImage",{href:J,x:0,y:0,width:N,height:q,preserveAspectRatio:"none",result:"rim"}),y0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:a1}))}}W.copy?k(W):_.style.setProperty(F3,`url(#${W.filter.id})`),_.style.setProperty(S3,"0px")}}function t1(x){if(x instanceof HTMLImageElement||x instanceof HTMLVideoElement||x instanceof HTMLCanvasElement||x instanceof SVGSVGElement||x instanceof HTMLIFrameElement)return!0;for(let T of x.childNodes)if(T.nodeType===Node.TEXT_NODE&&T.textContent?.trim())return!0;return getComputedStyle(x).backgroundImage!=="none"}let f=new Map;function E(x){let T=f.get(x);if(T===void 0){let _=new Image;new URL(x,location.href).origin!==location.origin&&(_.crossOrigin="anonymous"),_.src=x,f.set(x,_.decode().then(()=>{let W=document.createElement("canvas");W.width=W.height=8;let B=W.getContext("2d",{willReadFrequently:!0});if(!B)throw new Error("no canvas");B.drawImage(_,0,0,8,8);let N=B.getImageData(0,0,8,8).data,q=0,U=0,J=0,a1=0;for(let o1=0;o1<N.length;o1+=4){let v1=N[o1+3]/255;q+=N[o1]*v1,U+=N[o1+1]*v1,J+=N[o1+2]*v1,a1+=v1}f.set(x,a1?[q/a1,U/a1,J/a1]:null),A()}).catch(()=>{f.set(x,null)}));return}return T instanceof Promise?void 0:T}function O(x){return x instanceof HTMLImageElement?x.currentSrc||x.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(x).backgroundImage)?.[1]}function M(x){let T=x.getBoundingClientRect();if(!T.width||!T.height)return{busy:!1};let _=!1,W=0,B=0,N=0,q=0;for(let U of[.2,.5,.8])for(let J=0;J<7;J++){let a1=T.left+T.width*(J+.5)/7,o1=T.top+T.height*U;for(let v1 of document.elementsFromPoint(a1,o1)){if(a.contains(v1)||v1===document.documentElement||v1===document.body||!t1(v1))continue;_=!0;let k1=O(v1),Z1=k1?E(k1):void 0;Z1&&(W+=Z1[0],B+=Z1[1],N+=Z1[2],q++);break}}return q>=5?{busy:_,color:[W/q,B/q,N/q]}:{busy:_}}let X=(x,T,_)=>x.map(W=>Math.round(W+(T-W)*_)).join(" "),m1=0;function w(){m1=0;for(let x of n.keys()){let{busy:T,color:_}=M(x);if(x.classList.toggle("lg-navbar__glass--busy",T),_)x.style.setProperty("--lg-nav-rim",`rgb(${X(_,255,.45)} / .8)`),x.style.setProperty("--lg-nav-highlight",`rgb(${X(_,255,.7)} / .95)`),x.style.setProperty("--lg-nav-shadow",`rgb(${X(_,0,.35)} / .38)`);else for(let W of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])x.style.removeProperty(W)}}function A(){m1||(m1=requestAnimationFrame(w))}let G=!1;function K(){if(document.hidden){G=!0;return}u||(u=requestAnimationFrame($)),j(),A()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(u),cancelAnimationFrame(Z),cancelAnimationFrame(m1),(u||Z||m1)&&(G=!0),u=Z=m1=0):G&&(G=!1,K())},{signal:m.signal});async function e1(x,T,_,W,B){let N=new Image;N.src=T;try{await N.decode()}catch{return}if(x.width!==_||x.height!==W||!x.copy)return;let q=Math.min(_,W),U=q/_,J=q/W;for(let[o1,v1]of Object.entries({x:0,y:0,width:1,height:1}))x.filter.setAttribute(o1,String(v1));x.filter.replaceChildren(y0("feImage",{href:T,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),y0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${U} 0 0 0 ${(1-U)/2} 0 ${J} 0 0 ${(1-J)/2} 0 0 1 0 0 0 0 0 1 0`}),y0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:B/q})),x.filter.id=`${x.filter.id.replace(/-v\d+$/,"")}-v${++x.version}`,x.twin?.remove(),x.twin=x.filter.cloneNode(!0),x.twin.id=`${x.filter.id}-b`,x.filter.after(x.twin);let a1=()=>k(x);a1(),setTimeout(a1,60),setTimeout(a1,250)}let i1=new ResizeObserver(K);o.addEventListener("change",K,{signal:m.signal}),addEventListener("scroll",A,{capture:!0,passive:!0,signal:m.signal}),e==="copy"&&(addEventListener("scroll",Y,{capture:!0,passive:!0,signal:m.signal}),i1.observe(document.documentElement),addEventListener("resize",j,{passive:!0,signal:m.signal})),a.after(h);function u1(x,T){i1.unobserve(x),T.filter.remove(),T.twin?.remove(),x.style.removeProperty(F3),x.style.removeProperty(S3),x.classList.remove("lg-navbar__glass--busy");for(let _ of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])x.style.removeProperty(_);T.copy&&(P.delete(T.copy),T.copy.remove()),n.delete(x)}return{sync(x){for(let[T,_]of n)x.includes(T)||u1(T,_);for(let T of x)n.has(T)||n.set(T,p(T));K()},refreshSources(){for(let x of n.values())x.copy&&D(x.copy);K()},setTransparency(x){g=x,K()},destroy(){m.abort(),i1.disconnect(),cancelAnimationFrame(u),cancelAnimationFrame(Z),cancelAnimationFrame(m1);for(let[x,T]of n)u1(x,T);h.remove()}}}function T8(a){if(a.dataset.navbarKey!==void 0)return`key:${a.dataset.navbarKey}`;if(a.id)return`id:${a.id}`;let e=a.getAttribute("data-navbar-row");if(a.hasAttribute("data-navbar-section")&&e)return`row:${e}`;let l=a.getAttribute("href");if(l!==null)return`href:${l}`}function P8(a,e,l,i){let h=[...a].filter(o=>o.tagName===e.tagName),n=l(e);return h.find(o=>o===e)??(n===void 0?h.find(o=>l(o)===void 0&&i(o,e)):h.find(o=>l(o)===n))}function _8(a,e){if(!e||e==="none"||e==="auto"||e==="match-element"||!CSS.supports("view-transition-name",e))return;let l=["view-transition-name","view-transition-class"],i=l.map(n=>[a.style.getPropertyValue(n),a.style.getPropertyPriority(n)]);a.style.setProperty("view-transition-name",e),a.style.setProperty("view-transition-class","lg-navbar-live");let h=document.createElement("style");{let n=CSS.escape(e);h.textContent=`
      ::view-transition-group(${n}) { animation: none; }
      ::view-transition-image-pair(${n}) { isolation: auto; }
      ::view-transition-old(${n}) { display: none; }
      ::view-transition-new(${n}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(h)}return()=>{h.remove(),l.forEach((n,o)=>a.style.setProperty(n,...i[o]))}}var I8={distance:30,ratio:1.5,duration:0,delay:0},R8=["up","down","left","right"],G8=a=>a==="left"||a==="right"?"x":"y",j8={up:0,right:90,down:180,left:-90};function Z2(a,e){let l=new AbortController,{signal:i}=l,h=x8(i),n=new WeakMap;for(let t of[a,...a.querySelectorAll("*")])n.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let o=document.createElement("span");o.className="lg-navbar__lens",o.setAttribute("aria-hidden","true"),a.classList.add("lg-navbar"),a.prepend(o);let m=_8(a,e.viewTransitionName);m&&h.add(m);let g=D8(),u=g&&(g!=="copy"||e.refractionSources!==!1)?q8(a,g,e.refractionSources||void 0):void 0,p=v8(a,h,u),H=z8(()=>D0("badges")),V=e.position,y=!1,b,z,F=!1,k=-1/0,P=e.layout??"row",D=e.maxRows,Y=W4(e.overflow),Z=!1,j=new Set,$=new Map,t1=e.enabled??(()=>!0),f=()=>V==="left"||V==="right",E=t=>!e0.state?.replace||!!t.closest(`[${E3}]`),O=()=>[a,...a.querySelectorAll(k2)].filter(t=>t===a||E(t)),M=()=>[...O().flatMap(X1),...G1().flatMap(t=>X1(t.host))].filter(E),X=()=>M().filter(t=>f1(t)&&!y3(t)),m1=0,w=matchMedia("(prefers-reduced-motion: reduce)"),A=K1(0,t=>{o.style.translate=f()?`0 ${t}px`:`${t}px 0`,_&&k1()},{response:.38,dampingRatio:.78,onRest:T}),G,K=0,e1=()=>a.getBoundingClientRect().top+a.clientTop,i1=()=>K+(G===void 0?0:e1()-G),u1=t=>{o.style.top=`${t-i1()}px`},x=K1(0,t=>{u1(t),_&&k1()},{response:.38,dampingRatio:.9,onRest:T});function T(){!z?.dragging&&!A.moving&&!x.moving&&w1()}let _,W="inset(0 100% 0 0)",B=t=>t?getComputedStyle(t).color:"",N=t=>({label:B(t?.querySelector("[data-navbar-label]")),icon:B(t?.querySelector("[data-navbar-icon]"))}),q=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function U(){return M().filter(t=>f1(t)&&!R2(t))}function J(t,c){if(!c.getClientRects().length)return;let s=[c.style.translate,c.style.scale,t.style.scale];c.style.translate="none",c.style.scale="none",t.style.scale="none";let r=c.getBoundingClientRect(),v=t.getBoundingClientRect();[c.style.translate,c.style.scale,t.style.scale]=s;for(let C of[c,t])C.getAttribute("style")||C.removeAttribute("style");let d=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(r.left-v.left)/d-t.clientLeft,top:(r.top-v.top)/d-t.clientTop,width:r.width/d,height:r.height/d}}function a1(t,c,s,r){let v=t.map(C=>{let S=C===r1?void 0:C.querySelector("[data-navbar-label]")??void 0,I=C.querySelector("[data-navbar-icon]")??void 0;return{item:C,label:S,icon:I,labelPlace:S&&J(C,S),iconPlace:I&&J(C,I)}}),d=(C,S,I,c1)=>{if(!S)return;let L;return I&&(L=S.cloneNode(!0),L.removeAttribute("id"),L.querySelectorAll("[id]").forEach(h1=>h1.removeAttribute("id")),L.setAttribute("aria-hidden","true"),L.classList.add("lg-navbar__ink"),L.style.left=`${I.left}px`,L.style.top=`${I.top}px`,L.style.width=`${I.width}px`,L.style.height=`${I.height}px`,L.style.color=c1,L.style.clipPath=W,C.append(L)),{element:S,copy:L,painted:""}};return v.map(({item:C,label:S,icon:I,labelPlace:c1,iconPlace:L})=>({item:C,label:d(C,S,c1,c.label),icon:d(C,I,L,c.icon),base:r&&!q(C)?s:N(C)}))}function o1(){if(_||o.hidden)return;let t=U(),c=t.find(q),s=N(c),r=s;if(c){let v=c.hasAttribute("class");c.classList.add("lg-navbar__preview"),r=N(c),c.classList.remove("lg-navbar__preview"),v||c.removeAttribute("class")}_={tabs:a1(t,r,s,!!c),accent:r,unselected:s},a.classList.add("lg-navbar--inking")}function v1(t,c,s){if((s?Math.min(t.right,c.right)-Math.max(t.left,c.left):Math.min(t.bottom,c.bottom)-Math.max(t.top,c.top))<=0)return;let v=s?c.top:c.left,d=s?c.height:c.width;if(!d)return;let C=((s?t.top:t.left)-v)/d,S=((s?t.bottom:t.right)-v)/d,I=Math.max(0,Math.min(1,C)),c1=Math.max(0,Math.min(1,S));return c1>I?[I,c1]:void 0}function k1(){if(!_)return;if(o.hidden||a.classList.contains("lg-navbar--lens-away")){for(let r of _.tabs)Z1(r,void 0,void 0);return}let t=o.getBoundingClientRect(),c=f(),s=_.tabs.map(r=>({label:r.label?.element.getBoundingClientRect(),icon:r.icon?.element.getBoundingClientRect()}));_.tabs.forEach((r,v)=>{let d=s[v];Z1(r,d.label&&v1(t,d.label,c),d.icon&&v1(t,d.icon,c))})}function Z1(t,c,s){Y1(t.label,t.base.label,c),Y1(t.icon,t.base.icon,s)}function Y1(t,c,s){if(!t||(t.element.style.color!==c&&t.element.style.setProperty("color",c),!t.copy))return;let[r,v]=s??[0,0],d=S=>`${(S*100).toFixed(2)}%`,C=v<=r?W:f()?`inset(${d(r)} 0 ${d(1-v)} 0)`:`inset(0 ${d(1-v)} 0 ${d(r)})`;C!==t.painted&&(t.painted=C,t.copy.style.clipPath=C)}function R1(t,...c){if(t instanceof HTMLElement||t instanceof SVGElement){for(let s of c)t.style.removeProperty(s);t.getAttribute("style")===""&&t.removeAttribute("style")}}function _0(){if(!_)return;let t=U(),c=_.tabs.filter(r=>t.includes(r.item));for(let r of _.tabs)c.includes(r)||I0(r);let s=t.filter(r=>!c.some(v=>v.item===r));_.tabs=[...c,...a1(s,_.accent,_.unselected,!0)],k1()}function I0(t){for(let c of[t.label,t.icon])c&&(R1(c.element,"color"),c.copy?.remove())}function w1(){if(_){for(let t of _.tabs)I0(t);_=void 0,a.classList.remove("lg-navbar--inking")}}let t0,a0=[];function B1(t){let c=a.getBoundingClientRect(),s=t.getBoundingClientRect(),r=n0.get(t),v=r?.spring.value??0;return{left:s.left-c.left-a.clientLeft+a.scrollLeft-(r?.dx??0)*v,top:s.top-c.top-a.clientTop+a.scrollTop-(r?.dy??0)*v,width:s.width,height:s.height}}function z0(t){let c=B1(t);return f()?{start:c.top,size:c.height}:{start:c.left,size:c.width}}function E0(t,c,s=!1){let r=B1(t),v=f()?r.width:c??r.width,d=f()?c??r.height:r.height;o.style.width=`${v}px`,o.style.height=`${d}px`,o.style.left=f()?`${r.left}px`:"0";let C=(f()?0:r.top)+i1();s&&!o.hidden?(Math.abs(x.target-C)>.05&&x.to(C),u1(x.value)):x.set(C),m1=f()?d:v,o.hidden=!1}function M7(){for(let t of M()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let c=t.querySelector("[data-navbar-label]")?.textContent?.trim();c&&(t.setAttribute("aria-label",c),j.add(t))}}let b0=new Map,G1=()=>[...b0.values()],E1=t=>t&&G1().find(c=>c.button===t||c.host.contains(t)),R2=t=>!!(E1(t)?.host.matches(".lg-navbar__overflow--menu")&&E1(t)?.host.contains(t)),c0=t=>E1(t)?.button===t,G2=()=>G1().find(t=>t.popover.open),r2=()=>G1().forEach(t=>t.popover.hide()),R0=t=>{let c=w0(t);return h0(c===a?t:c)??1},w0=t=>D1.get(t)??t.parentElement??a,D1=new Map,j2=new Map,N2=new Map,G0=new WeakMap,n2=[];function f7(t){let c=b0.get(t);if(c)return c;let s=Y??{},r=s.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let Q of["data-navbar-action","data-navbar-generated"])v.setAttribute(Q,"");v.setAttribute("data-navbar-overflow","never");let d=s.trigger==="dots",C=s.icon?s.icon.cloneNode(!0):B3(d?w8:b8);(d||s.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",s.label??"More")),C.setAttribute("data-navbar-icon",""),C.setAttribute("aria-hidden","true");let S=document.createElement("span");S.setAttribute("data-navbar-label",""),S.textContent=s.label??"More";let I=document.createElement("span");I.className="lg-navbar__badge",I.dataset.kind="dot",I.setAttribute("aria-hidden","true"),I.hidden=!0,v.append(C,S,I);let c1=document.createElement("div");c1.className=`lg-navbar__overflow lg-navbar__overflow--${r}`,r==="expand"&&c1.classList.add(`lg-navbar__overflow--${s.surface??"shared"}`);let L=K4(v,c1,{container:a,label:s.label??"More",className:`lg-navbar__popover lg-navbar__popover--${r}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:r==="expand"?12:10,...s.boundary?{boundary:s.boundary}:{},spring:()=>D0("popovers"),get closeOnScroll(){return Y?.closeOnScroll??!1},onOpen:()=>M1(),onClose:()=>M1()}),h1={button:v,dot:I,host:c1,popover:L};return b0.set(t,h1),h1}function O2(t){for(let[c,s]of b0)if(!(t!==void 0&&t!==c)){for(let r of X1(s.host))W2(r);b0.delete(c),s.popover.destroy(),g0(s.button),s.button.remove()}}function m2(){let t=c=>{let s=new Set(X1(c).filter(r=>!c0(r)&&E(r)));return[...c.childNodes].flatMap(r=>{let v=N2.get(r);return v&&E(v)?[v]:s.has(r)?[r]:c===a&&r instanceof HTMLElement&&r.hasAttribute("data-navbar-section")?t(r):[]})};return t(a)}function W2(t){let c=j2.get(t);c?.parentNode?c.replaceWith(t):(D1.get(t)??a).append(t),c&&N2.delete(c),j2.delete(t),D1.delete(t)}function l4(){for(let t of G1())for(let c of X1(t.host))W2(c)}function K2(t){let c=getComputedStyle(t),s=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,V1.value)):1,r=0;for(let d of t.children){if(d.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let C=d.getBoundingClientRect().width/s;r=Math.max(r,C,d instanceof HTMLElement?d.scrollWidth:0)}let v=r+I1(c.paddingLeft)+I1(c.paddingRight)+I1(c.borderLeftWidth)+I1(c.borderRightWidth);return Math.ceil(Math.max(I1(c.minWidth),v)*100)/100}let Y2=t=>[a.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function h4(t){if(!C7(t))return 0;let c=G0.get(t),s=c&&c.key===Y2(t)?c.width:void 0;if(t.parentElement&&!E1(t)?.host.contains(t)){if(Z)return s??K2(t);let r=K2(t);return G0.set(t,{key:Y2(t),width:r}),r}return s}function C7(t){return t.hidden||!D1.has(t)&&t.closest("[hidden]")||D1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:E1(t)?.host.contains(t)||t.getClientRects().length>0}function x7(){if(V==="top"||V==="bottom"){let s=getComputedStyle(a),r=I1(s.getPropertyValue("--lg-nav-offset"))||12;return L7(s.position).clientWidth-2*r}let t=a.parentElement;if(!t)return 1/0;let c=getComputedStyle(t);return t.clientWidth-I1(c.paddingLeft)-I1(c.paddingRight)}function L7(t){if(t!=="fixed")return a.offsetParent??document.documentElement;for(let c=a.parentElement;c&&c!==document.body;c=c.parentElement){let s=getComputedStyle(c);if(s.transform!=="none"||s.filter!=="none"||s.backdropFilter!=="none"||/paint|layout|strict|content/.test(s.contain)||s.containerType!=="normal")return c}return document.documentElement}let U2=t=>{let c=getComputedStyle(t);return{pad:I1(c.paddingLeft)+I1(c.paddingRight)+I1(c.borderLeftWidth)+I1(c.borderRightWidth),gap:I1(c.columnGap)}};function J2(t,c,s,r,v,d=!1){if(v)return t.length?[t]:[];let C=[],S=[],I=r,c1=t[0]?.row;for(let L of t){let h1=(S.length?s:0)+L.width,Q=S.length>0&&L.row!==void 0&&L.row!==c1;S.length&&(Q||!d&&I+h1>c+.5)&&(C.push(S),S=[],I=r),L.row!==void 0&&(c1=L.row),I+=(S.length?s:0)+L.width,S.push(L)}return S.length&&C.push(S),C}let Q2=(t,c,s)=>s+t.reduce((r,v)=>r+v.width,0)+c*Math.max(0,t.length-1),j0=()=>!f()&&P!=="row",X2=()=>Y?.style==="scroll"&&!j0(),H7=()=>!f()&&Y!==void 0&&Y.style!=="scroll",A7=()=>O().length>1,v2=new Set,B0=[],j1=[];function i4(){for(let t of v2)t.style.removeProperty("order");v2=new Set,B0.splice(0).forEach(t=>t.remove());for(let t of j1.filter(c=>c.parentElement===a))t.remove(),j1.splice(j1.indexOf(t),1);a.style.removeProperty("--_lg-rows-width"),a.style.removeProperty("--_lg-equal-width")}let $2=new Set;function o4(){for(let t of $2)t.style.removeProperty("--_lg-section-equal-width");$2.clear()}function V7(){if(a.classList.toggle("lg-navbar--scroll-overflow",X2()),e0.state)return;let t=j0(),c=t&&P==="rows"&&U0().some(s1=>h0(s1)!==void 0),s=A7(),r=c&&!s,v=H7(),d=v&&c,C=v&&t&&P==="rows"&&Y?.perRow===!0;a.classList.toggle("lg-navbar--multirow",t),a.classList.toggle("lg-navbar--wrap",t&&P==="wrap"),a.classList.toggle("lg-navbar--split",r),c8(),o4();let S=[...v0.keys()].filter(s1=>s1.classList.contains("lg-navbar__collapse-hidden"));S.forEach(s1=>s1.classList.remove("lg-navbar__collapse-hidden"));let I=m2(),c1=I.map(h4);c1.some(s1=>s1===void 0)&&(l4(),I=m2(),c1=I.map(h4));let L=c1.map(s1=>s1??0),h1=a.classList.contains("lg-navbar--equal")||m0,Q=h1?Math.max(0,...L):0;h1&&t?(L=L.map(s1=>s1?Q:0),a.style.setProperty("--_lg-equal-width",`${Q}px`)):a.style.removeProperty("--_lg-equal-width");let R=new Map(I.map((s1,p1)=>[s1,L[p1]??0])),l1=I.filter(s1=>(R.get(s1)??0)>0),g1=C?[...new Set(l1.map(R0))].sort((s1,p1)=>s1-p1):v?[0]:[];for(let s1 of b0.keys())g1.includes(s1)||O2(s1);let n1=x7(),d1=U2(a),U1=v?D??(t?1/0:1):1/0;function C1(s1){return c?R0(s1):t?h0(w0(s1)===a?s1:w0(s1)):void 0}function o0(s1,p1,T1,V0=0,$0=0){let J1=[],p0=new Map;for(let x1 of s1){let F1=w0(x1),P1=R.get(x1)??0;if(F1===a)J1.push({element:x1,width:P1,row:C1(x1)});else{let _1=p0.get(F1)??[];_1.push(P1),p0.set(F1,_1)}}let V2=s1.at(-1),y2=C?$0:r1?J0():V2&&C1(V2);p1&&T1===a?J1.push({element:p1.button,width:V0,row:y2}):p1&&T1&&p0.set(T1,[...p0.get(T1)??[],V0]);let l0=new Map;for(let x1 of O().slice(1)){let F1=p0.get(x1);if(!F1?.length)continue;let P1=U2(x1),_1=P1.pad+P1.gap*(F1.length-1),Q1=x1.hasAttribute("data-navbar-equal")&&!f(),W1=Q1?Math.max(...F1):0;Q1&&l0.set(x1,{count:F1.length,overhead:_1,natural:W1}),J1.push({element:x1,width:_1+(Q1?W1*F1.length:F1.reduce((b1,O1)=>b1+O1,0)),row:c?h0(x1)??1:t?h0(x1):void 0})}let t2=new Map;for(let x1 of J1){let F1=x1.row??1;t2.set(F1,[...t2.get(F1)??[],x1])}for(let x1 of t2.values()){let P1=d1.pad+d1.gap*Math.max(0,x1.length-1),_1=0;for(let W1 of x1){let b1=l0.get(W1.element);b1?(P1+=b1.overhead,_1+=b1.natural*b1.count):P1+=W1.width}let Q1=_1?Math.min(1,Math.max(0,(n1-P1)/_1)):1;for(let W1 of x1){let b1=l0.get(W1.element);if(!b1)continue;let O1=Math.max(1,b1.natural*Q1);W1.width=b1.overhead+b1.count*O1,W1.equalItemWidth=O1}}return J1.sort((x1,F1)=>(x1.row??1)-(F1.row??1))}let o8=s1=>{let p1=J2(s1,n1,d1.gap,d1.pad,!t,d);return p1.length<=U1&&p1.every(T1=>Q2(T1,d1.gap,d1.pad)<=n1+.5)},V3=[],H2=[];v||H2.push(...o0(l1));for(let s1 of g1){let p1=f7(s1),T1=C?l1.filter(b1=>R0(b1)===s1):l1,V0=T1.at(-1)?w0(T1.at(-1)):a;p1.button.parentElement!==V0&&!p1.button.parentElement?.isConnected&&V0.append(p1.button),C&&V0===a?p1.button.dataset.navbarRow=String(s1):delete p1.button.dataset.navbarRow;let $0=Math.max(Z7(p1),Q),J1=T1.filter(b1=>b1.getAttribute("data-navbar-overflow")!=="never"),p0=z1&&c&&!C?[...J1].sort((b1,O1)=>Number(H0(b1))-Number(H0(O1))):J1,V2=y7(C?Y?.rowLimits?.[s1]??Y?.maxVisible:Y?.maxVisible),y2=new Map,l0=new Set(p0.filter(b1=>{let O1=w0(b1),a2=y2.get(O1)??0;return a2>=k7(O1)?!1:(y2.set(O1,a2+1),!0)}).slice(0,V2)),t2=new Set(T1.filter(b1=>!J1.includes(b1))),x1=()=>T1.filter(b1=>t2.has(b1)||l0.has(b1)),F1=r1?.parentElement??void 0,P1=!C&&F1?F1:V0,_1,Q1;for(;Q1=l0.size<J1.length,_1=o0(x1(),Q1?p1:void 0,P1,$0,s1),!o8(_1);){!Q1&&l0.size&&(_1=o0(x1(),p1,P1,$0,s1));let O1=J2(_1,n1,d1.gap,d1.pad,!t,d).find(c2=>Q2(c2,d1.gap,d1.pad)>n1+.5)?.[0]?.row,a2=p0.findLast(c2=>l0.has(c2)&&(O1===void 0||C1(c2)===O1));if(!a2)break;l0.delete(a2)}let W1=J1.filter(b1=>!l0.has(b1));H2.push(...o0(x1(),Q1?p1:void 0,P1,$0,s1)),V3.push(Q1?{entry:p1,away:W1,host:P1}:{entry:p1,away:W1})}for(let[s1]of D1)V3.find(({away:T1})=>T1.includes(s1))?.entry.host.contains(s1)||W2(s1);S.forEach(s1=>s1.classList.add("lg-navbar__collapse-hidden"));for(let s1 of V3)F7(s1.entry,s1.away,s1.host);let A2=I.filter(s1=>D1.has(s1));(A2.length!==n2.length||A2.some((s1,p1)=>n2[p1]!==s1))&&(n2=A2,e.onOverflowChange?.([...A2]));for(let{element:s1,equalItemWidth:p1}of H2)p1!==void 0&&($2.add(s1),s1.style.setProperty("--_lg-section-equal-width",`${p1}px`));let r8=H2.filter(({element:s1,row:p1})=>!(V1.value===0&&s0(s1,p1)));t?S7(J2(r8,n1,d1.gap,d1.pad,!1,d),d1,r):i4(),L0()}function y7(t){return D3(t,window.innerWidth)}function k7(t){return t===a?1/0:L8(t.dataset.navbarMaxVisible,window.innerWidth)}function Z7({button:t}){let c=t.hidden;t.hidden=!1;let s=G0.get(t),r=Y2(t),v=Z&&s?.key===r?s.width:K2(t);return Z||G0.set(t,{key:r,width:v}),t.hidden=c,v}function F7(t,c,s){let r=document.activeElement,{button:v,host:d,popover:C}=t;for(let[S,I]of c.entries()){if(!d.contains(I)){q0(I);let c1=document.createComment("navbar overflow");D1.set(I,w0(I)),I.before(c1),j2.set(I,c1),N2.set(c1,I)}d.children[S]!==I&&d.insertBefore(I,d.children[S]??null)}v.hidden=!s,s&&(v.parentElement!==s||v.nextElementSibling)&&s.append(v),(!s||y1&&s0(s))&&C.open&&C.hide(),r instanceof HTMLElement&&r!==document.activeElement&&r.isConnected&&d.contains(r)&&(C.open?r:v).focus({preventScroll:!0}),t.dot.hidden=!c.some(S=>H.entries.has(S))}function S7(t,c,s){let r=Math.max(0,...t.map(d=>Q2(d,c.gap,c.pad)));a.style.setProperty("--_lg-rows-width",`${Math.ceil(r+1)}px`);let v=new Set;t.forEach((d,C)=>{for(let S of d)v.add(S.element),S.element.style.order!==String(C*2)&&(S.element.style.order=String(C*2))});for(let d of v2)v.has(d)||d.style.removeProperty("order");for(v2=v;B0.length<t.length-1;){let d=document.createElement("span");d.className="lg-navbar__break",d.setAttribute("aria-hidden","true"),a.append(d),B0.push(d)}B0.splice(Math.max(0,t.length-1)).forEach(d=>d.remove()),B0.forEach((d,C)=>{d.style.order=String(C*2+1)}),b2=t,L0(),A4(s?t:[],c.pad/2)}function t3(t,c,s){let r=j1.filter(v=>v.parentElement===c);for(;r.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),c.insertBefore(v,c===a?o.nextSibling:c.firstChild),j1.push(v),r.push(v)}for(let v of r.splice(t.length))v.remove(),j1.splice(j1.indexOf(v),1);t.forEach((v,d)=>{let C=r[d];if(!C)return;let S=v.map(Q=>c===a?B1(Q):{left:Q.offsetLeft,top:Q.offsetTop,width:Q.offsetWidth,height:Q.offsetHeight}),I=Math.min(...S.map(Q=>Q.left))-s,c1=Math.min(...S.map(Q=>Q.top))-s,L=Math.max(...S.map(Q=>Q.left+Q.width))+s,h1=Math.max(...S.map(Q=>Q.top+Q.height))+s;Object.assign(C.style,{left:`${I}px`,top:`${c1}px`,width:`${L-I}px`,height:`${h1-c1}px`})})}function E7(t){let c=X1(a).filter(f1),s=t&&c.length>0&&!a.classList.contains("lg-navbar--multirow");a.classList.toggle("lg-navbar--mixed",s);for(let r of X1(a))r.removeAttribute("data-lg-navbar-run");if(!s){if(!a.classList.contains("lg-navbar--split"))for(let r of j1.filter(v=>v.parentElement===a))r.remove(),j1.splice(j1.indexOf(r),1);return}c[0]?.setAttribute("data-lg-navbar-run",c.length===1?"only":"start"),c.length>1&&c[c.length-1]?.setAttribute("data-lg-navbar-run","end"),t3([c],a,4)}function B7({focus:t=!1,row:c}={}){let s=c===void 0?G1().findLast(({button:r})=>f1(r)):b0.get(c);s&&a3(s,t)}function a3(t,c=!1){if(f1(t.button)){for(let s of G1())s!==t&&s.popover.hide();t.popover.show({focus:c})}}let c3={reflow:!1,popovers:!1,tap:!1,badges:!1},r4=!1,D0=t=>c3[t]&&!w.matches;function n4(t){let c=t===!0,s=typeof t=="object"?t:{};c3={reflow:c||!!s.reflow,popovers:c||!!s.popovers,tap:c||!!s.tap,badges:c||!!s.badges},a.classList.toggle("lg-navbar--anim-tap",c3.tap)}let n0=new Map,D7=()=>r4&&D0("reflow")&&!z?.dragging&&!a.classList.contains("lg-navbar--compacting")&&t1();function e3(){let t=new Map;for(let c of M())!E1(c)?.host.contains(c)&&f1(c)&&t.set(c,c.getBoundingClientRect());return t}function s3(t){for(let c of M()){if(E1(c)?.host.contains(c)||!f1(c))continue;let s=c.getBoundingClientRect(),r=n0.get(c),v=r?.spring.value??0,d=s.left-(r?r.dx*v:0),C=s.top-(r?r.dy*v:0),S=t.get(c),I=S?S.left-d:0,c1=S?S.top-C:10;if(S&&Math.abs(I)<.5&&Math.abs(c1)<.5)continue;let L=r??{dx:0,dy:0,entering:!S,translate:c.style.translate,opacity:c.style.opacity,spring:K1(0,h1=>{let Q=n0.get(c);Q&&(c.style.translate=`${(Q.dx*h1).toFixed(2)}px ${(Q.dy*h1).toFixed(2)}px`,Q.entering&&(c.style.opacity=String(Math.min(1,Math.max(0,1-h1)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>q0(c)})};L.dx=I,L.dy=c1,n0.set(c,L),L.spring.set(1),L.spring.to(0)}}let N0=new Map;function m4(t,c){if(!c||w.matches||!t1())return;O0(t);let s=t.cloneNode(!0);for(let I of[s,...s.querySelectorAll("[id]")])I.removeAttribute("id");for(let{name:I}of[...s.attributes])(I.startsWith("data-")||I==="aria-current")&&s.removeAttribute(I);let{left:r,top:v}=a.getBoundingClientRect(),d=getComputedStyle(t);Object.assign(s.style,{position:"absolute",left:`${c.left-r-a.clientLeft}px`,top:`${c.top-v-a.clientTop}px`,width:`${c.width}px`,height:`${c.height}px`,boxSizing:"border-box",color:d.color,pointerEvents:"none",order:"",translate:"none",display:d.display,justifyItems:d.justifyItems,alignContent:d.alignContent,gap:d.gap,padding:d.padding,background:"transparent",border:"0",font:d.font}),s.inert=!0,s.setAttribute("aria-hidden","true"),s.setAttribute("data-navbar-generated","");let C=document.createElement("span");C.style.display="contents",C.append(s),a.append(C);let S=K1(1,I=>{s.style.opacity=String(I),s.style.translate=`0 ${(1-I)*8}px`},{precision:.002,onRest:()=>O0(t)});N0.set(t,{overlay:C,motion:S}),S.to(0)}function O0(t){let c=N0.get(t);c&&(c.motion.stop(),c.overlay.remove(),N0.delete(t))}function q0(t){let c=n0.get(t);c&&(c.spring.stop(),t.style.translate=c.translate,t.style.opacity=c.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),n0.delete(t))}function q7(t){if(!M().includes(t))throw new Error("The button does not belong to this navbar.")}let l3=new WeakSet;function T7(t,c){if(q7(t),l3.add(t),t.hidden===c)return;c||O0(t);let s=!w.matches&&t1()&&!z?.dragging&&!V1.moving?e3():void 0;c&&(m4(t,s?.get(t)),t.contains(document.activeElement)&&M().find(v=>v!==t&&a.contains(v)&&f1(v))?.focus({preventScroll:!0}),$.get(t)?.hide(),q0(t)),t.hidden=c,i0(!1),s&&s3(s)}let h3=!1;function P7(t,c={}){let{key:s,animate:r=!0}=c;if(i.aborted||t===a||a.contains(t))return;e0.hide(!1);let v=document.activeElement,d=r&&!w.matches&&t1()?e3():void 0,C=v instanceof HTMLElement&&a.contains(v);r2(),l4(),w1(),h3=!0;try{_7(t,s,d),c.layout!==void 0&&(P=c.layout),c.maxRows!==void 0&&(D=c.maxRows??void 0),c.collapsible!==void 0&&s8(c.collapsible)}finally{h3=!1}i0(!d),d&&s3(d),C&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:w3()??r1??G1().at(-1)?.button)?.focus({preventScroll:!0})}function _7(t,c,s){let r=new Set(M().filter(R=>R!==r1&&!c0(R)));for(let R of r)q0(R);let v=O().slice(1),d=t.ownerDocument!==document||!t.isConnected,C=R=>c?.(R)??T8(R),S=(R,l1)=>P8(R,l1,C,h1);function I(R,l1,g1){if(R!==l1){for(let{name:n1}of[...R.attributes])!g1.has(n1)&&!l1.hasAttribute(n1)&&R.removeAttribute(n1);for(let{name:n1,value:d1}of l1.attributes)!g1.has(n1)&&R.getAttribute(n1)!==d1&&R.setAttribute(n1,d1)}}let c1=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],L="lg-navbar__glass--busy",h1=(R,l1)=>{let g1=R.cloneNode(!0);if(g1.style.removeProperty("order"),g1.removeAttribute("data-lg-navbar-run"),g1.getAttribute("style")===""&&g1.removeAttribute("style"),R instanceof HTMLButtonElement||R instanceof HTMLAnchorElement){j.has(R)&&g1.removeAttribute("aria-label");for(let n1 of g1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))n1.remove()}if(R.hasAttribute("data-navbar-section")){g1.classList.remove(L),!g1.className&&!l1.hasAttribute("class")&&g1.removeAttribute("class");for(let n1 of c1)l1.style.getPropertyValue(n1)||g1.style.removeProperty(n1);return g1.getAttribute("style")||g1.removeAttribute("style"),g1.cloneNode(!1).isEqualNode(l1.cloneNode(!1))}return g1.isEqualNode(l1)};function Q(R){let l1=S(r,R);if(!l1){let C1=d?R:R.cloneNode(!0);return C1.getAttribute("data-navbar-hidden")==="false"&&(C1.hidden=!1),C1}r.delete(l1),g0(l1),j.delete(l1)&&l1.removeAttribute("aria-label");let g1=H.entries.get(l1),n1=new Set(["data-lg-navbar-run"]);g1&&n1.add("aria-describedby"),$.has(l1)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(C1=>n1.add(C1));let d1=R.getAttribute("data-navbar-hidden");(R.hidden||d1==="false")&&l3.delete(l1),l3.has(l1)&&n1.add("hidden"),I(l1,R,n1),d1==="false"&&(l1.hidden=!1);let U1=Array.from(l1.childNodes).filter(C1=>C1!==g1?.badge&&C1!==g1?.text);if(U1.length!==R.childNodes.length||U1.some((C1,o0)=>!C1.isEqualNode(R.childNodes[o0]))){for(let C1 of U1)C1.parentNode?.removeChild(C1);l1.prepend(...Array.from(R.childNodes,C1=>C1.cloneNode(!0)))}return G0.delete(l1),l1}for(let R of t.querySelectorAll(`${k2}, ${Y4}`)){if(!R.hasAttribute("data-navbar-section")){a.append(Q(R));continue}let l1=S(v,R),g1=l1??(d?R:R.cloneNode(!1));if(l1){v.splice(v.indexOf(l1),1),g0(l1);let d1=l1.classList.contains(L),U1=c1.map(C1=>[C1,l1.style.getPropertyValue(C1)]);I(l1,R,new Set),d1&&l1.classList.add(L);for(let[C1,o0]of U1)o0&&!l1.style.getPropertyValue(C1)&&l1.style.setProperty(C1,o0)}let n1=g1===R?null:g1.querySelector(":scope > [data-navbar-generated]");for(let d1 of X1(R)){let U1=Q(d1);g1!==R?g1.insertBefore(U1,n1):U1!==d1&&d1.replaceWith(U1)}a.append(g1)}for(let R of r){m4(R,s?.get(R)),$.get(R)?.destroy();let l1=H.entries.get(R);l1&&(l1.badge.remove(),l1.text.remove(),l1.describedBy===null?R.removeAttribute("aria-describedby"):R.setAttribute("aria-describedby",l1.describedBy),H.forget(R)),j.delete(R)&&R.removeAttribute("aria-label"),g0(R),R.remove(),D1.delete(R),f0.get(R)?.stop(),f0.delete(R),A0.get(R)?.stop(),A0.delete(R)}v.forEach(R=>{g0(R),R.remove()})}let g2=!1;function M1(t=!1){if(h3||i.aborted||g2)return;let c=D7()&&!V1.moving?e3():void 0;i0(c?!1:t),c&&s3(c)}function i0(t){if(!(i.aborted||g2)){g2=!0;try{I7(t)}finally{g2=!1}}}function I7(t){_&&!A.moving&&!x.moving&&!z?.dragging&&w1();let c=t1();a.classList.toggle("lg-navbar--enabled",c),M7();let s=O().slice(1);a.classList.toggle("lg-navbar--sectioned",s.length>0),Z&&a.classList.contains("lg-navbar--compacting")||V7(),E7(s.length>0);let r=a.classList.contains("lg-navbar--split"),v=s.length?s:r?j1.filter(c1=>c1.parentElement===a):[a],d=G2();if(d&&(d.host.classList.contains("lg-navbar__overflow--individual")&&t3(X1(d.host).map(c1=>[c1]),d.host,0),d.host.classList.contains("lg-navbar__overflow--shared")?v.push(d.host):d.host.classList.contains("lg-navbar__overflow--individual")&&v.push(...j1.filter(c1=>c1.parentElement===d.host))),u?.sync(c?v:[]),J7(),a.classList.toggle("lg-navbar--free",v4()),p.update(),H4())return;let C=w3();if(!C){o.hidden=!0,A.stop(),x.stop(),w1();return}E0(C,void 0,!t&&c);let{start:S}=z0(C),I=t0&&performance.now()-t0.at<600?t0.value:void 0;t0=void 0,t||!c?(z?.dragging||w1(),A.set(S)):((Math.abs(A.value-S)>.5||A.moving||x.moving)&&o1(),(Math.abs(A.target-S)>.05||!A.moving&&Math.abs(A.value-S)>.05||I!==void 0)&&A.to(S,I))}function v4(){return f()||y?!1:a.classList.contains("lg-navbar--multirow")||G1().some(({button:t})=>!t.hidden)||$.size>0}function W0(t){let c=t.target instanceof Element?t.target.closest("button, a[href]"):null;return c&&M().includes(c)&&f1(c)?c:null}function M0(t){let c=a.getBoundingClientRect();return{x:t.clientX-c.left-a.clientLeft,y:t.clientY-c.top-a.clientTop}}function g4(t){let c=M0(t);return f()?c.y:c.x}function u2(t){return t.parentElement?X1(t.parentElement):[]}function u4(t){if(t.length===0)return;let c=t[0].parentElement,s=u2(t[0]).filter(d=>!c0(d));if(!c||t.length!==s.length||new Set(t).size!==t.length||t.some(d=>!s.includes(d)||!M().includes(d)))throw new Error("Pass every button in one navbar section exactly once.");let r=document.activeElement;s.map(d=>{let C=document.createComment("navbar reorder");return d.before(C),C}).forEach((d,C)=>d.replaceWith(t[C])),(r instanceof HTMLButtonElement||r instanceof HTMLAnchorElement)&&t.includes(r)&&r.focus({preventScroll:!0}),e.onReorder?.([...t],c),M1(!0)}function p4(t,c){if(t===c)return;let s=u2(t).filter(v=>!c0(v)),r=s.indexOf(c);r<0||(s.splice(s.indexOf(t),1),s.splice(r,0,t),u4(s))}let f0=new Map;function R7(t){let c=f0.get(t);return c||(c=K1(0,s=>{Math.abs(s)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",s.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),f0.set(t,c)),c}function p2(){for(let t of f0.values())t.to(0)}let d2=new Map;function G7(t){if(!D0("tap"))return;let c=t.querySelector("[data-navbar-icon]");if(!c)return;let s=d2.get(c);s||(s=K1(0,r=>{Math.abs(r)<.001?c.style.removeProperty("--_lg-bounce"):c.style.setProperty("--_lg-bounce",r.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),d2.set(c,s)),s.set(1),s.to(0)}function i3(t){t.getAttribute("aria-current")!=="page"&&G7(t);for(let c of a.querySelectorAll('[aria-current="page"]'))c.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function j7(t){e.autoSelect!==!1&&i3(t),e.onSelect?.(t)}function d4(t,{keyboard:c=!1,swipe:s=!1,keepOpen:r=!1}={}){if(t===r1){y4();return}let v=E1(t);if(v?.button===t){!r&&v.popover.open?v.popover.hide({reason:"trigger"}):a3(v,c);return}let d=e0.state;if(d?.back&&t===d.back){let{onBack:I}=d;e0.hide(c),I?.();return}let C=$.get(t);if(C){r?C.show():C.toggle({focus:c});return}let S=v?.host.contains(t);y3(t)?e.onAction?.(t):s&&t instanceof HTMLAnchorElement?t.click():j7(t),S&&v?.popover.hide({reason:"selection",restoreFocus:c})}function z4(t,c){let s=t.map(({start:r,size:v})=>r+v/2);if(c<=s[0])return t[0].size;for(let r=1;r<t.length;r++)if(c<=s[r]){let v=(c-s[r-1])/(s[r]-s[r-1]||1);return t[r-1].size+(t[r].size-t[r-1].size)*v}return t[t.length-1].size}function N7(t){if(t.length<2)return 0;let c=t[0],s=t[t.length-1],r=(s.time-c.time)/1e3;return r>0?(s.position-c.position)/r:0}function K0(){return z?.draggedItem?u2(z.draggedItem).filter(t=>f1(t)&&!c0(t)):M().filter(t=>f1(t)&&(k3(t)||t===r1))}function b4(t,c){return t.reduce((s,r)=>{let{start:v,size:d}=z0(r);if(!s)return r;let C=z0(s);return Math.abs(v+d/2-c)<Math.abs(C.start+C.size/2-c)?r:s},void 0)}function w4(t,c){let s,r=1/0;for(let v of t){let d=B1(v),C=Math.max(d.left-c.x,0,c.x-d.left-d.width),S=Math.max(d.top-c.y,0,c.y-d.top-d.height),I=C*C+S*S*1.4;I<r&&(s=v,r=I)}return s}let O7=(t,c)=>{let s=B1(t);return f()?c.y>=s.top&&c.y<=s.top+s.height:c.x>=s.left&&c.x<=s.left+s.width},C0=(t,c,s)=>{let r=B1(t);return c.x>=r.left-s&&c.x<=r.left+r.width+s&&c.y>=r.top-s&&c.y<=r.top+r.height+s};function W7(t){let c=t.getAttribute("data-navbar-item-swipe");if(c===null)return[];let s=c.split(/\s+/).filter(Boolean);return s.length?R8.filter(r=>s.includes(r)):f()?["left","right"]:["up","down"]}function o3(t,c,s){let{distance:r,ratio:v,duration:d,delay:C}={...I8,...e.itemSwipe},S=t.clientX-c.x,I=t.clientY-c.y,c1=s.axis??(Math.abs(S)>Math.abs(I)?"x":"y"),[L,h1]=c1==="x"?[S,I]:[I,S],Q=c1==="x"?L<0?"left":"right":L<0?"up":"down",R=s.movedAt??s.pressedAt,l1=R-s.pressedAt>=C&&(d<=0||performance.now()-R<=d)&&Math.abs(L)>=r&&Math.abs(L)>=Math.abs(h1)*v&&s.directions.includes(Q),g1=Math.abs(L);return{direction:Q,distance:g1,progress:Math.min(1,g1/(r||1)),ready:l1}}let N1;function K7(t,c){if(!e.itemSwipe?.indicator)return;if(!c){N1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}N1||(N1=document.createElement("span"),N1.className="lg-navbar__swipe-hint",N1.setAttribute("aria-hidden","true"),a.append(N1));let s=B1(t),r=6,v={up:{x:s.left+s.width/2,y:s.top-r},down:{x:s.left+s.width/2,y:s.top+s.height+r},left:{x:s.left-r,y:s.top+s.height/2},right:{x:s.left+s.width+r,y:s.top+s.height/2}}[c.direction],d=10+22*c.progress;N1.style.setProperty("--_lg-hint-x",`${v.x}px`),N1.style.setProperty("--_lg-hint-y",`${v.y}px`),N1.style.setProperty("--_lg-hint-length",`${d}px`),N1.style.setProperty("--_lg-hint-angle",`${j8[c.direction]}deg`),N1.classList.add("lg-navbar__swipe-hint--on"),N1.classList.toggle("lg-navbar__swipe-hint--ready",c.ready)}function r3(t,c){K7(t,c),e.onItemSwipeProgress?.(t,c)}function n3(t,c=!1){if(!z||z.id!==t.pointerId)return;let{dragging:s,draggedItem:r,free:v,openedOverflow:d,collapseBeforePreview:C,swipe:S,origin:I}=z;if(S?.active){z=void 0,a.classList.remove("lg-navbar--pressed"),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),k=performance.now();let Q=c?void 0:o3(t,I,S);Q?.ready&&e.onItemSwipe?.(S.item,Q.direction),r3(S.item,null);return}let c1=M0(t),L=s&&!c?v?m3(K0(),c1):b4(K0(),g4(t)):void 0;L&&(c0(L)||L===r1)&&!C0(L,c1,4)&&(L=void 0),L&&E1(L)?.host.contains(L)&&!C0(L,c1,4)&&(L=void 0),z=void 0,s&&(t0={value:N7(a0),at:performance.now()}),a0=[],a.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),H3=!1,M().forEach(Q=>Q.classList.remove("lg-navbar__preview")),a.hasPointerCapture(t.pointerId)&&a.releasePointerCapture(t.pointerId),s&&(F=!0);let h1=C!==void 0&&L!==void 0&&(L===r1||C&&H0(L)&&C0(L,c1,4));C!==void 0&&(h1?e8(y1):(M2(C),L&&H0(L)&&C&&(L=void 0))),L&&!(h1&&L===r1)&&(r?p4(r,L):d4(L,{swipe:!0,keepOpen:d?.button===L})),d&&L!==d.button&&!(L&&d.host.contains(L))&&d.popover.hide({reason:"selection"}),M1(),b!==void 0&&f3(b)}a.addEventListener("dragstart",t=>{t1()&&W0(t)&&t.preventDefault()},{signal:i}),a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;F=!1,k=-1/0;let c=W0(t);if(!c||!t1())return;let s=y||k3(c)&&!X2(),r=y?[]:W7(c);!s&&!r.length||(z={id:t.pointerId,start:f()?t.clientY:t.clientX,crossStart:f()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:v4(),dragging:!1,draggedItem:y?c:null,lens:s,...r.length?{swipe:{item:c,directions:r,active:!1,pressedAt:performance.now()}}:{}},s&&a.classList.add("lg-navbar--pressed"))},{signal:i}),window.addEventListener("pointermove",t=>{if(!z||z.id!==t.pointerId)return;let{swipe:c}=z;if(c&&!z.dragging){if(c.active){r3(c.item,o3(t,z.origin,c));return}let h1=Math.abs(t.clientX-z.origin.x),Q=Math.abs(t.clientY-z.origin.y),R=h1>Q?"x":"y";if(Math.max(h1,Q)>=6&&c.directions.some(l1=>G8(l1)===R)){c.active=!0,c.axis=R,c.movedAt=performance.now();try{a.setPointerCapture(t.pointerId)}catch{}a.classList.remove("lg-navbar--pressed"),p2(),r3(c.item,o3(t,z.origin,c));return}}if(!z.lens)return;let s=K0(),r=s.some(c0);if(s.length<2&&!r)return;if(!z.dragging){if(z.free){if(Math.hypot(t.clientX-z.origin.x,t.clientY-z.origin.y)<6)return}else{let h1=Math.abs((f()?t.clientY:t.clientX)-z.start),Q=Math.abs((f()?t.clientX:t.clientY)-z.crossStart);if(h1<6||h1<Q)return}z.dragging=!0;try{a.setPointerCapture(t.pointerId)}catch{}o1(),p2(),a.classList.add("lg-navbar--dragging")}if(H3)return;if(z.free)return U7(t,s);let v=g4(t),d=b4(s,v);if(!d)return;a0=[...a0.filter(h1=>t.timeStamp-h1.time<100),{position:v,time:t.timeStamp}],s=s.filter(h1=>!E1(h1)?.host.contains(h1));let C=s.map(z0).sort((h1,Q)=>h1.start-Q.start),S=z4(C,v),I=v-S/2,c1=C[0].start,L=C[C.length-1].start+C[C.length-1].size-S;E0(d,S),A.set(O4(I,c1,L,S)),M().forEach(h1=>h1.classList.toggle("lg-navbar__preview",h1===d))},{passive:!0,signal:i});function m3(t,c){let s=G2();if(s&&!C0(s.host,c,12)){let r=t.filter(v=>!s.host.contains(v));if(r.length)return w4(r,c)}return w4(t,c)}function Y7(t){if(!r1)return!1;let c=B1(r1);return U0().some(s=>{if(!s0(s)||!s.getClientRects().length)return!1;let r=B1(s);return C0(s,t,12)?!0:r.top<c.top&&t.y>=r.top&&t.y<=c.top+c.height/3&&t.x>=Math.min(r.left,c.left)-12&&t.x<=Math.max(r.left+r.width,c.left+c.width)+12})}function U7(t,c){if(!z)return;let s=M0(t),r=m3(c,s);if(!r)return;let v=r1&&r===r1&&C0(r1,s,4);if(v&&z.collapseBeforePreview===void 0)z.collapseBeforePreview=y1,M2(!y1),c=K0(),s=M0(t);else if(!v&&z.collapseBeforePreview!==void 0&&!(z.collapseBeforePreview&&Y7(s))){let d1=z.collapseBeforePreview;if(delete z.collapseBeforePreview,M2(d1),c=K0(),s=M0(t),r=m3(c,s),!r)return}let d=E1(r),C=d?.button===r&&O7(r,s),S=z.openedOverflow,I=S?.host.contains(r)&&C0(S.host,s,12);C&&!d.popover.open?(a3(d),d.popover.open&&(z.openedOverflow=d),_0()):S?.popover.open&&!C&&!I&&(S.popover.hide({reason:"selection"}),_0()),a0=[...a0.filter(n1=>t.timeStamp-n1.time<100),{position:s.x,time:t.timeStamp}],M().forEach(n1=>n1.classList.toggle("lg-navbar__preview",n1===r));let c1=R2(r);if(a.classList.toggle("lg-navbar--lens-away",c1),c1)return;let L=B1(r),Q=c.filter(n1=>E1(n1)?.host.contains(n1)!==d?.host.contains(r)?!1:Math.abs(B1(n1).top-L.top)<4).map(n1=>({start:B1(n1).left,size:B1(n1).width})).sort((n1,d1)=>n1.start-d1.start),R=z4(Q,s.x),l1=Q[0].start,g1=Q[Q.length-1].start+Q[Q.length-1].size-R;E0(r,R),A.set(O4(s.x-R/2,l1,g1,R))}a.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!D0("tap"))return;let c=W0(t);c&&R7(c).to(1)},{signal:i}),window.addEventListener("pointerup",p2,{signal:i}),window.addEventListener("pointercancel",p2,{signal:i}),window.addEventListener("pointerup",t=>n3(t),{signal:i}),window.addEventListener("pointercancel",t=>n3(t,!0),{signal:i}),a.addEventListener("lostpointercapture",t=>{t.target===a&&n3(t,!0)},{signal:i}),a.addEventListener("click",t=>{t.detail===0||performance.now()-k>1e3||(k=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:i}),a.addEventListener("click",t=>{if(F&&t.detail>0){F=!1,t.stopPropagation();return}let c=W0(t);!c||y||(d4(c,{keyboard:t.detail===0}),M1())},{signal:i}),a.addEventListener("focusin",t=>{if(!X2()||!(t.target instanceof HTMLElement))return;let c=t.target.getBoundingClientRect(),s=a.getBoundingClientRect();f()?a.scrollTop+=Math.min(0,c.top-s.top)+Math.max(0,c.bottom-s.bottom):a.scrollLeft+=Math.min(0,c.left-s.left)+Math.max(0,c.right-s.right)},{signal:i}),C8(a,i,h,e,{vertical:f,buttonAt:W0,reorderPeers:t=>u2(t).filter(c=>f1(c)&&!c0(c)),moveTo:p4});function M4(t){V=t,t?a.dataset.lgNavbarPosition=t:delete a.dataset.lgNavbarPosition,a.classList.toggle("lg-navbar--vertical",f()),M1(!0)}let m0=!1,T0="natural";function J7(){a.classList.toggle("lg-navbar--equal",m0),a.classList.toggle("lg-navbar--equal-truncate",m0&&T0==="truncate"),a.classList.toggle("lg-navbar--equal-grow",m0&&T0==="grow"),m0&&T0==="natural"&&!a.classList.contains("lg-navbar--multirow")&&M().some(t=>f1(t)&&!E1(t)?.host.contains(t)&&!Q7(t))&&a.classList.remove("lg-navbar--equal")}function Q7(t){let c=getComputedStyle(t),s=t.getBoundingClientRect().width-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);return[...t.children].every(r=>r.classList.contains("lg-navbar__badge")||r.classList.contains("lg-navbar__sr")||r.getBoundingClientRect().width<=s+1)}function X7(t,c=T0){m0=t,T0=c,M1(!0)}function $7(t){a.classList.toggle("lg-navbar--no-labels",!t),M1(!0)}function f4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?a.style.removeProperty("--lg-nav-background"):a.style.setProperty("--lg-nav-background",t)}function C4({style:t,accent:c,background:s,radius:r,blur:v,pressScale:d,dragScale:C}={}){function S(L){if(L===void 0)return;let h1=typeof L=="number"?[L]:L;if(h1.some(Q=>!Number.isFinite(Q)||Q<=0))throw new RangeError("Lens scales must be positive finite numbers.");return h1.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");let I=S(d),c1=S(C);t?o.dataset.navbarLens=t:delete o.dataset.navbarLens;for(let[L,h1]of[["--lg-nav-lens-accent",c],["--lg-nav-lens-background",s],["--lg-nav-lens-radius",r],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",I],["--lg-nav-lens-drag-scale",c1]])h1===void 0?o.style.removeProperty(L):o.style.setProperty(L,h1)}let v3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},e0=M8(a,v3,{items:M,closePopovers:()=>{r2();for(let t of $.values())t.hide()},markCurrent:i3,sync:()=>M1(!0),lastMore:()=>G1().at(-1)?.button}),t8=new Map(Object.values(v3).map(t=>[t,{value:a.style.getPropertyValue(t),priority:a.style.getPropertyPriority(t)}]));function g3(t={}){for(let[c,s]of Object.entries(v3)){let r=t[c];if(r)a.style.setProperty(s,r);else{let v=t8.get(s);v?.value?a.style.setProperty(s,v.value,v.priority):a.style.removeProperty(s)}}x4()}function x4(){_&&(w1(),o1(),k1())}let z1=e.collapsible===!0?{}:e.collapsible||void 0,y1=z1?.initial==="collapsed",x0=y1,Y0=!1,u3=!1,z2,p3=K1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{u3=!1,M1()}}),b2=[],r1,d3,v0=new Map,L4=0,z3=!1,V1=K1(y1?0:1,()=>{z3||(L0(),a.classList.contains("lg-navbar--split")&&A4(b2,U2(a).pad/2),H4()||S4(!0))},{response:.4,dampingRatio:1,...z1?.spring,precision:.001,onRest:w2});function w2(){if(K=i1(),G=void 0,z2&&z?.collapseBeforePreview===void 0){let{value:t}=z2;z2=void 0,F4(t)}else i0(w.matches);z?.collapseBeforePreview!==void 0||!Y0||(Y0=!1,e.onCollapseEnd?.(x0))}let b3=[];function a8(){let t=m2().filter(c=>c.getAttribute("aria-current")==="page");return e.warnOnMultipleCurrent&&t.length>1&&(t.length!==b3.length||t.some((c,s)=>c!==b3[s]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',a),b3=t,t.reduce((c,s)=>!c||P==="rows"&&R0(s)>R0(c)?s:c,void 0)}function w3(){let t=a8(),c=E1(t);for(let{button:d}of G1())d.toggleAttribute("data-navbar-overflow-current",c?.button===d);let s=G2();if(s&&f1(s.button))return s.button;let r=r1 instanceof HTMLButtonElement||r1 instanceof HTMLAnchorElement?r1:void 0;if(u3&&r&&a.contains(r)&&f1(r))return r;if(t&&H0(t)&&(y1||!f1(c?.button??t))){let d=c?.button??t;return!y1&&V1.value>.35&&d.getClientRects().length&&!d.hidden?d:m2().find(C=>C.hasAttribute("data-navbar-collapsed-current")&&!H0(C)&&f1(C)&&!D1.has(C))??(r&&a.contains(r)&&f1(r)?r:void 0)??(c&&f1(c.button)?c.button:void 0)??X().find(C=>!H0(C)&&!D1.has(C))}let v=c?.button??t;return v&&f1(v)?v:void 0}function H4(){if(!z?.dragging||z.collapseBeforePreview===void 0)return!1;let t=M().find(c=>c.classList.contains("lg-navbar__preview")&&f1(c));if(t&&!E1(t)?.host.contains(t)&&(E0(t,m1),t===r1)){let{start:c,size:s}=z0(t);A.set(c+(s-m1)/2)}return!0}function A4(t,c){if(t3(t.map(v=>v.map(({element:d})=>d)),a,c),!z1)return;let s=j1.filter(v=>v.parentElement===a),r=J0();t.forEach((v,d)=>{let C=v.every(({element:S,row:I})=>s0(S,I,r));s[d]?.style.setProperty("opacity",C?String(V1.value):"1")})}function U0(){let t=[...D1.keys()].filter(c=>D1.get(c)===a);return[...a.querySelectorAll(k2),...X1(a),...t].filter(c=>c!==r1&&!c0(c))}function J0(){return Math.max(1,...U0().map(t=>h0(t)??1))}function s0(t,c=h0(t)??1,s=J0()){return!!(z1&&j0()&&P==="rows"&&t!==r1&&(!c0(t)||Y?.perRow===!0)&&!t.contains(r1??null)&&(z1.rows?.includes(c)??c<s))}function c8(){if(!z1||!r1?.hasAttribute("data-navbar-generated"))return;let t=J0(),c=[...a.querySelectorAll(k2)].reverse().find(r=>!r.hidden&&(h0(r)??1)===t)??a,s=G1().find(({button:r})=>r.parentElement===c)?.button??null;(r1.parentElement!==c||c!==a&&r1.nextElementSibling!==s)&&c.insertBefore(r1,s),c===a?r1.dataset.navbarRow=String(t):delete r1.dataset.navbarRow,r1.hidden=!j0()||P!=="rows"||!U0().some(r=>s0(r,h0(r)??1,t))}function g0(t){let c=v0.get(t);c&&(t.inert=c.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),v0.delete(t))}function L0(t=!1){let c=Math.min(1,Math.max(0,V1.value)),s=c>0&&c<1,r=!!(z1&&j0()&&P==="rows"&&!e0.state),v=J0(),d=r?[...U0(),...G1().filter(({button:L})=>L.parentElement===a&&!L.hidden).map(({button:L})=>L)].filter(L=>!E1(L)?.host.contains(L)&&s0(L,h0(L)??1,v)):[];for(let L of v0.keys())(!d.includes(L)||!s&&!y1&&c===1)&&g0(L);if(!r){a.classList.remove("lg-navbar--collapsing");return}s&&!a.classList.contains("lg-navbar--collapsing")&&(L4=I1(getComputedStyle(a).rowGap)*2),a.classList.toggle("lg-navbar--collapsing",s),a.style.setProperty("--_lg-collapse-progress",String(c));let C=c>0&&d.some(L=>t||!L.style.getPropertyValue("--_lg-collapse-height")),S=z1?.anchor,I=typeof S=="string"?a.querySelector(S):S,c1=C?(I??r1)?.getBoundingClientRect():void 0;for(let L of d)if(!(!y1&&c===1)){if(v0.has(L)||v0.set(L,{inert:L.inert}),(t||!L.style.getPropertyValue("--_lg-collapse-height"))&&c>0){L.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let h1=getComputedStyle(L),Q=L.getBoundingClientRect();if(L.style.setProperty("--_lg-collapse-height",`${Q.height}px`),L.style.removeProperty("--_lg-collapse-x"),L.style.removeProperty("--_lg-collapse-y"),c1){L.style.setProperty("--_lg-collapse-x",`${c1.left+(c1.width-Q.width)/2-Q.left}px`);let R=Math.sign(c1.top-Q.top)*Math.min(20,Math.abs(c1.top-Q.top));L.style.setProperty("--_lg-collapse-y",`${R}px`)}L.style.setProperty("--_lg-collapse-padding",h1.paddingTop)}L.inert=!0,L.classList.toggle("lg-navbar__collapse-hidden",c===0),L.classList.toggle("lg-navbar__collapse-unit",s)}B0.forEach((L,h1)=>{let R=[b2[h1],b2[h1+1]].some(l1=>l1?.every(({element:g1,row:n1})=>s0(g1,n1,v)));s?L.style.height=`${L4*(R?c:1)}px`:L.style.removeProperty("height")})}function H0(t){let c=D1.get(t)??t.closest("[data-navbar-section]");return s0(c&&c!==a?c:t)}function V4(t){if(!z1||i.aborted)return;z&&delete z.collapseBeforePreview;let c=x0!==t;c&&(Y0=!0),x0=t,M2(t),c&&e.onCollapse?.(t),V1.moving||w2()}function e8(t){x0!==t&&(Y0=!0,x0=t,e.onCollapse?.(t)),V1.moving||w2()}function y4(){!w.matches&&t1()&&(u3=!0,p3.set(0),p3.to(1)),V4(!y1),M1()}function M2(t){if(!(!z1||t===y1||i.aborted)){if(t&&document.activeElement instanceof HTMLElement){let c=document.activeElement,s=M().find(v=>v===c||v.contains(c)),r=s&&(D1.get(s)??s.closest("[data-navbar-section]")??s);r&&s0(r)&&(r1??X().find(v=>!s0(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(y1=t,r2(),f2(),w.matches||!t1()||P!=="rows"||f())V1.set(t?0:1),i0(!0);else{if(G??=e1(),!t&&V1.value===0){for(let c of v0.keys())g0(c);z3=!0,V1.set(1e-4),z3=!1,i0(!1),L0(!0)}else V1.moving||L0(!0);V1.to(t?0:1)}}}function f2(){if(!r1||!z1||(r1.setAttribute("aria-expanded",String(!y1)),!r1.classList.contains("lg-navbar__collapse-toggle")))return;let t=y1?z1.showLabel??"Show":z1.hideLabel??"Hide";r1.setAttribute("aria-label",t);let c=r1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");c&&(c.textContent=t);let s=r1.querySelector(".lg-navbar__collapse-sizing");s&&(s.dataset.label=y1?z1.hideLabel??"Hide":z1.showLabel??"Show")}function k4(){if(!(!z1||z1.toggle===!1)){if(z1.toggle instanceof HTMLElement){r1=z1.toggle;let t=r1,c=new AbortController,s=["data-navbar-action","data-navbar-overflow","aria-expanded"],r=s.map(v=>t.getAttribute(v));d3=()=>{c.abort(),s.forEach((v,d)=>{let C=r[d];C===null?t.removeAttribute(v):t.setAttribute(v,C)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),y4()},{signal:c.signal})}else{let t=document.createElement("button");r1=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let c=B3("M6 9l6 6 6-6");c.setAttribute("data-navbar-icon",""),c.setAttribute("aria-hidden","true");let s=document.createElement("span");s.setAttribute("data-navbar-label","");let r=s.cloneNode();r.className="lg-navbar__collapse-sizing",r.setAttribute("aria-hidden","true"),t.append(c,s,r)}r1.setAttribute("data-navbar-action",""),r1.setAttribute("data-navbar-overflow","never"),f2()}}function Z4(){r1?.hasAttribute("data-navbar-generated")&&r1.remove(),d3?.(),d3=void 0,r1=void 0}function s8(t){let c=z1;z1=t===!0?{}:t||void 0,(!c||!z1||(c.toggle??"auto")!==(z1.toggle??"auto"))&&(Z4(),k4());let s=z1?c?x0:z1.initial==="collapsed":!1;(!z1||!c)&&(y1=x0=s,Y0=!1,V1.set(s?0:1)),f2(),L0(!0)}function F4(t){let c=W4(t);(c?.style!==Y?.style||c?.surface!==Y?.surface||c?.trigger!==Y?.trigger||c?.label!==Y?.label||c?.icon!==Y?.icon||c?.moreLabel!==Y?.moreLabel||c?.boundary!==Y?.boundary)&&O2(),Y=c,M1(!1)}let C2,x2=new Set,P0=K1(0,t=>{a.style.setProperty("--_lg-compact",t.toFixed(4)),S4()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>M3(t>.5)});function S4(t=!1){let c=w3();if(z?.dragging)return;if(!c?.getClientRects().length){o.hidden=!0;return}E0(c,void 0,t&&!w.matches);let s=z0(c).start;t&&!w.matches?Math.abs(s-A.target)>.05&&(o1(),A.to(s)):(A.set(s),w1())}function M3(t){a.classList.toggle("lg-navbar--compact",t),a.classList.remove("lg-navbar--compacting"),a.style.removeProperty("--_lg-compact");for(let c of x2)c.style.removeProperty("--_lg-label-w"),c.style.removeProperty("--_lg-label-h");x2.clear(),M1(!0),V1.moving&&L0(!0)}function f3(t){if(z?.dragging){b=t;return}if(b=void 0,t!==Z){if(Z=t,e.onCompactChange?.(t),w.matches||!t1()){P0.set(t?1:0),M3(t);return}a.classList.contains("lg-navbar--compacting")||(P0.set(t?0:1),a.style.setProperty("--_lg-compact",t?"0":"1")),a.classList.add("lg-navbar--compacting"),a.classList.remove("lg-navbar--compact");for(let c of a.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))x2.add(c),c.style.setProperty("--_lg-label-w",`${c.scrollWidth+1}px`),c.style.setProperty("--_lg-label-h",`${c.scrollHeight}px`);P0.to(t?1:0),t||M1(!0)}}function E4(t){C2?.(),C2=void 0,a.classList.toggle("lg-navbar--compactable",!!t),t&&(C2=q3(t===!0?{}:t,f3))}let u0,A0=new Map,B4,Q0=0;function l8(t){let c=A0.get(t);return c||(c=K1(0,s=>{s<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",s.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),A0.set(t,c)),c}function D4(){if(Q0=0,!u0)return;let t=B4,c=u0.range;for(let s of M()){let r=0,v=R2(s);if(t&&f1(s)&&!v){let C=B1(s),S=t.x-(C.left+C.width/2),I=t.y-(C.top+C.height/2),c1=f()?Math.abs(I):Math.abs(S),L=Math.max(0,f()?Math.abs(S)-C.width/2:Math.abs(I)-C.height/2),h1=Math.hypot(c1,L*1.5),Q=!!z?.dragging&&L>0;r=h1<c&&!Q?(1+Math.cos(Math.PI*h1/c))/2:0}let d=A0.get(s);(r>0||d&&d.target!==0)&&l8(s).to(r)}}function X0(t){if(!(!u0||w.matches)){if(B4=t,!t){D4();return}Q0||(Q0=h.frame(D4))}}function C3(){cancelAnimationFrame(Q0),Q0=0;for(let[t,c]of A0)c.stop(),t.style.removeProperty("--_lg-magnify");A0.clear()}function q4(t){let c=t===!0?{}:t||void 0;u0=c?{scale:c.scale??1.4,lift:c.lift??10,range:c.range??110}:void 0,a.classList.toggle("lg-navbar--magnify",!!u0),u0?(a.style.setProperty("--_lg-magnify-scale",String(u0.scale)),a.style.setProperty("--_lg-magnify-lift",`${u0.lift}px`)):(a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),C3())}a.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!z&&X0(M0(t))},{signal:i,passive:!0}),a.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!z&&X0(void 0)},{signal:i}),window.addEventListener("pointermove",t=>{if(!z||z.id!==t.pointerId)return;let c=M0(t);if(z.dragging&&!o.hidden&&!a.classList.contains("lg-navbar--lens-away")){let s=B1(o);f()?c.x=s.left+s.width/2:c.y=s.top+s.height/2}X0(c)},{signal:i,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&X0(void 0)},{signal:i}),window.addEventListener("pointercancel",()=>X0(void 0),{signal:i}),w.addEventListener("change",()=>{if(w.matches){C3(),V1.moving&&(V1.set(y1?0:1),w2()),P0.moving&&(P0.stop(),M3(Z)),(A.moving||x.moving)&&i0(!0);for(let t of n0.keys())q0(t);for(let t of N0.keys())O0(t)}},{signal:i});let T4=!1,x3=0,L2,P4=h.observe(new ResizeObserver(()=>{i.aborted||x3||(x3=h.frame(()=>{x3=0,!z?.dragging&&!V1.moving&&!a.classList.contains("lg-navbar--compacting")&&(T4?M1(!0):i0(!0)),T4=!0;let{width:t,height:c}=a.getBoundingClientRect();(!L2||L2.width!==t||L2.height!==c)&&(L2={width:t,height:c},e.onResize?.({width:t,height:c}))}))}));P4.observe(a),a.parentElement&&P4.observe(a.parentElement);let L3=0;addEventListener("resize",()=>{L3||(L3=h.frame(()=>{L3=0,(m0||Y||P!=="row")&&!z?.dragging&&M1(!0)}))},{signal:i,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>M1(!0),{signal:i}),m0=e.equalWidth??!1,T0=e.equalWidthOverflow??"natural",Z=e.compact??!1,a.classList.toggle("lg-navbar--compact",Z),a.classList.toggle("lg-navbar--no-labels",!(e.labels??!0)),f4(e.background),p.setTransparency(e.transparency),g3(e.colors);let H3=!1,A3;function h8(t){t!==A3&&(A3?.classList.remove("lg-navbar__preview"),A3=t,t?(a.classList.add("lg-navbar--dragging"),o1(),E0(t),A.to(z0(t).start),t.classList.add("lg-navbar__preview")):(a.classList.remove("lg-navbar--dragging"),w1(),M1()))}function i8(t){if(H3=t,a.classList.toggle("lg-navbar--lens-away",t),t){for(let c of M())c.classList.remove("lg-navbar__preview");w1()}else z?.dragging&&o1()}let _4=e.hoverNavigation&&f8(a,e.hoverNavigation===!0?{}:e.hoverNavigation,t=>{let c=t?.closest("button, a[href]");return c&&M().includes(c)&&f1(c)&&!y3(c)&&k3(c)&&!c.closest("[data-navbar-no-hover]")?c:void 0},()=>t1()&&!y,i,{handoff:h8,away:i8});C4(e.lens),p.setContrast(e.contrast),E4(e.scrollCompact),q4(e.magnify),n4(e.animations);let I4=y1;return I4&&(y1=!1,V1.set(1)),k4(),M4(V),I4&&(y1=!0,f2(),V1.set(0),i0(!0)),r4=!0,{sync:()=>M1(),setPosition:M4,setLabels:$7,setEqualWidth:X7,setBackground:f4,setTransparency:p.setTransparency,refreshRefraction:()=>u?.refreshSources(),setColors:g3,refreshColors:x4,setLens:C4,setCollapsed:V4,get collapsed(){return z?.collapseBeforePreview??y1},setItemHidden:T7,update:P7,setItemVisibility(t,{icon:c,label:s}){if(!M().includes(t))throw new Error("The button does not belong to this navbar.");c!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!c),s!==void 0&&t.toggleAttribute("data-navbar-hide-label",!s),M1(!0)},setReorderMode(t){y=!!(e.reorderable&&t),a.classList.toggle("lg-navbar--reordering",y),M1(!0)},reorder:u4,select(t){if(!M().includes(t))throw new Error("The button does not belong to this navbar.");i3(t),M1()},setLayout(t,c){P=t,D=c,M1(!0)},setOverflow(t){V1.moving?z2={value:t}:F4(t)},get overflowItems(){return[...n2]},openOverflow:B7,closeOverflow(){r2()},setBadge(t,c){if(!M().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");H.set(t,c),M1(!0)},setCompact:f3,setScrollCompact:E4,get compact(){return Z},setContrast:p.setContrast,setBackdrop:p.setBackdrop,showContextActions:(t,c)=>e0.show(t,c),hideContextActions:()=>e0.hide(),get contextActive(){return e0.state!==void 0},setMagnify:q4,setAnimations:n4,createPopover(t,c,s={}){if(!M().includes(t))throw new Error("The button does not belong to this navbar.");$.get(t)?.destroy();let r=K4(t,c,{container:a,anchor:t.parentElement??a,spring:()=>D0("popovers"),...s,bindTrigger:!1,className:`lg-navbar__popover${s.className?` ${s.className}`:""}`}),v=r.destroy,d=Object.assign(Object.create(r),{destroy(){v(),$.get(t)===d&&$.delete(t),M1(!0)}});return $.set(t,d),M1(!0),d},destroy(){_4&&_4(),e0.hide(!1);for(let t of[...$.values()])t.destroy();H.destroy(),w1();for(let t of n0.keys())q0(t);for(let t of N0.keys())O0(t);for(let[t,c]of f0)c.stop(),t.style.removeProperty("--_lg-press");f0.clear();for(let[t,c]of d2)c.stop(),t.style.removeProperty("--_lg-bounce");d2.clear(),l.abort(),V1.stop(),x.stop(),A.stop();for(let t of v0.keys())g0(t);a.style.removeProperty("--_lg-collapse-progress"),p3.stop(),Z4(),p.destroy(),C2?.(),P0.stop();for(let t of x2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");a.style.removeProperty("--_lg-compact"),C3(),a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),O2(),i4(),o4(),u?.destroy(),A.stop(),z&&a.hasPointerCapture(z.id)&&a.releasePointerCapture(z.id),M().forEach(t=>t.classList.remove("lg-navbar__preview")),j.forEach(t=>t.removeAttribute("aria-label")),delete a.dataset.lgNavbarPosition,a.removeAttribute("data-lg-navbar-backdrop"),a.style.removeProperty("--lg-nav-background"),a.style.removeProperty("--lg-nav-tint"),g3();for(let t of[...a.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&a.classList.remove(t);o.remove(),N1?.remove();for(let t of[a,...a.querySelectorAll("*")]){let c=n.get(t);for(let s of["class","style"])!c?.[s]&&t.getAttribute(s)?.trim()===""&&t.removeAttribute(s)}}}}var J4=`.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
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
`;var L1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',H1='</title><path d="',A1='"/></svg>';var Q4={title:".NET",slug:"dotnet",get svg(){return L1+".NET"+H1+this.path+A1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var X4={title:"C",slug:"c",get svg(){return L1+"C"+H1+this.path+A1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},$4={title:"C++",slug:"cplusplus",get svg(){return L1+"C++"+H1+this.path+A1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var t5={title:"Crystal",slug:"crystal",get svg(){return L1+"Crystal"+H1+this.path+A1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var a5={title:"Dart",slug:"dart",get svg(){return L1+"Dart"+H1+this.path+A1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var c5={title:"Discord",slug:"discord",get svg(){return L1+"Discord"+H1+this.path+A1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var e5={title:"Elixir",slug:"elixir",get svg(){return L1+"Elixir"+H1+this.path+A1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var s5={title:"F#",slug:"fsharp",get svg(){return L1+"F#"+H1+this.path+A1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var l5={title:"GNU Bash",slug:"gnubash",get svg(){return L1+"GNU Bash"+H1+this.path+A1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var h5={title:"Go",slug:"go",get svg(){return L1+"Go"+H1+this.path+A1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var i5={title:"Haxe",slug:"haxe",get svg(){return L1+"Haxe"+H1+this.path+A1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var o5={title:"JavaScript",slug:"javascript",get svg(){return L1+"JavaScript"+H1+this.path+A1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var r5={title:"Julia",slug:"julia",get svg(){return L1+"Julia"+H1+this.path+A1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var n5={title:"Kotlin",slug:"kotlin",get svg(){return L1+"Kotlin"+H1+this.path+A1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var m5={title:"Lua",slug:"lua",get svg(){return L1+"Lua"+H1+this.path+A1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var v5={title:"Nim",slug:"nim",get svg(){return L1+"Nim"+H1+this.path+A1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var g5={title:"OpenJDK",slug:"openjdk",get svg(){return L1+"OpenJDK"+H1+this.path+A1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var u5={title:"PHP",slug:"php",get svg(){return L1+"PHP"+H1+this.path+A1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var p5={title:"Python",slug:"python",get svg(){return L1+"Python"+H1+this.path+A1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var d5={title:"Ruby",slug:"ruby",get svg(){return L1+"Ruby"+H1+this.path+A1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var z5={title:"Rust",slug:"rust",get svg(){return L1+"Rust"+H1+this.path+A1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var b5={title:"Scala",slug:"scala",get svg(){return L1+"Scala"+H1+this.path+A1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var w5={title:"Swift",slug:"swift",get svg(){return L1+"Swift"+H1+this.path+A1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var M5={title:"TypeScript",slug:"typescript",get svg(){return L1+"TypeScript"+H1+this.path+A1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var f5={title:"Zig",slug:"zig",get svg(){return L1+"Zig"+H1+this.path+A1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var C5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T3=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var W5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var R6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var G6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var j6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var N6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var O6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var dt={"issue-open":I6,"issue-closed":R6,"pull-open":G6,"pull-closed":j6,"pull-merged":N6,"pull-draft":O6,"book-open":D5,package:q5,blocks:T5,"circle-dot":P5,"git-pull-request":_5,pencil:I5,settings:p6,"arrow-left":v6,"layout-grid":R5,library:G5,monitor:j5,sun:N5,moon:O5,palette:W5,user:K5,shield:Y5,inbox:U5,wrench:J5,"chevron-right":Q5,"message-square-plus":X5,play:$5,pause:t6,"rotate-ccw":a6,"arrow-right":m6,"arrow-up":h6,"arrow-down":i6,history:o6,ellipsis:r6,"chevron-left":n6,tag:l6,house:s6,"chevrons-down":c6,"chevrons-up":e6,code:T3,github:u6,"external-link":g6,"git-commit":d6,"heart-pulse":b6,sparkles:z6,"calendar-clock":w6,"thumbs-up":M6,"thumbs-down":f6,gauge:C6,"trending-up":x6,users:L6,activity:H6,"shield-check":A6,newspaper:V6,info:y6,"circle-plus":k6,layers:Z6,image:F6,shuffle:S6,"chart-bar":E6,"arrow-up-right":B6,discord:c5.svg,"volume-2":D6,"badge-check":q6,zap:T6,"zoom-in":P6,"zoom-out":_6,search:C5,star:F5,calendar:E5,boxes:B5,"git-fork":S5,"sliders-horizontal":x5,"refresh-cw":L5,plus:H5,x:A5,check:V5,minus:y5,"alert-triangle":k5,"list-filter":Z5},W6={c:X4,"c++":$4,"c#":Q4,"f#":s5,crystal:t5,dart:a5,elixir:e5,go:h5,haxe:i5,java:g5,javascript:o5,julia:r5,kotlin:n5,lua:m5,nim:v5,php:u5,python:p5,ruby:d5,rust:z5,scala:b5,shell:l5,swift:w5,typescript:M5,zig:f5},zt={java:"E76F00"};function P3(a){let e=a.toLowerCase(),l=zt[e]??W6[e]?.hex;return l?`#${l}`:void 0}function d0(a=document){for(let e of a.querySelectorAll("[data-icon], [data-language-icon]")){let l=e.dataset.languageIcon,i=l&&W6[l.toLowerCase()];e.innerHTML=l?i?i.svg:T3:dt[e.dataset.icon??""]??"",e.setAttribute("aria-hidden","true");let h=l&&P3(l);h&&e.closest(".language-pill, .info-language")?.style.setProperty("--language-color",h)}}function Z0(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function F2(a,e,{response:l=.35,dampingRatio:i=1,precision:h=.1,onRest:n}={}){let o=(2*Math.PI/l)**2,m=4*Math.PI*i/l,g=a,u=0,p=a,H=0,V=0,y=()=>{g=p,u=0,H=0,e(g),n?.(g)},b=z=>{let F=Math.min((z-V)/1e3,.1);V=z;let k=Math.max(4,Math.ceil(F*240));for(let P=0;P<k;P++){let D=F/k;u+=(-o*(g-p)-m*u)*D,g+=u*D}if(Math.abs(u)<h*10&&Math.abs(g-p)<h){y();return}e(g),H=requestAnimationFrame(b)};return{to(z,F){if(p=z,Z0()){cancelAnimationFrame(H),y();return}F!==void 0&&(u=F),H||(V=performance.now(),H=requestAnimationFrame(b))},set(z){cancelAnimationFrame(H),H=0,g=p=z,u=0,e(g)},stop(){cancelAnimationFrame(H),H=0,u=0},get value(){return g},get target(){return p},get moving(){return H!==0}}}var U3=document.createElement("style");U3.dataset.liquidGlassNavbar="";U3.textContent=J4;document.head.append(U3);var q1=new Map,R3=()=>"startViewTransition"in document&&!Z0();async function G3(a){let e=()=>{delete document.documentElement.dataset.navDirection};if(!R3()){a(),e();return}let l=document.startViewTransition(a);l.finished.finally(e),await l.updateCallbackDone.catch(()=>{})}function K6(a){let e=a.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),l=e?.parentElement,i=l?.dataset.navbarKey;if(!l||!i||!e)return;let h=[...l.querySelectorAll(":scope > [data-catalog-destination]")];return[i,D2(h,i,n=>n.dataset.catalogDestination??"").indexOf(e)]}var Y6=new WeakMap;function bt(a=document){for(let e of a.querySelectorAll("input.switch")){let l=Y6.get(e);l?l.set(e.checked?1:0):(l=F2(e.checked?1:0,i=>e.style.setProperty("--thumb",i.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),Y6.set(e,l),l.set(e.checked?1:0),e.addEventListener("change",()=>l?.to(e.checked?1:0)))}}function wt(a=document){for(let e of a.querySelectorAll(".segmented")){if(e.dataset.sprung)continue;e.dataset.sprung="1";let l=document.createElement("span");l.className="segmented__thumb",l.setAttribute("aria-hidden","true"),e.prepend(l);let i=F2(0,m=>l.style.setProperty("--x",`${m}px`),{response:.36,dampingRatio:.9}),h=F2(0,m=>l.style.setProperty("--w",`${m}px`),{response:.36,dampingRatio:1}),n=!1,o=()=>{let m=e.querySelector("input:checked")?.closest("label");if(!m){l.hidden=!0;return}l.hidden=!1;let g=m.offsetLeft,u=m.offsetWidth;n?(i.to(g),h.to(u)):(i.set(g),h.set(u),n=!0)};e.addEventListener("change",o),new ResizeObserver(()=>{n=!1,o()}).observe(e),o()}}var s7=matchMedia("(prefers-color-scheme: dark)"),$1=document.querySelector(".catalog-floating-navigation"),Mt=["device","light","dark"];function _2(a,e,l){try{let i=localStorage.getItem(a);return i&&e.includes(i)?i:l}catch{return l}}var l7=()=>_2("discord-libraries-mode",Mt,"device");try{for(let a of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(a)}catch{}function h7(){let a=l7(),e=document.documentElement;a==="device"?delete e.dataset.theme:e.dataset.theme=a,delete e.dataset.palette,delete e.dataset.corners,e.dataset.catalogFont="system",j3(),q1.forEach(i7)}function i7(a){a.setBackground(void 0),a.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var ft=["matte","discord","nord","solarized","rose-pine","midnight"],Ct=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function o7(){try{let a=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return Ct.includes(a)?a:""}catch{return""}}function xt(a){let[e,l,i]=[1,3,5].map(n=>{let o=parseInt(a.slice(n,n+2),16)/255;return o<=.03928?o/12.92:((o+.055)/1.055)**2.4}),h=.2126*e+.7152*l+.0722*i;return(h+.05)/.05>1.05/(h+.05)?"#060607":"#ffffff"}function Lt(a){let e=document.documentElement.style;a?(e.setProperty("--accent",a),e.setProperty("--on-accent",xt(a))):(e.removeProperty("--accent"),e.removeProperty("--on-accent"))}function j3(){Lt(o7()),q1.forEach(a=>a.refreshColors())}var Ht=matchMedia("(min-width: 900px)"),At=()=>Ht.matches?"top":"bottom",J3=()=>_2("catalog-navbar-position",["top","bottom","left","right"],At());function r7(a){a==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=a}function i2(){let a=o7();for(let h of document.querySelectorAll('input[name="catalog-accent"]'))h.checked=h.value.toLowerCase()===a;for(let h of document.querySelectorAll('input[name="catalog-mode"]'))h.checked=h.value===l7();let e=document.documentElement.dataset.style??"default";for(let h of document.querySelectorAll('input[name="catalog-style"]'))h.checked=h.value===e;let l=document.querySelector('input[name="catalog-navbar-sticky"]');l&&(l.checked=document.documentElement.dataset.navbarSticky!=="off");let i=J3();for(let h of document.querySelectorAll('input[name="catalog-navbar-position"]'))h.checked=h.value===i}var Vt=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function n7(a=document){let e=new Date,l=n=>`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`,i=new Date(e.getTime()-864e5);for(let n of a.querySelectorAll("time[data-relative-day]"))n.dateTime===l(e)?n.textContent="Today":n.dateTime===l(i)&&(n.textContent="Yesterday");let h=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let n of a.querySelectorAll("time[data-relative-time]")){let o=new Date(n.dateTime);if(Number.isNaN(o.getTime()))continue;let m=(o.getTime()-Date.now())/1e3,[g,u]=h.find(([,p])=>Math.abs(m)>=p)??["second",1];n.textContent=Vt.format(Math.round(m/u),g),n.title=o.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function S1(a,e,l){try{e===l?localStorage.removeItem(a):localStorage.setItem(a,e)}catch{}}s7.addEventListener("change",h7);var yt=()=>!0,N3=()=>J3()==="bottom"?{threshold:24}:!1,U6=null;function J6(){let a=N3(),e=!!a;if(U6!==e){U6=e;for(let[l,i]of q1)l.hasAttribute("data-settings-nav")||i.setScrollCompact(a)}}var r0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),h2=()=>_2("catalog-bars",["open","collapsed"],"open")==="collapsed";function Q3(a){let e=$1?.querySelector("[data-filter-strip]");e&&(e.hidden=a)}var O3=!1;function X3(a=!1){let e=r0()||scrollY>=innerHeight*.5;for(let l of q1.keys()){let i=l.querySelector("[data-scroll-jump]");if(!i)continue;let h=h2(),n=i.querySelector("[data-navbar-icon]");n&&(n.dataset.icon=e?"arrow-up":h?"chevrons-down":"chevrons-up"),d0(i);let o=e?"Back to the top":h?"Show navigation":"Hide navigation";i.setAttribute("aria-label",o);let m=r0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";i.title=`${o}. ${m}`,i.setAttribute("aria-description",m);let g=i.querySelector("[data-scroll-jump-label]");g&&(g.textContent=e?"Top":h?"Show":"Hide")}}function W3(){let a=!h2();S1("catalog-bars",a?"collapsed":"open","open");for(let[e,l]of q1)e.querySelector("[data-scroll-jump]")&&l.setCollapsed(a);Q3(a),X3(!0)}function Q6(a,e,{signal:l,selector:i}={}){let h=matchMedia("(max-width: 899px)"),n;a.addEventListener("pointerdown",o=>{o instanceof PointerEvent&&(!h.matches||o.pointerType!=="touch"||!o.isPrimary||i&&(!(o.target instanceof Element)||!o.target.closest(i))||(n={id:o.pointerId,x:o.clientX,y:o.clientY}))},{signal:l}),a.addEventListener("pointerup",o=>{if(!(o instanceof PointerEvent)||!n||n.id!==o.pointerId)return;let m=o.clientX-n.x,g=o.clientY-n.y;n=void 0,Math.abs(g)>=44&&Math.abs(g)>Math.abs(m)*1.5&&e(g<0?-1:1)},{signal:l}),a.addEventListener("pointercancel",o=>{o instanceof PointerEvent&&n?.id===o.pointerId&&(n=void 0)},{signal:l})}function S2(a){scrollTo({top:a?document.documentElement.scrollHeight:0,behavior:Z0()?"auto":"smooth"})}var m7=-1/0;document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-jump]")||(a.preventDefault(),a.stopImmediatePropagation(),!(a.detail!==0&&performance.now()-m7<500)&&(r0()||scrollY>=innerHeight*.5?S2(!1):W3()))},{capture:!0});function B2(a=!1){X3(a);let e=scrollY>innerHeight*.9;if(!(e===O3&&!a)){O3=e;for(let[l,i]of q1){let h=l.querySelector("[data-scroll-top]");h&&i.setItemHidden(h,!e)}}}addEventListener("scroll",()=>requestAnimationFrame(()=>B2()),{passive:!0});document.addEventListener("click",a=>{!(a.target instanceof Element)||!a.target.closest("[data-scroll-top]")||(a.preventDefault(),a.stopImmediatePropagation(),scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",a=>{let e=a.target;if(!(e instanceof HTMLInputElement)||e.name!=="within")return;let l=document.querySelector("#catalog-search-input");l&&(l.placeholder=e.checked?l.dataset.tabPlaceholder??l.placeholder:"Search everything\u2026")});document.addEventListener("change",a=>{let e=a.target;if(e instanceof HTMLInputElement&&e.name==="catalog-accent"){S1("discord-libraries-accent",e.value,""),j3(),i2();return}if(e instanceof HTMLInputElement&&e.name==="catalog-navbar-sticky"){S1("catalog-navbar-sticky",e.checked?"on":"off","on"),e.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",J6();return}if(!(!(e instanceof HTMLInputElement)||e.type!=="radio")){if(e.name==="catalog-navbar-position"){let l=e.value;S1("catalog-navbar-position",l,""),r7(l),J6();for(let[i,h]of q1)o2(i),h.setOverflow(r0()?!1:{}),h.sync();X3(!0);return}if(e.name==="catalog-style"){S1("catalog-style",e.value,"default"),G3(()=>{ft.includes(e.value)?document.documentElement.dataset.style=e.value:delete document.documentElement.dataset.style,j3()});return}e.name==="catalog-mode"&&(S1("discord-libraries-mode",e.value,"device"),G3(h7))}});addEventListener("pageshow",()=>i2());document.addEventListener("click",a=>{if(!(a.target instanceof Element)||a.button!==0)return;if(a.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(a.preventDefault(),a.stopImmediatePropagation(),history.back());return}let l=a.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(l){if(a.preventDefault(),a.stopImmediatePropagation(),l==="search"){let i=document.querySelector("#catalog-search-input");i?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),i?.focus({preventScroll:!0})}else if(l==="filters"){let i=document.querySelector("#open-catalog-filters");i&&!i.hidden?i.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:"smooth"})}}},{capture:!0});var v7=matchMedia("(max-width: 899px)"),I2=new WeakMap;function D2(a,e,l){let i;try{i=JSON.parse(localStorage.getItem(`catalog-navbar-order-${e}`)??"null")}catch{return a}if(!Array.isArray(i))return a;let h=new Map(i.map((n,o)=>[n,o]));return a.sort((n,o)=>(h.get(l(n))??i.length)-(h.get(l(o))??i.length))}function q2(a,e){return _2(`catalog-navbar-placement-${a}-${e}`,["auto","bar","more","hidden"],"auto")}function $3(a){for(let e of a.querySelectorAll("[data-navbar-section][data-navbar-key]")){let l=[...e.querySelectorAll(":scope > [data-catalog-destination]")],i=D2([...l],e.dataset.navbarKey??"",n=>n.dataset.catalogDestination??"");i.some((n,o)=>n!==l[o])&&e.append(...i);for(let n of i)q2(e.dataset.navbarKey??"",n.dataset.catalogDestination??"")==="hidden"&&n.remove();if(!["preferences","library-bar"].includes(e.dataset.navbarKey??""))continue;let h=e.cloneNode(!1);h.dataset.navbarKey+="-more",h.removeAttribute("data-phone-cap"),h.dataset.navbarMaxVisible="0";for(let n of i){let o=q2(e.dataset.navbarKey??"",n.dataset.catalogDestination??"");o==="bar"&&(n.dataset.navbarOverflow="never"),o==="more"&&(n.dataset.navbarOverflow="auto",h.append(n))}h.childElementCount&&e.after(h)}}function kt(a){let e=document.querySelector('[data-detail-content="settings-navbar"]'),l=e?.querySelector("[data-navbar-edit]"),i=e?.querySelector("[data-navbar-save]"),h=e?.querySelector("[data-navbar-exit]");if(!e||!l||!i||!h)return;let n=!1,o=m=>{n=m,e.toggleAttribute("data-navbar-editing",m),l.hidden=m,i.hidden=h.hidden=!m;for(let g of e.querySelectorAll("[data-navbar-drag-label]"))g.draggable=m;(m?i:l).focus()};l.addEventListener("click",()=>o(!0),{signal:a}),i.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-save-draft")),o(!1)},{signal:a}),h.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-discard-draft")),o(!1)},{signal:a});for(let m of document.querySelectorAll("[data-navbar-order-settings]")){let g=m.dataset.navbarOrderSettings??"",u=m.querySelector("ol"),p=m.querySelector("[data-navbar-order-status]");if(!u||!p)continue;let H=[...u.querySelectorAll("[data-navbar-order-item]")],V=Z=>Z.dataset.navbarOrderItem??"",y=D2([...H],g,V),b=()=>{u.append(...y),y.forEach((Z,j)=>{Z.querySelector('[data-navbar-move="-1"]').disabled=j===0,Z.querySelector('[data-navbar-move="1"]').disabled=j===y.length-1})},z=()=>{for(let[Z,j]of q1){let $=I2.get(Z);if(!$||!$.querySelector(`[data-navbar-key="${CSS.escape(g)}"]`))continue;let t1=$.cloneNode(!0);$3(t1),o2(t1),j.update(t1,{key:p7})}};e.addEventListener("navbar-save-draft",()=>{S1(`catalog-navbar-order-${g}`,JSON.stringify(y.map(V)),JSON.stringify(H.map(V)));for(let Z of H){let j=Z.querySelector("[data-navbar-placement]");j&&S1(`catalog-navbar-placement-${g}-${V(Z)}`,j.value,"auto")}z()},{signal:a}),e.addEventListener("navbar-discard-draft",()=>{y=D2([...H],g,V);for(let Z of H){let j=Z.querySelector("[data-navbar-placement]");j&&(j.value=q2(g,V(Z)))}b()},{signal:a});let F,k,P=(Z,j)=>{k?.removeAttribute("data-navbar-drop-target");let $=Z?.closest("[data-navbar-order-item], [data-navbar-drop]");if(k=$&&m.contains($)?$:void 0,!k)return;let t1=k.getBoundingClientRect();k.dataset.navbarDropTarget=k.hasAttribute("data-navbar-drop")?"zone":j<t1.top+t1.height/2?"before":"after"},D=()=>{m.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),P(null,0),F=void 0};a.addEventListener("abort",D,{once:!0}),m.addEventListener("dragstart",Z=>{!n||!(Z.target instanceof HTMLElement)||(F=Z.target.closest("[data-navbar-order-item]")??void 0,F&&(Z.dataTransfer?.setData("text/plain",V(F)),F.dataset.navbarDragging="mouse"))},{signal:a}),m.addEventListener("dragend",D,{signal:a}),m.addEventListener("dragover",Z=>{F&&Z.target instanceof Element&&Z.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(Z.preventDefault(),P(Z.target,Z.clientY))},{signal:a});let Y=(Z,j,$)=>{let t1=j.closest("[data-navbar-drop]"),f=j.closest("[data-navbar-order-item]");if(t1&&m.contains(t1)){let O=Z.querySelector("[data-navbar-placement]");return O?(O.value=t1.dataset.navbarDrop??"auto",O.dispatchEvent(new Event("change")),!0):!1}if(!f||f===Z||!y.includes(f))return!1;y.splice(y.indexOf(Z),1);let E=f.getBoundingClientRect();return y.splice(y.indexOf(f)+ +($>E.top+E.height/2),0,Z),b(),!0};m.addEventListener("drop",Z=>{!F||!(Z.target instanceof Element)||(Y(F,Z.target,Z.clientY)&&Z.preventDefault(),D())},{signal:a});for(let Z of H){let j=Z.querySelector("[data-navbar-placement]");j&&(j.value=q2(g,V(Z)));let $;Z.addEventListener("pointerdown",E=>{!n||E.pointerType!=="touch"||!E.isPrimary||!(E.target instanceof Element)||!E.target.closest('[draggable="true"]')||($={id:E.pointerId,x:E.clientX,y:E.clientY},Z.setPointerCapture(E.pointerId))},{signal:a});let t1=Z.querySelector("[data-navbar-drag-label]"),f=()=>{$=void 0,t1?.style.removeProperty("translate"),D()};Z.addEventListener("pointermove",E=>{if(!$||$.id!==E.pointerId)return;let O=E.clientX-$.x,M=E.clientY-$.y;!Z.hasAttribute("data-navbar-dragging")&&Math.hypot(O,M)<8||(Z.dataset.navbarDragging="touch",t1&&(t1.style.translate=`${O}px ${M}px`),P(document.elementFromPoint(E.clientX,E.clientY),E.clientY))},{signal:a}),Z.addEventListener("pointerup",E=>{if(!$||$.id!==E.pointerId)return;let O=E.clientX-$.x,M=E.clientY-$.y;if(f(),Math.abs(M)>=30&&Math.abs(M)>Math.abs(O)){let X=document.elementFromPoint(E.clientX,E.clientY);X&&Y(Z,X,E.clientY);return}!j?.querySelector('option[value="more"]')||Math.abs(O)<40||Math.abs(O)<1.5*Math.abs(M)||(j.value=O<0?"more":"bar",j.dispatchEvent(new Event("change")),p.textContent=O<0?"Moved to More.":"Moved to the bar.")},{signal:a}),Z.addEventListener("pointercancel",f,{signal:a})}b(),m.addEventListener("click",Z=>{if(!n||!(Z.target instanceof Element))return;let j=Z.target.closest("[data-navbar-move]"),$=j?.closest("[data-navbar-order-item]");if(j&&$){let t1=y.indexOf($),f=t1+Number(j.dataset.navbarMove);if(t1<0||f<0||f>=y.length)return;[y[t1],y[f]]=[y[f],y[t1]],p.textContent=`${$.querySelector("span")?.textContent} moved to position ${f+1}.`}else if(Z.target.closest("[data-navbar-order-reset]")){y=[...H];for(let t1 of H){let f=t1.querySelector("[data-navbar-placement]");f&&(f.value="auto")}p.textContent="Default order restored."}else return;b(),$&&(j?.disabled?$.querySelector("button:not(:disabled)"):j)?.focus()},{signal:a})}}function o2(a){let e=r0();for(let l of a.querySelectorAll("[data-phone-cap]"))v7.matches&&!e?l.dataset.navbarMaxVisible=l.dataset.phoneCap:delete l.dataset.navbarMaxVisible}v7.addEventListener("change",()=>{let a=J3();r7(a),i2();for(let[e,l]of q1)o2(e),l.sync()});var _3={magnify:!1,animations:{reflow:!0,popovers:!0,tap:!0,badges:!0},lens:{pressScale:[1.04,1.04],dragScale:[1.08,1.08]},contrast:{halo:!1,glow:!1},refractionSources:!1};function t4(a){for(let[e,l]of q1)e.isConnected||(l.destroy(),q1.delete(e));for(let e of a.querySelectorAll("[data-catalog-navbar]")){if(q1.has(e))continue;I2.set(e,e.cloneNode(!0)),$3(e);let l;if(e.hasAttribute("data-settings-nav"))l=Z2(e,{layout:"row",..._3});else if(e.hasAttribute("data-filter-strip"))l=Z2(e,{layout:"row",..._3,scrollCompact:N3(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),e.hidden=h2();else{let i=e.hasAttribute("data-navbar-rows"),h=e.hasAttribute("data-library-nav"),n=i&&h2();o2(e),l=Z2(e,{layout:i?"rows":"row",...i?{maxRows:2}:{},..._3,scrollCompact:N3(),overflow:r0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(o,m)=>{o.hasAttribute("data-scroll-jump")&&(m7=performance.now(),m==="up"||m==="down"?S2(m==="down"):r0()?S2(!1):W3())},onAction:o=>{o.hasAttribute("data-scroll-jump")&&(r0()||scrollY>=innerHeight*.5?S2(!1):W3())},...i&&e.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:n?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:o=>{S1("catalog-bars",o?"collapsed":"open","open"),Q3(o)}}:{}})}q1.set(e,l),i7(l)}B2(!0)}if($1){let a=0;new ResizeObserver(()=>{let e=$1.offsetHeight;if(e<=0)return;(!$1.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||a===0)&&(a=e,document.documentElement.style.setProperty("--catalog-navigation-space",`${e+20}px`))}).observe($1)}var X6=!1;function Zt(a){let e=document.querySelector("[data-scroll-jump]");if(!e||X6||!matchMedia("(any-pointer: coarse)").matches)return;let l,i,h=()=>{window.clearTimeout(n),window.clearTimeout(i),l?.remove()},n=window.setTimeout(()=>{let o=e.getBoundingClientRect();if(o.top<0||o.bottom>innerHeight||document.hidden)return;X6=!0;let m=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];r0()||m.push("Swipe sideways to show or hide the extra row."),l=document.createElement("p"),l.className="catalog-swipe-tip",l.setAttribute("role","tooltip"),l.textContent=m[Math.floor(Math.random()*m.length)],document.body.append(l);let g=l.offsetWidth,u=l.offsetHeight;l.style.left=`${Math.max(12,Math.min(o.right-g,innerWidth-g-12))}px`,l.style.top=`${o.top>u+12?o.top-u-8:o.bottom+8}px`,i=window.setTimeout(h,3200)},2e3+Math.random()*2500);e.addEventListener("pointerdown",h,{once:!0,signal:a}),a.addEventListener("abort",h,{once:!0})}var T2,K3,g7="catalog-banner-tones",s2=null,l2=[],Y3=0;function u7(){if(s2)return s2;try{s2=JSON.parse(localStorage.getItem(g7)||"{}")||{}}catch{s2={}}return s2}function Ft(a,e){let l=u7();l[a]=e;let i=Object.keys(l);for(let h of i.slice(0,Math.max(0,i.length-600)))delete l[h];try{localStorage.setItem(g7,JSON.stringify(l))}catch{}}async function St(a){let e=await fetch(`${S0}/banner/${encodeURIComponent(a)}`,{credentials:"same-origin"});if(!e.ok)return null;let l=URL.createObjectURL(await e.blob());try{let i=new Image;i.decoding="async",i.src=l,await i.decode();let h=document.createElement("canvas");h.width=h.height=40;let n=h.getContext("2d",{willReadFrequently:!0});if(!n)return null;n.drawImage(i,0,0,40,40);let o=n.getImageData(0,0,40,40).data,m=0,g=0;for(let u=0;u<o.length;u+=4){let p=o[u+3]/255;m+=p*(.2126*o[u]+.7152*o[u+1]+.0722*o[u+2])/255,g+=p}return g<o.length/4*.15?"dark":m/g>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(l)}}async function Et(){Y3+=1;try{for(let a=l2.shift();a;a=l2.shift()){let e=a.dataset.bannerId,l=a.dataset.bannerSrc;if(!e||!l)continue;let i=await St(e).catch(()=>null);if(i){Ft(l,i);for(let h of document.querySelectorAll(".banner-frame[data-banner-src]"))h.dataset.bannerSrc===l&&(h.dataset.tone=i)}}}finally{Y3-=1}}function I3(a){let e=a.dataset.theme==="dark"||!a.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,l=u7(),i=new Set(l2.map(h=>h.dataset.bannerSrc));for(let h of document.querySelectorAll(".banner-frame[data-banner-src]")){let n=h.dataset.bannerSrc;if(l[n]){h.dataset.tone=l[n];continue}!e||a.dataset.cardBannerTheme==="off"||i.has(n)||(i.add(n),l2.push(h))}for(;Y3<3&&l2.length;)Et()}function E2(){T2?.();let a=new AbortController;T2=()=>a.abort();let e=w=>document.cookie.split(";").some(A=>A.trim()===`catalog-health-${w}=off`);for(let w of document.querySelectorAll("[data-health-signal]")){let A=w.dataset.healthSignal??"";w.checked=!e(A),w.addEventListener("change",()=>{document.cookie=`catalog-health-${A}=off; Max-Age=${w.checked?0:31536e3}; Path=/; SameSite=Lax; Secure`},{signal:a.signal})}let l=document.querySelector("[data-health-view-url]")?.dataset.healthViewUrl;if(l&&!e("views")){let w=`catalog-health-view:${l}`,A=new Date().toISOString().slice(0,10);try{sessionStorage.getItem(w)!==A&&(sessionStorage.setItem(w,A),fetch(l,{method:"POST",keepalive:!0}).then(G=>{G.ok||sessionStorage.removeItem(w)}).catch(()=>sessionStorage.removeItem(w)))}catch{}}let i=document.querySelector("[data-feedback-rating]"),h=i?.querySelector('input[type="range"]'),n=i?.querySelector("[data-feedback-rating-value]");if(i&&h&&n){let w=i.querySelectorAll("[data-preview-star]"),A=()=>{let K=h.valueAsNumber;w.forEach((e1,i1)=>{e1.dataset.fill=K>=i1+1?"full":K>=i1+.5?"half":"empty"}),n.textContent=`${K} / 5`,h.setAttribute("aria-valuetext",`${K} out of 5 stars`)};A(),h.addEventListener("input",A,{signal:a.signal});let G=K=>{let e1=h.getBoundingClientRect(),i1=(K.clientX-e1.left)/e1.width,u1=Math.min(10,Math.max(1,Math.ceil(i1*10)));h.valueAsNumber=u1/2,A()};h.addEventListener("pointerdown",K=>{!K.isPrimary||K.button!==0||(K.preventDefault(),h.focus({preventScroll:!0}),h.setPointerCapture(K.pointerId),G(K))},{signal:a.signal}),h.addEventListener("pointermove",K=>{h.hasPointerCapture(K.pointerId)&&G(K)},{signal:a.signal})}let o=document.querySelector("[data-feedback-confirmation]"),m=o?.querySelector("[data-confirmation-title]"),g=o?.querySelector("[data-confirmation-copy]"),u=o?.querySelector("[data-confirmation-identity]"),p=o?.querySelector("[data-confirmation-accept]");if(o&&m&&g&&u&&p){let w;o.addEventListener("close",()=>{let A=w;w=void 0;let G=A?.querySelector('input[name="confirm"]');A&&G&&o.returnValue==="yes"&&(G.value="yes",A.requestSubmit(),G.value="")},{signal:a.signal});for(let A of document.querySelectorAll("[data-feedback-action]")){let G=A.querySelector('button[type="submit"]'),K=A.querySelector('input[name="confirm"]');if(!G||!K)continue;let e1=A.querySelector("textarea"),i1=A.dataset.feedbackAction==="edit",u1=A.querySelector('input[name="rating"]'),x=u1?.value,T=e1?.defaultValue,_=A.querySelector("[data-feedback-validation]"),W=()=>{let B=e1?.value.trim()??"",N=!!(e1&&B&&R4(B));G.disabled=!!(e1&&(!B||B.length>2e3||N||i1&&B===T&&u1?.value===x)),_&&(_.textContent=N?"Please remove profanity before posting.":"")};W(),e1?.addEventListener("input",W,{signal:a.signal}),u1?.addEventListener("input",W,{signal:a.signal}),A.addEventListener("submit",B=>{if(G.disabled){B.preventDefault();return}if(K.value==="yes"){G.disabled=!0,A.setAttribute("aria-busy","true");return}B.preventDefault();let N=A.dataset.feedbackAction==="clear-samples",q=N||A.dataset.feedbackAction==="delete";m.textContent=N?"Remove sample reviews?":q?"Delete your review?":i1?"Save your edit?":"Publish your review?",g.textContent=N?"This removes the generated reviews and their votes from this library.":q?"Your review will be removed from the catalog.":i1?"You can edit this review once. You can still delete it after saving.":"Your avatar, display name, username and Discord ID will be visible to people who can view the catalog.",u.hidden=q||i1,p.textContent=N?"Remove samples":q?"Delete review":i1?"Save edit":"Publish review",p.classList.toggle("feedback-confirmation__danger",q),w=A,o.returnValue="cancel",o.showModal()},{signal:a.signal})}}G4(a.signal);let H=document.querySelector("[data-review-setting]");if(H){let w=document.documentElement;H.checked=w.dataset.catalogReviews!=="off",H.addEventListener("change",()=>{let A=H.checked?"on":"off";S1("catalog-reviews",A,"on"),w.dataset.catalogReviews=A},{signal:a.signal})}let V=document.querySelector("[data-review-filters]");if(V){let w=V.querySelectorAll("[data-review-filter]"),A=document.querySelectorAll("[data-review-list]"),G=document.querySelector("[data-all-reviews]");V.hidden=!1;for(let K of w)K.addEventListener("click",()=>{for(let e1 of w)e1.setAttribute("aria-pressed",String(e1===K));for(let e1 of A)e1.hidden=e1.dataset.reviewList!==K.dataset.reviewFilter;if(G){let e1=new URL(G.href);K.dataset.reviewFilter==="popular"?e1.searchParams.set("review_sort","popular"):e1.searchParams.delete("review_sort"),G.href=e1.href}},{signal:a.signal})}let y=document.querySelector("[data-feedback-announcement]");if(y&&document.documentElement.dataset.catalogReviews!=="off"&&typeof y.showModal=="function"){let w="catalog-feedback-modal-dismissed",A=!1;try{A=sessionStorage.getItem(w)==="1"}catch{}A||(y.addEventListener("close",()=>{try{sessionStorage.setItem(w,"1")}catch{}},{once:!0,signal:a.signal}),y.showModal())}let b=document.querySelector("[data-surprise-notice], [data-feedback-notice]");if(b){let w=new URL(location.href);w.searchParams.delete(b.hasAttribute("data-feedback-notice")?"feedback_result":"surprise"),history.replaceState(history.state,"",w);let A=b.querySelector("[data-dismiss-surprise], [data-dismiss-notice]"),G=!1,K=()=>{if(G)return;if(G=!0,Z0()){b.remove();return}b.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>b.remove(),()=>b.remove())};A&&(A.hidden=!1,A.addEventListener("click",K,{signal:a.signal}));let e1=window.setTimeout(()=>{b.matches(":focus-within")||K()},9e3);a.signal.addEventListener("abort",()=>window.clearTimeout(e1),{once:!0})}d0(),t4(document),Zt(a.signal),kt(a.signal),i2(),n7(),bt(),wt();let z=document.getElementById("catalog-filters"),F=document.getElementById("open-catalog-filters"),k=document.getElementById("close-catalog-filters"),P=document.querySelector("[data-catalog-controls]");if(z&&F instanceof HTMLButtonElement&&k instanceof HTMLButtonElement&&P){let w=()=>z.style.setProperty("--filters-top",`${Math.round(P.getBoundingClientRect().bottom)}px`),A=[F,...document.querySelectorAll("[data-open-filters]")],G=()=>{for(let q of A)q.setAttribute("aria-expanded",String(!z.hidden))},K=[],e1=F,i1=document.documentElement,u1=0,x=q=>{e1=q;for(let J=z;J.parentElement&&J!==document.body;J=J.parentElement)for(let a1 of J.parentElement.children)!(a1 instanceof HTMLElement)||a1===J||a1.inert||a1.matches(".filter-backdrop, script")||(a1.inert=!0,K.push(a1));u1=window.scrollY,i1.style.setProperty("--catalog-filters-scroll-top",`-${u1}px`),i1.setAttribute("data-catalog-filters-open",""),w(),z.hidden=!1,G();let U=z.querySelector("#catalog-filter-title");U&&(U.tabIndex=-1,U.focus({preventScroll:!0}))},T=(q=!0)=>{if(!z.hidden){z.hidden=!0,i1.removeAttribute("data-catalog-filters-open"),i1.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:u1,behavior:"instant"}),G();for(let U of K.splice(0))U.inert=!1;q&&e1.focus({preventScroll:!0})}};K3=()=>T(!1),a.signal.addEventListener("abort",()=>{T(!1),K3=void 0},{once:!0});let _=q=>z.hidden?x(q):T();z.hidden=!0,G();let W=-1/0;Q6(F,q=>{q!==-1||!z.hidden||(W=performance.now(),x(F))},{signal:a.signal});let B=z.querySelector("[data-filter-swipe-handle]");B&&Q6(B,q=>{q===1&&T()},{signal:a.signal}),F.addEventListener("click",q=>{(q.detail===0||performance.now()-W>400)&&_(F)},{signal:a.signal});for(let q of A.slice(1))q.addEventListener("click",()=>_(q),{signal:a.signal});k.addEventListener("click",()=>T(),{signal:a.signal}),document.addEventListener("keydown",q=>{if(!z.hidden){if(q.key==="Escape")q.preventDefault(),T();else if(q.key==="Tab"){let U=[...z.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(v1=>v1.getClientRects().length&&(!(v1 instanceof HTMLInputElement)||v1.type!=="radio"||v1.checked)),J=U[0],a1=U.at(-1),o1=document.activeElement;J&&a1&&(q.shiftKey&&(o1===J||!(o1 instanceof HTMLElement&&U.includes(o1)))||!q.shiftKey&&o1===a1)&&(q.preventDefault(),(q.shiftKey?a1:J).focus())}}},{signal:a.signal}),document.addEventListener("pointerdown",q=>{z.hidden||!(q.target instanceof Element)||q.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||T()},{signal:a.signal});let N=()=>{z.hidden||requestAnimationFrame(w)};addEventListener("scroll",N,{passive:!0,signal:a.signal}),addEventListener("resize",N,{signal:a.signal}),new ResizeObserver(N).observe(P)}let D=document.querySelector("[data-catalog-controls]");if(D){let w=()=>{D.hasAttribute("data-compact")||(D.style.minHeight="",D.style.minHeight=`${Math.ceil(D.getBoundingClientRect().height)}px`)};w();let A=D.querySelector("[data-filter-count]"),G=D.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;A&&(A.textContent=String(G),A.hidden=G===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",G?`Filters, ${G} active`:"Filters"));let K=D.querySelector(".catalog-controls__chips"),e1=new ResizeObserver(w);K&&e1.observe(K),a.signal.addEventListener("abort",()=>e1.disconnect());let i1=()=>[...D.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],u1=(a1,o1)=>{let v1=Z0()?void 0:new Map(i1().map(Z1=>[Z1,Z1.getBoundingClientRect()]));if(a1(),!v1)return;let k1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[Z1,Y1]of v1){let R1=Z1.getBoundingClientRect();if(Z1.classList.contains("catalog-controls__chips")){R1.width&&Z1.animate([{opacity:0,transform:`translateY(${o1?-6:6}px)`},{opacity:1,transform:"none"}],k1);continue}Y1.width&&R1.width&&Math.abs(Y1.width-R1.width)>1&&Z1.animate([{width:`${Y1.width}px`,flexBasis:`${Y1.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${R1.width}px`,flexBasis:`${R1.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],k1)}if(o1)for(let Z1 of D.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))Z1.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},x=a1=>{a1!==D.hasAttribute("data-compact")&&u1(()=>{D.toggleAttribute("data-compact",a1),a1||D.removeAttribute("data-search-open")},!a1)},T=a1=>{a1!==D.hasAttribute("data-search-open")&&u1(()=>D.toggleAttribute("data-search-open",a1),a1)},_=D.querySelector(".catalog-search"),W=_?.querySelector('input[type="search"]'),B=!1,N=()=>{let a1=getComputedStyle(D);if(a1.position!=="sticky")return!1;let o1=parseFloat(a1.top)||0;return D.getBoundingClientRect().top<=o1+1},q=()=>{if(W&&document.activeElement===W||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let a1=B&&N();a1&&w(),x(a1)},U=q3({threshold:24},a1=>{B=a1,q()}),J=0;addEventListener("scroll",()=>{J||(J=requestAnimationFrame(()=>{J=0,D.hasAttribute("data-compact")!==(B&&N())&&q()}))},{passive:!0,signal:a.signal}),a.signal.addEventListener("abort",U),_?.addEventListener("click",()=>{!D.hasAttribute("data-compact")||D.hasAttribute("data-search-open")||(T(!0),W?.focus({preventScroll:!0}))},{signal:a.signal}),W?.addEventListener("blur",()=>{W.value||T(!1),requestAnimationFrame(q)},{signal:a.signal})}let Y=document.querySelector("#catalog-search-input"),Z=document.getElementById("catalog-suggestions");if(Y&&Z){let w=new URL(location.href);w.searchParams.set("autocomplete","1");let A,G,K,e1=[],i1=-1;Y.setAttribute("role","combobox"),Y.setAttribute("aria-autocomplete","list"),Y.setAttribute("aria-controls",Z.id),Y.setAttribute("aria-expanded","false");let u1=()=>{Z.hidden=!0,i1=-1,Y.setAttribute("aria-expanded","false"),Y.removeAttribute("aria-activedescendant")},x=U=>{i1=(U+e1.length)%e1.length,e1.forEach((a1,o1)=>a1.parentElement?.setAttribute("aria-selected",String(o1===i1)));let J=e1[i1].parentElement;J&&(Y.setAttribute("aria-activedescendant",J.id),J.scrollIntoView({block:"nearest"}))},T=U=>{if(!U.length)return u1();Z.replaceChildren(),e1=U.map((J,a1)=>{let o1=document.createElement("li");o1.id=`catalog-option-${a1}`,o1.setAttribute("role","option"),o1.setAttribute("aria-selected","false");let v1=document.createElement("a");v1.href=J.href,v1.className="button",v1.tabIndex=-1;let k1=document.createElement("span");k1.className="suggestion-avatar",k1.setAttribute("aria-hidden","true");let Z1=document.createElement("span");if(Z1.dataset.icon="github",k1.append(Z1),J.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let w1=document.createElement("img");w1.alt="",w1.decoding="async",w1.referrerPolicy="no-referrer",w1.addEventListener("error",()=>w1.remove(),{once:!0}),w1.src=J.avatar,k1.append(w1)}let Y1=document.createElement("span");Y1.className="suggestion-text";let R1=document.createElement("span");R1.className="suggestion-heading";let _0=document.createElement("strong");if(_0.textContent=J.name,R1.append(_0),J.lang){let w1=document.createElement("span");w1.className="language-pill suggestion-language",w1.textContent=J.lang;let t0=P3(J.lang);t0&&w1.style.setProperty("--language-color",t0),R1.append(w1)}for(let[w1,t0]of[["fork","Fork"],["addon","Add-on"]]){if(!J[w1])continue;let a0=document.createElement("span");a0.className=`kind-badge kind-badge--${w1}`,a0.textContent=t0,R1.append(a0)}let I0=document.createElement("small");return I0.textContent=J.repo,Y1.append(R1,I0),v1.append(k1,Y1),o1.append(v1),Z.append(o1),v1}),i1=-1,d0(Z),Z.hidden=!1,Y.setAttribute("aria-expanded","true"),Y.removeAttribute("aria-activedescendant")},_=()=>{clearTimeout(K),K=void 0,G?.abort(),G=void 0},W=async U=>{K=void 0;let J=new AbortController;G=J,w.searchParams.set("q",U);try{let a1=await fetch(w,{signal:J.signal});if(!a1.ok)return;let o1=await a1.json();if(J.signal.aborted)return;A={query:U,matches:o1},T(o1)}catch{}finally{G===J&&(G=void 0)}},B=(U=0)=>{_(),u1();let J=Y.value.trim();if(!(J.length<2)){if(A?.query===J){T(A.matches);return}U?K=window.setTimeout(()=>{W(J)},U):W(J)}},N=()=>{_(),u1()},q={signal:a.signal};a.signal.addEventListener("abort",_,{once:!0}),Y.addEventListener("input",U=>{U instanceof InputEvent&&U.isComposing?N():B(90)},q),Y.addEventListener("focus",()=>B(),q),Y.addEventListener("blur",N,q),Z.addEventListener("mousedown",U=>U.preventDefault(),q),Y.addEventListener("keydown",U=>{if(U.key==="Escape"&&(!Z.hidden||K!==void 0||G))U.preventDefault(),N();else if(U.key==="ArrowDown"||U.key==="ArrowUp"){if(Z.hidden&&K===void 0&&!G&&B(),Z.hidden||!e1.length)return;U.preventDefault(),x(U.key==="ArrowDown"?i1+1:i1<0?e1.length-1:i1-1)}else U.key==="Enter"&&!Z.hidden&&i1>=0&&(U.preventDefault(),e1[i1].click(),u1())},q),Z.addEventListener("click",N,q)}for(let w of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let A=w.dataset.healthSetting?`health-${w.dataset.healthSetting}`:`card-${w.dataset.cardSetting}`,G=`catalog-${A}`,K=`data-${A}`,e1=w.dataset.healthDefault??w.dataset.cardDefault??"on";try{w.checked=(localStorage.getItem(G)??e1)==="on"}catch{}w.addEventListener("change",()=>{let i1=w.checked?"on":"off";S1(G,i1,e1),i1===e1?document.documentElement.removeAttribute(K):document.documentElement.setAttribute(K,i1),A==="card-banner"&&(m1(),I3(j)),A==="card-banner-theme"&&I3(j)},{signal:a.signal})}let j=document.documentElement,$=document.querySelector("[data-news-teaser-toggle]");if($){let w=()=>{let A=j.dataset.newsTeaser==="collapsed";$.setAttribute("aria-expanded",String(!A));let G=A?"Expand recent releases":"Collapse recent releases";$.setAttribute("aria-label",G),$.title=G};w(),$.addEventListener("click",()=>{let G=j.dataset.newsTeaser==="collapsed"?"on":"collapsed";S1("catalog-news-teaser",G,"on"),G==="collapsed"?j.dataset.newsTeaser="collapsed":delete j.dataset.newsTeaser,w()},{signal:a.signal})}let t1=document.querySelector("[data-news-teaser-hide]");t1&&t1.addEventListener("click",()=>{S1("catalog-news-teaser","off","on"),j.dataset.newsTeaser="off"},{signal:a.signal});let f=document.querySelector("#catalog-news-teaser-show");if(f){try{f.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}f.addEventListener("change",()=>{f.checked?(S1("catalog-news-teaser","on","on"),delete j.dataset.newsTeaser):(S1("catalog-news-teaser","off","on"),j.dataset.newsTeaser="off")},{signal:a.signal})}let E=document.querySelector("#catalog-health-score-style");E&&(E.value=j.dataset.healthScoreStyle==="minimal"?"minimal":"round",E.addEventListener("change",()=>{let w=E.value;S1("catalog-health-score-style",w,"round"),w==="minimal"?j.dataset.healthScoreStyle=w:delete j.dataset.healthScoreStyle},{signal:a.signal}));let O=document.querySelector("#catalog-banner-size");O&&(O.value=j.dataset.bannerSize??"medium",O.addEventListener("change",()=>{let w=O.value;S1("catalog-banner-size",w,"medium"),w==="medium"?delete j.dataset.bannerSize:j.dataset.bannerSize=w},{signal:a.signal}));let M=document.querySelector("[data-card-preview-toggle]");if(M){let w=()=>M.setAttribute("aria-expanded",String(j.dataset.cardPreview!=="collapsed"));w(),M.addEventListener("click",()=>{let A=j.dataset.cardPreview!=="collapsed";A?j.dataset.cardPreview="collapsed":delete j.dataset.cardPreview,S1("catalog-card-preview",A?"collapsed":"open","open"),w()},{signal:a.signal})}let X=()=>{let w=document.getElementById("banner-theme-setting");if(!w)return!1;let A=document.querySelector(".card-preview"),G=A&&getComputedStyle(A).position==="sticky"?A.getBoundingClientRect().height:0,K=innerHeight-G,e1=w.getBoundingClientRect();return scrollTo({top:scrollY+e1.top-G-Math.max(16,(K-e1.height)/2),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),w.classList.remove("setting-row--highlight"),w.offsetWidth,w.classList.add("setting-row--highlight"),w.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>X(),60),document.addEventListener("click",w=>{w.target instanceof Element&&w.target.closest(".banner-adapted")&&(w.preventDefault(),w.stopPropagation(),X()||location.assign(`${S0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:a.signal});let m1=()=>{if(j.dataset.cardBanner!=="off")for(let w of document.querySelectorAll("template[data-card-banner]")){let A=w.content.firstElementChild?.cloneNode(!0),G=A instanceof HTMLElement?A.querySelector("img"):null;!(A instanceof HTMLElement)||!G||(G.addEventListener("error",()=>A.remove(),{once:!0}),w.replaceWith(A))}};m1(),I3(j);for(let w of document.querySelectorAll(".repo-avatar")){let A=()=>{w.hidden=!0,w.parentElement?.classList.remove("has-avatar")};w.addEventListener("error",A,{once:!0}),w.complete&&!w.naturalWidth&&A()}}var p7=a=>a.dataset.catalogDestination??a.getAttribute("aria-label")??void 0;function $6(a,e,l=!1){if(!$1)return;let i=$1.querySelector(a),h=e.querySelector(`.catalog-floating-navigation ${a}`),n=i?q1.get(i):void 0;if(i&&h&&n&&i.hasAttribute("data-navbar-rows")===h.hasAttribute("data-navbar-rows")&&i.hasAttribute("data-library-nav")===h.hasAttribute("data-library-nav")&&i.hasAttribute("data-navbar-collapsible")===h.hasAttribute("data-navbar-collapsible")){d0(h),I2.set(i,h.cloneNode(!0)),$3(h),o2(h),s4(h);let m=h.querySelector("[data-scroll-top]");m&&(m.hidden=!O3),n.update(h,{key:p7});return}i&&(n?.destroy(),q1.delete(i),i.remove()),h&&(l?$1.prepend(h):$1.append(h),d0(h),t4($1))}function t7(a){$6("[data-filter-strip]",a,!0),$6("[data-catalog-navbar]:not([data-filter-strip])",a),Q3(h2())}var F0,a7,c7=new Map,S0=(document.body.dataset.catalogBase||"/discord/libraries").replace(/\/+$/,""),Bt=a=>{let e=a.replace(/\/+$/,"")||"/";return e!==S0&&!e.startsWith(`${S0}/`)?!1:!e.startsWith(`${S0}/assets/`)&&e!==`${S0}/summary.json`};function d7(a){return new DOMParser().parseFromString(a,"text/html")}async function Dt(a){let e=[...a.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(o=>o.getAttribute("href")).filter(o=>!!o),l=new Set(e),i=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],h=new Set(i.map(o=>o.getAttribute("href")??"")),n=[];for(let o of e){if(h.has(o))continue;let m=document.createElement("link");m.rel="stylesheet",m.href=o,m.setAttribute("data-page-style",""),n.push(new Promise(g=>{m.addEventListener("load",()=>g(),{once:!0}),m.addEventListener("error",()=>g(),{once:!0})})),document.head.append(m)}return n.length&&await Promise.all(n),()=>{for(let o of i){let m=o.getAttribute("href")??"";l.has(m)||o.remove()}}}var qt=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],e7=a=>{let e=(a.dataset.detailContent??"").split("-").pop()??"";return qt.indexOf(["pulls","commits","stars","changes"].includes(e)?"issues":e)};function Tt(a,e){let l=e7(a),i=e7(e);Z0()||(e.style.setProperty("--tab-shift",l<0||i<0||l===i?"0px":i>l?"18px":"-18px"),e.classList.add("catalog-tab-in"),e.addEventListener("animationend",()=>e.classList.remove("catalog-tab-in"),{once:!0})),a.replaceWith(e)}function z7(a){let e=a.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),l=["issues","pulls","commits","stars","changes"];try{let i="catalog-activity-tab";e&&l.includes(e)&&localStorage.setItem(i,e);let h=localStorage.getItem(i);if(!h||!l.includes(h))return;for(let n of a.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let o=new URL(n.getAttribute("href")??"",location.href),m=o.pathname.match(/^(.*\/library\/\d+)(?:\/[^/]+)?$/);m?o.pathname=`${m[1]}/${h}`:o.searchParams.set("tab",h),n.setAttribute("href",o.pathname+o.search+o.hash)}}catch{}}function b7(a){let e=document.querySelector("main"),l=a.querySelector("main");if(!e||!l)return!1;z7(a);let i=e.querySelector("[data-detail-content]"),h=l.querySelector("[data-detail-content]"),n=!!(i&&h&&i.dataset.detailContent===h.dataset.detailContent),o=e.querySelector(".library-page[data-library]"),m=l.querySelector(".library-page[data-library]");if(!n&&i&&h&&o&&m&&o.dataset.library===m.dataset.library)return Tt(i,h),document.title=a.title,t7(a),E2(),B2(!0),!0;if(n&&i&&h){R3()||h.classList.add("catalog-swapped"),i.replaceWith(h),e.querySelector("[data-scan-status]")?.remove();let g=l.querySelector("[data-scan-status]");g&&h.before(g),d0(h),n7(h),t4(h),(h.dataset.detailContent?.startsWith("settings")||h.querySelector("#review-list"))&&E2()}else T2?.(),T2=void 0,R3()||l.classList.add("catalog-swapped"),e.replaceWith(l),E2();return document.title=a.title,document.body.toggleAttribute("data-catalog-busy",a.body.hasAttribute("data-catalog-busy")),t7(a),i2(),B2(!0),n}function a4(){clearTimeout(a7),document.body.hasAttribute("data-catalog-busy")&&(a7=window.setTimeout(Pt,2500))}async function Pt(){let a=location.href;try{let e=await fetch(a,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(e.ok&&location.href===a&&!F0){let l=d7(await e.text());!l.body.hasAttribute("data-catalog-busy")&&location.href===a&&!F0&&b7(l)}}catch{}finally{a4()}}function _t(a){let e=a?document.getElementById(decodeURIComponent(a.slice(1))):null;if(!e)return!1;let l=e.closest("details");return l&&(l.open=!0),e.scrollIntoView(),!0}async function c4(a,e,l){K3?.(),F0?.abort();let i=new AbortController;F0=i;let h=document.querySelector("main");h?.setAttribute("aria-busy","true");try{let n=await fetch(a,{method:l?"POST":"GET",body:l,signal:i.signal,cache:"no-store"});if(!n.ok)throw new Error("Catalog request failed.");let o=d7(await n.text());if(i.signal.aborted)return;if(!o.querySelector("main")||!o.querySelector(".catalog-floating-navigation"))throw new Error("Catalog response was incomplete.");let m=await Dt(o);if(i.signal.aborted)return;let g=y=>(new URL(y).pathname.replace(/\/+$/,"")||"/")===S0,u=yt()&&g(location.href)&&g(a.href)?scrollY:null;if(e==="push"){c7.set(location.href,scrollY);let y=new URL(n.url);y.hash=a.hash,y.href!==location.href&&history.pushState({catalogVisit:!0},"",y)}let p=()=>{let y=b7(o);if(m(),e==="pop")scrollTo(0,c7.get(location.href)??0);else if(!_t(location.hash)&&!l)if(u!==null)scrollTo(0,u);else if(y){let b=document.querySelector("[data-detail-content]");b&&b.getBoundingClientRect().top<0&&b.scrollIntoView({block:"start"})}else{scrollTo(0,0);let b=document.querySelector("main h1");b?.setAttribute("tabindex","-1"),b?.focus({preventScroll:!0})}},H=document.querySelector(".library-page[data-library]")?.dataset.library,V=H!==void 0&&H===o.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,V)p();else{let y=$1?.querySelector(".site-navbar"),b=y&&K6(I2.get(y)??y),z=o.querySelector(".catalog-floating-navigation .site-navbar"),F=z&&K6(z);b&&F&&b[0]===F[0]&&b[1]!==F[1]&&(document.documentElement.dataset.navDirection=F[1]>b[1]?"forward":"back"),await G3(p)}}catch{if(!i.signal.aborted)if(!l)location.assign(a);else{let n=document.createElement("p");n.className="status",n.setAttribute("role","alert"),n.textContent="Could not start the GitHub refresh. Try again in a moment.",h?.prepend(n)}}finally{F0===i&&(F0=void 0,h?.removeAttribute("aria-busy"),a4())}}document.addEventListener("click",a=>{let e=a.target instanceof Element?a.target:null;if(!e)return;let l=e.closest("[data-widget-embed]");if(l){let o=l.dataset.widgetEmbed,m=l.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(o&&m){let g=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&s7.matches,u=document.createElement("iframe");u.src=`https://discord.com/widget?id=${encodeURIComponent(o)}&theme=${g?"dark":"light"}`,u.title="Discord server widget",u.width="100%",u.height="420",u.setAttribute("allowtransparency","true"),u.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),m.replaceChildren(u),m.hidden=!1,l.remove()}return}let i=e.closest("[data-media-view]");if(i){a.preventDefault(),a.stopPropagation();let o=document.querySelector("[data-media-lightbox]");if(o&&!o.open){let m=i.dataset.mediaGroup,g=m?[...document.querySelectorAll(`[data-media-view][data-media-group="${CSS.escape(m)}"]`)]:[i],u=Math.max(0,g.indexOf(i)),p=1,H=0,V=0,y=null,b=0,z=0,F=0,k=0,P=o.querySelector("[data-lightbox-stage]"),D=o.querySelector("[data-lightbox-img]"),Y=o.querySelector("[data-lightbox-caption]"),Z=o.querySelector("[data-lightbox-count]"),j=o.querySelector("[data-lightbox-open]"),$=o.querySelector('[data-lightbox-step="-1"]'),t1=o.querySelector('[data-lightbox-step="1"]'),f=o.querySelector('[data-lightbox-zoom="out"]'),E=o.querySelector('[data-lightbox-zoom="in"]'),O=o.querySelector('[data-lightbox-zoom="reset"]'),M=o.querySelector('[data-lightbox-zoom="reset-btn"]'),X=(B=!1)=>{if(p<=1)H=0,V=0;else if(P&&D){let N=Math.max(0,(D.offsetWidth*p-P.clientWidth)/2+40),q=Math.max(0,(D.offsetHeight*p-P.clientHeight)/2+40);H=Math.min(N,Math.max(-N,H)),V=Math.min(q,Math.max(-q,V))}D&&(D.dataset.animate=B?"1":"",D.style.transform=p===1&&H===0&&V===0?"":`translate3d(${H}px, ${V}px, 0) scale(${p})`,D.dataset.zoomed=p>1?"1":""),O&&(O.textContent=`${Math.round(p*100)}%`),f&&(f.disabled=p<=1),E&&(E.disabled=p>=4),M&&(M.disabled=p===1&&H===0&&V===0)},m1=(B,N=!1)=>{p=Math.min(4,Math.max(1,Math.round(B*4)/4)),X(N)},w=(B=!1)=>{p=1,H=0,V=0,X(B)},A=g.map(B=>{let N=new Image;return N.decoding="async",N.src=B.dataset.mediaSrc||"",N}),G=0,K=B=>{u=(B+g.length)%g.length;let N=g[u],q=N.dataset.mediaSrc||"",U=N.dataset.mediaAlt||"",J=N.dataset.mediaCaption||U;Y&&(Y.textContent=J),j&&(j.href=q);let a1=g.length>1;if(Z&&(Z.textContent=`${u+1} / ${g.length}`,Z.hidden=!a1),$&&($.hidden=!a1),t1&&(t1.hidden=!a1),w(!1),D){let o1=++G;if(D.alt=U,D.getAttribute("src")!==q){D.dataset.loading="1";let v1=()=>{o1===G&&(D.dataset.loading="")};D.addEventListener("load",v1,{once:!0}),D.addEventListener("error",v1,{once:!0}),D.src=q,D.complete&&D.naturalWidth>0&&v1()}}},e1=B=>{let N=B.target instanceof Element?B.target.closest("[data-lightbox-step]"):null;if(N){B.preventDefault(),B.stopPropagation(),K(u+Number(N.dataset.lightboxStep||0));return}let q=B.target instanceof Element?B.target.closest("[data-lightbox-zoom]"):null;if(!q)return;B.preventDefault(),B.stopPropagation();let U=q.dataset.lightboxZoom;U==="in"?m1(p+.5,!0):U==="out"?m1(p-.5,!0):w(!0)},i1=B=>{B.key==="+"||B.key==="="?(B.preventDefault(),m1(p+.5,!0)):B.key==="-"||B.key==="_"?(B.preventDefault(),m1(p-.5,!0)):B.key==="0"?(B.preventDefault(),w(!0)):g.length>1&&B.key==="ArrowLeft"?(B.preventDefault(),K(u-1)):g.length>1&&B.key==="ArrowRight"&&(B.preventDefault(),K(u+1))},u1=B=>{B.preventDefault(),m1(p+(B.deltaY<0?.25:-.25),!1)},x=()=>{p>1?w(!0):m1(2,!0)},T=B=>{p<=1||B.button!==0||!D||(y=B.pointerId,b=B.clientX,z=B.clientY,F=H,k=V,D.dataset.dragging="1",D.setPointerCapture(B.pointerId))},_=B=>{y===B.pointerId&&(H=F+(B.clientX-b),V=k+(B.clientY-z),X(!1))},W=B=>{y===B.pointerId&&(y=null,D&&(D.dataset.dragging="",D.hasPointerCapture(B.pointerId)&&D.releasePointerCapture(B.pointerId)))};o.addEventListener("click",e1),o.addEventListener("keydown",i1),P?.addEventListener("wheel",u1,{passive:!1}),D?.addEventListener("dblclick",x),D?.addEventListener("pointerdown",T),D?.addEventListener("pointermove",_),D?.addEventListener("pointerup",W),D?.addEventListener("pointercancel",W),o.addEventListener("close",()=>{o.removeEventListener("click",e1),o.removeEventListener("keydown",i1),P?.removeEventListener("wheel",u1),D?.removeEventListener("dblclick",x),D?.removeEventListener("pointerdown",T),D?.removeEventListener("pointermove",_),D?.removeEventListener("pointerup",W),D?.removeEventListener("pointercancel",W)},{once:!0}),K(u),o.showModal()}return}let h=e.closest("[data-dialog-open]");if(h){let o=h.dataset.dialogOpen,m=o?document.getElementById(o):null;m instanceof HTMLDialogElement&&(m.addEventListener("close",()=>{for(let g of m.querySelectorAll("video"))g.pause()},{once:!0}),m.showModal());return}let n=e.closest("[data-dialog-close]");if(n){let o=n.closest("dialog");o instanceof HTMLDialogElement&&o.close();return}e instanceof HTMLDialogElement&&(e.classList.contains("feature-dialog")||e.classList.contains("media-lightbox"))&&e.close()});document.addEventListener("keydown",a=>{if(a.key!=="Enter"&&a.key!==" ")return;let e=a.target instanceof HTMLElement?a.target.closest("[data-media-view]"):null;!e||e.tagName==="BUTTON"||e.tagName==="A"||(a.preventDefault(),e.click())});document.addEventListener("click",a=>{if(a.defaultPrevented||a.button!==0||a.metaKey||a.ctrlKey||a.altKey||a.shiftKey)return;let e=a.target instanceof Element?a.target.closest("a[href]"):null;if(!e||e.target||e.hasAttribute("download"))return;let l=new URL(e.href);l.origin!==location.origin||!Bt(l.pathname)||l.pathname===location.pathname&&l.search===location.search&&l.hash||(a.preventDefault(),l.href!==location.href&&c4(l,"push"))});document.addEventListener("submit",a=>{let e=a.target;if(!(e instanceof HTMLFormElement))return;let l=a.submitter instanceof HTMLButtonElement?a.submitter.value:"",i=e.method==="post"&&["discover","refresh-all","refresh"].includes(l);if(e.id!=="catalog-query"&&!i||(a.preventDefault(),i&&(F0||document.body.hasAttribute("data-catalog-busy"))))return;let h=new URLSearchParams;for(let[o,m]of new FormData(e,a.submitter))typeof m=="string"&&h.append(o,m);let n=new URL(e.getAttribute("action")||location.href,location.href);i||(n.search=h.toString()),c4(n,"push",i?h:void 0)});window.addEventListener("popstate",()=>{c4(new URL(location.href),"pop")});z7(document);E2();a4();function It(a,e){let l=a.getBoundingClientRect(),i=e.offsetWidth,h=Math.min(Math.max(8,l.left+l.width/2-i/2),innerWidth-i-8),n=l.bottom+12+e.offsetHeight<=innerHeight;e.style.left=`${h}px`,e.style.top=`${n?l.bottom+12:Math.max(8,l.top-12-e.offsetHeight)}px`,e.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,l.left+l.width/2-h),i-16)}px`),e.dataset.side=n?"below":"above"}function e4(a){for(let e of document.querySelectorAll(".health-peek:popover-open"))a instanceof Node&&(e.contains(a)||document.querySelector(`[popovertarget="${e.id}"]`)?.contains(a))||e.hidePopover()}document.addEventListener("pointerdown",a=>e4(a.target),!0);addEventListener("scroll",()=>e4(),{passive:!0,capture:!0});addEventListener("resize",()=>e4());document.addEventListener("toggle",a=>{let e=a.target;if(!(e instanceof HTMLElement)||!e.classList.contains("health-peek")||!e.matches(":popover-open"))return;let l=document.querySelector(`[popovertarget="${e.id}"]`);l&&It(l,e)},!0);var w7=matchMedia("(hover: hover) and (pointer: fine)"),P2=0;document.addEventListener("pointerover",a=>{if(!w7.matches)return;let e=a.target.closest("[data-health-peek]");e&&(clearTimeout(P2),P2=window.setTimeout(()=>{let l=document.getElementById(e.getAttribute("popovertarget")??"");l&&!l.matches(":popover-open")&&l.showPopover()},250))});document.addEventListener("pointerout",a=>{if(!w7.matches)return;let e=a.target.closest("[data-health-peek], .health-peek"),l=a.relatedTarget?.closest("[data-health-peek], .health-peek");!e||l||(clearTimeout(P2),P2=window.setTimeout(()=>{for(let i of document.querySelectorAll(".health-peek:popover-open"))i.matches(":hover")||i.hidePopover()},200))});function s4(a=document){let e=a.querySelector("[data-whats-new-tour]");if(!e||e.dataset.bound)return;e.dataset.bound="1";let l=e.dataset.latest??"",i=e.querySelector("[data-tour-slides]"),h=e.querySelector("[data-tour-count]"),n=e.querySelector('[data-tour-step="-1"]'),o=e.querySelector('[data-tour-step="1"]'),m=i.children.length,g=0,u=0,p=()=>Math.min(m-1,Math.max(0,Math.round(i.scrollLeft/Math.max(1,i.clientWidth)))),H=()=>{h.textContent=`${g+1} of ${m}`,n.disabled=g===0,o.textContent=g===m-1?o.dataset.doneLabel:o.dataset.nextLabel},V=()=>{S1("catalog-whats-new-seen",l,""),e.hidden=!0,document.documentElement.removeAttribute("data-tour-showing")},y=k=>{let P=g+k;if(P>=m)return V();g=Math.max(0,P),H(),u=Date.now(),i.scrollTo({left:g*i.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},b=0;i.addEventListener("scroll",()=>{clearTimeout(b),b=window.setTimeout(()=>{Date.now()-u<700||(g=p(),e.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),H())},120)},{passive:!0}),n.addEventListener("click",()=>y(-1)),o.addEventListener("click",()=>y(1));for(let k of e.querySelectorAll("[data-tour-close], [data-tour-done]"))k.addEventListener("click",V);e.addEventListener("keydown",k=>{k.key==="Escape"?V():k.key==="ArrowRight"?y(1):k.key==="ArrowLeft"&&y(-1)});let z=()=>{d0(e),e.hidden=!1,document.documentElement.setAttribute("data-tour-showing",""),g=0,i.scrollTo({left:0}),H(),o.focus({preventScroll:!0})};e.addEventListener("tour:open",z);let F=!1;try{F=localStorage.getItem("catalog-whats-new-seen")===l}catch{F=!0}e.hasAttribute("data-autoshow")&&!F&&z()}s4();document.addEventListener("click",a=>{if(!a.target.closest("[data-tour-open]"))return;let e=document.querySelector("[data-whats-new-tour]");e&&(s4(e.parentElement??document),e.dispatchEvent(new Event("tour:open")))});

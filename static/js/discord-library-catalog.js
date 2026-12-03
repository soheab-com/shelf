function S3(c,e){let h=(typeof c.source=="function"?c.source:()=>c.source)()??window,i=Math.max(1,c.threshold??16),n=new AbortController,r=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let f=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,f.scrollHeight-innerHeight))},m=!1,u=r(),p=0;return h.addEventListener("scroll",()=>{p||(p=requestAnimationFrame(()=>{p=0;let f=r();if(m){if(u=Math.max(u,f),u-f<i&&f>0)return;m=!1}else{if(u=Math.min(u,f),f-u<i)return;m=!0}u=f,e(m)}))},{passive:!0,signal:n.signal}),()=>{n.abort(),cancelAnimationFrame(p)}}function h8(c,e){let l=c.getBoundingClientRect(),h=l.width*l.height,i=0,n=0,r=!1;if(!h)return{tone:"light",busy:!1};for(let m of e){let u=(m.getAttribute("data-navbar-backdrop")??"").split(/\s+/),p=m.getBoundingClientRect(),f=Math.min(p.right,l.right)-Math.max(p.left,l.left),F=Math.min(p.bottom,l.bottom)-Math.max(p.top,l.top);if(f<=0||F<=0)continue;let Z=f*F/h;u.includes("dark")&&(i+=Z),u.includes("light")&&(n+=Z),u.includes("busy")&&Z>.18&&(r=!0)}return{tone:i>=.5&&i>n?"dark":"light",busy:r}}function i8(c,e,l){let h,i,n,r={tone:"light",busy:!1},m=null,u,p=0;function f(){let C=i?.adaptiveTint,M=typeof C=="object"?C.busy??34:34,S=C&&r.busy?Math.min(h??60,M):h;S!==m&&(m=S,c.classList.toggle("lg-navbar--custom-tint",S!==void 0),c.classList.toggle("lg-navbar--clear",S===100),l?.setTransparency(S),S===void 0?c.style.removeProperty("--lg-nav-tint"):c.style.setProperty("--lg-nav-tint",String(1-S/100)))}function F(){let C=i?.regions??"[data-navbar-backdrop]";return typeof C=="string"?document.querySelectorAll(C):C()}function Z(){if(!i&&!n){c.hasAttribute("data-lg-navbar-backdrop")&&c.removeAttribute("data-lg-navbar-backdrop"),c.classList.remove("lg-navbar--busy"),r={tone:"light",busy:!1},f();return}let C=i?h8(c,F()):{tone:"light",busy:!1};r={tone:n?.tone??C.tone,busy:n?.busy??C.busy},c.getAttribute("data-lg-navbar-backdrop")!==r.tone&&c.setAttribute("data-lg-navbar-backdrop",r.tone),c.classList.toggle("lg-navbar--busy",r.busy),f()}function A(){p||(p=e.frame(()=>{p=0,Z()}))}return{setTransparency(C){if(C!==void 0&&(!Number.isFinite(C)||C<0||C>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=C,f()},setContrast(C){if(i=C===!0?{}:C||void 0,c.classList.toggle("lg-navbar--no-halo",i?.halo===!1),c.classList.toggle("lg-navbar--no-glow",i?.glow===!1),u?.abort(),u=void 0,i){u=new AbortController;let M={passive:!0,capture:!0,signal:u.signal};addEventListener("scroll",A,M),addEventListener("resize",A,M)}Z()},setBackdrop(C){n=C&&(C.tone!==void 0||C.busy!==void 0)?{...C}:void 0,Z()},update:Z,destroy(){u?.abort()}}}var o8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,$0=new Set,I4=!1;function r8(c){$0.add(c),!(I4||typeof document>"u")&&(I4=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let e of[...$0])e()}))}function N1(c,e,{response:l=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/l)**2,m=4*Math.PI*h/l,u=c,p=0,f=c,F=0,Z=0,A=()=>{cancelAnimationFrame(F),C()},C=()=>{$0.delete(A),u=f,p=0,F=0,e(u),n?.(u)},M=S=>{let y=Math.min((S-Z)/1e3,.1);Z=S;let z=Math.max(4,Math.ceil(y*240));for(let _=0;_<z;_++){let T=y/z;p+=(-r*(u-f)-m*p)*T,u+=p*T}if(Math.abs(p)<i*10&&Math.abs(u-f)<i){C();return}e(u),F=requestAnimationFrame(M)};return{to(S,y){if(f=S,o8()){cancelAnimationFrame(F),C();return}y!==void 0&&(p=y),F||(Z=performance.now(),F=requestAnimationFrame(M),r8(A))},set(S){$0.delete(A),cancelAnimationFrame(F),F=0,u=f=S,p=0,e(u)},stop(){$0.delete(A),cancelAnimationFrame(F),F=0,p=0},get value(){return u},get target(){return f},get moving(){return F!==0}}}var n8=.55;function R4(c,e,l=n8){if(e<=0||c===0)return 0;let h=(1-1/(l*Math.abs(c)/e+1))*e;return c<0?-h:h}function G4(c,e,l,h){return c>l?l+R4(c-l,h):c<e?e-R4(e-c,h):c}var m8=0;function v8(c){let e=new Map;function l(i,n,r,m){if(!c()){m?.();return}let u=N1(n,p=>{i.style.scale=String(Math.max(0,p))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{i.style.removeProperty("scale"),m?.()}});u.set(n),u.to(r)}function h(i,n){let r=e.get(i),m=n&&!("count"in n&&n.count<=0)?n:null;if(r&&(r.text.remove(),r.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",r.describedBy),e.delete(i),!m)){let Z=r.badge;l(Z,1,0,()=>Z.remove())}if(!m)return;let u=r?.badge??document.createElement("span"),p=u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"");u.className="lg-navbar__badge",u.setAttribute("aria-hidden","true"),delete u.dataset.tone;let f=document.createElement("span");if(f.className="lg-navbar__sr",f.id=`lg-navbar-badge-${++m8}`,"count"in m){let Z=m.max??99;u.dataset.kind="count",u.textContent=m.count>Z?`${Z}+`:String(m.count),f.textContent=m.label??`${m.count} new`}else"dot"in m?(u.dataset.kind="dot",u.textContent="",f.textContent=m.label??"New"):(u.dataset.kind="status",u.dataset.tone=m.status,u.textContent="",f.textContent=m.label);let F=i.getAttribute("aria-describedby");r||i.append(u),i.append(f),i.setAttribute("aria-describedby",[F,f.id].filter(Boolean).join(" ")),e.set(i,{badge:u,text:f,describedBy:F}),r?p!==u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"")&&l(u,1.35,1):l(u,0,1)}return{entries:e,set:h,forget:i=>{e.delete(i)},destroy(){for(let[i,n]of e)n.badge.remove(),n.text.remove(),n.describedBy===null?i.removeAttribute("aria-describedby"):i.setAttribute("aria-describedby",n.describedBy);e.clear()}}}var O4=":scope > button, :scope > a[href]",k3="data-navbar-context",g8="M5 12h.01M12 12h.01M19 12h.01",u8="M12 5h.01M12 12h.01M12 19h.01",H2=":scope > [data-navbar-section]",Y1=c=>[...c.querySelectorAll(O4)],L3=c=>c.hasAttribute("data-navbar-action"),H3=c=>!c.closest("[data-navbar-no-swipe]"),p1=c=>!c.hidden&&!(c instanceof HTMLButtonElement&&c.disabled)&&!c.closest("[inert]")&&c.getClientRects().length>0&&!(c.hasAttribute("data-navbar-hide-icon")&&c.hasAttribute("data-navbar-hide-label")),c0=c=>{let e=Number(c.getAttribute("data-navbar-row"));return Number.isFinite(e)&&e>0?e:void 0},T1=c=>parseFloat(c)||0;function Z3(c){let e="http://www.w3.org/2000/svg",l=document.createElementNS(e,"svg");for(let[i,n]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))l.setAttribute(i,n);l.setAttribute("data-navbar-icon","");let h=document.createElementNS(e,"path");return h.setAttribute("d",c),l.append(h),l}function j4(c){if(c)return c===!0?{style:"menu"}:typeof c=="string"?{style:c}:c}function p8(c,e,l){let h;function i(r,m={}){h&&n(!1),l.closePopovers();let u=c.contains(document.activeElement),p=m.placement??"replace",f=p instanceof HTMLElement?p:void 0;if(f&&(!c.contains(f)||f===c))throw new Error("The placement must be a section or item of this navbar.");let F=f!==void 0&&!f.hasAttribute("data-navbar-section"),Z=r.map(y=>({node:y,className:y.className,style:y.getAttribute("style")})),A;if(m.back){let y=m.back===!0?{}:m.back;A=document.createElement("button"),A.type="button",A.className="lg-navbar__back";for(let T of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])A.setAttribute(T,T==="data-navbar-overflow"?"never":"");let z=y.icon?y.icon.cloneNode(!0):Z3("M15 5l-7 7 7 7");z.setAttribute("data-navbar-icon",""),z.setAttribute("aria-hidden","true");let _=document.createElement("span");_.setAttribute("data-navbar-label",""),_.textContent=y.label??"Back",A.append(z,_)}let C=[],M=A?[A,...r]:[...r];if(F)C.push(...M);else{let y;for(let z of M){if(z.hasAttribute("data-navbar-section")){y=void 0,C.push(z);continue}y||(y=document.createElement("div"),y.setAttribute("data-navbar-section",""),y.setAttribute("data-navbar-generated",""),C.push(y)),y.append(z)}}let S=m.look;for(let y of C)if(y.setAttribute(k3,""),m.className&&y.classList.add(...m.className.split(/\s+/).filter(Boolean)),!!S){for(let[z,_]of Object.entries(e)){let T=S.colors?.[z];T&&y.style.setProperty(_,T)}S.background!==void 0&&CSS.supports("background",S.background)&&y.style.setProperty("--lg-nav-background",S.background),S.transparency!==void 0&&y.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,S.transparency))/100))}if(h={inserted:C,restore:Z,back:A,replace:p==="replace",hidden:f,onBack:m.onBack,current:l.items().find(y=>y.getAttribute("aria-current")==="page"),label:c.getAttribute("aria-label")},p==="replace")c.append(...C),c.classList.add("lg-navbar--context"),c.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),c.style.removeProperty("--_lg-rows-width");else if(p==="start"){let y=[...c.children].find(z=>z.matches("[data-navbar-section], button, a[href]"));for(let z of C)c.insertBefore(z,y??null)}else p==="end"?c.append(...C):f&&(f.after(...C),f.setAttribute("data-navbar-context-hidden",""));m.label&&c.setAttribute("aria-label",m.label),l.sync(),u&&(A??l.items().find(y=>C.some(z=>z.contains(y))&&p1(y)))?.focus({preventScroll:!0})}function n(r=!0){if(!h)return;let{inserted:m,restore:u,current:p,label:f,hidden:F,back:Z}=h,A=m.some(C=>C.contains(document.activeElement));for(let C of m){for(let M of C.querySelectorAll('[aria-current="page"]'))M.removeAttribute("aria-current");C.getAttribute("aria-current")==="page"&&C.removeAttribute("aria-current"),C.remove()}Z?.remove();for(let{node:C,className:M,style:S}of u)C.remove(),C.removeAttribute(k3),C.className=M,S===null?C.removeAttribute("style"):C.setAttribute("style",S);F?.removeAttribute("data-navbar-context-hidden"),h=void 0,c.classList.remove("lg-navbar--context"),f===null?c.removeAttribute("aria-label"):c.setAttribute("aria-label",f),p?.isConnected&&l.markCurrent(p),l.sync(),r&&A&&(p&&p1(p)?p:l.lastMore()??l.items().find(p1))?.focus({preventScroll:!0})}return{get state(){return h},show:i,hide:n}}var A3=new Map;function d8(c,e,l,h,i,n){let r=e.group?A3.get(e.group)??new Set:void 0,m={itemAt:l,enabled:h,hooks:n};r&&e.group&&(e.swipe!==!1&&c.classList.add("lg-navbar--hover-group"),r.add(m),A3.set(e.group,r));function u(b,V){let R=l(b);if(R||!V||!r)return R;for(let d of r){if(d===m||!d.enabled())continue;let N=d.itemAt(b);if(N)return N}}let p=matchMedia("(prefers-reduced-motion: reduce)"),f,F,Z,A,C,M,S=!1,y=0,z=0,_;function T(b){let V=b&&r&&!l(b)?[...r].find(R=>R!==m&&R.enabled()&&R.itemAt(b)):void 0;_&&_!==V&&_.hooks?.handoff(void 0),V&&V.hooks?.handoff(b),!!V!=!!_&&n?.away(!!V),_=V}function H(b){T(void 0),clearTimeout(C),A=void 0;let V=M;if(M=void 0,!!S&&(S=!1,b&&!e.keep)){for(let{scroller:R,x:d,y:N}of V??[])R.scrollTo({left:d,top:N,behavior:p.matches?"instant":"smooth"});e.onPreviewEnd?.()}}function j(b,V){if(e.onPreview){S=!0,e.onPreview(b);return}if(!(b instanceof HTMLAnchorElement))return;let R=new URL(b.href),d=new URL(location.href);if(!R.hash||R.origin!==d.origin||R.pathname!==d.pathname||R.search!==d.search)return;let N;try{N=decodeURIComponent(R.hash.slice(1))}catch{return}let s1=document.getElementById(N);if(s1){M??=[{scroller:window,x:scrollX,y:scrollY}];for(let D=s1.parentElement;D&&D!==document.scrollingElement;D=D.parentElement)!M.some(({scroller:G})=>G===D)&&(D.scrollHeight>D.clientHeight||D.scrollWidth>D.clientWidth)&&M.push({scroller:D,x:D.scrollLeft,y:D.scrollTop});S=!0,s1.scrollIntoView({block:"start",behavior:V||p.matches?"instant":"smooth"})}}function I(b,V=!1){y=b.clientX,z=b.clientY;let R=h()?u(document.elementFromPoint(y,z),V):void 0;if(!R){H(!0);return}if(V&&T(R),A===R)return;clearTimeout(C),A=R;let d=Number.isFinite(e.delay)?Math.max(0,e.delay??0):0,N=()=>{h()&&u(document.elementFromPoint(y,z),V)===R&&j(R,V)};d?C=setTimeout(N,d):N()}let O=b=>{b.pointerType!=="touch"&&!b.buttons&&I(b)};return c.addEventListener("pointerover",O,{signal:i}),c.addEventListener("pointermove",O,{signal:i}),c.addEventListener("pointerleave",()=>{!f&&!Z&&H(!0)},{signal:i}),c.addEventListener("pointerdown",b=>{H(!1),e.swipe!==!1&&b.pointerType==="touch"&&b.isPrimary&&(F=b.pointerId),e.swipe!==!1&&b.pointerType!=="touch"&&b.isPrimary&&b.button===0&&b.target instanceof Element&&l(b.target)&&(f={id:b.pointerId,x:b.clientX,y:b.clientY})},{signal:i}),window.addEventListener("pointermove",b=>{f?.id===b.pointerId&&Math.hypot(f.x-b.clientX,f.y-b.clientY)>=8&&I(b,!0)},{signal:i,passive:!0}),window.addEventListener("pointerup",b=>{if(f?.id!==b.pointerId&&!(Z&&F===b.pointerId))return;let V=document.elementFromPoint(b.clientX,b.clientY),R=l(V),d=h()?u(V,!0):void 0,N=f??Z;f=void 0,d&&!R&&N&&Math.hypot(b.clientX-N.x,b.clientY-N.y)>=8?(Z=void 0,b.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:b.pointerId})),d.click(),H(!1)):b.pointerType!=="touch"&&H(!R)},{capture:!0,signal:i}),window.addEventListener("pointercancel",b=>{f?.id===b.pointerId&&(f=void 0,H(!0))},{signal:i}),c.addEventListener("touchstart",b=>{if(e.swipe===!1||!h()||b.touches.length!==1||!(b.target instanceof Element)||!l(b.target))return;let V=b.touches[0];Z={id:V.identifier,x:V.clientX,y:V.clientY}},{signal:i,passive:!0}),c.addEventListener("touchmove",b=>{let V=b.touches.length===1?b.touches[0]:void 0;Z&&V?.identifier===Z.id&&Math.hypot(V.clientX-Z.x,V.clientY-Z.y)>=8&&I(V,!0)},{signal:i,passive:!0}),c.addEventListener("touchend",b=>{if(!Z)return;let V=[...b.changedTouches].find(D=>D.identifier===Z?.id);if(!V)return;let R=Z;Z=void 0;let d=document.elementFromPoint(V.clientX,V.clientY),N=l(d),s1=h()?u(d,!0):void 0;s1&&!N&&Math.hypot(V.clientX-R.x,V.clientY-R.y)>=8?(F!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:F})),b.cancelable&&b.preventDefault(),s1.click(),H(!1)):H(!N),F=void 0},{signal:i}),c.addEventListener("touchcancel",()=>{Z&&(Z=void 0,H(!0))},{signal:i}),window.addEventListener("wheel",()=>H(!1),{signal:i,passive:!0}),c.addEventListener("click",()=>H(!1),{signal:i,capture:!0}),()=>{f=Z=void 0,H(!1),r&&e.group&&(c.classList.remove("lg-navbar--hover-group"),r.delete(m),r.size||A3.delete(e.group))}}function z8(c,e,l,h,i){function n(p){let f=p.closest(".lg-popover");return[...(f??c).querySelectorAll("button, a[href]")].filter(Z=>Z.closest("[inert]")||Z.hidden||!Z.getClientRects().length||Z instanceof HTMLButtonElement&&Z.disabled?!1:!!f||!Z.closest(".lg-popover"))}function r(p,f){let F=p.map(A=>({control:A,box:A.getBoundingClientRect()}));F.sort((A,C)=>A.box.top-C.box.top);let Z=[];for(let A of F){let C=Z.at(-1),M=A.box.top+A.box.height/2;C&&M<C[0].box.bottom?C.push(A):Z.push([A])}return Z.map(A=>A.sort((C,M)=>f?M.box.left-C.box.left:C.box.left-M.box.left).map(({control:C})=>C))}c.addEventListener("keydown",p=>{if(h.keyboardNavigation===!1||p.altKey||p.ctrlKey||p.metaKey||p.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(p.key))return;let f=p.target instanceof HTMLElement?p.target.closest("button, a[href]"):null;if(!f||!c.contains(f))return;let F=n(f);if(!F.includes(f))return;let Z=getComputedStyle(c).direction==="rtl",C=!!f.closest(".lg-popover")||i.vertical(),M=C?[F]:r(F,Z),S=M.flat(),y;if(p.key==="Home")y=S[0];else if(p.key==="End")y=S.at(-1);else if(C){let z=p.key==="ArrowDown"?1:p.key==="ArrowUp"?-1:0;if(!z)return;y=S[(S.indexOf(f)+z+S.length)%S.length]}else if(p.key==="ArrowLeft"||p.key==="ArrowRight"){let z=p.key==="ArrowRight"!==Z;y=S[(S.indexOf(f)+(z?1:-1)+S.length)%S.length]}else{let z=M.findIndex(j=>j.includes(f)),_=M[z+(p.key==="ArrowDown"?1:-1)];if(!_)return;let T=f.getBoundingClientRect(),H=T.left+T.width/2;y=_.reduce((j,I)=>{let O=b=>{let V=b.getBoundingClientRect();return Math.abs(V.left+V.width/2-H)};return O(I)<O(j)?I:j})}!y||y===f||(p.preventDefault(),y.focus())},{signal:e});let m;function u(p){m||(m=document.createElement("span"),m.className="lg-navbar__sr",m.setAttribute("role","status"),m.setAttribute("aria-live","polite"),c.append(m),l.add(()=>m?.remove())),m.textContent="",l.frame(()=>{m&&(m.textContent=p)})}c.addEventListener("keydown",p=>{if(!h.reorderable||!p.altKey)return;let f=i.buttonAt(p);if(!f)return;let F=!i.vertical()&&getComputedStyle(c).direction==="rtl",Z=p.key===(i.vertical()?"ArrowUp":"ArrowLeft")?-1:p.key===(i.vertical()?"ArrowDown":"ArrowRight")?1:0,A=F?-Z:Z,C=i.reorderPeers(f),M=C[C.indexOf(f)+A];if(!A||!M)return;p.preventDefault(),i.moveTo(f,M);let S=i.reorderPeers(f),y=S.indexOf(f)+1;u(h.reorderAnnouncement?.(f,y,S.length)??`Moved ${f.getAttribute("aria-label")||f.textContent?.trim()||"item"} to position ${y} of ${S.length}`)},{signal:e})}function b8(c){let e=[],l=new Set,h=c.aborted,i=()=>{h=!0;for(let n of l)cancelAnimationFrame(n);l.clear();for(let n of e.splice(0).reverse())try{n()}catch(r){queueMicrotask(()=>{throw r})}};return h||c.addEventListener("abort",i,{once:!0}),{add(n){return h?n():e.push(n),n},frame(n){if(h)return 0;let r=requestAnimationFrame(m=>{l.delete(r),n(m)});return l.add(r),r},observe(n){return h?n.disconnect():e.push(()=>n.disconnect()),n},get disposed(){return h}}}function F3(c,e){let l=typeof c=="function"?c(e):typeof c=="object"?Object.entries(c).filter(([h])=>Number(h)<=e).sort(([h],[i])=>Number(i)-Number(h))[0]?.[1]:c;return l===void 0||Number.isNaN(l)?1/0:Math.max(0,Math.floor(l))}function w8(c,e){let l=c?.trim();if(!l)return 1/0;if(!l.includes(":"))return F3(Number(l),e);let h={};for(let i of l.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(i[1])]=i[2]==="none"?1/0:Number(i[2]);return F3(h,e)}var M8=0,f8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,C8='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function N4(c,e,l={}){let h=new AbortController,{signal:i}=h,n=l.container??c.closest(".lg-navbar")??document.body,r=n===document.body,m=document.createElement("div");m.className=`lg-popover${l.className?` ${l.className}`:""}`,m.id=`lg-popover-${++M8}`,m.hidden=!0,m.setAttribute("role","group");let u=l.label??c.getAttribute("aria-label")??c.textContent?.trim();u&&m.setAttribute("aria-label",u),r&&(m.style.position="fixed");let p=document.createElement("div");if(p.className="lg-popover__body",m.append(p),l.pointer!==!1){let d=document.createElement("span");d.className="lg-popover__pointer",d.setAttribute("aria-hidden","true"),m.append(d)}n.append(m);let f={controls:c.getAttribute("aria-controls"),expanded:c.getAttribute("aria-expanded"),popup:c.getAttribute("aria-haspopup")};c.setAttribute("aria-controls",m.id),c.setAttribute("aria-expanded","false");let F=!1,Z=0;function A(d){p.replaceChildren(...d instanceof Node?[d]:d),F&&M()}A(e);function C(){if(l.boundary)return l.boundary.getBoundingClientRect();let d=window.visualViewport,N=d?.offsetLeft??0,s1=d?.offsetTop??0,D=N+(d?.width??document.documentElement.clientWidth),G=s1+(d?.height??innerHeight);for(let K=n.parentElement;K&&K!==document.body;K=K.parentElement){if(getComputedStyle(K).overflow==="visible")continue;let J=K.getBoundingClientRect();N=Math.max(N,J.left),s1=Math.max(s1,J.top),D=Math.min(D,J.right),G=Math.min(G,J.bottom)}return new DOMRect(N,s1,Math.max(0,D-N),Math.max(0,G-s1))}function M(){if(!F)return;let d=C(),N=c.getBoundingClientRect(),D=((typeof l.anchor=="function"?l.anchor():l.anchor)??c).getBoundingClientRect(),G=l.gap??10,K=8,J=D.top-d.top-K,i1=d.bottom-D.bottom-K;p.style.maxHeight=`${Math.max(120,Math.max(J,i1)-G-10)}px`,m.style.setProperty("--_lg-popover-room",`${Math.max(120,d.width-2*K)}px`);let n1=m.offsetWidth,V1=m.offsetHeight,x=l.placement==="below"?"below":l.placement==="above"||N.top+N.height/2>d.top+d.height/2?"above":"below";x==="above"&&J<V1+G&&i1>J?x="below":x==="below"&&i1<V1+G&&J>i1&&(x="above");let q=N.left+N.width/2,B=Math.max(d.left+K,Math.min(q-n1/2,d.right-K-n1)),X=x==="above"?D.top-G-V1:D.bottom+G,h1=0,$=0;if(!r){let C1=n.getBoundingClientRect();h1=C1.left+n.clientLeft-n.scrollLeft,$=C1.top+n.clientTop-n.scrollTop}m.style.left=`${Math.round(B-h1)}px`,m.style.top=`${Math.round(X-$)}px`,m.dataset.side=x;let c1=parseFloat(getComputedStyle(m).borderTopLeftRadius)||12,m1=Math.min(n1/2,Math.max(10,Math.min(c1,V1/2)));m.style.setProperty("--lg-popover-pointer-x",`${Math.max(m1,Math.min(n1-m1,q-B))}px`)}function S(){Z||(Z=requestAnimationFrame(()=>{Z=0,M()}))}let y,z,_=()=>typeof l.spring=="function"?l.spring():!!l.spring;function T(d){let N=_();if(!y||z!==N){let s1=y?.value??0;y?.stop(),z=N,y=N1(s1,D=>{let G=m.dataset.side==="below"?-6:6;m.style.opacity=String(Math.max(0,Math.min(1,D))),m.style.transform=`translateY(${(G*(1-D)).toFixed(2)}px) scale(${(.9+.1*D).toFixed(4)})`},{response:N?.34:.26,dampingRatio:N?.72:1,precision:.002,onRest:D=>{if(D<.5)return H();m.style.removeProperty("opacity"),m.style.removeProperty("transform")}})}m.hidden=!1,m.style.pointerEvents=d?"":"none",d?m.removeAttribute("inert"):m.setAttribute("inert",""),y.moving||y.set(y.value),y.to(d?1:0)}function H(){y?.stop();for(let d of["opacity","transform","pointer-events"])m.style.removeProperty(d);m.removeAttribute("inert"),m.hidden=!0}function j(d){if(f8()){H(),y=void 0,m.hidden=!d;return}T(d)}function I({focus:d=!1}={}){i.aborted||(F||(F=!0,c.setAttribute("aria-expanded","true"),m.hidden=!1,M(),j(!0),l.onOpen?.()),d&&m.querySelector(C8)?.focus({preventScroll:!0}))}function O({restoreFocus:d,reason:N="api"}={}){if(!F)return;let s1=m.contains(document.activeElement);F=!1,c.setAttribute("aria-expanded","false"),j(!1),(d??s1)&&c.focus({preventScroll:!0}),l.onClose?.(N)}function b(d){F?O({reason:"trigger"}):I(d)}l.bindTrigger!==!1&&c.addEventListener("click",d=>b({focus:d.detail===0}),{signal:i});let V;document.addEventListener("pointerdown",d=>{!F||!(d.target instanceof Node)||m.contains(d.target)||c.contains(d.target)||(l.closeOnScroll||d.pointerType==="mouse"?O({reason:"outside"}):V={id:d.pointerId,x:d.clientX,y:d.clientY})},{capture:!0,signal:i}),document.addEventListener("pointermove",d=>{V?.id===d.pointerId&&Math.hypot(d.clientX-V.x,d.clientY-V.y)>10&&(V=void 0)},{capture:!0,passive:!0,signal:i}),document.addEventListener("pointercancel",()=>{V=void 0},{capture:!0,signal:i}),document.addEventListener("pointerup",d=>{V?.id===d.pointerId&&(V=void 0,F&&O({reason:"outside"}))},{capture:!0,signal:i}),addEventListener("scroll",d=>{V&&(V=void 0),l.closeOnScroll&&F&&!(d.target instanceof Node&&m.contains(d.target))&&O({reason:"scroll"})},{passive:!0,capture:!0,signal:i}),document.addEventListener("keydown",d=>{if(!F||d.key!=="Escape")return;let N=m.contains(document.activeElement)||c===document.activeElement;O({reason:"escape",restoreFocus:N})},{signal:i}),m.addEventListener("focusout",d=>{let N=d.relatedTarget;F&&N instanceof Node&&!m.contains(N)&&!c.contains(N)&&O({reason:"outside",restoreFocus:!1})},{signal:i}),m.addEventListener("click",d=>{if(l.closeOnSelect===!1||!(d.target instanceof Element))return;let N=d.target.closest("button, a[href]");N&&m.contains(N)&&O({reason:"selection",restoreFocus:d.detail===0})},{signal:i}),addEventListener("resize",S,{passive:!0,signal:i}),addEventListener("scroll",S,{passive:!0,capture:!0,signal:i});let R=new ResizeObserver(S);return R.observe(m),R.observe(c),{element:m,body:p,trigger:c,get open(){return F},show:I,hide:O,toggle:b,position:M,setContent:A,destroy(){h.abort(),R.disconnect(),cancelAnimationFrame(Z),y?.stop(),m.remove();for(let[d,N]of[["aria-controls",f.controls],["aria-expanded",f.expanded],["aria-haspopup",f.popup]])N===null?c.removeAttribute(d):c.setAttribute(d,N)}}}var x8="http://www.w3.org/2000/svg",L8=0;function L0(c,e){let l=document.createElementNS(x8,c);for(let[h,i]of Object.entries(e))l.setAttribute(h,String(i));return l}function W4(c,e){if(e){let l=Math.max(6,Math.min(48,c*.95));return{rim:l,scale:Math.ceil(l*1.05),bevel:!0}}return{rim:Math.max(6,c*.7),scale:Math.round(c*3),bevel:!1}}function H8(c,e,l,h){let i=new Uint8ClampedArray(c*e*4),n=Math.max(4,Math.min(l,c/2,e/2)),{rim:r,scale:m,bevel:u}=W4(n,h),p=(C,M)=>Math.sign(C)*Math.max(0,Math.abs(C)-M),f=c/2-n,F=e/2-n,Z=Math.max(0,Math.ceil(n-.5)),A=(C,M,S,y)=>{let z=(M*c+C)*4;i[z]=S,i[z+1]=y,i[z+2]=128,i[z+3]=255};for(let C=0;C<Math.ceil(e/2);C++){let M=C+.5-e/2,S=p(M,F),y=e-1-C;for(let z=0;z<Math.ceil(c/2);z++){if(z>Z){let R=(C*c+Z)*4,d=(y*c+Z)*4;A(z,C,i[R],i[R+1]),A(c-1-z,C,i[R],i[R+1]),A(z,y,i[d],i[d+1]),A(c-1-z,y,i[d],i[d+1]);continue}let _=z+.5-c/2,T=p(_,f),H=Math.hypot(T,S),j;if(u){let R=Math.min(r,Math.max(0,n-H));j=R-r*(R/r)**4}else{let R=Math.min(1,Math.max(0,(H-n+r)/r));j=-(1-Math.sqrt(1-R*R))*m/2}let I=j*255/m/(H||1),O=T*I,b=S*I,V=R=>Math.min(255,Math.max(0,R));A(z,C,V(128+O),V(128+b)),A(c-1-z,C,V(128-O),V(128+b)),A(z,y,V(128+O),V(128-b)),A(c-1-z,y,V(128-O),V(128-b))}}return i}var H0=new Map,A8=24;function V8(c,e,l,h){let i=`${c}x${e}r${l}${h?"c":"t"}`,n=H0.get(i);if(n)return H0.delete(i),H0.set(i,n),n;let r=y8(c,e,l,h);return r&&(H0.set(i,r),H0.size>A8&&H0.delete(H0.keys().next().value)),r}function y8(c,e,l,h){let i=document.createElement("canvas");i.width=c,i.height=e;let n=i.getContext("2d");if(!n)return null;let r=n.createImageData(c,e);return r.data.set(H8(c,e,l,h)),n.putImageData(r,0,0),i.toDataURL()}var V3="--lg-nav-refraction-filter",y3="--lg-nav-blur";function k8(){return navigator.userAgentData?.brands?.some(({brand:e})=>e==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function Z8(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&k8())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function F8(c,e,l){let h=l??"[data-navbar-refract]",i=L0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),n=new Map,r=matchMedia("(prefers-reduced-transparency: reduce)"),m=new AbortController,u,p=0;function f(x){let q=`lg-navbar-refraction-${++L8}`,B=e==="copy"?"objectBoundingBox":"userSpaceOnUse",X=L0("filter",{id:q,filterUnits:B,primitiveUnits:B,"color-interpolation-filters":"sRGB"});i.append(X),n1.observe(x);let h1={filter:X,version:0,width:0,height:0,radius:0,clear:!1};if(e==="copy"){h1.copy=document.createElement("span"),h1.copy.className="lg-navbar__refraction-copy",h1.copy.setAttribute("aria-hidden","true");let $=document.createElement("span");$.className="lg-navbar__refraction-lens";let c1=document.createElement("span");c1.className="lg-navbar__refraction-frame",$.append(c1),h1.copy.append($),x.prepend(h1.copy),_(h1.copy)}return h1}let F=x=>!!x&&x!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(x);function Z(x){for(let q=x;q;q=q.parentElement){let B=getComputedStyle(q).backgroundColor;if(F(B))return B}return"canvas"}function A(x){for(let q=x;q;q=q.parentElement){let B=getComputedStyle(q).position;if(B==="fixed")return!0;if(B==="sticky")return!1}return!1}function C(){return[...typeof h=="string"?document.querySelectorAll(h):h()].filter(q=>!c.contains(q)&&(l!==void 0||q.getAttribute("data-navbar-refract")==="scroll"||A(q)))}let M=x=>x.firstElementChild,S=x=>M(x).firstElementChild;function y(x){if(!x.copy||!x.version)return;let q=x.flipped&&x.twin?x.twin:x.filter;M(x.copy).style.filter=`url(#${q.id})`}let z=new Map;function _(x){let q=[];for(let B of C()){let X=B.cloneNode(!0);X.removeAttribute("id");for(let h1 of X.querySelectorAll("[id]"))h1.removeAttribute("id");X.inert=!0,F(getComputedStyle(B).backgroundColor)||(X.style.backgroundColor=Z(B)),q.push([B,X])}S(x).replaceChildren(...q.map(([,B])=>B)),z.set(x,q)}function T(){H=0;for(let[x,q]of n){if(!q.copy)continue;let B=x.getBoundingClientRect();q.flipped=!q.flipped,y(q);for(let[X,h1]of z.get(q.copy)??[]){let $=X.getBoundingClientRect(),c1=h1.style;c1.setProperty("position","absolute","important"),c1.setProperty("inset","auto","important"),c1.setProperty("margin","0","important"),c1.setProperty("box-sizing","border-box","important"),c1.left="0",c1.top="0",c1.width=`${$.width}px`,c1.height=`${$.height}px`;let m1=$.left-B.left,C1=$.top-B.top;c1.translate=`${m1}px ${C1}px`;let H1=X.firstElementChild,d1=h1.firstElementChild;if(H1&&d1){let A1=H1.getBoundingClientRect(),G1=d1.getBoundingClientRect();m1+=A1.left-G1.left,C1+=A1.top-G1.top,(m1!==$.left-B.left||C1!==$.top-B.top)&&(c1.translate=`${m1}px ${C1}px`)}}}}let H=0;function j(){H||(H=requestAnimationFrame(T))}function I(){p=0;let x=u===void 0?!r.matches:u>0,q=u===100;for(let[B,X]of n){if(!x||X.copy&&!z.get(X.copy)?.length){B.style.removeProperty(V3),B.style.removeProperty(y3),X.copy&&M(X.copy).style.removeProperty("filter");continue}let h1=B.getBoundingClientRect(),$=Math.round(h1.width),c1=Math.round(h1.height);if($<8||c1<8)continue;let m1=Math.round(Math.min(parseFloat(getComputedStyle(B).borderTopLeftRadius)||1/0,$/2,c1/2));if($!==X.width||c1!==X.height||m1!==X.radius||q!==X.clear){let C1=V8($,c1,m1,q);if(!C1)continue;X.width=$,X.height=c1,X.radius=m1,X.clear=q;let H1=W4(m1,q).scale;if(X.copy)i1(X,C1,$,c1,H1);else{let d1=Math.ceil(m1*1.7);for(let[A1,G1]of Object.entries({x:-d1,y:-d1,width:$+2*d1,height:c1+2*d1}))X.filter.setAttribute(A1,String(G1));X.filter.replaceChildren(L0("feImage",{href:C1,x:0,y:0,width:$,height:c1,preserveAspectRatio:"none",result:"rim"}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:H1}))}}X.copy?y(X):B.style.setProperty(V3,`url(#${X.filter.id})`),B.style.setProperty(y3,"0px")}}function O(x){if(x instanceof HTMLImageElement||x instanceof HTMLVideoElement||x instanceof HTMLCanvasElement||x instanceof SVGSVGElement||x instanceof HTMLIFrameElement)return!0;for(let q of x.childNodes)if(q.nodeType===Node.TEXT_NODE&&q.textContent?.trim())return!0;return getComputedStyle(x).backgroundImage!=="none"}let b=new Map;function V(x){let q=b.get(x);if(q===void 0){let B=new Image;new URL(x,location.href).origin!==location.origin&&(B.crossOrigin="anonymous"),B.src=x,b.set(x,B.decode().then(()=>{let X=document.createElement("canvas");X.width=X.height=8;let h1=X.getContext("2d",{willReadFrequently:!0});if(!h1)throw new Error("no canvas");h1.drawImage(B,0,0,8,8);let $=h1.getImageData(0,0,8,8).data,c1=0,m1=0,C1=0,H1=0;for(let d1=0;d1<$.length;d1+=4){let A1=$[d1+3]/255;c1+=$[d1]*A1,m1+=$[d1+1]*A1,C1+=$[d1+2]*A1,H1+=A1}b.set(x,H1?[c1/H1,m1/H1,C1/H1]:null),G()}).catch(()=>{b.set(x,null)}));return}return q instanceof Promise?void 0:q}function R(x){return x instanceof HTMLImageElement?x.currentSrc||x.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(x).backgroundImage)?.[1]}function d(x){let q=x.getBoundingClientRect();if(!q.width||!q.height)return{busy:!1};let B=!1,X=0,h1=0,$=0,c1=0;for(let m1 of[.2,.5,.8])for(let C1=0;C1<7;C1++){let H1=q.left+q.width*(C1+.5)/7,d1=q.top+q.height*m1;for(let A1 of document.elementsFromPoint(H1,d1)){if(c.contains(A1)||A1===document.documentElement||A1===document.body||!O(A1))continue;B=!0;let G1=R(A1),v0=G1?V(G1):void 0;v0&&(X+=v0[0],h1+=v0[1],$+=v0[2],c1++);break}}return c1>=5?{busy:B,color:[X/c1,h1/c1,$/c1]}:{busy:B}}let N=(x,q,B)=>x.map(X=>Math.round(X+(q-X)*B)).join(" "),s1=0;function D(){s1=0;for(let x of n.keys()){let{busy:q,color:B}=d(x);if(x.classList.toggle("lg-navbar__glass--busy",q),B)x.style.setProperty("--lg-nav-rim",`rgb(${N(B,255,.45)} / .8)`),x.style.setProperty("--lg-nav-highlight",`rgb(${N(B,255,.7)} / .95)`),x.style.setProperty("--lg-nav-shadow",`rgb(${N(B,0,.35)} / .38)`);else for(let X of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])x.style.removeProperty(X)}}function G(){s1||(s1=requestAnimationFrame(D))}let K=!1;function J(){if(document.hidden){K=!0;return}p||(p=requestAnimationFrame(I)),j(),G()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(p),cancelAnimationFrame(H),cancelAnimationFrame(s1),(p||H||s1)&&(K=!0),p=H=s1=0):K&&(K=!1,J())},{signal:m.signal});async function i1(x,q,B,X,h1){let $=new Image;$.src=q;try{await $.decode()}catch{return}if(x.width!==B||x.height!==X||!x.copy)return;let c1=Math.min(B,X),m1=c1/B,C1=c1/X;for(let[d1,A1]of Object.entries({x:0,y:0,width:1,height:1}))x.filter.setAttribute(d1,String(A1));x.filter.replaceChildren(L0("feImage",{href:q,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),L0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${m1} 0 0 0 ${(1-m1)/2} 0 ${C1} 0 0 ${(1-C1)/2} 0 0 1 0 0 0 0 0 1 0`}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:h1/c1})),x.filter.id=`${x.filter.id.replace(/-v\d+$/,"")}-v${++x.version}`,x.twin?.remove(),x.twin=x.filter.cloneNode(!0),x.twin.id=`${x.filter.id}-b`,x.filter.after(x.twin);let H1=()=>y(x);H1(),setTimeout(H1,60),setTimeout(H1,250)}let n1=new ResizeObserver(J);r.addEventListener("change",J,{signal:m.signal}),addEventListener("scroll",G,{capture:!0,passive:!0,signal:m.signal}),e==="copy"&&(addEventListener("scroll",T,{capture:!0,passive:!0,signal:m.signal}),n1.observe(document.documentElement),addEventListener("resize",j,{passive:!0,signal:m.signal})),c.after(i);function V1(x,q){n1.unobserve(x),q.filter.remove(),q.twin?.remove(),x.style.removeProperty(V3),x.style.removeProperty(y3),x.classList.remove("lg-navbar__glass--busy");for(let B of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])x.style.removeProperty(B);q.copy&&(z.delete(q.copy),q.copy.remove()),n.delete(x)}return{sync(x){for(let[q,B]of n)x.includes(q)||V1(q,B);for(let q of x)n.has(q)||n.set(q,f(q));J()},refreshSources(){for(let x of n.values())x.copy&&_(x.copy);J()},setTransparency(x){u=x,J()},destroy(){m.abort(),n1.disconnect(),cancelAnimationFrame(p),cancelAnimationFrame(H),cancelAnimationFrame(s1);for(let[x,q]of n)V1(x,q);i.remove()}}}function S8(c){if(c.dataset.navbarKey!==void 0)return`key:${c.dataset.navbarKey}`;if(c.id)return`id:${c.id}`;let e=c.getAttribute("data-navbar-row");if(c.hasAttribute("data-navbar-section")&&e)return`row:${e}`;let l=c.getAttribute("href");if(l!==null)return`href:${l}`}function E8(c,e,l,h){let i=[...c].filter(r=>r.tagName===e.tagName),n=l(e);return i.find(r=>r===e)??(n===void 0?i.find(r=>l(r)===void 0&&h(r,e)):i.find(r=>l(r)===n))}function B8(c,e){if(!e||e==="none"||e==="auto"||e==="match-element"||!CSS.supports("view-transition-name",e))return;let l=["view-transition-name","view-transition-class"],h=l.map(n=>[c.style.getPropertyValue(n),c.style.getPropertyPriority(n)]);c.style.setProperty("view-transition-name",e),c.style.setProperty("view-transition-class","lg-navbar-live");let i=document.createElement("style");{let n=CSS.escape(e);i.textContent=`
      ::view-transition-group(${n}) { animation: none; }
      ::view-transition-image-pair(${n}) { isolation: auto; }
      ::view-transition-old(${n}) { display: none; }
      ::view-transition-new(${n}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(i)}return()=>{i.remove(),l.forEach((n,r)=>c.style.setProperty(n,...h[r]))}}var D8={distance:30,ratio:1.5,duration:0,delay:0},q8=["up","down","left","right"],T8=c=>c==="left"||c==="right"?"x":"y",P8={up:0,right:90,down:180,left:-90};function A2(c,e){let l=new AbortController,{signal:h}=l,i=b8(h),n=new WeakMap;for(let t of[c,...c.querySelectorAll("*")])n.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let r=document.createElement("span");r.className="lg-navbar__lens",r.setAttribute("aria-hidden","true"),c.classList.add("lg-navbar"),c.prepend(r);let m=B8(c,e.viewTransitionName);m&&i.add(m);let u=Z8(),p=u&&(u!=="copy"||e.refractionSources!==!1)?F8(c,u,e.refractionSources||void 0):void 0,f=i8(c,i,p),F=v8(()=>S0("badges")),Z=e.position,A=!1,C,M,S=!1,y=-1/0,z=e.layout??"row",_=e.maxRows,T=j4(e.overflow),H=!1,j=new Set,I=new Map,O=e.enabled??(()=>!0),b=()=>Z==="left"||Z==="right",V=t=>!X1.state?.replace||!!t.closest(`[${k3}]`),R=()=>[c,...c.querySelectorAll(H2)].filter(t=>t===c||V(t)),d=()=>[...R().flatMap(Y1),...P1().flatMap(t=>Y1(t.host))].filter(V),N=()=>d().filter(t=>p1(t)&&!L3(t)),s1=0,D=matchMedia("(prefers-reduced-motion: reduce)"),G=N1(0,t=>{r.style.translate=b()?`0 ${t}px`:`${t}px 0`,B&&G1()},{response:.38,dampingRatio:.78,onRest:q}),K,J=0,i1=()=>c.getBoundingClientRect().top+c.clientTop,n1=()=>J+(K===void 0?0:i1()-K),V1=t=>{r.style.top=`${t-n1()}px`},x=N1(0,t=>{V1(t),B&&G1()},{response:.38,dampingRatio:.9,onRest:q});function q(){!M?.dragging&&!G.moving&&!x.moving&&J1()}let B,X="inset(0 100% 0 0)",h1=t=>t?getComputedStyle(t).color:"",$=t=>({label:h1(t?.querySelector("[data-navbar-label]")),icon:h1(t?.querySelector("[data-navbar-icon]"))}),c1=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function m1(){return d().filter(t=>p1(t)&&!T2(t))}function C1(t,a){if(!a.getClientRects().length)return;let s=[a.style.translate,a.style.scale,t.style.scale];a.style.translate="none",a.style.scale="none",t.style.scale="none";let o=a.getBoundingClientRect(),v=t.getBoundingClientRect();[a.style.translate,a.style.scale,t.style.scale]=s;for(let w of[a,t])w.getAttribute("style")||w.removeAttribute("style");let g=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(o.left-v.left)/g-t.clientLeft,top:(o.top-v.top)/g-t.clientTop,width:o.width/g,height:o.height/g}}function H1(t,a,s,o){let v=t.map(w=>{let k=w===a1?void 0:w.querySelector("[data-navbar-label]")??void 0,E=w.querySelector("[data-navbar-icon]")??void 0;return{item:w,label:k,icon:E,labelPlace:k&&C1(w,k),iconPlace:E&&C1(w,E)}}),g=(w,k,E,Y)=>{if(!k)return;let L;return E&&(L=k.cloneNode(!0),L.removeAttribute("id"),L.querySelectorAll("[id]").forEach(t1=>t1.removeAttribute("id")),L.setAttribute("aria-hidden","true"),L.classList.add("lg-navbar__ink"),L.style.left=`${E.left}px`,L.style.top=`${E.top}px`,L.style.width=`${E.width}px`,L.style.height=`${E.height}px`,L.style.color=Y,L.style.clipPath=X,w.append(L)),{element:k,copy:L,painted:""}};return v.map(({item:w,label:k,icon:E,labelPlace:Y,iconPlace:L})=>({item:w,label:g(w,k,Y,a.label),icon:g(w,E,L,a.icon),base:o&&!c1(w)?s:$(w)}))}function d1(){if(B||r.hidden)return;let t=m1(),a=t.find(c1),s=$(a),o=s;if(a){let v=a.hasAttribute("class");a.classList.add("lg-navbar__preview"),o=$(a),a.classList.remove("lg-navbar__preview"),v||a.removeAttribute("class")}B={tabs:H1(t,o,s,!!a),accent:o,unselected:s},c.classList.add("lg-navbar--inking")}function A1(t,a,s){if((s?Math.min(t.right,a.right)-Math.max(t.left,a.left):Math.min(t.bottom,a.bottom)-Math.max(t.top,a.top))<=0)return;let v=s?a.top:a.left,g=s?a.height:a.width;if(!g)return;let w=((s?t.top:t.left)-v)/g,k=((s?t.bottom:t.right)-v)/g,E=Math.max(0,Math.min(1,w)),Y=Math.max(0,Math.min(1,k));return Y>E?[E,Y]:void 0}function G1(){if(!B)return;if(r.hidden||c.classList.contains("lg-navbar--lens-away")){for(let o of B.tabs)v0(o,void 0,void 0);return}let t=r.getBoundingClientRect(),a=b(),s=B.tabs.map(o=>({label:o.label?.element.getBoundingClientRect(),icon:o.icon?.element.getBoundingClientRect()}));B.tabs.forEach((o,v)=>{let g=s[v];v0(o,g.label&&A1(t,g.label,a),g.icon&&A1(t,g.icon,a))})}function v0(t,a,s){c4(t.label,t.base.label,a),c4(t.icon,t.base.icon,s)}function c4(t,a,s){if(!t||(t.element.style.color!==a&&t.element.style.setProperty("color",a),!t.copy))return;let[o,v]=s??[0,0],g=k=>`${(k*100).toFixed(2)}%`,w=v<=o?X:b()?`inset(${g(o)} 0 ${g(1-v)} 0)`:`inset(0 ${g(1-v)} 0 ${g(o)})`;w!==t.painted&&(t.painted=w,t.copy.style.clipPath=w)}function p7(t,...a){if(t instanceof HTMLElement||t instanceof SVGElement){for(let s of a)t.style.removeProperty(s);t.getAttribute("style")===""&&t.removeAttribute("style")}}function a4(){if(!B)return;let t=m1(),a=B.tabs.filter(o=>t.includes(o.item));for(let o of B.tabs)a.includes(o)||e4(o);let s=t.filter(o=>!a.some(v=>v.item===o));B.tabs=[...a,...H1(s,B.accent,B.unselected,!0)],G1()}function e4(t){for(let a of[t.label,t.icon])a&&(p7(a.element,"color"),a.copy?.remove())}function J1(){if(B){for(let t of B.tabs)e4(t);B=void 0,c.classList.remove("lg-navbar--inking")}}let q0,k0=[];function F1(t){let a=c.getBoundingClientRect(),s=t.getBoundingClientRect(),o=l0.get(t),v=o?.spring.value??0;return{left:s.left-a.left-c.clientLeft+c.scrollLeft-(o?.dx??0)*v,top:s.top-a.top-c.clientTop+c.scrollTop-(o?.dy??0)*v,width:s.width,height:s.height}}function g0(t){let a=F1(t);return b()?{start:a.top,size:a.height}:{start:a.left,size:a.width}}function Z0(t,a,s=!1){let o=F1(t),v=b()?o.width:a??o.width,g=b()?a??o.height:o.height;r.style.width=`${v}px`,r.style.height=`${g}px`,r.style.left=b()?`${o.left}px`:"0";let w=(b()?0:o.top)+n1();s&&!r.hidden?(Math.abs(x.target-w)>.05&&x.to(w),V1(x.value)):x.set(w),s1=b()?g:v,r.hidden=!1}function d7(){for(let t of d()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let a=t.querySelector("[data-navbar-label]")?.textContent?.trim();a&&(t.setAttribute("aria-label",a),j.add(t))}}let u0=new Map,P1=()=>[...u0.values()],Z1=t=>t&&P1().find(a=>a.button===t||a.host.contains(t)),T2=t=>!!(Z1(t)?.host.matches(".lg-navbar__overflow--menu")&&Z1(t)?.host.contains(t)),Q1=t=>Z1(t)?.button===t,P2=()=>P1().find(t=>t.popover.open),l2=()=>P1().forEach(t=>t.popover.hide()),T0=t=>{let a=p0(t);return c0(a===c?t:a)??1},p0=t=>S1.get(t)??t.parentElement??c,S1=new Map,_2=new Map,I2=new Map,P0=new WeakMap,h2=[];function z7(t){let a=u0.get(t);if(a)return a;let s=T??{},o=s.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let W of["data-navbar-action","data-navbar-generated"])v.setAttribute(W,"");v.setAttribute("data-navbar-overflow","never");let g=s.trigger==="dots",w=s.icon?s.icon.cloneNode(!0):Z3(g?u8:g8);(g||s.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",s.label??"More")),w.setAttribute("data-navbar-icon",""),w.setAttribute("aria-hidden","true");let k=document.createElement("span");k.setAttribute("data-navbar-label",""),k.textContent=s.label??"More";let E=document.createElement("span");E.className="lg-navbar__badge",E.dataset.kind="dot",E.setAttribute("aria-hidden","true"),E.hidden=!0,v.append(w,k,E);let Y=document.createElement("div");Y.className=`lg-navbar__overflow lg-navbar__overflow--${o}`,o==="expand"&&Y.classList.add(`lg-navbar__overflow--${s.surface??"shared"}`);let L=N4(v,Y,{container:c,label:s.label??"More",className:`lg-navbar__popover lg-navbar__popover--${o}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:o==="expand"?12:10,...s.boundary?{boundary:s.boundary}:{},spring:()=>S0("popovers"),get closeOnScroll(){return T?.closeOnScroll??!1},onOpen:()=>u1(),onClose:()=>u1()}),t1={button:v,dot:E,host:Y,popover:L};return u0.set(t,t1),t1}function R2(t){for(let[a,s]of u0)if(!(t!==void 0&&t!==a)){for(let o of Y1(s.host))G2(o);u0.delete(a),s.popover.destroy(),o0(s.button),s.button.remove()}}function i2(){let t=a=>{let s=new Set(Y1(a).filter(o=>!Q1(o)&&V(o)));return[...a.childNodes].flatMap(o=>{let v=I2.get(o);return v&&V(v)?[v]:s.has(o)?[o]:a===c&&o instanceof HTMLElement&&o.hasAttribute("data-navbar-section")?t(o):[]})};return t(c)}function G2(t){let a=_2.get(t);a?.parentNode?a.replaceWith(t):(S1.get(t)??c).append(t),a&&I2.delete(a),_2.delete(t),S1.delete(t)}function s4(){for(let t of P1())for(let a of Y1(t.host))G2(a)}function j2(t){let a=getComputedStyle(t),s=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,x1.value)):1,o=0;for(let g of t.children){if(g.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let w=g.getBoundingClientRect().width/s;o=Math.max(o,w,g instanceof HTMLElement?g.scrollWidth:0)}let v=o+T1(a.paddingLeft)+T1(a.paddingRight)+T1(a.borderLeftWidth)+T1(a.borderRightWidth);return Math.ceil(Math.max(T1(a.minWidth),v)*100)/100}let N2=t=>[c.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function l4(t){if(!b7(t))return 0;let a=P0.get(t),s=a&&a.key===N2(t)?a.width:void 0;if(t.parentElement&&!Z1(t)?.host.contains(t)){if(H)return s??j2(t);let o=j2(t);return P0.set(t,{key:N2(t),width:o}),o}return s}function b7(t){return t.hidden||!S1.has(t)&&t.closest("[hidden]")||S1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:Z1(t)?.host.contains(t)||t.getClientRects().length>0}function w7(){if(Z==="top"||Z==="bottom"){let s=getComputedStyle(c),o=T1(s.getPropertyValue("--lg-nav-offset"))||12;return M7(s.position).clientWidth-2*o}let t=c.parentElement;if(!t)return 1/0;let a=getComputedStyle(t);return t.clientWidth-T1(a.paddingLeft)-T1(a.paddingRight)}function M7(t){if(t!=="fixed")return c.offsetParent??document.documentElement;for(let a=c.parentElement;a&&a!==document.body;a=a.parentElement){let s=getComputedStyle(a);if(s.transform!=="none"||s.filter!=="none"||s.backdropFilter!=="none"||/paint|layout|strict|content/.test(s.contain)||s.containerType!=="normal")return a}return document.documentElement}let O2=t=>{let a=getComputedStyle(t);return{pad:T1(a.paddingLeft)+T1(a.paddingRight)+T1(a.borderLeftWidth)+T1(a.borderRightWidth),gap:T1(a.columnGap)}};function W2(t,a,s,o,v,g=!1){if(v)return t.length?[t]:[];let w=[],k=[],E=o,Y=t[0]?.row;for(let L of t){let t1=(k.length?s:0)+L.width,W=k.length>0&&L.row!==void 0&&L.row!==Y;k.length&&(W||!g&&E+t1>a+.5)&&(w.push(k),k=[],E=o),L.row!==void 0&&(Y=L.row),E+=(k.length?s:0)+L.width,k.push(L)}return k.length&&w.push(k),w}let K2=(t,a,s)=>s+t.reduce((o,v)=>o+v.width,0)+a*Math.max(0,t.length-1),_0=()=>!b()&&z!=="row",Y2=()=>T?.style==="scroll"&&!_0(),f7=()=>!b()&&T!==void 0&&T.style!=="scroll",C7=()=>R().length>1,o2=new Set,F0=[],_1=[];function h4(){for(let t of o2)t.style.removeProperty("order");o2=new Set,F0.splice(0).forEach(t=>t.remove());for(let t of _1.filter(a=>a.parentElement===c))t.remove(),_1.splice(_1.indexOf(t),1);c.style.removeProperty("--_lg-rows-width"),c.style.removeProperty("--_lg-equal-width")}let U2=new Set;function i4(){for(let t of U2)t.style.removeProperty("--_lg-section-equal-width");U2.clear()}function x7(){if(c.classList.toggle("lg-navbar--scroll-overflow",Y2()),X1.state)return;let t=_0(),a=t&&z==="rows"&&O0().some(U=>c0(U)!==void 0),s=C7(),o=a&&!s,v=f7(),g=v&&a,w=v&&t&&z==="rows"&&T?.perRow===!0;c.classList.toggle("lg-navbar--multirow",t),c.classList.toggle("lg-navbar--wrap",t&&z==="wrap"),c.classList.toggle("lg-navbar--split",o),X7(),i4();let k=[...i0.keys()].filter(U=>U.classList.contains("lg-navbar__collapse-hidden"));k.forEach(U=>U.classList.remove("lg-navbar__collapse-hidden"));let E=i2(),Y=E.map(l4);Y.some(U=>U===void 0)&&(s4(),E=i2(),Y=E.map(l4));let L=Y.map(U=>U??0),t1=c.classList.contains("lg-navbar--equal")||h0,W=t1?Math.max(0,...L):0;t1&&t?(L=L.map(U=>U?W:0),c.style.setProperty("--_lg-equal-width",`${W}px`)):c.style.removeProperty("--_lg-equal-width");let P=new Map(E.map((U,o1)=>[U,L[o1]??0])),Q=E.filter(U=>(P.get(U)??0)>0),l1=w?[...new Set(Q.map(T0))].sort((U,o1)=>U-o1):v?[0]:[];for(let U of u0.keys())l1.includes(U)||R2(U);let e1=w7(),r1=O2(c),O1=v?_??(t?1/0:1):1/0;function z1(U){return a?T0(U):t?c0(p0(U)===c?U:p0(U)):void 0}function e0(U,o1,B1,x0=0,U0=0){let W1=[],n0=new Map;for(let b1 of U){let y1=p0(b1),D1=P.get(b1)??0;if(y1===c)W1.push({element:b1,width:D1,row:z1(b1)});else{let q1=n0.get(y1)??[];q1.push(D1),n0.set(y1,q1)}}let x2=U.at(-1),L2=w?U0:a1?W0():x2&&z1(x2);o1&&B1===c?W1.push({element:o1.button,width:x0,row:L2}):o1&&B1&&n0.set(B1,[...n0.get(B1)??[],x0]);let t0=new Map;for(let b1 of R().slice(1)){let y1=n0.get(b1);if(!y1?.length)continue;let D1=O2(b1),q1=D1.pad+D1.gap*(y1.length-1),K1=b1.hasAttribute("data-navbar-equal")&&!b(),j1=K1?Math.max(...y1):0;K1&&t0.set(b1,{count:y1.length,overhead:q1,natural:j1}),W1.push({element:b1,width:q1+(K1?j1*y1.length:y1.reduce((g1,R1)=>g1+R1,0)),row:a?c0(b1)??1:t?c0(b1):void 0})}let J0=new Map;for(let b1 of W1){let y1=b1.row??1;J0.set(y1,[...J0.get(y1)??[],b1])}for(let b1 of J0.values()){let D1=r1.pad+r1.gap*Math.max(0,b1.length-1),q1=0;for(let j1 of b1){let g1=t0.get(j1.element);g1?(D1+=g1.overhead,q1+=g1.natural*g1.count):D1+=j1.width}let K1=q1?Math.min(1,Math.max(0,(e1-D1)/q1)):1;for(let j1 of b1){let g1=t0.get(j1.element);if(!g1)continue;let R1=Math.max(1,g1.natural*K1);j1.width=g1.overhead+g1.count*R1,j1.equalItemWidth=R1}}return W1.sort((b1,y1)=>(b1.row??1)-(y1.row??1))}let s8=U=>{let o1=W2(U,e1,r1.gap,r1.pad,!t,g);return o1.length<=O1&&o1.every(B1=>K2(B1,r1.gap,r1.pad)<=e1+.5)},x3=[],f2=[];v||f2.push(...e0(Q));for(let U of l1){let o1=z7(U),B1=w?Q.filter(g1=>T0(g1)===U):Q,x0=B1.at(-1)?p0(B1.at(-1)):c;o1.button.parentElement!==x0&&!o1.button.parentElement?.isConnected&&x0.append(o1.button),w&&x0===c?o1.button.dataset.navbarRow=String(U):delete o1.button.dataset.navbarRow;let U0=Math.max(A7(o1),W),W1=B1.filter(g1=>g1.getAttribute("data-navbar-overflow")!=="never"),n0=v1&&a&&!w?[...W1].sort((g1,R1)=>Number(f0(g1))-Number(f0(R1))):W1,x2=L7(w?T?.rowLimits?.[U]??T?.maxVisible:T?.maxVisible),L2=new Map,t0=new Set(n0.filter(g1=>{let R1=p0(g1),Q0=L2.get(R1)??0;return Q0>=H7(R1)?!1:(L2.set(R1,Q0+1),!0)}).slice(0,x2)),J0=new Set(B1.filter(g1=>!W1.includes(g1))),b1=()=>B1.filter(g1=>J0.has(g1)||t0.has(g1)),y1=a1?.parentElement??void 0,D1=!w&&y1?y1:x0,q1,K1;for(;K1=t0.size<W1.length,q1=e0(b1(),K1?o1:void 0,D1,U0,U),!s8(q1);){!K1&&t0.size&&(q1=e0(b1(),o1,D1,U0,U));let R1=W2(q1,e1,r1.gap,r1.pad,!t,g).find(X0=>K2(X0,r1.gap,r1.pad)>e1+.5)?.[0]?.row,Q0=n0.findLast(X0=>t0.has(X0)&&(R1===void 0||z1(X0)===R1));if(!Q0)break;t0.delete(Q0)}let j1=W1.filter(g1=>!t0.has(g1));f2.push(...e0(b1(),K1?o1:void 0,D1,U0,U)),x3.push(K1?{entry:o1,away:j1,host:D1}:{entry:o1,away:j1})}for(let[U]of S1)x3.find(({away:B1})=>B1.includes(U))?.entry.host.contains(U)||G2(U);k.forEach(U=>U.classList.add("lg-navbar__collapse-hidden"));for(let U of x3)V7(U.entry,U.away,U.host);let C2=E.filter(U=>S1.has(U));(C2.length!==h2.length||C2.some((U,o1)=>h2[o1]!==U))&&(h2=C2,e.onOverflowChange?.([...C2]));for(let{element:U,equalItemWidth:o1}of f2)o1!==void 0&&(U2.add(U),U.style.setProperty("--_lg-section-equal-width",`${o1}px`));let l8=f2.filter(({element:U,row:o1})=>!(x1.value===0&&$1(U,o1)));t?y7(W2(l8,e1,r1.gap,r1.pad,!1,g),r1,o):h4(),M0()}function L7(t){return F3(t,window.innerWidth)}function H7(t){return t===c?1/0:w8(t.dataset.navbarMaxVisible,window.innerWidth)}function A7({button:t}){let a=t.hidden;t.hidden=!1;let s=P0.get(t),o=N2(t),v=H&&s?.key===o?s.width:j2(t);return H||P0.set(t,{key:o,width:v}),t.hidden=a,v}function V7(t,a,s){let o=document.activeElement,{button:v,host:g,popover:w}=t;for(let[k,E]of a.entries()){if(!g.contains(E)){E0(E);let Y=document.createComment("navbar overflow");S1.set(E,p0(E)),E.before(Y),_2.set(E,Y),I2.set(Y,E)}g.children[k]!==E&&g.insertBefore(E,g.children[k]??null)}v.hidden=!s,s&&(v.parentElement!==s||v.nextElementSibling)&&s.append(v),(!s||L1&&$1(s))&&w.open&&w.hide(),o instanceof HTMLElement&&o!==document.activeElement&&o.isConnected&&g.contains(o)&&(w.open?o:v).focus({preventScroll:!0}),t.dot.hidden=!a.some(k=>F.entries.has(k))}function y7(t,a,s){let o=Math.max(0,...t.map(g=>K2(g,a.gap,a.pad)));c.style.setProperty("--_lg-rows-width",`${Math.ceil(o+1)}px`);let v=new Set;t.forEach((g,w)=>{for(let k of g)v.add(k.element),k.element.style.order!==String(w*2)&&(k.element.style.order=String(w*2))});for(let g of o2)v.has(g)||g.style.removeProperty("order");for(o2=v;F0.length<t.length-1;){let g=document.createElement("span");g.className="lg-navbar__break",g.setAttribute("aria-hidden","true"),c.append(g),F0.push(g)}F0.splice(Math.max(0,t.length-1)).forEach(g=>g.remove()),F0.forEach((g,w)=>{g.style.order=String(w*2+1)}),u2=t,M0(),H4(s?t:[],a.pad/2)}function J2(t,a,s){let o=_1.filter(v=>v.parentElement===a);for(;o.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),a.insertBefore(v,a===c?r.nextSibling:a.firstChild),_1.push(v),o.push(v)}for(let v of o.splice(t.length))v.remove(),_1.splice(_1.indexOf(v),1);t.forEach((v,g)=>{let w=o[g];if(!w)return;let k=v.map(W=>a===c?F1(W):{left:W.offsetLeft,top:W.offsetTop,width:W.offsetWidth,height:W.offsetHeight}),E=Math.min(...k.map(W=>W.left))-s,Y=Math.min(...k.map(W=>W.top))-s,L=Math.max(...k.map(W=>W.left+W.width))+s,t1=Math.max(...k.map(W=>W.top+W.height))+s;Object.assign(w.style,{left:`${E}px`,top:`${Y}px`,width:`${L-E}px`,height:`${t1-Y}px`})})}function k7(t){let a=Y1(c).filter(p1),s=t&&a.length>0&&!c.classList.contains("lg-navbar--multirow");c.classList.toggle("lg-navbar--mixed",s);for(let o of Y1(c))o.removeAttribute("data-lg-navbar-run");if(!s){if(!c.classList.contains("lg-navbar--split"))for(let o of _1.filter(v=>v.parentElement===c))o.remove(),_1.splice(_1.indexOf(o),1);return}a[0]?.setAttribute("data-lg-navbar-run",a.length===1?"only":"start"),a.length>1&&a[a.length-1]?.setAttribute("data-lg-navbar-run","end"),J2([a],c,4)}function Z7({focus:t=!1,row:a}={}){let s=a===void 0?P1().findLast(({button:o})=>p1(o)):u0.get(a);s&&Q2(s,t)}function Q2(t,a=!1){if(p1(t.button)){for(let s of P1())s!==t&&s.popover.hide();t.popover.show({focus:a})}}let X2={reflow:!1,popovers:!1,tap:!1,badges:!1},o4=!1,S0=t=>X2[t]&&!D.matches;function r4(t){let a=t===!0,s=typeof t=="object"?t:{};X2={reflow:a||!!s.reflow,popovers:a||!!s.popovers,tap:a||!!s.tap,badges:a||!!s.badges},c.classList.toggle("lg-navbar--anim-tap",X2.tap)}let l0=new Map,F7=()=>o4&&S0("reflow")&&!M?.dragging&&!c.classList.contains("lg-navbar--compacting")&&O();function $2(){let t=new Map;for(let a of d())!Z1(a)?.host.contains(a)&&p1(a)&&t.set(a,a.getBoundingClientRect());return t}function t3(t){for(let a of d()){if(Z1(a)?.host.contains(a)||!p1(a))continue;let s=a.getBoundingClientRect(),o=l0.get(a),v=o?.spring.value??0,g=s.left-(o?o.dx*v:0),w=s.top-(o?o.dy*v:0),k=t.get(a),E=k?k.left-g:0,Y=k?k.top-w:10;if(k&&Math.abs(E)<.5&&Math.abs(Y)<.5)continue;let L=o??{dx:0,dy:0,entering:!k,translate:a.style.translate,opacity:a.style.opacity,spring:N1(0,t1=>{let W=l0.get(a);W&&(a.style.translate=`${(W.dx*t1).toFixed(2)}px ${(W.dy*t1).toFixed(2)}px`,W.entering&&(a.style.opacity=String(Math.min(1,Math.max(0,1-t1)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>E0(a)})};L.dx=E,L.dy=Y,l0.set(a,L),L.spring.set(1),L.spring.to(0)}}let I0=new Map;function n4(t,a){if(!a||D.matches||!O())return;R0(t);let s=t.cloneNode(!0);for(let E of[s,...s.querySelectorAll("[id]")])E.removeAttribute("id");for(let{name:E}of[...s.attributes])(E.startsWith("data-")||E==="aria-current")&&s.removeAttribute(E);let{left:o,top:v}=c.getBoundingClientRect(),g=getComputedStyle(t);Object.assign(s.style,{position:"absolute",left:`${a.left-o-c.clientLeft}px`,top:`${a.top-v-c.clientTop}px`,width:`${a.width}px`,height:`${a.height}px`,boxSizing:"border-box",color:g.color,pointerEvents:"none",order:"",translate:"none",display:g.display,justifyItems:g.justifyItems,alignContent:g.alignContent,gap:g.gap,padding:g.padding,background:"transparent",border:"0",font:g.font}),s.inert=!0,s.setAttribute("aria-hidden","true"),s.setAttribute("data-navbar-generated","");let w=document.createElement("span");w.style.display="contents",w.append(s),c.append(w);let k=N1(1,E=>{s.style.opacity=String(E),s.style.translate=`0 ${(1-E)*8}px`},{precision:.002,onRest:()=>R0(t)});I0.set(t,{overlay:w,motion:k}),k.to(0)}function R0(t){let a=I0.get(t);a&&(a.motion.stop(),a.overlay.remove(),I0.delete(t))}function E0(t){let a=l0.get(t);a&&(a.spring.stop(),t.style.translate=a.translate,t.style.opacity=a.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),l0.delete(t))}function S7(t){if(!d().includes(t))throw new Error("The button does not belong to this navbar.")}let c3=new WeakSet;function E7(t,a){if(S7(t),c3.add(t),t.hidden===a)return;a||R0(t);let s=!D.matches&&O()&&!M?.dragging&&!x1.moving?$2():void 0;a&&(n4(t,s?.get(t)),t.contains(document.activeElement)&&d().find(v=>v!==t&&c.contains(v)&&p1(v))?.focus({preventScroll:!0}),I.get(t)?.hide(),E0(t)),t.hidden=a,a0(!1),s&&t3(s)}let a3=!1;function B7(t,a={}){let{key:s,animate:o=!0}=a;if(h.aborted||t===c||c.contains(t))return;X1.hide(!1);let v=document.activeElement,g=o&&!D.matches&&O()?$2():void 0,w=v instanceof HTMLElement&&c.contains(v);l2(),s4(),J1(),a3=!0;try{D7(t,s,g),a.layout!==void 0&&(z=a.layout),a.maxRows!==void 0&&(_=a.maxRows??void 0),a.collapsible!==void 0&&t8(a.collapsible)}finally{a3=!1}a0(!g),g&&t3(g),w&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:p3()??a1??P1().at(-1)?.button)?.focus({preventScroll:!0})}function D7(t,a,s){let o=new Set(d().filter(P=>P!==a1&&!Q1(P)));for(let P of o)E0(P);let v=R().slice(1),g=t.ownerDocument!==document||!t.isConnected,w=P=>a?.(P)??S8(P),k=(P,Q)=>E8(P,Q,w,t1);function E(P,Q,l1){if(P!==Q){for(let{name:e1}of[...P.attributes])!l1.has(e1)&&!Q.hasAttribute(e1)&&P.removeAttribute(e1);for(let{name:e1,value:r1}of Q.attributes)!l1.has(e1)&&P.getAttribute(e1)!==r1&&P.setAttribute(e1,r1)}}let Y=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],L="lg-navbar__glass--busy",t1=(P,Q)=>{let l1=P.cloneNode(!0);if(l1.style.removeProperty("order"),l1.removeAttribute("data-lg-navbar-run"),l1.getAttribute("style")===""&&l1.removeAttribute("style"),P instanceof HTMLButtonElement||P instanceof HTMLAnchorElement){j.has(P)&&l1.removeAttribute("aria-label");for(let e1 of l1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))e1.remove()}if(P.hasAttribute("data-navbar-section")){l1.classList.remove(L),!l1.className&&!Q.hasAttribute("class")&&l1.removeAttribute("class");for(let e1 of Y)Q.style.getPropertyValue(e1)||l1.style.removeProperty(e1);return l1.getAttribute("style")||l1.removeAttribute("style"),l1.cloneNode(!1).isEqualNode(Q.cloneNode(!1))}return l1.isEqualNode(Q)};function W(P){let Q=k(o,P);if(!Q){let z1=g?P:P.cloneNode(!0);return z1.getAttribute("data-navbar-hidden")==="false"&&(z1.hidden=!1),z1}o.delete(Q),o0(Q),j.delete(Q)&&Q.removeAttribute("aria-label");let l1=F.entries.get(Q),e1=new Set(["data-lg-navbar-run"]);l1&&e1.add("aria-describedby"),I.has(Q)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(z1=>e1.add(z1));let r1=P.getAttribute("data-navbar-hidden");(P.hidden||r1==="false")&&c3.delete(Q),c3.has(Q)&&e1.add("hidden"),E(Q,P,e1),r1==="false"&&(Q.hidden=!1);let O1=Array.from(Q.childNodes).filter(z1=>z1!==l1?.badge&&z1!==l1?.text);if(O1.length!==P.childNodes.length||O1.some((z1,e0)=>!z1.isEqualNode(P.childNodes[e0]))){for(let z1 of O1)z1.parentNode?.removeChild(z1);Q.prepend(...Array.from(P.childNodes,z1=>z1.cloneNode(!0)))}return P0.delete(Q),Q}for(let P of t.querySelectorAll(`${H2}, ${O4}`)){if(!P.hasAttribute("data-navbar-section")){c.append(W(P));continue}let Q=k(v,P),l1=Q??(g?P:P.cloneNode(!1));if(Q){v.splice(v.indexOf(Q),1),o0(Q);let r1=Q.classList.contains(L),O1=Y.map(z1=>[z1,Q.style.getPropertyValue(z1)]);E(Q,P,new Set),r1&&Q.classList.add(L);for(let[z1,e0]of O1)e0&&!Q.style.getPropertyValue(z1)&&Q.style.setProperty(z1,e0)}let e1=l1===P?null:l1.querySelector(":scope > [data-navbar-generated]");for(let r1 of Y1(P)){let O1=W(r1);l1!==P?l1.insertBefore(O1,e1):O1!==r1&&r1.replaceWith(O1)}c.append(l1)}for(let P of o){n4(P,s?.get(P)),I.get(P)?.destroy();let Q=F.entries.get(P);Q&&(Q.badge.remove(),Q.text.remove(),Q.describedBy===null?P.removeAttribute("aria-describedby"):P.setAttribute("aria-describedby",Q.describedBy),F.forget(P)),j.delete(P)&&P.removeAttribute("aria-label"),o0(P),P.remove(),S1.delete(P),z0.get(P)?.stop(),z0.delete(P),C0.get(P)?.stop(),C0.delete(P)}v.forEach(P=>{o0(P),P.remove()})}let r2=!1;function u1(t=!1){if(a3||h.aborted||r2)return;let a=F7()&&!x1.moving?$2():void 0;a0(a?!1:t),a&&t3(a)}function a0(t){if(!(h.aborted||r2)){r2=!0;try{q7(t)}finally{r2=!1}}}function q7(t){B&&!G.moving&&!x.moving&&!M?.dragging&&J1();let a=O();c.classList.toggle("lg-navbar--enabled",a),d7();let s=R().slice(1);c.classList.toggle("lg-navbar--sectioned",s.length>0),H&&c.classList.contains("lg-navbar--compacting")||x7(),k7(s.length>0);let o=c.classList.contains("lg-navbar--split"),v=s.length?s:o?_1.filter(Y=>Y.parentElement===c):[c],g=P2();if(g&&(g.host.classList.contains("lg-navbar__overflow--individual")&&J2(Y1(g.host).map(Y=>[Y]),g.host,0),g.host.classList.contains("lg-navbar__overflow--shared")?v.push(g.host):g.host.classList.contains("lg-navbar__overflow--individual")&&v.push(..._1.filter(Y=>Y.parentElement===g.host))),p?.sync(a?v:[]),W7(),c.classList.toggle("lg-navbar--free",m4()),f.update(),L4())return;let w=p3();if(!w){r.hidden=!0,G.stop(),x.stop(),J1();return}Z0(w,void 0,!t&&a);let{start:k}=g0(w),E=q0&&performance.now()-q0.at<600?q0.value:void 0;q0=void 0,t||!a?(M?.dragging||J1(),G.set(k)):((Math.abs(G.value-k)>.5||G.moving||x.moving)&&d1(),(Math.abs(G.target-k)>.05||!G.moving&&Math.abs(G.value-k)>.05||E!==void 0)&&G.to(k,E))}function m4(){return b()||A?!1:c.classList.contains("lg-navbar--multirow")||P1().some(({button:t})=>!t.hidden)||I.size>0}function G0(t){let a=t.target instanceof Element?t.target.closest("button, a[href]"):null;return a&&d().includes(a)&&p1(a)?a:null}function d0(t){let a=c.getBoundingClientRect();return{x:t.clientX-a.left-c.clientLeft,y:t.clientY-a.top-c.clientTop}}function v4(t){let a=d0(t);return b()?a.y:a.x}function n2(t){return t.parentElement?Y1(t.parentElement):[]}function g4(t){if(t.length===0)return;let a=t[0].parentElement,s=n2(t[0]).filter(g=>!Q1(g));if(!a||t.length!==s.length||new Set(t).size!==t.length||t.some(g=>!s.includes(g)||!d().includes(g)))throw new Error("Pass every button in one navbar section exactly once.");let o=document.activeElement;s.map(g=>{let w=document.createComment("navbar reorder");return g.before(w),w}).forEach((g,w)=>g.replaceWith(t[w])),(o instanceof HTMLButtonElement||o instanceof HTMLAnchorElement)&&t.includes(o)&&o.focus({preventScroll:!0}),e.onReorder?.([...t],a),u1(!0)}function u4(t,a){if(t===a)return;let s=n2(t).filter(v=>!Q1(v)),o=s.indexOf(a);o<0||(s.splice(s.indexOf(t),1),s.splice(o,0,t),g4(s))}let z0=new Map;function T7(t){let a=z0.get(t);return a||(a=N1(0,s=>{Math.abs(s)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",s.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),z0.set(t,a)),a}function m2(){for(let t of z0.values())t.to(0)}let v2=new Map;function P7(t){if(!S0("tap"))return;let a=t.querySelector("[data-navbar-icon]");if(!a)return;let s=v2.get(a);s||(s=N1(0,o=>{Math.abs(o)<.001?a.style.removeProperty("--_lg-bounce"):a.style.setProperty("--_lg-bounce",o.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),v2.set(a,s)),s.set(1),s.to(0)}function e3(t){t.getAttribute("aria-current")!=="page"&&P7(t);for(let a of c.querySelectorAll('[aria-current="page"]'))a.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function _7(t){e.autoSelect!==!1&&e3(t),e.onSelect?.(t)}function p4(t,{keyboard:a=!1,swipe:s=!1,keepOpen:o=!1}={}){if(t===a1){V4();return}let v=Z1(t);if(v?.button===t){!o&&v.popover.open?v.popover.hide({reason:"trigger"}):Q2(v,a);return}let g=X1.state;if(g?.back&&t===g.back){let{onBack:E}=g;X1.hide(a),E?.();return}let w=I.get(t);if(w){o?w.show():w.toggle({focus:a});return}let k=v?.host.contains(t);L3(t)?e.onAction?.(t):s&&t instanceof HTMLAnchorElement?t.click():_7(t),k&&v?.popover.hide({reason:"selection",restoreFocus:a})}function d4(t,a){let s=t.map(({start:o,size:v})=>o+v/2);if(a<=s[0])return t[0].size;for(let o=1;o<t.length;o++)if(a<=s[o]){let v=(a-s[o-1])/(s[o]-s[o-1]||1);return t[o-1].size+(t[o].size-t[o-1].size)*v}return t[t.length-1].size}function I7(t){if(t.length<2)return 0;let a=t[0],s=t[t.length-1],o=(s.time-a.time)/1e3;return o>0?(s.position-a.position)/o:0}function j0(){return M?.draggedItem?n2(M.draggedItem).filter(t=>p1(t)&&!Q1(t)):d().filter(t=>p1(t)&&(H3(t)||t===a1))}function z4(t,a){return t.reduce((s,o)=>{let{start:v,size:g}=g0(o);if(!s)return o;let w=g0(s);return Math.abs(v+g/2-a)<Math.abs(w.start+w.size/2-a)?o:s},void 0)}function b4(t,a){let s,o=1/0;for(let v of t){let g=F1(v),w=Math.max(g.left-a.x,0,a.x-g.left-g.width),k=Math.max(g.top-a.y,0,a.y-g.top-g.height),E=w*w+k*k*1.4;E<o&&(s=v,o=E)}return s}let R7=(t,a)=>{let s=F1(t);return b()?a.y>=s.top&&a.y<=s.top+s.height:a.x>=s.left&&a.x<=s.left+s.width},b0=(t,a,s)=>{let o=F1(t);return a.x>=o.left-s&&a.x<=o.left+o.width+s&&a.y>=o.top-s&&a.y<=o.top+o.height+s};function G7(t){let a=t.getAttribute("data-navbar-item-swipe");if(a===null)return[];let s=a.split(/\s+/).filter(Boolean);return s.length?q8.filter(o=>s.includes(o)):b()?["left","right"]:["up","down"]}function s3(t,a,s){let{distance:o,ratio:v,duration:g,delay:w}={...D8,...e.itemSwipe},k=t.clientX-a.x,E=t.clientY-a.y,Y=s.axis??(Math.abs(k)>Math.abs(E)?"x":"y"),[L,t1]=Y==="x"?[k,E]:[E,k],W=Y==="x"?L<0?"left":"right":L<0?"up":"down",P=s.movedAt??s.pressedAt,Q=P-s.pressedAt>=w&&(g<=0||performance.now()-P<=g)&&Math.abs(L)>=o&&Math.abs(L)>=Math.abs(t1)*v&&s.directions.includes(W),l1=Math.abs(L);return{direction:W,distance:l1,progress:Math.min(1,l1/(o||1)),ready:Q}}let I1;function j7(t,a){if(!e.itemSwipe?.indicator)return;if(!a){I1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}I1||(I1=document.createElement("span"),I1.className="lg-navbar__swipe-hint",I1.setAttribute("aria-hidden","true"),c.append(I1));let s=F1(t),o=6,v={up:{x:s.left+s.width/2,y:s.top-o},down:{x:s.left+s.width/2,y:s.top+s.height+o},left:{x:s.left-o,y:s.top+s.height/2},right:{x:s.left+s.width+o,y:s.top+s.height/2}}[a.direction],g=10+22*a.progress;I1.style.setProperty("--_lg-hint-x",`${v.x}px`),I1.style.setProperty("--_lg-hint-y",`${v.y}px`),I1.style.setProperty("--_lg-hint-length",`${g}px`),I1.style.setProperty("--_lg-hint-angle",`${P8[a.direction]}deg`),I1.classList.add("lg-navbar__swipe-hint--on"),I1.classList.toggle("lg-navbar__swipe-hint--ready",a.ready)}function l3(t,a){j7(t,a),e.onItemSwipeProgress?.(t,a)}function h3(t,a=!1){if(!M||M.id!==t.pointerId)return;let{dragging:s,draggedItem:o,free:v,openedOverflow:g,collapseBeforePreview:w,swipe:k,origin:E}=M;if(k?.active){M=void 0,c.classList.remove("lg-navbar--pressed"),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),y=performance.now();let W=a?void 0:s3(t,E,k);W?.ready&&e.onItemSwipe?.(k.item,W.direction),l3(k.item,null);return}let Y=d0(t),L=s&&!a?v?i3(j0(),Y):z4(j0(),v4(t)):void 0;L&&(Q1(L)||L===a1)&&!b0(L,Y,4)&&(L=void 0),L&&Z1(L)?.host.contains(L)&&!b0(L,Y,4)&&(L=void 0),M=void 0,s&&(q0={value:I7(k0),at:performance.now()}),k0=[],c.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),f3=!1,d().forEach(W=>W.classList.remove("lg-navbar__preview")),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),s&&(S=!0);let t1=w!==void 0&&L!==void 0&&(L===a1||w&&f0(L)&&b0(L,Y,4));w!==void 0&&(t1?$7(L1):(d2(w),L&&f0(L)&&w&&(L=void 0))),L&&!(t1&&L===a1)&&(o?u4(o,L):p4(L,{swipe:!0,keepOpen:g?.button===L})),g&&L!==g.button&&!(L&&g.host.contains(L))&&g.popover.hide({reason:"selection"}),u1(),C!==void 0&&z3(C)}c.addEventListener("dragstart",t=>{O()&&G0(t)&&t.preventDefault()},{signal:h}),c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;S=!1,y=-1/0;let a=G0(t);if(!a||!O())return;let s=A||H3(a)&&!Y2(),o=A?[]:G7(a);!s&&!o.length||(M={id:t.pointerId,start:b()?t.clientY:t.clientX,crossStart:b()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:m4(),dragging:!1,draggedItem:A?a:null,lens:s,...o.length?{swipe:{item:a,directions:o,active:!1,pressedAt:performance.now()}}:{}},s&&c.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!M||M.id!==t.pointerId)return;let{swipe:a}=M;if(a&&!M.dragging){if(a.active){l3(a.item,s3(t,M.origin,a));return}let t1=Math.abs(t.clientX-M.origin.x),W=Math.abs(t.clientY-M.origin.y),P=t1>W?"x":"y";if(Math.max(t1,W)>=6&&a.directions.some(Q=>T8(Q)===P)){a.active=!0,a.axis=P,a.movedAt=performance.now();try{c.setPointerCapture(t.pointerId)}catch{}c.classList.remove("lg-navbar--pressed"),m2(),l3(a.item,s3(t,M.origin,a));return}}if(!M.lens)return;let s=j0(),o=s.some(Q1);if(s.length<2&&!o)return;if(!M.dragging){if(M.free){if(Math.hypot(t.clientX-M.origin.x,t.clientY-M.origin.y)<6)return}else{let t1=Math.abs((b()?t.clientY:t.clientX)-M.start),W=Math.abs((b()?t.clientX:t.clientY)-M.crossStart);if(t1<6||t1<W)return}M.dragging=!0;try{c.setPointerCapture(t.pointerId)}catch{}d1(),m2(),c.classList.add("lg-navbar--dragging")}if(f3)return;if(M.free)return O7(t,s);let v=v4(t),g=z4(s,v);if(!g)return;k0=[...k0.filter(t1=>t.timeStamp-t1.time<100),{position:v,time:t.timeStamp}],s=s.filter(t1=>!Z1(t1)?.host.contains(t1));let w=s.map(g0).sort((t1,W)=>t1.start-W.start),k=d4(w,v),E=v-k/2,Y=w[0].start,L=w[w.length-1].start+w[w.length-1].size-k;Z0(g,k),G.set(G4(E,Y,L,k)),d().forEach(t1=>t1.classList.toggle("lg-navbar__preview",t1===g))},{passive:!0,signal:h});function i3(t,a){let s=P2();if(s&&!b0(s.host,a,12)){let o=t.filter(v=>!s.host.contains(v));if(o.length)return b4(o,a)}return b4(t,a)}function N7(t){if(!a1)return!1;let a=F1(a1);return O0().some(s=>{if(!$1(s)||!s.getClientRects().length)return!1;let o=F1(s);return b0(s,t,12)?!0:o.top<a.top&&t.y>=o.top&&t.y<=a.top+a.height/3&&t.x>=Math.min(o.left,a.left)-12&&t.x<=Math.max(o.left+o.width,a.left+a.width)+12})}function O7(t,a){if(!M)return;let s=d0(t),o=i3(a,s);if(!o)return;let v=a1&&o===a1&&b0(a1,s,4);if(v&&M.collapseBeforePreview===void 0)M.collapseBeforePreview=L1,d2(!L1),a=j0(),s=d0(t);else if(!v&&M.collapseBeforePreview!==void 0&&!(M.collapseBeforePreview&&N7(s))){let r1=M.collapseBeforePreview;if(delete M.collapseBeforePreview,d2(r1),a=j0(),s=d0(t),o=i3(a,s),!o)return}let g=Z1(o),w=g?.button===o&&R7(o,s),k=M.openedOverflow,E=k?.host.contains(o)&&b0(k.host,s,12);w&&!g.popover.open?(Q2(g),g.popover.open&&(M.openedOverflow=g),a4()):k?.popover.open&&!w&&!E&&(k.popover.hide({reason:"selection"}),a4()),k0=[...k0.filter(e1=>t.timeStamp-e1.time<100),{position:s.x,time:t.timeStamp}],d().forEach(e1=>e1.classList.toggle("lg-navbar__preview",e1===o));let Y=T2(o);if(c.classList.toggle("lg-navbar--lens-away",Y),Y)return;let L=F1(o),W=a.filter(e1=>Z1(e1)?.host.contains(e1)!==g?.host.contains(o)?!1:Math.abs(F1(e1).top-L.top)<4).map(e1=>({start:F1(e1).left,size:F1(e1).width})).sort((e1,r1)=>e1.start-r1.start),P=d4(W,s.x),Q=W[0].start,l1=W[W.length-1].start+W[W.length-1].size-P;Z0(o,P),G.set(G4(s.x-P/2,Q,l1,P))}c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!S0("tap"))return;let a=G0(t);a&&T7(a).to(1)},{signal:h}),window.addEventListener("pointerup",m2,{signal:h}),window.addEventListener("pointercancel",m2,{signal:h}),window.addEventListener("pointerup",t=>h3(t),{signal:h}),window.addEventListener("pointercancel",t=>h3(t,!0),{signal:h}),c.addEventListener("lostpointercapture",t=>{t.target===c&&h3(t,!0)},{signal:h}),c.addEventListener("click",t=>{t.detail===0||performance.now()-y>1e3||(y=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),c.addEventListener("click",t=>{if(S&&t.detail>0){S=!1,t.stopPropagation();return}let a=G0(t);!a||A||(p4(a,{keyboard:t.detail===0}),u1())},{signal:h}),c.addEventListener("focusin",t=>{if(!Y2()||!(t.target instanceof HTMLElement))return;let a=t.target.getBoundingClientRect(),s=c.getBoundingClientRect();b()?c.scrollTop+=Math.min(0,a.top-s.top)+Math.max(0,a.bottom-s.bottom):c.scrollLeft+=Math.min(0,a.left-s.left)+Math.max(0,a.right-s.right)},{signal:h}),z8(c,h,i,e,{vertical:b,buttonAt:G0,reorderPeers:t=>n2(t).filter(a=>p1(a)&&!Q1(a)),moveTo:u4});function w4(t){Z=t,t?c.dataset.lgNavbarPosition=t:delete c.dataset.lgNavbarPosition,c.classList.toggle("lg-navbar--vertical",b()),u1(!0)}let h0=!1,B0="natural";function W7(){c.classList.toggle("lg-navbar--equal",h0),c.classList.toggle("lg-navbar--equal-truncate",h0&&B0==="truncate"),c.classList.toggle("lg-navbar--equal-grow",h0&&B0==="grow"),h0&&B0==="natural"&&!c.classList.contains("lg-navbar--multirow")&&d().some(t=>p1(t)&&!Z1(t)?.host.contains(t)&&!K7(t))&&c.classList.remove("lg-navbar--equal")}function K7(t){let a=getComputedStyle(t),s=t.getBoundingClientRect().width-parseFloat(a.paddingLeft)-parseFloat(a.paddingRight);return[...t.children].every(o=>o.classList.contains("lg-navbar__badge")||o.classList.contains("lg-navbar__sr")||o.getBoundingClientRect().width<=s+1)}function Y7(t,a=B0){h0=t,B0=a,u1(!0)}function U7(t){c.classList.toggle("lg-navbar--no-labels",!t),u1(!0)}function M4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?c.style.removeProperty("--lg-nav-background"):c.style.setProperty("--lg-nav-background",t)}function f4({style:t,accent:a,background:s,radius:o,blur:v,pressScale:g,dragScale:w}={}){function k(L){if(L===void 0)return;let t1=typeof L=="number"?[L]:L;if(t1.some(W=>!Number.isFinite(W)||W<=0))throw new RangeError("Lens scales must be positive finite numbers.");return t1.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");let E=k(g),Y=k(w);t?r.dataset.navbarLens=t:delete r.dataset.navbarLens;for(let[L,t1]of[["--lg-nav-lens-accent",a],["--lg-nav-lens-background",s],["--lg-nav-lens-radius",o],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",E],["--lg-nav-lens-drag-scale",Y]])t1===void 0?r.style.removeProperty(L):r.style.setProperty(L,t1)}let o3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},X1=p8(c,o3,{items:d,closePopovers:()=>{l2();for(let t of I.values())t.hide()},markCurrent:e3,sync:()=>u1(!0),lastMore:()=>P1().at(-1)?.button}),J7=new Map(Object.values(o3).map(t=>[t,{value:c.style.getPropertyValue(t),priority:c.style.getPropertyPriority(t)}]));function r3(t={}){for(let[a,s]of Object.entries(o3)){let o=t[a];if(o)c.style.setProperty(s,o);else{let v=J7.get(s);v?.value?c.style.setProperty(s,v.value,v.priority):c.style.removeProperty(s)}}C4()}function C4(){B&&(J1(),d1(),G1())}let v1=e.collapsible===!0?{}:e.collapsible||void 0,L1=v1?.initial==="collapsed",w0=L1,N0=!1,n3=!1,g2,m3=N1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{n3=!1,u1()}}),u2=[],a1,v3,i0=new Map,x4=0,g3=!1,x1=N1(L1?0:1,()=>{g3||(M0(),c.classList.contains("lg-navbar--split")&&H4(u2,O2(c).pad/2),L4()||F4(!0))},{response:.4,dampingRatio:1,...v1?.spring,precision:.001,onRest:p2});function p2(){if(J=n1(),K=void 0,g2&&M?.collapseBeforePreview===void 0){let{value:t}=g2;g2=void 0,Z4(t)}else a0(D.matches);M?.collapseBeforePreview!==void 0||!N0||(N0=!1,e.onCollapseEnd?.(w0))}let u3=[];function Q7(){let t=i2().filter(a=>a.getAttribute("aria-current")==="page");return e.warnOnMultipleCurrent&&t.length>1&&(t.length!==u3.length||t.some((a,s)=>a!==u3[s]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',c),u3=t,t.reduce((a,s)=>!a||z==="rows"&&T0(s)>T0(a)?s:a,void 0)}function p3(){let t=Q7(),a=Z1(t);for(let{button:g}of P1())g.toggleAttribute("data-navbar-overflow-current",a?.button===g);let s=P2();if(s&&p1(s.button))return s.button;let o=a1 instanceof HTMLButtonElement||a1 instanceof HTMLAnchorElement?a1:void 0;if(n3&&o&&c.contains(o)&&p1(o))return o;if(t&&f0(t)&&(L1||!p1(a?.button??t))){let g=a?.button??t;return!L1&&x1.value>.35&&g.getClientRects().length&&!g.hidden?g:i2().find(w=>w.hasAttribute("data-navbar-collapsed-current")&&!f0(w)&&p1(w)&&!S1.has(w))??(o&&c.contains(o)&&p1(o)?o:void 0)??(a&&p1(a.button)?a.button:void 0)??N().find(w=>!f0(w)&&!S1.has(w))}let v=a?.button??t;return v&&p1(v)?v:void 0}function L4(){if(!M?.dragging||M.collapseBeforePreview===void 0)return!1;let t=d().find(a=>a.classList.contains("lg-navbar__preview")&&p1(a));if(t&&!Z1(t)?.host.contains(t)&&(Z0(t,s1),t===a1)){let{start:a,size:s}=g0(t);G.set(a+(s-s1)/2)}return!0}function H4(t,a){if(J2(t.map(v=>v.map(({element:g})=>g)),c,a),!v1)return;let s=_1.filter(v=>v.parentElement===c),o=W0();t.forEach((v,g)=>{let w=v.every(({element:k,row:E})=>$1(k,E,o));s[g]?.style.setProperty("opacity",w?String(x1.value):"1")})}function O0(){let t=[...S1.keys()].filter(a=>S1.get(a)===c);return[...c.querySelectorAll(H2),...Y1(c),...t].filter(a=>a!==a1&&!Q1(a))}function W0(){return Math.max(1,...O0().map(t=>c0(t)??1))}function $1(t,a=c0(t)??1,s=W0()){return!!(v1&&_0()&&z==="rows"&&t!==a1&&(!Q1(t)||T?.perRow===!0)&&!t.contains(a1??null)&&(v1.rows?.includes(a)??a<s))}function X7(){if(!v1||!a1?.hasAttribute("data-navbar-generated"))return;let t=W0(),a=[...c.querySelectorAll(H2)].reverse().find(o=>!o.hidden&&(c0(o)??1)===t)??c,s=P1().find(({button:o})=>o.parentElement===a)?.button??null;(a1.parentElement!==a||a!==c&&a1.nextElementSibling!==s)&&a.insertBefore(a1,s),a===c?a1.dataset.navbarRow=String(t):delete a1.dataset.navbarRow,a1.hidden=!_0()||z!=="rows"||!O0().some(o=>$1(o,c0(o)??1,t))}function o0(t){let a=i0.get(t);a&&(t.inert=a.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),i0.delete(t))}function M0(t=!1){let a=Math.min(1,Math.max(0,x1.value)),s=a>0&&a<1,o=!!(v1&&_0()&&z==="rows"&&!X1.state),v=W0(),g=o?[...O0(),...P1().filter(({button:L})=>L.parentElement===c&&!L.hidden).map(({button:L})=>L)].filter(L=>!Z1(L)?.host.contains(L)&&$1(L,c0(L)??1,v)):[];for(let L of i0.keys())(!g.includes(L)||!s&&!L1&&a===1)&&o0(L);if(!o){c.classList.remove("lg-navbar--collapsing");return}s&&!c.classList.contains("lg-navbar--collapsing")&&(x4=T1(getComputedStyle(c).rowGap)*2),c.classList.toggle("lg-navbar--collapsing",s),c.style.setProperty("--_lg-collapse-progress",String(a));let w=a>0&&g.some(L=>t||!L.style.getPropertyValue("--_lg-collapse-height")),k=v1?.anchor,E=typeof k=="string"?c.querySelector(k):k,Y=w?(E??a1)?.getBoundingClientRect():void 0;for(let L of g)if(!(!L1&&a===1)){if(i0.has(L)||i0.set(L,{inert:L.inert}),(t||!L.style.getPropertyValue("--_lg-collapse-height"))&&a>0){L.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let t1=getComputedStyle(L),W=L.getBoundingClientRect();if(L.style.setProperty("--_lg-collapse-height",`${W.height}px`),L.style.removeProperty("--_lg-collapse-x"),L.style.removeProperty("--_lg-collapse-y"),Y){L.style.setProperty("--_lg-collapse-x",`${Y.left+(Y.width-W.width)/2-W.left}px`);let P=Math.sign(Y.top-W.top)*Math.min(20,Math.abs(Y.top-W.top));L.style.setProperty("--_lg-collapse-y",`${P}px`)}L.style.setProperty("--_lg-collapse-padding",t1.paddingTop)}L.inert=!0,L.classList.toggle("lg-navbar__collapse-hidden",a===0),L.classList.toggle("lg-navbar__collapse-unit",s)}F0.forEach((L,t1)=>{let P=[u2[t1],u2[t1+1]].some(Q=>Q?.every(({element:l1,row:e1})=>$1(l1,e1,v)));s?L.style.height=`${x4*(P?a:1)}px`:L.style.removeProperty("height")})}function f0(t){let a=S1.get(t)??t.closest("[data-navbar-section]");return $1(a&&a!==c?a:t)}function A4(t){if(!v1||h.aborted)return;M&&delete M.collapseBeforePreview;let a=w0!==t;a&&(N0=!0),w0=t,d2(t),a&&e.onCollapse?.(t),x1.moving||p2()}function $7(t){w0!==t&&(N0=!0,w0=t,e.onCollapse?.(t)),x1.moving||p2()}function V4(){!D.matches&&O()&&(n3=!0,m3.set(0),m3.to(1)),A4(!L1),u1()}function d2(t){if(!(!v1||t===L1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let a=document.activeElement,s=d().find(v=>v===a||v.contains(a)),o=s&&(S1.get(s)??s.closest("[data-navbar-section]")??s);o&&$1(o)&&(a1??N().find(v=>!$1(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(L1=t,l2(),z2(),D.matches||!O()||z!=="rows"||b())x1.set(t?0:1),a0(!0);else{if(K??=i1(),!t&&x1.value===0){for(let a of i0.keys())o0(a);g3=!0,x1.set(1e-4),g3=!1,a0(!1),M0(!0)}else x1.moving||M0(!0);x1.to(t?0:1)}}}function z2(){if(!a1||!v1||(a1.setAttribute("aria-expanded",String(!L1)),!a1.classList.contains("lg-navbar__collapse-toggle")))return;let t=L1?v1.showLabel??"Show":v1.hideLabel??"Hide";a1.setAttribute("aria-label",t);let a=a1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");a&&(a.textContent=t);let s=a1.querySelector(".lg-navbar__collapse-sizing");s&&(s.dataset.label=L1?v1.hideLabel??"Hide":v1.showLabel??"Show")}function y4(){if(!(!v1||v1.toggle===!1)){if(v1.toggle instanceof HTMLElement){a1=v1.toggle;let t=a1,a=new AbortController,s=["data-navbar-action","data-navbar-overflow","aria-expanded"],o=s.map(v=>t.getAttribute(v));v3=()=>{a.abort(),s.forEach((v,g)=>{let w=o[g];w===null?t.removeAttribute(v):t.setAttribute(v,w)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),V4()},{signal:a.signal})}else{let t=document.createElement("button");a1=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let a=Z3("M6 9l6 6 6-6");a.setAttribute("data-navbar-icon",""),a.setAttribute("aria-hidden","true");let s=document.createElement("span");s.setAttribute("data-navbar-label","");let o=s.cloneNode();o.className="lg-navbar__collapse-sizing",o.setAttribute("aria-hidden","true"),t.append(a,s,o)}a1.setAttribute("data-navbar-action",""),a1.setAttribute("data-navbar-overflow","never"),z2()}}function k4(){a1?.hasAttribute("data-navbar-generated")&&a1.remove(),v3?.(),v3=void 0,a1=void 0}function t8(t){let a=v1;v1=t===!0?{}:t||void 0,(!a||!v1||(a.toggle??"auto")!==(v1.toggle??"auto"))&&(k4(),y4());let s=v1?a?w0:v1.initial==="collapsed":!1;(!v1||!a)&&(L1=w0=s,N0=!1,x1.set(s?0:1)),z2(),M0(!0)}function Z4(t){let a=j4(t);(a?.style!==T?.style||a?.surface!==T?.surface||a?.trigger!==T?.trigger||a?.label!==T?.label||a?.icon!==T?.icon||a?.moreLabel!==T?.moreLabel||a?.boundary!==T?.boundary)&&R2(),T=a,u1(!1)}let b2,w2=new Set,D0=N1(0,t=>{c.style.setProperty("--_lg-compact",t.toFixed(4)),F4()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>d3(t>.5)});function F4(t=!1){let a=p3();if(M?.dragging)return;if(!a?.getClientRects().length){r.hidden=!0;return}Z0(a,void 0,t&&!D.matches);let s=g0(a).start;t&&!D.matches?Math.abs(s-G.target)>.05&&(d1(),G.to(s)):(G.set(s),J1())}function d3(t){c.classList.toggle("lg-navbar--compact",t),c.classList.remove("lg-navbar--compacting"),c.style.removeProperty("--_lg-compact");for(let a of w2)a.style.removeProperty("--_lg-label-w"),a.style.removeProperty("--_lg-label-h");w2.clear(),u1(!0),x1.moving&&M0(!0)}function z3(t){if(M?.dragging){C=t;return}if(C=void 0,t!==H){if(H=t,e.onCompactChange?.(t),D.matches||!O()){D0.set(t?1:0),d3(t);return}c.classList.contains("lg-navbar--compacting")||(D0.set(t?0:1),c.style.setProperty("--_lg-compact",t?"0":"1")),c.classList.add("lg-navbar--compacting"),c.classList.remove("lg-navbar--compact");for(let a of c.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))w2.add(a),a.style.setProperty("--_lg-label-w",`${a.scrollWidth+1}px`),a.style.setProperty("--_lg-label-h",`${a.scrollHeight}px`);D0.to(t?1:0),t||u1(!0)}}function S4(t){b2?.(),b2=void 0,c.classList.toggle("lg-navbar--compactable",!!t),t&&(b2=S3(t===!0?{}:t,z3))}let r0,C0=new Map,E4,K0=0;function c8(t){let a=C0.get(t);return a||(a=N1(0,s=>{s<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",s.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),C0.set(t,a)),a}function B4(){if(K0=0,!r0)return;let t=E4,a=r0.range;for(let s of d()){let o=0,v=T2(s);if(t&&p1(s)&&!v){let w=F1(s),k=t.x-(w.left+w.width/2),E=t.y-(w.top+w.height/2),Y=b()?Math.abs(E):Math.abs(k),L=Math.max(0,b()?Math.abs(k)-w.width/2:Math.abs(E)-w.height/2),t1=Math.hypot(Y,L*1.5),W=!!M?.dragging&&L>0;o=t1<a&&!W?(1+Math.cos(Math.PI*t1/a))/2:0}let g=C0.get(s);(o>0||g&&g.target!==0)&&c8(s).to(o)}}function Y0(t){if(!(!r0||D.matches)){if(E4=t,!t){B4();return}K0||(K0=i.frame(B4))}}function b3(){cancelAnimationFrame(K0),K0=0;for(let[t,a]of C0)a.stop(),t.style.removeProperty("--_lg-magnify");C0.clear()}function D4(t){let a=t===!0?{}:t||void 0;r0=a?{scale:a.scale??1.4,lift:a.lift??10,range:a.range??110}:void 0,c.classList.toggle("lg-navbar--magnify",!!r0),r0?(c.style.setProperty("--_lg-magnify-scale",String(r0.scale)),c.style.setProperty("--_lg-magnify-lift",`${r0.lift}px`)):(c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),b3())}c.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!M&&Y0(d0(t))},{signal:h,passive:!0}),c.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!M&&Y0(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!M||M.id!==t.pointerId)return;let a=d0(t);if(M.dragging&&!r.hidden&&!c.classList.contains("lg-navbar--lens-away")){let s=F1(r);b()?a.x=s.left+s.width/2:a.y=s.top+s.height/2}Y0(a)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&Y0(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>Y0(void 0),{signal:h}),D.addEventListener("change",()=>{if(D.matches){b3(),x1.moving&&(x1.set(L1?0:1),p2()),D0.moving&&(D0.stop(),d3(H)),(G.moving||x.moving)&&a0(!0);for(let t of l0.keys())E0(t);for(let t of I0.keys())R0(t)}},{signal:h});let q4=!1,w3=0,M2,T4=i.observe(new ResizeObserver(()=>{h.aborted||w3||(w3=i.frame(()=>{w3=0,!M?.dragging&&!x1.moving&&!c.classList.contains("lg-navbar--compacting")&&(q4?u1(!0):a0(!0)),q4=!0;let{width:t,height:a}=c.getBoundingClientRect();(!M2||M2.width!==t||M2.height!==a)&&(M2={width:t,height:a},e.onResize?.({width:t,height:a}))}))}));T4.observe(c),c.parentElement&&T4.observe(c.parentElement);let M3=0;addEventListener("resize",()=>{M3||(M3=i.frame(()=>{M3=0,(h0||T||z!=="row")&&!M?.dragging&&u1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>u1(!0),{signal:h}),h0=e.equalWidth??!1,B0=e.equalWidthOverflow??"natural",H=e.compact??!1,c.classList.toggle("lg-navbar--compact",H),c.classList.toggle("lg-navbar--no-labels",!(e.labels??!0)),M4(e.background),f.setTransparency(e.transparency),r3(e.colors);let f3=!1,C3;function a8(t){t!==C3&&(C3?.classList.remove("lg-navbar__preview"),C3=t,t?(c.classList.add("lg-navbar--dragging"),d1(),Z0(t),G.to(g0(t).start),t.classList.add("lg-navbar__preview")):(c.classList.remove("lg-navbar--dragging"),J1(),u1()))}function e8(t){if(f3=t,c.classList.toggle("lg-navbar--lens-away",t),t){for(let a of d())a.classList.remove("lg-navbar__preview");J1()}else M?.dragging&&d1()}let P4=e.hoverNavigation&&d8(c,e.hoverNavigation===!0?{}:e.hoverNavigation,t=>{let a=t?.closest("button, a[href]");return a&&d().includes(a)&&p1(a)&&!L3(a)&&H3(a)&&!a.closest("[data-navbar-no-hover]")?a:void 0},()=>O()&&!A,h,{handoff:a8,away:e8});f4(e.lens),f.setContrast(e.contrast),S4(e.scrollCompact),D4(e.magnify),r4(e.animations);let _4=L1;return _4&&(L1=!1,x1.set(1)),y4(),w4(Z),_4&&(L1=!0,z2(),x1.set(0),a0(!0)),o4=!0,{sync:()=>u1(),setPosition:w4,setLabels:U7,setEqualWidth:Y7,setBackground:M4,setTransparency:f.setTransparency,refreshRefraction:()=>p?.refreshSources(),setColors:r3,refreshColors:C4,setLens:f4,setCollapsed:A4,get collapsed(){return M?.collapseBeforePreview??L1},setItemHidden:E7,update:B7,setItemVisibility(t,{icon:a,label:s}){if(!d().includes(t))throw new Error("The button does not belong to this navbar.");a!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!a),s!==void 0&&t.toggleAttribute("data-navbar-hide-label",!s),u1(!0)},setReorderMode(t){A=!!(e.reorderable&&t),c.classList.toggle("lg-navbar--reordering",A),u1(!0)},reorder:g4,select(t){if(!d().includes(t))throw new Error("The button does not belong to this navbar.");e3(t),u1()},setLayout(t,a){z=t,_=a,u1(!0)},setOverflow(t){x1.moving?g2={value:t}:Z4(t)},get overflowItems(){return[...h2]},openOverflow:Z7,closeOverflow(){l2()},setBadge(t,a){if(!d().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");F.set(t,a),u1(!0)},setCompact:z3,setScrollCompact:S4,get compact(){return H},setContrast:f.setContrast,setBackdrop:f.setBackdrop,showContextActions:(t,a)=>X1.show(t,a),hideContextActions:()=>X1.hide(),get contextActive(){return X1.state!==void 0},setMagnify:D4,setAnimations:r4,createPopover(t,a,s={}){if(!d().includes(t))throw new Error("The button does not belong to this navbar.");I.get(t)?.destroy();let o=N4(t,a,{container:c,anchor:t.parentElement??c,spring:()=>S0("popovers"),...s,bindTrigger:!1,className:`lg-navbar__popover${s.className?` ${s.className}`:""}`}),v=o.destroy,g=Object.assign(Object.create(o),{destroy(){v(),I.get(t)===g&&I.delete(t),u1(!0)}});return I.set(t,g),u1(!0),g},destroy(){P4&&P4(),X1.hide(!1);for(let t of[...I.values()])t.destroy();F.destroy(),J1();for(let t of l0.keys())E0(t);for(let t of I0.keys())R0(t);for(let[t,a]of z0)a.stop(),t.style.removeProperty("--_lg-press");z0.clear();for(let[t,a]of v2)a.stop(),t.style.removeProperty("--_lg-bounce");v2.clear(),l.abort(),x1.stop(),x.stop(),G.stop();for(let t of i0.keys())o0(t);c.style.removeProperty("--_lg-collapse-progress"),m3.stop(),k4(),f.destroy(),b2?.(),D0.stop();for(let t of w2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");c.style.removeProperty("--_lg-compact"),b3(),c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),R2(),h4(),i4(),p?.destroy(),G.stop(),M&&c.hasPointerCapture(M.id)&&c.releasePointerCapture(M.id),d().forEach(t=>t.classList.remove("lg-navbar__preview")),j.forEach(t=>t.removeAttribute("aria-label")),delete c.dataset.lgNavbarPosition,c.removeAttribute("data-lg-navbar-backdrop"),c.style.removeProperty("--lg-nav-background"),c.style.removeProperty("--lg-nav-tint"),r3();for(let t of[...c.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&c.classList.remove(t);r.remove(),I1?.remove();for(let t of[c,...c.querySelectorAll("*")]){let a=n.get(t);for(let s of["class","style"])!a?.[s]&&t.getAttribute(s)?.trim()===""&&t.removeAttribute(s)}}}}var K4=`.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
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
`;var w1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',M1='</title><path d="',f1='"/></svg>';var Y4={title:".NET",slug:"dotnet",get svg(){return w1+".NET"+M1+this.path+f1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var U4={title:"C",slug:"c",get svg(){return w1+"C"+M1+this.path+f1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},J4={title:"C++",slug:"cplusplus",get svg(){return w1+"C++"+M1+this.path+f1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var Q4={title:"Crystal",slug:"crystal",get svg(){return w1+"Crystal"+M1+this.path+f1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var X4={title:"Dart",slug:"dart",get svg(){return w1+"Dart"+M1+this.path+f1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var $4={title:"Discord",slug:"discord",get svg(){return w1+"Discord"+M1+this.path+f1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var t5={title:"Elixir",slug:"elixir",get svg(){return w1+"Elixir"+M1+this.path+f1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var c5={title:"F#",slug:"fsharp",get svg(){return w1+"F#"+M1+this.path+f1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var a5={title:"GNU Bash",slug:"gnubash",get svg(){return w1+"GNU Bash"+M1+this.path+f1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var e5={title:"Go",slug:"go",get svg(){return w1+"Go"+M1+this.path+f1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var s5={title:"Haxe",slug:"haxe",get svg(){return w1+"Haxe"+M1+this.path+f1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var l5={title:"JavaScript",slug:"javascript",get svg(){return w1+"JavaScript"+M1+this.path+f1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var h5={title:"Julia",slug:"julia",get svg(){return w1+"Julia"+M1+this.path+f1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var i5={title:"Kotlin",slug:"kotlin",get svg(){return w1+"Kotlin"+M1+this.path+f1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var o5={title:"Lua",slug:"lua",get svg(){return w1+"Lua"+M1+this.path+f1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var r5={title:"Nim",slug:"nim",get svg(){return w1+"Nim"+M1+this.path+f1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var n5={title:"OpenJDK",slug:"openjdk",get svg(){return w1+"OpenJDK"+M1+this.path+f1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var m5={title:"PHP",slug:"php",get svg(){return w1+"PHP"+M1+this.path+f1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var v5={title:"Python",slug:"python",get svg(){return w1+"Python"+M1+this.path+f1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var g5={title:"Ruby",slug:"ruby",get svg(){return w1+"Ruby"+M1+this.path+f1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var u5={title:"Rust",slug:"rust",get svg(){return w1+"Rust"+M1+this.path+f1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var p5={title:"Scala",slug:"scala",get svg(){return w1+"Scala"+M1+this.path+f1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var d5={title:"Swift",slug:"swift",get svg(){return w1+"Swift"+M1+this.path+f1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var z5={title:"TypeScript",slug:"typescript",get svg(){return w1+"TypeScript"+M1+this.path+f1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var b5={title:"Zig",slug:"zig",get svg(){return w1+"Zig"+M1+this.path+f1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var w5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E3=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var W5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var q6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var T6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var P6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var _6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var I6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var rt={"issue-open":D6,"issue-closed":q6,"pull-open":T6,"pull-closed":P6,"pull-merged":_6,"pull-draft":I6,"book-open":S5,package:E5,blocks:B5,"circle-dot":D5,"git-pull-request":q5,pencil:T5,settings:v6,"arrow-left":r6,"layout-grid":P5,library:_5,monitor:I5,sun:R5,moon:G5,palette:j5,user:N5,shield:O5,inbox:W5,wrench:K5,"chevron-right":Y5,"message-square-plus":U5,play:J5,pause:Q5,"rotate-ccw":X5,"arrow-right":o6,"arrow-up":e6,"arrow-down":s6,history:l6,ellipsis:h6,"chevron-left":i6,tag:a6,house:c6,"chevrons-down":$5,"chevrons-up":t6,code:E3,github:m6,"external-link":n6,"git-commit":g6,"heart-pulse":p6,sparkles:u6,"calendar-clock":d6,"thumbs-up":z6,"thumbs-down":b6,gauge:w6,"trending-up":M6,users:f6,activity:C6,"shield-check":x6,newspaper:L6,info:H6,"circle-plus":A6,layers:V6,image:y6,shuffle:k6,"chart-bar":Z6,"arrow-up-right":F6,discord:$4.svg,"volume-2":S6,"badge-check":E6,zap:B6,search:w5,star:y5,calendar:Z5,boxes:F5,"git-fork":k5,"sliders-horizontal":M5,"refresh-cw":f5,plus:C5,x:x5,check:L5,minus:H5,"alert-triangle":A5,"list-filter":V5},R6={c:U4,"c++":J4,"c#":Y4,"f#":c5,crystal:Q4,dart:X4,elixir:t5,go:e5,haxe:s5,java:n5,javascript:l5,julia:h5,kotlin:i5,lua:o5,nim:r5,php:m5,python:v5,ruby:g5,rust:u5,scala:p5,shell:a5,swift:d5,typescript:z5,zig:b5},nt={java:"E76F00"};function B3(c){let e=c.toLowerCase(),l=nt[e]??R6[e]?.hex;return l?`#${l}`:void 0}function m0(c=document){for(let e of c.querySelectorAll("[data-icon], [data-language-icon]")){let l=e.dataset.languageIcon,h=l&&R6[l.toLowerCase()];e.innerHTML=l?h?h.svg:E3:rt[e.dataset.icon??""]??"",e.setAttribute("aria-hidden","true");let i=l&&B3(l);i&&e.closest(".language-pill, .info-language")?.style.setProperty("--language-color",i)}}function A0(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function V2(c,e,{response:l=.35,dampingRatio:h=1,precision:i=.1,onRest:n}={}){let r=(2*Math.PI/l)**2,m=4*Math.PI*h/l,u=c,p=0,f=c,F=0,Z=0,A=()=>{u=f,p=0,F=0,e(u),n?.(u)},C=M=>{let S=Math.min((M-Z)/1e3,.1);Z=M;let y=Math.max(4,Math.ceil(S*240));for(let z=0;z<y;z++){let _=S/y;p+=(-r*(u-f)-m*p)*_,u+=p*_}if(Math.abs(p)<i*10&&Math.abs(u-f)<i){A();return}e(u),F=requestAnimationFrame(C)};return{to(M,S){if(f=M,A0()){cancelAnimationFrame(F),A();return}S!==void 0&&(p=S),F||(Z=performance.now(),F=requestAnimationFrame(C))},set(M){cancelAnimationFrame(F),F=0,u=f=M,p=0,e(u)},stop(){cancelAnimationFrame(F),F=0,p=0},get value(){return u},get target(){return f},get moving(){return F!==0}}}var O3=document.createElement("style");O3.dataset.liquidGlassNavbar="";O3.textContent=K4;document.head.append(O3);var E1=new Map,T3=()=>"startViewTransition"in document&&!A0();async function P3(c){let e=()=>{delete document.documentElement.dataset.navDirection};if(!T3()){c(),e();return}let l=document.startViewTransition(c);l.finished.finally(e),await l.updateCallbackDone.catch(()=>{})}function G6(c){let e=c.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),l=e?.parentElement,h=l?.dataset.navbarKey;if(!l||!h||!e)return;let i=[...l.querySelectorAll(":scope > [data-catalog-destination]")];return[h,Z2(i,h,n=>n.dataset.catalogDestination??"").indexOf(e)]}var j6=new WeakMap;function mt(c=document){for(let e of c.querySelectorAll("input.switch")){let l=j6.get(e);l?l.set(e.checked?1:0):(l=V2(e.checked?1:0,h=>e.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),j6.set(e,l),l.set(e.checked?1:0),e.addEventListener("change",()=>l?.to(e.checked?1:0)))}}function vt(c=document){for(let e of c.querySelectorAll(".segmented")){if(e.dataset.sprung)continue;e.dataset.sprung="1";let l=document.createElement("span");l.className="segmented__thumb",l.setAttribute("aria-hidden","true"),e.prepend(l);let h=V2(0,m=>l.style.setProperty("--x",`${m}px`),{response:.36,dampingRatio:.9}),i=V2(0,m=>l.style.setProperty("--w",`${m}px`),{response:.36,dampingRatio:1}),n=!1,r=()=>{let m=e.querySelector("input:checked")?.closest("label");if(!m){l.hidden=!0;return}l.hidden=!1;let u=m.offsetLeft,p=m.offsetWidth;n?(h.to(u),i.to(p)):(h.set(u),i.set(p),n=!0)};e.addEventListener("change",r),new ResizeObserver(()=>{n=!1,r()}).observe(e),r()}}var $6=matchMedia("(prefers-color-scheme: dark)"),U1=document.querySelector(".catalog-floating-navigation"),gt=["device","light","dark"];function D2(c,e,l){try{let h=localStorage.getItem(c);return h&&e.includes(h)?h:l}catch{return l}}var t7=()=>D2("discord-libraries-mode",gt,"device");try{for(let c of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(c)}catch{}function c7(){let c=t7(),e=document.documentElement;c==="device"?delete e.dataset.theme:e.dataset.theme=c,delete e.dataset.palette,delete e.dataset.corners,e.dataset.catalogFont="system",_3(),E1.forEach(a7)}function a7(c){c.setBackground(void 0),c.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var ut=["matte","discord","nord","solarized","rose-pine","midnight"],pt=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function e7(){try{let c=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return pt.includes(c)?c:""}catch{return""}}function dt(c){let[e,l,h]=[1,3,5].map(n=>{let r=parseInt(c.slice(n,n+2),16)/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4}),i=.2126*e+.7152*l+.0722*h;return(i+.05)/.05>1.05/(i+.05)?"#060607":"#ffffff"}function zt(c){let e=document.documentElement.style;c?(e.setProperty("--accent",c),e.setProperty("--on-accent",dt(c))):(e.removeProperty("--accent"),e.removeProperty("--on-accent"))}function _3(){zt(e7()),E1.forEach(c=>c.refreshColors())}var bt=matchMedia("(min-width: 900px)"),wt=()=>bt.matches?"top":"bottom",W3=()=>D2("catalog-navbar-position",["top","bottom","left","right"],wt());function s7(c){c==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=c}function e2(){let c=e7();for(let i of document.querySelectorAll('input[name="catalog-accent"]'))i.checked=i.value.toLowerCase()===c;for(let i of document.querySelectorAll('input[name="catalog-mode"]'))i.checked=i.value===t7();let e=document.documentElement.dataset.style??"default";for(let i of document.querySelectorAll('input[name="catalog-style"]'))i.checked=i.value===e;let l=document.querySelector('input[name="catalog-navbar-sticky"]');l&&(l.checked=document.documentElement.dataset.navbarSticky!=="off");let h=W3();for(let i of document.querySelectorAll('input[name="catalog-navbar-position"]'))i.checked=i.value===h}var Mt=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function l7(c=document){let e=new Date,l=n=>`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`,h=new Date(e.getTime()-864e5);for(let n of c.querySelectorAll("time[data-relative-day]"))n.dateTime===l(e)?n.textContent="Today":n.dateTime===l(h)&&(n.textContent="Yesterday");let i=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let n of c.querySelectorAll("time[data-relative-time]")){let r=new Date(n.dateTime);if(Number.isNaN(r.getTime()))continue;let m=(r.getTime()-Date.now())/1e3,[u,p]=i.find(([,f])=>Math.abs(m)>=f)??["second",1];n.textContent=Mt.format(Math.round(m/p),u),n.title=r.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function k1(c,e,l){try{e===l?localStorage.removeItem(c):localStorage.setItem(c,e)}catch{}}$6.addEventListener("change",c7);var ft=()=>!0,I3=()=>W3()==="bottom"?{threshold:24}:!1,N6=null;function O6(){let c=I3(),e=!!c;if(N6!==e){N6=e;for(let[l,h]of E1)l.hasAttribute("data-settings-nav")||h.setScrollCompact(c)}}var s0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),a2=()=>D2("catalog-bars",["open","collapsed"],"open")==="collapsed";function K3(c){let e=U1?.querySelector("[data-filter-strip]");e&&(e.hidden=c)}var R3=!1;function Y3(c=!1){let e=s0()||scrollY>=innerHeight*.5;for(let l of E1.keys()){let h=l.querySelector("[data-scroll-jump]");if(!h)continue;let i=a2(),n=h.querySelector("[data-navbar-icon]");n&&(n.dataset.icon=e?"arrow-up":i?"chevrons-down":"chevrons-up"),m0(h);let r=e?"Back to the top":i?"Show navigation":"Hide navigation";h.setAttribute("aria-label",r);let m=s0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${r}. ${m}`,h.setAttribute("aria-description",m);let u=h.querySelector("[data-scroll-jump-label]");u&&(u.textContent=e?"Top":i?"Show":"Hide")}}function G3(){let c=!a2();k1("catalog-bars",c?"collapsed":"open","open");for(let[e,l]of E1)e.querySelector("[data-scroll-jump]")&&l.setCollapsed(c);K3(c),Y3(!0)}function W6(c,e,{signal:l,selector:h}={}){let i=matchMedia("(max-width: 899px)"),n;c.addEventListener("pointerdown",r=>{r instanceof PointerEvent&&(!i.matches||r.pointerType!=="touch"||!r.isPrimary||h&&(!(r.target instanceof Element)||!r.target.closest(h))||(n={id:r.pointerId,x:r.clientX,y:r.clientY}))},{signal:l}),c.addEventListener("pointerup",r=>{if(!(r instanceof PointerEvent)||!n||n.id!==r.pointerId)return;let m=r.clientX-n.x,u=r.clientY-n.y;n=void 0,Math.abs(u)>=44&&Math.abs(u)>Math.abs(m)*1.5&&e(u<0?-1:1)},{signal:l}),c.addEventListener("pointercancel",r=>{r instanceof PointerEvent&&n?.id===r.pointerId&&(n=void 0)},{signal:l})}function y2(c){scrollTo({top:c?document.documentElement.scrollHeight:0,behavior:A0()?"auto":"smooth"})}var h7=-1/0;document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-jump]")||(c.preventDefault(),c.stopImmediatePropagation(),!(c.detail!==0&&performance.now()-h7<500)&&(s0()||scrollY>=innerHeight*.5?y2(!1):G3()))},{capture:!0});function k2(c=!1){Y3(c);let e=scrollY>innerHeight*.9;if(!(e===R3&&!c)){R3=e;for(let[l,h]of E1){let i=l.querySelector("[data-scroll-top]");i&&h.setItemHidden(i,!e)}}}addEventListener("scroll",()=>requestAnimationFrame(()=>k2()),{passive:!0});document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-top]")||(c.preventDefault(),c.stopImmediatePropagation(),scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",c=>{let e=c.target;if(!(e instanceof HTMLInputElement)||e.name!=="within")return;let l=document.querySelector("#catalog-search-input");l&&(l.placeholder=e.checked?l.dataset.tabPlaceholder??l.placeholder:"Search everything\u2026")});document.addEventListener("change",c=>{let e=c.target;if(e instanceof HTMLInputElement&&e.name==="catalog-accent"){k1("discord-libraries-accent",e.value,""),_3(),e2();return}if(e instanceof HTMLInputElement&&e.name==="catalog-navbar-sticky"){k1("catalog-navbar-sticky",e.checked?"on":"off","on"),e.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",O6();return}if(!(!(e instanceof HTMLInputElement)||e.type!=="radio")){if(e.name==="catalog-navbar-position"){let l=e.value;k1("catalog-navbar-position",l,""),s7(l),O6();for(let[h,i]of E1)s2(h),i.setOverflow(s0()?!1:{}),i.sync();Y3(!0);return}if(e.name==="catalog-style"){k1("catalog-style",e.value,"default"),P3(()=>{ut.includes(e.value)?document.documentElement.dataset.style=e.value:delete document.documentElement.dataset.style,_3()});return}e.name==="catalog-mode"&&(k1("discord-libraries-mode",e.value,"device"),P3(c7))}});addEventListener("pageshow",()=>e2());document.addEventListener("click",c=>{if(!(c.target instanceof Element)||c.button!==0)return;if(c.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(c.preventDefault(),c.stopImmediatePropagation(),history.back());return}let l=c.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(l){if(c.preventDefault(),c.stopImmediatePropagation(),l==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(l==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:"smooth"})}}},{capture:!0});var i7=matchMedia("(max-width: 899px)"),q2=new WeakMap;function Z2(c,e,l){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${e}`)??"null")}catch{return c}if(!Array.isArray(h))return c;let i=new Map(h.map((n,r)=>[n,r]));return c.sort((n,r)=>(i.get(l(n))??h.length)-(i.get(l(r))??h.length))}function F2(c,e){return D2(`catalog-navbar-placement-${c}-${e}`,["auto","bar","more","hidden"],"auto")}function U3(c){for(let e of c.querySelectorAll("[data-navbar-section][data-navbar-key]")){let l=[...e.querySelectorAll(":scope > [data-catalog-destination]")],h=Z2([...l],e.dataset.navbarKey??"",n=>n.dataset.catalogDestination??"");h.some((n,r)=>n!==l[r])&&e.append(...h);for(let n of h)F2(e.dataset.navbarKey??"",n.dataset.catalogDestination??"")==="hidden"&&n.remove();if(!["preferences","library-bar"].includes(e.dataset.navbarKey??""))continue;let i=e.cloneNode(!1);i.dataset.navbarKey+="-more",i.removeAttribute("data-phone-cap"),i.dataset.navbarMaxVisible="0";for(let n of h){let r=F2(e.dataset.navbarKey??"",n.dataset.catalogDestination??"");r==="bar"&&(n.dataset.navbarOverflow="never"),r==="more"&&(n.dataset.navbarOverflow="auto",i.append(n))}i.childElementCount&&e.after(i)}}function Ct(c){let e=document.querySelector('[data-detail-content="settings-navbar"]'),l=e?.querySelector("[data-navbar-edit]"),h=e?.querySelector("[data-navbar-save]"),i=e?.querySelector("[data-navbar-exit]");if(!e||!l||!h||!i)return;let n=!1,r=m=>{n=m,e.toggleAttribute("data-navbar-editing",m),l.hidden=m,h.hidden=i.hidden=!m;for(let u of e.querySelectorAll("[data-navbar-drag-label]"))u.draggable=m;(m?h:l).focus()};l.addEventListener("click",()=>r(!0),{signal:c}),h.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-save-draft")),r(!1)},{signal:c}),i.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-discard-draft")),r(!1)},{signal:c});for(let m of document.querySelectorAll("[data-navbar-order-settings]")){let u=m.dataset.navbarOrderSettings??"",p=m.querySelector("ol"),f=m.querySelector("[data-navbar-order-status]");if(!p||!f)continue;let F=[...p.querySelectorAll("[data-navbar-order-item]")],Z=H=>H.dataset.navbarOrderItem??"",A=Z2([...F],u,Z),C=()=>{p.append(...A),A.forEach((H,j)=>{H.querySelector('[data-navbar-move="-1"]').disabled=j===0,H.querySelector('[data-navbar-move="1"]').disabled=j===A.length-1})},M=()=>{for(let[H,j]of E1){let I=q2.get(H);if(!I||!I.querySelector(`[data-navbar-key="${CSS.escape(u)}"]`))continue;let O=I.cloneNode(!0);U3(O),s2(O),j.update(O,{key:n7})}};e.addEventListener("navbar-save-draft",()=>{k1(`catalog-navbar-order-${u}`,JSON.stringify(A.map(Z)),JSON.stringify(F.map(Z)));for(let H of F){let j=H.querySelector("[data-navbar-placement]");j&&k1(`catalog-navbar-placement-${u}-${Z(H)}`,j.value,"auto")}M()},{signal:c}),e.addEventListener("navbar-discard-draft",()=>{A=Z2([...F],u,Z);for(let H of F){let j=H.querySelector("[data-navbar-placement]");j&&(j.value=F2(u,Z(H)))}C()},{signal:c});let S,y,z=(H,j)=>{y?.removeAttribute("data-navbar-drop-target");let I=H?.closest("[data-navbar-order-item], [data-navbar-drop]");if(y=I&&m.contains(I)?I:void 0,!y)return;let O=y.getBoundingClientRect();y.dataset.navbarDropTarget=y.hasAttribute("data-navbar-drop")?"zone":j<O.top+O.height/2?"before":"after"},_=()=>{m.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),z(null,0),S=void 0};c.addEventListener("abort",_,{once:!0}),m.addEventListener("dragstart",H=>{!n||!(H.target instanceof HTMLElement)||(S=H.target.closest("[data-navbar-order-item]")??void 0,S&&(H.dataTransfer?.setData("text/plain",Z(S)),S.dataset.navbarDragging="mouse"))},{signal:c}),m.addEventListener("dragend",_,{signal:c}),m.addEventListener("dragover",H=>{S&&H.target instanceof Element&&H.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(H.preventDefault(),z(H.target,H.clientY))},{signal:c});let T=(H,j,I)=>{let O=j.closest("[data-navbar-drop]"),b=j.closest("[data-navbar-order-item]");if(O&&m.contains(O)){let R=H.querySelector("[data-navbar-placement]");return R?(R.value=O.dataset.navbarDrop??"auto",R.dispatchEvent(new Event("change")),!0):!1}if(!b||b===H||!A.includes(b))return!1;A.splice(A.indexOf(H),1);let V=b.getBoundingClientRect();return A.splice(A.indexOf(b)+ +(I>V.top+V.height/2),0,H),C(),!0};m.addEventListener("drop",H=>{!S||!(H.target instanceof Element)||(T(S,H.target,H.clientY)&&H.preventDefault(),_())},{signal:c});for(let H of F){let j=H.querySelector("[data-navbar-placement]");j&&(j.value=F2(u,Z(H)));let I;H.addEventListener("pointerdown",V=>{!n||V.pointerType!=="touch"||!V.isPrimary||!(V.target instanceof Element)||!V.target.closest('[draggable="true"]')||(I={id:V.pointerId,x:V.clientX,y:V.clientY},H.setPointerCapture(V.pointerId))},{signal:c});let O=H.querySelector("[data-navbar-drag-label]"),b=()=>{I=void 0,O?.style.removeProperty("translate"),_()};H.addEventListener("pointermove",V=>{if(!I||I.id!==V.pointerId)return;let R=V.clientX-I.x,d=V.clientY-I.y;!H.hasAttribute("data-navbar-dragging")&&Math.hypot(R,d)<8||(H.dataset.navbarDragging="touch",O&&(O.style.translate=`${R}px ${d}px`),z(document.elementFromPoint(V.clientX,V.clientY),V.clientY))},{signal:c}),H.addEventListener("pointerup",V=>{if(!I||I.id!==V.pointerId)return;let R=V.clientX-I.x,d=V.clientY-I.y;if(b(),Math.abs(d)>=30&&Math.abs(d)>Math.abs(R)){let N=document.elementFromPoint(V.clientX,V.clientY);N&&T(H,N,V.clientY);return}!j?.querySelector('option[value="more"]')||Math.abs(R)<40||Math.abs(R)<1.5*Math.abs(d)||(j.value=R<0?"more":"bar",j.dispatchEvent(new Event("change")),f.textContent=R<0?"Moved to More.":"Moved to the bar.")},{signal:c}),H.addEventListener("pointercancel",b,{signal:c})}C(),m.addEventListener("click",H=>{if(!n||!(H.target instanceof Element))return;let j=H.target.closest("[data-navbar-move]"),I=j?.closest("[data-navbar-order-item]");if(j&&I){let O=A.indexOf(I),b=O+Number(j.dataset.navbarMove);if(O<0||b<0||b>=A.length)return;[A[O],A[b]]=[A[b],A[O]],f.textContent=`${I.querySelector("span")?.textContent} moved to position ${b+1}.`}else if(H.target.closest("[data-navbar-order-reset]")){A=[...F];for(let O of F){let b=O.querySelector("[data-navbar-placement]");b&&(b.value="auto")}f.textContent="Default order restored."}else return;C(),I&&(j?.disabled?I.querySelector("button:not(:disabled)"):j)?.focus()},{signal:c})}}function s2(c){let e=s0();for(let l of c.querySelectorAll("[data-phone-cap]"))i7.matches&&!e?l.dataset.navbarMaxVisible=l.dataset.phoneCap:delete l.dataset.navbarMaxVisible}i7.addEventListener("change",()=>{let c=W3();s7(c),e2();for(let[e,l]of E1)s2(e),l.sync()});var D3={magnify:!1,animations:{reflow:!0,popovers:!0,tap:!0,badges:!0},lens:{pressScale:[1.04,1.04],dragScale:[1.08,1.08]},contrast:{halo:!1,glow:!1},refractionSources:!1};function J3(c){for(let[e,l]of E1)e.isConnected||(l.destroy(),E1.delete(e));for(let e of c.querySelectorAll("[data-catalog-navbar]")){if(E1.has(e))continue;q2.set(e,e.cloneNode(!0)),U3(e);let l;if(e.hasAttribute("data-settings-nav"))l=A2(e,{layout:"row",...D3});else if(e.hasAttribute("data-filter-strip"))l=A2(e,{layout:"row",...D3,scrollCompact:I3(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),e.hidden=a2();else{let h=e.hasAttribute("data-navbar-rows"),i=e.hasAttribute("data-library-nav"),n=h&&a2();s2(e),l=A2(e,{layout:h?"rows":"row",...h?{maxRows:2}:{},...D3,scrollCompact:I3(),overflow:s0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(r,m)=>{r.hasAttribute("data-scroll-jump")&&(h7=performance.now(),m==="up"||m==="down"?y2(m==="down"):s0()?y2(!1):G3())},onAction:r=>{r.hasAttribute("data-scroll-jump")&&(s0()||scrollY>=innerHeight*.5?y2(!1):G3())},...h&&e.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:n?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:r=>{k1("catalog-bars",r?"collapsed":"open","open"),K3(r)}}:{}})}E1.set(e,l),a7(l)}k2(!0)}if(U1){let c=0;new ResizeObserver(()=>{let e=U1.offsetHeight;if(e<=0)return;(!U1.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||c===0)&&(c=e,document.documentElement.style.setProperty("--catalog-navigation-space",`${e+20}px`))}).observe(U1)}var K6=!1;function xt(c){let e=document.querySelector("[data-scroll-jump]");if(!e||K6||!matchMedia("(any-pointer: coarse)").matches)return;let l,h,i=()=>{window.clearTimeout(n),window.clearTimeout(h),l?.remove()},n=window.setTimeout(()=>{let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||document.hidden)return;K6=!0;let m=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];s0()||m.push("Swipe sideways to show or hide the extra row."),l=document.createElement("p"),l.className="catalog-swipe-tip",l.setAttribute("role","tooltip"),l.textContent=m[Math.floor(Math.random()*m.length)],document.body.append(l);let u=l.offsetWidth,p=l.offsetHeight;l.style.left=`${Math.max(12,Math.min(r.right-u,innerWidth-u-12))}px`,l.style.top=`${r.top>p+12?r.top-p-8:r.bottom+8}px`,h=window.setTimeout(i,3200)},2e3+Math.random()*2500);e.addEventListener("pointerdown",i,{once:!0,signal:c}),c.addEventListener("abort",i,{once:!0})}var S2,j3,o7="catalog-banner-tones",t2=null,c2=[],N3=0;function r7(){if(t2)return t2;try{t2=JSON.parse(localStorage.getItem(o7)||"{}")||{}}catch{t2={}}return t2}function Lt(c,e){let l=r7();l[c]=e;let h=Object.keys(l);for(let i of h.slice(0,Math.max(0,h.length-600)))delete l[i];try{localStorage.setItem(o7,JSON.stringify(l))}catch{}}async function Ht(c){let e=await fetch(`${y0}/banner/${encodeURIComponent(c)}`,{credentials:"same-origin"});if(!e.ok)return null;let l=URL.createObjectURL(await e.blob());try{let h=new Image;h.decoding="async",h.src=l,await h.decode();let i=document.createElement("canvas");i.width=i.height=40;let n=i.getContext("2d",{willReadFrequently:!0});if(!n)return null;n.drawImage(h,0,0,40,40);let r=n.getImageData(0,0,40,40).data,m=0,u=0;for(let p=0;p<r.length;p+=4){let f=r[p+3]/255;m+=f*(.2126*r[p]+.7152*r[p+1]+.0722*r[p+2])/255,u+=f}return u<r.length/4*.15?"dark":m/u>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(l)}}async function At(){N3+=1;try{for(let c=c2.shift();c;c=c2.shift()){let e=c.dataset.bannerId,l=c.dataset.bannerSrc;if(!e||!l)continue;let h=await Ht(e).catch(()=>null);if(h){Lt(l,h);for(let i of document.querySelectorAll(".banner-frame[data-banner-src]"))i.dataset.bannerSrc===l&&(i.dataset.tone=h)}}}finally{N3-=1}}function q3(c){let e=c.dataset.theme==="dark"||!c.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,l=r7(),h=new Set(c2.map(i=>i.dataset.bannerSrc));for(let i of document.querySelectorAll(".banner-frame[data-banner-src]")){let n=i.dataset.bannerSrc;if(l[n]){i.dataset.tone=l[n];continue}!e||c.dataset.cardBannerTheme==="off"||h.has(n)||(h.add(n),c2.push(i))}for(;N3<3&&c2.length;)At()}function E2(){S2?.();let c=new AbortController;S2=()=>c.abort();let e=document.querySelector("[data-surprise-notice]");if(e){let z=new URL(location.href);z.searchParams.delete("surprise"),history.replaceState(history.state,"",z);let _=e.querySelector("[data-dismiss-surprise]"),T=!1,H=()=>{if(T)return;if(T=!0,A0()){e.remove();return}e.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>e.remove(),()=>e.remove())};_&&(_.hidden=!1,_.addEventListener("click",H,{signal:c.signal}));let j=window.setTimeout(()=>{e.matches(":focus-within")||H()},9e3);c.signal.addEventListener("abort",()=>window.clearTimeout(j),{once:!0})}m0(),J3(document),xt(c.signal),Ct(c.signal),e2(),l7(),mt(),vt();let l=document.getElementById("catalog-filters"),h=document.getElementById("open-catalog-filters"),i=document.getElementById("close-catalog-filters"),n=document.querySelector("[data-catalog-controls]");if(l&&h instanceof HTMLButtonElement&&i instanceof HTMLButtonElement&&n){let z=()=>l.style.setProperty("--filters-top",`${Math.round(n.getBoundingClientRect().bottom)}px`),_=[h,...document.querySelectorAll("[data-open-filters]")],T=()=>{for(let D of _)D.setAttribute("aria-expanded",String(!l.hidden))},H=[],j=h,I=document.documentElement,O=0,b=D=>{j=D;for(let K=l;K.parentElement&&K!==document.body;K=K.parentElement)for(let J of K.parentElement.children)!(J instanceof HTMLElement)||J===K||J.inert||J.matches(".filter-backdrop, script")||(J.inert=!0,H.push(J));O=window.scrollY,I.style.setProperty("--catalog-filters-scroll-top",`-${O}px`),I.setAttribute("data-catalog-filters-open",""),z(),l.hidden=!1,T();let G=l.querySelector("#catalog-filter-title");G&&(G.tabIndex=-1,G.focus({preventScroll:!0}))},V=(D=!0)=>{if(!l.hidden){l.hidden=!0,I.removeAttribute("data-catalog-filters-open"),I.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:O,behavior:"instant"}),T();for(let G of H.splice(0))G.inert=!1;D&&j.focus({preventScroll:!0})}};j3=()=>V(!1),c.signal.addEventListener("abort",()=>{V(!1),j3=void 0},{once:!0});let R=D=>l.hidden?b(D):V();l.hidden=!0,T();let d=-1/0;W6(h,D=>{D!==-1||!l.hidden||(d=performance.now(),b(h))},{signal:c.signal});let N=l.querySelector("[data-filter-swipe-handle]");N&&W6(N,D=>{D===1&&V()},{signal:c.signal}),h.addEventListener("click",D=>{(D.detail===0||performance.now()-d>400)&&R(h)},{signal:c.signal});for(let D of _.slice(1))D.addEventListener("click",()=>R(D),{signal:c.signal});i.addEventListener("click",()=>V(),{signal:c.signal}),document.addEventListener("keydown",D=>{if(!l.hidden){if(D.key==="Escape")D.preventDefault(),V();else if(D.key==="Tab"){let G=[...l.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(n1=>n1.getClientRects().length&&(!(n1 instanceof HTMLInputElement)||n1.type!=="radio"||n1.checked)),K=G[0],J=G.at(-1),i1=document.activeElement;K&&J&&(D.shiftKey&&(i1===K||!(i1 instanceof HTMLElement&&G.includes(i1)))||!D.shiftKey&&i1===J)&&(D.preventDefault(),(D.shiftKey?J:K).focus())}}},{signal:c.signal}),document.addEventListener("pointerdown",D=>{l.hidden||!(D.target instanceof Element)||D.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||V()},{signal:c.signal});let s1=()=>{l.hidden||requestAnimationFrame(z)};addEventListener("scroll",s1,{passive:!0,signal:c.signal}),addEventListener("resize",s1,{signal:c.signal}),new ResizeObserver(s1).observe(n)}let r=document.querySelector("[data-catalog-controls]");if(r){let z=()=>{r.hasAttribute("data-compact")||(r.style.minHeight="",r.style.minHeight=`${Math.ceil(r.getBoundingClientRect().height)}px`)};z();let _=r.querySelector("[data-filter-count]"),T=r.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;_&&(_.textContent=String(T),_.hidden=T===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",T?`Filters, ${T} active`:"Filters"));let H=r.querySelector(".catalog-controls__chips"),j=new ResizeObserver(z);H&&j.observe(H),c.signal.addEventListener("abort",()=>j.disconnect());let I=()=>[...r.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],O=(J,i1)=>{let n1=A0()?void 0:new Map(I().map(x=>[x,x.getBoundingClientRect()]));if(J(),!n1)return;let V1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[x,q]of n1){let B=x.getBoundingClientRect();if(x.classList.contains("catalog-controls__chips")){B.width&&x.animate([{opacity:0,transform:`translateY(${i1?-6:6}px)`},{opacity:1,transform:"none"}],V1);continue}q.width&&B.width&&Math.abs(q.width-B.width)>1&&x.animate([{width:`${q.width}px`,flexBasis:`${q.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${B.width}px`,flexBasis:`${B.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],V1)}if(i1)for(let x of r.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))x.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},b=J=>{J!==r.hasAttribute("data-compact")&&O(()=>{r.toggleAttribute("data-compact",J),J||r.removeAttribute("data-search-open")},!J)},V=J=>{J!==r.hasAttribute("data-search-open")&&O(()=>r.toggleAttribute("data-search-open",J),J)},R=r.querySelector(".catalog-search"),d=R?.querySelector('input[type="search"]'),N=!1,s1=()=>{let J=getComputedStyle(r);if(J.position!=="sticky")return!1;let i1=parseFloat(J.top)||0;return r.getBoundingClientRect().top<=i1+1},D=()=>{if(d&&document.activeElement===d||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let J=N&&s1();J&&z(),b(J)},G=S3({threshold:24},J=>{N=J,D()}),K=0;addEventListener("scroll",()=>{K||(K=requestAnimationFrame(()=>{K=0,r.hasAttribute("data-compact")!==(N&&s1())&&D()}))},{passive:!0,signal:c.signal}),c.signal.addEventListener("abort",G),R?.addEventListener("click",()=>{!r.hasAttribute("data-compact")||r.hasAttribute("data-search-open")||(V(!0),d?.focus({preventScroll:!0}))},{signal:c.signal}),d?.addEventListener("blur",()=>{d.value||V(!1),requestAnimationFrame(D)},{signal:c.signal})}let m=document.querySelector("#catalog-search-input"),u=document.getElementById("catalog-suggestions");if(m&&u){let z=new URL(location.href);z.searchParams.set("autocomplete","1");let _,T,H,j=[],I=-1;m.setAttribute("role","combobox"),m.setAttribute("aria-autocomplete","list"),m.setAttribute("aria-controls",u.id),m.setAttribute("aria-expanded","false");let O=()=>{u.hidden=!0,I=-1,m.setAttribute("aria-expanded","false"),m.removeAttribute("aria-activedescendant")},b=G=>{I=(G+j.length)%j.length,j.forEach((J,i1)=>J.parentElement?.setAttribute("aria-selected",String(i1===I)));let K=j[I].parentElement;K&&(m.setAttribute("aria-activedescendant",K.id),K.scrollIntoView({block:"nearest"}))},V=G=>{if(!G.length)return O();u.replaceChildren(),j=G.map((K,J)=>{let i1=document.createElement("li");i1.id=`catalog-option-${J}`,i1.setAttribute("role","option"),i1.setAttribute("aria-selected","false");let n1=document.createElement("a");n1.href=K.href,n1.className="button",n1.tabIndex=-1;let V1=document.createElement("span");V1.className="suggestion-avatar",V1.setAttribute("aria-hidden","true");let x=document.createElement("span");if(x.dataset.icon="github",V1.append(x),K.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let $=document.createElement("img");$.alt="",$.decoding="async",$.referrerPolicy="no-referrer",$.addEventListener("error",()=>$.remove(),{once:!0}),$.src=K.avatar,V1.append($)}let q=document.createElement("span");q.className="suggestion-text";let B=document.createElement("span");B.className="suggestion-heading";let X=document.createElement("strong");if(X.textContent=K.name,B.append(X),K.lang){let $=document.createElement("span");$.className="language-pill suggestion-language",$.textContent=K.lang;let c1=B3(K.lang);c1&&$.style.setProperty("--language-color",c1),B.append($)}for(let[$,c1]of[["fork","Fork"],["addon","Add-on"]]){if(!K[$])continue;let m1=document.createElement("span");m1.className=`kind-badge kind-badge--${$}`,m1.textContent=c1,B.append(m1)}let h1=document.createElement("small");return h1.textContent=K.repo,q.append(B,h1),n1.append(V1,q),i1.append(n1),u.append(i1),n1}),I=-1,m0(u),u.hidden=!1,m.setAttribute("aria-expanded","true"),m.removeAttribute("aria-activedescendant")},R=()=>{clearTimeout(H),H=void 0,T?.abort(),T=void 0},d=async G=>{H=void 0;let K=new AbortController;T=K,z.searchParams.set("q",G);try{let J=await fetch(z,{signal:K.signal});if(!J.ok)return;let i1=await J.json();if(K.signal.aborted)return;_={query:G,matches:i1},V(i1)}catch{}finally{T===K&&(T=void 0)}},N=(G=0)=>{R(),O();let K=m.value.trim();if(!(K.length<2)){if(_?.query===K){V(_.matches);return}G?H=window.setTimeout(()=>{d(K)},G):d(K)}},s1=()=>{R(),O()},D={signal:c.signal};c.signal.addEventListener("abort",R,{once:!0}),m.addEventListener("input",G=>{G instanceof InputEvent&&G.isComposing?s1():N(90)},D),m.addEventListener("focus",()=>N(),D),m.addEventListener("blur",s1,D),u.addEventListener("mousedown",G=>G.preventDefault(),D),m.addEventListener("keydown",G=>{if(G.key==="Escape"&&(!u.hidden||H!==void 0||T))G.preventDefault(),s1();else if(G.key==="ArrowDown"||G.key==="ArrowUp"){if(u.hidden&&H===void 0&&!T&&N(),u.hidden||!j.length)return;G.preventDefault(),b(G.key==="ArrowDown"?I+1:I<0?j.length-1:I-1)}else G.key==="Enter"&&!u.hidden&&I>=0&&(G.preventDefault(),j[I].click(),O())},D),u.addEventListener("click",s1,D)}for(let z of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let _=z.dataset.healthSetting?`health-${z.dataset.healthSetting}`:`card-${z.dataset.cardSetting}`,T=`catalog-${_}`,H=`data-${_}`,j=z.dataset.healthDefault??z.dataset.cardDefault??"on";try{z.checked=(localStorage.getItem(T)??j)==="on"}catch{}z.addEventListener("change",()=>{let I=z.checked?"on":"off";k1(T,I,j),I===j?document.documentElement.removeAttribute(H):document.documentElement.setAttribute(H,I),_==="card-banner"&&(y(),q3(p)),_==="card-banner-theme"&&q3(p)},{signal:c.signal})}let p=document.documentElement,f=document.querySelector("[data-news-teaser-toggle]");if(f){let z=()=>{let _=p.dataset.newsTeaser==="collapsed";f.setAttribute("aria-expanded",String(!_));let T=_?"Expand recent releases":"Collapse recent releases";f.setAttribute("aria-label",T),f.title=T};z(),f.addEventListener("click",()=>{let T=p.dataset.newsTeaser==="collapsed"?"on":"collapsed";k1("catalog-news-teaser",T,"on"),T==="collapsed"?p.dataset.newsTeaser="collapsed":delete p.dataset.newsTeaser,z()},{signal:c.signal})}let F=document.querySelector("[data-news-teaser-hide]");F&&F.addEventListener("click",()=>{k1("catalog-news-teaser","off","on"),p.dataset.newsTeaser="off"},{signal:c.signal});let Z=document.querySelector("#catalog-news-teaser-show");if(Z){try{Z.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}Z.addEventListener("change",()=>{Z.checked?(k1("catalog-news-teaser","on","on"),delete p.dataset.newsTeaser):(k1("catalog-news-teaser","off","on"),p.dataset.newsTeaser="off")},{signal:c.signal})}let A=document.querySelector("#catalog-health-score-style");A&&(A.value=p.dataset.healthScoreStyle==="minimal"?"minimal":"round",A.addEventListener("change",()=>{let z=A.value;k1("catalog-health-score-style",z,"round"),z==="minimal"?p.dataset.healthScoreStyle=z:delete p.dataset.healthScoreStyle},{signal:c.signal}));let C=document.querySelector("#catalog-banner-size");C&&(C.value=p.dataset.bannerSize??"medium",C.addEventListener("change",()=>{let z=C.value;k1("catalog-banner-size",z,"medium"),z==="medium"?delete p.dataset.bannerSize:p.dataset.bannerSize=z},{signal:c.signal}));let M=document.querySelector("[data-card-preview-toggle]");if(M){let z=()=>M.setAttribute("aria-expanded",String(p.dataset.cardPreview!=="collapsed"));z(),M.addEventListener("click",()=>{let _=p.dataset.cardPreview!=="collapsed";_?p.dataset.cardPreview="collapsed":delete p.dataset.cardPreview,k1("catalog-card-preview",_?"collapsed":"open","open"),z()},{signal:c.signal})}let S=()=>{let z=document.getElementById("banner-theme-setting");if(!z)return!1;let _=document.querySelector(".card-preview"),T=_&&getComputedStyle(_).position==="sticky"?_.getBoundingClientRect().height:0,H=innerHeight-T,j=z.getBoundingClientRect();return scrollTo({top:scrollY+j.top-T-Math.max(16,(H-j.height)/2),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),z.classList.remove("setting-row--highlight"),z.offsetWidth,z.classList.add("setting-row--highlight"),z.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>S(),60),document.addEventListener("click",z=>{z.target instanceof Element&&z.target.closest(".banner-adapted")&&(z.preventDefault(),z.stopPropagation(),S()||location.assign(`${y0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:c.signal});let y=()=>{if(p.dataset.cardBanner!=="off")for(let z of document.querySelectorAll("template[data-card-banner]")){let _=z.content.firstElementChild?.cloneNode(!0),T=_ instanceof HTMLElement?_.querySelector("img"):null;!(_ instanceof HTMLElement)||!T||(T.addEventListener("error",()=>_.remove(),{once:!0}),z.replaceWith(_))}};y(),q3(p);for(let z of document.querySelectorAll(".repo-avatar")){let _=()=>{z.hidden=!0,z.parentElement?.classList.remove("has-avatar")};z.addEventListener("error",_,{once:!0}),z.complete&&!z.naturalWidth&&_()}}var n7=c=>c.dataset.catalogDestination??c.getAttribute("aria-label")??void 0;function Y6(c,e,l=!1){if(!U1)return;let h=U1.querySelector(c),i=e.querySelector(`.catalog-floating-navigation ${c}`),n=h?E1.get(h):void 0;if(h&&i&&n&&h.hasAttribute("data-navbar-rows")===i.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===i.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===i.hasAttribute("data-navbar-collapsible")){m0(i),q2.set(h,i.cloneNode(!0)),U3(i),s2(i),t4(i);let m=i.querySelector("[data-scroll-top]");m&&(m.hidden=!R3),n.update(i,{key:n7});return}h&&(n?.destroy(),E1.delete(h),h.remove()),i&&(l?U1.prepend(i):U1.append(i),m0(i),J3(U1))}function U6(c){Y6("[data-filter-strip]",c,!0),Y6("[data-catalog-navbar]:not([data-filter-strip])",c),K3(a2())}var V0,J6,Q6=new Map,y0=(document.body.dataset.catalogBase||"/discord/libraries").replace(/\/+$/,""),Vt=c=>{let e=c.replace(/\/+$/,"")||"/";return e!==y0&&!e.startsWith(`${y0}/`)?!1:!e.startsWith(`${y0}/assets/`)&&e!==`${y0}/summary.json`};function m7(c){return new DOMParser().parseFromString(c,"text/html")}async function yt(c){let e=[...c.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(r=>r.getAttribute("href")).filter(r=>!!r),l=new Set(e),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],i=new Set(h.map(r=>r.getAttribute("href")??"")),n=[];for(let r of e){if(i.has(r))continue;let m=document.createElement("link");m.rel="stylesheet",m.href=r,m.setAttribute("data-page-style",""),n.push(new Promise(u=>{m.addEventListener("load",()=>u(),{once:!0}),m.addEventListener("error",()=>u(),{once:!0})})),document.head.append(m)}return n.length&&await Promise.all(n),()=>{for(let r of h){let m=r.getAttribute("href")??"";l.has(m)||r.remove()}}}var kt=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],X6=c=>{let e=(c.dataset.detailContent??"").split("-").pop()??"";return kt.indexOf(["pulls","commits","stars","changes"].includes(e)?"issues":e)};function Zt(c,e){let l=X6(c),h=X6(e);A0()||(e.style.setProperty("--tab-shift",l<0||h<0||l===h?"0px":h>l?"18px":"-18px"),e.classList.add("catalog-tab-in"),e.addEventListener("animationend",()=>e.classList.remove("catalog-tab-in"),{once:!0})),c.replaceWith(e),E2()}function v7(c){let e=c.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),l=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";e&&l.includes(e)&&localStorage.setItem(h,e);let i=localStorage.getItem(h);if(!i||!l.includes(i))return;for(let n of c.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let r=new URL(n.getAttribute("href")??"",location.href),m=r.pathname.match(/^(.*\/library\/\d+)(?:\/[^/]+)?$/);m?r.pathname=`${m[1]}/${i}`:r.searchParams.set("tab",i),n.setAttribute("href",r.pathname+r.search+r.hash)}}catch{}}function g7(c){let e=document.querySelector("main"),l=c.querySelector("main");if(!e||!l)return!1;v7(c);let h=e.querySelector("[data-detail-content]"),i=l.querySelector("[data-detail-content]"),n=!!(h&&i&&h.dataset.detailContent===i.dataset.detailContent),r=e.querySelector(".library-page[data-library]"),m=l.querySelector(".library-page[data-library]");if(!n&&h&&i&&r&&m&&r.dataset.library===m.dataset.library)return Zt(h,i),document.title=c.title,U6(c),k2(!0),!0;if(n&&h&&i){T3()||i.classList.add("catalog-swapped"),h.replaceWith(i),e.querySelector("[data-scan-status]")?.remove();let u=l.querySelector("[data-scan-status]");u&&i.before(u),m0(i),l7(i),J3(i),i.dataset.detailContent?.startsWith("settings")&&E2()}else S2?.(),S2=void 0,T3()||l.classList.add("catalog-swapped"),e.replaceWith(l),E2();return document.title=c.title,document.body.toggleAttribute("data-catalog-busy",c.body.hasAttribute("data-catalog-busy")),U6(c),e2(),k2(!0),n}function Q3(){clearTimeout(J6),document.body.hasAttribute("data-catalog-busy")&&(J6=window.setTimeout(Ft,2500))}async function Ft(){let c=location.href;try{let e=await fetch(c,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(e.ok&&location.href===c&&!V0){let l=m7(await e.text());!l.body.hasAttribute("data-catalog-busy")&&location.href===c&&!V0&&g7(l)}}catch{}finally{Q3()}}function St(c){let e=c?document.getElementById(decodeURIComponent(c.slice(1))):null;if(!e)return!1;let l=e.closest("details");return l&&(l.open=!0),e.scrollIntoView(),!0}async function X3(c,e,l){j3?.(),V0?.abort();let h=new AbortController;V0=h;let i=document.querySelector("main");i?.setAttribute("aria-busy","true");try{let n=await fetch(c,{method:l?"POST":"GET",body:l,signal:h.signal,cache:"no-store"});if(!n.ok)throw new Error("Catalog request failed.");let r=m7(await n.text());if(h.signal.aborted)return;if(!r.querySelector("main")||!r.querySelector(".catalog-floating-navigation"))throw new Error("Catalog response was incomplete.");let m=await yt(r);if(h.signal.aborted)return;let u=A=>(new URL(A).pathname.replace(/\/+$/,"")||"/")===y0,p=ft()&&u(location.href)&&u(c.href)?scrollY:null;if(e==="push"){Q6.set(location.href,scrollY);let A=new URL(n.url);A.hash=c.hash,A.href!==location.href&&history.pushState({catalogVisit:!0},"",A)}let f=()=>{let A=g7(r);if(m(),e==="pop")scrollTo(0,Q6.get(location.href)??0);else if(!St(location.hash)&&!l)if(p!==null)scrollTo(0,p);else if(A){let C=document.querySelector("[data-detail-content]");C&&C.getBoundingClientRect().top<0&&C.scrollIntoView({block:"start"})}else{scrollTo(0,0);let C=document.querySelector("main h1");C?.setAttribute("tabindex","-1"),C?.focus({preventScroll:!0})}},F=document.querySelector(".library-page[data-library]")?.dataset.library,Z=F!==void 0&&F===r.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,Z)f();else{let A=U1?.querySelector(".site-navbar"),C=A&&G6(q2.get(A)??A),M=r.querySelector(".catalog-floating-navigation .site-navbar"),S=M&&G6(M);C&&S&&C[0]===S[0]&&C[1]!==S[1]&&(document.documentElement.dataset.navDirection=S[1]>C[1]?"forward":"back"),await P3(f)}}catch{if(!h.signal.aborted)if(!l)location.assign(c);else{let n=document.createElement("p");n.className="status",n.setAttribute("role","alert"),n.textContent="Could not start the GitHub refresh. Try again in a moment.",i?.prepend(n)}}finally{V0===h&&(V0=void 0,i?.removeAttribute("aria-busy"),Q3())}}document.addEventListener("click",c=>{let e=c.target instanceof Element?c.target:null;if(!e)return;let l=e.closest("[data-widget-embed]");if(l){let n=l.dataset.widgetEmbed,r=l.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(n&&r){let m=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&$6.matches,u=document.createElement("iframe");u.src=`https://discord.com/widget?id=${encodeURIComponent(n)}&theme=${m?"dark":"light"}`,u.title="Discord server widget",u.width="100%",u.height="420",u.setAttribute("allowtransparency","true"),u.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),r.replaceChildren(u),r.hidden=!1,l.remove()}return}let h=e.closest("[data-dialog-open]");if(h){let n=h.dataset.dialogOpen,r=n?document.getElementById(n):null;r instanceof HTMLDialogElement&&r.showModal();return}let i=e.closest("[data-dialog-close]");if(i){let n=i.closest("dialog");n instanceof HTMLDialogElement&&n.close();return}e instanceof HTMLDialogElement&&e.classList.contains("feature-dialog")&&e.close()});document.addEventListener("click",c=>{if(c.defaultPrevented||c.button!==0||c.metaKey||c.ctrlKey||c.altKey||c.shiftKey)return;let e=c.target instanceof Element?c.target.closest("a[href]"):null;if(!e||e.target||e.hasAttribute("download"))return;let l=new URL(e.href);l.origin!==location.origin||!Vt(l.pathname)||l.pathname===location.pathname&&l.search===location.search&&l.hash||(c.preventDefault(),l.href!==location.href&&X3(l,"push"))});document.addEventListener("submit",c=>{let e=c.target;if(!(e instanceof HTMLFormElement))return;let l=c.submitter instanceof HTMLButtonElement?c.submitter.value:"",h=e.method==="post"&&["discover","refresh-all","refresh"].includes(l);if(e.id!=="catalog-query"&&!h||(c.preventDefault(),h&&(V0||document.body.hasAttribute("data-catalog-busy"))))return;let i=new URLSearchParams;for(let[r,m]of new FormData(e,c.submitter))typeof m=="string"&&i.append(r,m);let n=new URL(e.getAttribute("action")||location.href,location.href);h||(n.search=i.toString()),X3(n,"push",h?i:void 0)});window.addEventListener("popstate",()=>{X3(new URL(location.href),"pop")});v7(document);E2();Q3();function Et(c,e){let l=c.getBoundingClientRect(),h=e.offsetWidth,i=Math.min(Math.max(8,l.left+l.width/2-h/2),innerWidth-h-8),n=l.bottom+12+e.offsetHeight<=innerHeight;e.style.left=`${i}px`,e.style.top=`${n?l.bottom+12:Math.max(8,l.top-12-e.offsetHeight)}px`,e.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,l.left+l.width/2-i),h-16)}px`),e.dataset.side=n?"below":"above"}function $3(c){for(let e of document.querySelectorAll(".health-peek:popover-open"))c instanceof Node&&(e.contains(c)||document.querySelector(`[popovertarget="${e.id}"]`)?.contains(c))||e.hidePopover()}document.addEventListener("pointerdown",c=>$3(c.target),!0);addEventListener("scroll",()=>$3(),{passive:!0,capture:!0});addEventListener("resize",()=>$3());document.addEventListener("toggle",c=>{let e=c.target;if(!(e instanceof HTMLElement)||!e.classList.contains("health-peek")||!e.matches(":popover-open"))return;let l=document.querySelector(`[popovertarget="${e.id}"]`);l&&Et(l,e)},!0);var u7=matchMedia("(hover: hover) and (pointer: fine)"),B2=0;document.addEventListener("pointerover",c=>{if(!u7.matches)return;let e=c.target.closest("[data-health-peek]");e&&(clearTimeout(B2),B2=window.setTimeout(()=>{let l=document.getElementById(e.getAttribute("popovertarget")??"");l&&!l.matches(":popover-open")&&l.showPopover()},250))});document.addEventListener("pointerout",c=>{if(!u7.matches)return;let e=c.target.closest("[data-health-peek], .health-peek"),l=c.relatedTarget?.closest("[data-health-peek], .health-peek");!e||l||(clearTimeout(B2),B2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function t4(c=document){let e=c.querySelector("[data-whats-new-tour]");if(!e||e.dataset.bound)return;e.dataset.bound="1";let l=e.dataset.latest??"",h=e.querySelector("[data-tour-slides]"),i=e.querySelector("[data-tour-count]"),n=e.querySelector('[data-tour-step="-1"]'),r=e.querySelector('[data-tour-step="1"]'),m=h.children.length,u=0,p=0,f=()=>Math.min(m-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),F=()=>{i.textContent=`${u+1} of ${m}`,n.disabled=u===0,r.textContent=u===m-1?r.dataset.doneLabel:r.dataset.nextLabel},Z=()=>{k1("catalog-whats-new-seen",l,""),e.hidden=!0,document.documentElement.removeAttribute("data-tour-showing")},A=y=>{let z=u+y;if(z>=m)return Z();u=Math.max(0,z),F(),p=Date.now(),h.scrollTo({left:u*h.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},C=0;h.addEventListener("scroll",()=>{clearTimeout(C),C=window.setTimeout(()=>{Date.now()-p<700||(u=f(),e.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),F())},120)},{passive:!0}),n.addEventListener("click",()=>A(-1)),r.addEventListener("click",()=>A(1));for(let y of e.querySelectorAll("[data-tour-close], [data-tour-done]"))y.addEventListener("click",Z);e.addEventListener("keydown",y=>{y.key==="Escape"?Z():y.key==="ArrowRight"?A(1):y.key==="ArrowLeft"&&A(-1)});let M=()=>{m0(e),e.hidden=!1,document.documentElement.setAttribute("data-tour-showing",""),u=0,h.scrollTo({left:0}),F(),r.focus({preventScroll:!0})};e.addEventListener("tour:open",M);let S=!1;try{S=localStorage.getItem("catalog-whats-new-seen")===l}catch{S=!0}e.hasAttribute("data-autoshow")&&!S&&M()}t4();document.addEventListener("click",c=>{if(!c.target.closest("[data-tour-open]"))return;let e=document.querySelector("[data-whats-new-tour]");e&&(t4(e.parentElement??document),e.dispatchEvent(new Event("tour:open")))});

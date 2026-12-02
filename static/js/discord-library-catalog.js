function Z3(c,e){let h=(typeof c.source=="function"?c.source:()=>c.source)()??window,o=Math.max(1,c.threshold??16),m=new AbortController,r=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let x=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,x.scrollHeight-innerHeight))},n=!1,d=r(),b=0;return h.addEventListener("scroll",()=>{b||(b=requestAnimationFrame(()=>{b=0;let x=r();if(n){if(d=Math.max(d,x),d-x<o&&x>0)return;n=!1}else{if(d=Math.min(d,x),x-d<o)return;n=!0}d=x,e(n)}))},{passive:!0,signal:m.signal}),()=>{m.abort(),cancelAnimationFrame(b)}}function t8(c,e){let l=c.getBoundingClientRect(),h=l.width*l.height,o=0,m=0,r=!1;if(!h)return{tone:"light",busy:!1};for(let n of e){let d=(n.getAttribute("data-navbar-backdrop")??"").split(/\s+/),b=n.getBoundingClientRect(),x=Math.min(b.right,l.right)-Math.max(b.left,l.left),S=Math.min(b.bottom,l.bottom)-Math.max(b.top,l.top);if(x<=0||S<=0)continue;let Z=x*S/h;d.includes("dark")&&(o+=Z),d.includes("light")&&(m+=Z),d.includes("busy")&&Z>.18&&(r=!0)}return{tone:o>=.5&&o>m?"dark":"light",busy:r}}function c8(c,e,l){let h,o,m,r={tone:"light",busy:!1},n=null,d,b=0;function x(){let f=o?.adaptiveTint,u=typeof f=="object"?f.busy??34:34,L=f&&r.busy?Math.min(h??60,u):h;L!==n&&(n=L,c.classList.toggle("lg-navbar--custom-tint",L!==void 0),c.classList.toggle("lg-navbar--clear",L===100),l?.setTransparency(L),L===void 0?c.style.removeProperty("--lg-nav-tint"):c.style.setProperty("--lg-nav-tint",String(1-L/100)))}function S(){let f=o?.regions??"[data-navbar-backdrop]";return typeof f=="string"?document.querySelectorAll(f):f()}function Z(){if(!o&&!m){c.hasAttribute("data-lg-navbar-backdrop")&&c.removeAttribute("data-lg-navbar-backdrop"),c.classList.remove("lg-navbar--busy"),r={tone:"light",busy:!1},x();return}let f=o?t8(c,S()):{tone:"light",busy:!1};r={tone:m?.tone??f.tone,busy:m?.busy??f.busy},c.getAttribute("data-lg-navbar-backdrop")!==r.tone&&c.setAttribute("data-lg-navbar-backdrop",r.tone),c.classList.toggle("lg-navbar--busy",r.busy),x()}function A(){b||(b=e.frame(()=>{b=0,Z()}))}return{setTransparency(f){if(f!==void 0&&(!Number.isFinite(f)||f<0||f>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=f,x()},setContrast(f){if(o=f===!0?{}:f||void 0,c.classList.toggle("lg-navbar--no-halo",o?.halo===!1),c.classList.toggle("lg-navbar--no-glow",o?.glow===!1),d?.abort(),d=void 0,o){d=new AbortController;let u={passive:!0,capture:!0,signal:d.signal};addEventListener("scroll",A,u),addEventListener("resize",A,u)}Z()},setBackdrop(f){m=f&&(f.tone!==void 0||f.busy!==void 0)?{...f}:void 0,Z()},update:Z,destroy(){d?.abort()}}}var a8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,X0=new Set,B4=!1;function e8(c){X0.add(c),!(B4||typeof document>"u")&&(B4=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let e of[...X0])e()}))}function N1(c,e,{response:l=.35,dampingRatio:h=1,precision:o=.1,onRest:m}={}){let r=(2*Math.PI/l)**2,n=4*Math.PI*h/l,d=c,b=0,x=c,S=0,Z=0,A=()=>{cancelAnimationFrame(S),f()},f=()=>{X0.delete(A),d=x,b=0,S=0,e(d),m?.(d)},u=L=>{let M=Math.min((L-Z)/1e3,.1);Z=L;let F=Math.max(4,Math.ceil(M*240));for(let K=0;K<F;K++){let I=M/F;b+=(-r*(d-x)-n*b)*I,d+=b*I}if(Math.abs(b)<o*10&&Math.abs(d-x)<o){f();return}e(d),S=requestAnimationFrame(u)};return{to(L,M){if(x=L,a8()){cancelAnimationFrame(S),f();return}M!==void 0&&(b=M),S||(Z=performance.now(),S=requestAnimationFrame(u),e8(A))},set(L){X0.delete(A),cancelAnimationFrame(S),S=0,d=x=L,b=0,e(d)},stop(){X0.delete(A),cancelAnimationFrame(S),S=0,b=0},get value(){return d},get target(){return x},get moving(){return S!==0}}}var s8=.55;function D4(c,e,l=s8){if(e<=0||c===0)return 0;let h=(1-1/(l*Math.abs(c)/e+1))*e;return c<0?-h:h}function q4(c,e,l,h){return c>l?l+D4(c-l,h):c<e?e-D4(e-c,h):c}var l8=0;function h8(c){let e=new Map;function l(o,m,r,n){if(!c()){n?.();return}let d=N1(m,b=>{o.style.scale=String(Math.max(0,b))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{o.style.removeProperty("scale"),n?.()}});d.set(m),d.to(r)}function h(o,m){let r=e.get(o),n=m&&!("count"in m&&m.count<=0)?m:null;if(r&&(r.text.remove(),r.describedBy===null?o.removeAttribute("aria-describedby"):o.setAttribute("aria-describedby",r.describedBy),e.delete(o),!n)){let Z=r.badge;l(Z,1,0,()=>Z.remove())}if(!n)return;let d=r?.badge??document.createElement("span"),b=d.textContent+(d.dataset.kind??"")+(d.dataset.tone??"");d.className="lg-navbar__badge",d.setAttribute("aria-hidden","true"),delete d.dataset.tone;let x=document.createElement("span");if(x.className="lg-navbar__sr",x.id=`lg-navbar-badge-${++l8}`,"count"in n){let Z=n.max??99;d.dataset.kind="count",d.textContent=n.count>Z?`${Z}+`:String(n.count),x.textContent=n.label??`${n.count} new`}else"dot"in n?(d.dataset.kind="dot",d.textContent="",x.textContent=n.label??"New"):(d.dataset.kind="status",d.dataset.tone=n.status,d.textContent="",x.textContent=n.label);let S=o.getAttribute("aria-describedby");r||o.append(d),o.append(x),o.setAttribute("aria-describedby",[S,x.id].filter(Boolean).join(" ")),e.set(o,{badge:d,text:x,describedBy:S}),r?b!==d.textContent+(d.dataset.kind??"")+(d.dataset.tone??"")&&l(d,1.35,1):l(d,0,1)}return{entries:e,set:h,forget:o=>{e.delete(o)},destroy(){for(let[o,m]of e)m.badge.remove(),m.text.remove(),m.describedBy===null?o.removeAttribute("aria-describedby"):o.setAttribute("aria-describedby",m.describedBy);e.clear()}}}var _4=":scope > button, :scope > a[href]",V3="data-navbar-context",i8="M5 12h.01M12 12h.01M19 12h.01",o8="M12 5h.01M12 12h.01M12 19h.01",x2=":scope > [data-navbar-section]",Y1=c=>[...c.querySelectorAll(_4)],C3=c=>c.hasAttribute("data-navbar-action"),x3=c=>!c.closest("[data-navbar-no-swipe]"),v1=c=>!c.hidden&&!(c instanceof HTMLButtonElement&&c.disabled)&&!c.closest("[inert]")&&c.getClientRects().length>0&&!(c.hasAttribute("data-navbar-hide-icon")&&c.hasAttribute("data-navbar-hide-label")),c0=c=>{let e=Number(c.getAttribute("data-navbar-row"));return Number.isFinite(e)&&e>0?e:void 0},P1=c=>parseFloat(c)||0;function y3(c){let e="http://www.w3.org/2000/svg",l=document.createElementNS(e,"svg");for(let[o,m]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))l.setAttribute(o,m);l.setAttribute("data-navbar-icon","");let h=document.createElementNS(e,"path");return h.setAttribute("d",c),l.append(h),l}function P4(c){if(c)return c===!0?{style:"menu"}:typeof c=="string"?{style:c}:c}function r8(c,e,l){let h;function o(r,n={}){h&&m(!1),l.closePopovers();let d=c.contains(document.activeElement),b=n.placement??"replace",x=b instanceof HTMLElement?b:void 0;if(x&&(!c.contains(x)||x===c))throw new Error("The placement must be a section or item of this navbar.");let S=x!==void 0&&!x.hasAttribute("data-navbar-section"),Z=r.map(M=>({node:M,className:M.className,style:M.getAttribute("style")})),A;if(n.back){let M=n.back===!0?{}:n.back;A=document.createElement("button"),A.type="button",A.className="lg-navbar__back";for(let I of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])A.setAttribute(I,I==="data-navbar-overflow"?"never":"");let F=M.icon?M.icon.cloneNode(!0):y3("M15 5l-7 7 7 7");F.setAttribute("data-navbar-icon",""),F.setAttribute("aria-hidden","true");let K=document.createElement("span");K.setAttribute("data-navbar-label",""),K.textContent=M.label??"Back",A.append(F,K)}let f=[],u=A?[A,...r]:[...r];if(S)f.push(...u);else{let M;for(let F of u){if(F.hasAttribute("data-navbar-section")){M=void 0,f.push(F);continue}M||(M=document.createElement("div"),M.setAttribute("data-navbar-section",""),M.setAttribute("data-navbar-generated",""),f.push(M)),M.append(F)}}let L=n.look;for(let M of f)if(M.setAttribute(V3,""),n.className&&M.classList.add(...n.className.split(/\s+/).filter(Boolean)),!!L){for(let[F,K]of Object.entries(e)){let I=L.colors?.[F];I&&M.style.setProperty(K,I)}L.background!==void 0&&CSS.supports("background",L.background)&&M.style.setProperty("--lg-nav-background",L.background),L.transparency!==void 0&&M.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,L.transparency))/100))}if(h={inserted:f,restore:Z,back:A,replace:b==="replace",hidden:x,onBack:n.onBack,current:l.items().find(M=>M.getAttribute("aria-current")==="page"),label:c.getAttribute("aria-label")},b==="replace")c.append(...f),c.classList.add("lg-navbar--context"),c.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),c.style.removeProperty("--_lg-rows-width");else if(b==="start"){let M=[...c.children].find(F=>F.matches("[data-navbar-section], button, a[href]"));for(let F of f)c.insertBefore(F,M??null)}else b==="end"?c.append(...f):x&&(x.after(...f),x.setAttribute("data-navbar-context-hidden",""));n.label&&c.setAttribute("aria-label",n.label),l.sync(),d&&(A??l.items().find(M=>f.some(F=>F.contains(M))&&v1(M)))?.focus({preventScroll:!0})}function m(r=!0){if(!h)return;let{inserted:n,restore:d,current:b,label:x,hidden:S,back:Z}=h,A=n.some(f=>f.contains(document.activeElement));for(let f of n){for(let u of f.querySelectorAll('[aria-current="page"]'))u.removeAttribute("aria-current");f.getAttribute("aria-current")==="page"&&f.removeAttribute("aria-current"),f.remove()}Z?.remove();for(let{node:f,className:u,style:L}of d)f.remove(),f.removeAttribute(V3),f.className=u,L===null?f.removeAttribute("style"):f.setAttribute("style",L);S?.removeAttribute("data-navbar-context-hidden"),h=void 0,c.classList.remove("lg-navbar--context"),x===null?c.removeAttribute("aria-label"):c.setAttribute("aria-label",x),b?.isConnected&&l.markCurrent(b),l.sync(),r&&A&&(b&&v1(b)?b:l.lastMore()??l.items().find(v1))?.focus({preventScroll:!0})}return{get state(){return h},show:o,hide:m}}var L3=new Map;function n8(c,e,l,h,o,m){let r=e.group?L3.get(e.group)??new Set:void 0,n={itemAt:l,enabled:h,hooks:m};r&&e.group&&(e.swipe!==!1&&c.classList.add("lg-navbar--hover-group"),r.add(n),L3.set(e.group,r));function d(z,y){let _=l(z);if(_||!y||!r)return _;for(let g of r){if(g===n||!g.enabled())continue;let E=g.itemAt(z);if(E)return E}}let b=matchMedia("(prefers-reduced-motion: reduce)"),x,S,Z,A,f,u,L=!1,M=0,F=0,K;function I(z){let y=z&&r&&!l(z)?[...r].find(_=>_!==n&&_.enabled()&&_.itemAt(z)):void 0;K&&K!==y&&K.hooks?.handoff(void 0),y&&y.hooks?.handoff(z),!!y!=!!K&&m?.away(!!y),K=y}function V(z){I(void 0),clearTimeout(f),A=void 0;let y=u;if(u=void 0,!!L&&(L=!1,z&&!e.keep)){for(let{scroller:_,x:g,y:E}of y??[])_.scrollTo({left:g,top:E,behavior:b.matches?"instant":"smooth"});e.onPreviewEnd?.()}}function Y(z,y){if(e.onPreview){L=!0,e.onPreview(z);return}if(!(z instanceof HTMLAnchorElement))return;let _=new URL(z.href),g=new URL(location.href);if(!_.hash||_.origin!==g.origin||_.pathname!==g.pathname||_.search!==g.search)return;let E;try{E=decodeURIComponent(_.hash.slice(1))}catch{return}let R=document.getElementById(E);if(R){u??=[{scroller:window,x:scrollX,y:scrollY}];for(let q=R.parentElement;q&&q!==document.scrollingElement;q=q.parentElement)!u.some(({scroller:W})=>W===q)&&(q.scrollHeight>q.clientHeight||q.scrollWidth>q.clientWidth)&&u.push({scroller:q,x:q.scrollLeft,y:q.scrollTop});L=!0,R.scrollIntoView({block:"start",behavior:y||b.matches?"instant":"smooth"})}}function G(z,y=!1){M=z.clientX,F=z.clientY;let _=h()?d(document.elementFromPoint(M,F),y):void 0;if(!_){V(!0);return}if(y&&I(_),A===_)return;clearTimeout(f),A=_;let g=Number.isFinite(e.delay)?Math.max(0,e.delay??0):0,E=()=>{h()&&d(document.elementFromPoint(M,F),y)===_&&Y(_,y)};g?f=setTimeout(E,g):E()}let j=z=>{z.pointerType!=="touch"&&!z.buttons&&G(z)};return c.addEventListener("pointerover",j,{signal:o}),c.addEventListener("pointermove",j,{signal:o}),c.addEventListener("pointerleave",()=>{!x&&!Z&&V(!0)},{signal:o}),c.addEventListener("pointerdown",z=>{V(!1),e.swipe!==!1&&z.pointerType==="touch"&&z.isPrimary&&(S=z.pointerId),e.swipe!==!1&&z.pointerType!=="touch"&&z.isPrimary&&z.button===0&&z.target instanceof Element&&l(z.target)&&(x={id:z.pointerId,x:z.clientX,y:z.clientY})},{signal:o}),window.addEventListener("pointermove",z=>{x?.id===z.pointerId&&Math.hypot(x.x-z.clientX,x.y-z.clientY)>=8&&G(z,!0)},{signal:o,passive:!0}),window.addEventListener("pointerup",z=>{if(x?.id!==z.pointerId&&!(Z&&S===z.pointerId))return;let y=document.elementFromPoint(z.clientX,z.clientY),_=l(y),g=h()?d(y,!0):void 0,E=x??Z;x=void 0,g&&!_&&E&&Math.hypot(z.clientX-E.x,z.clientY-E.y)>=8?(Z=void 0,z.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:z.pointerId})),g.click(),V(!1)):z.pointerType!=="touch"&&V(!_)},{capture:!0,signal:o}),window.addEventListener("pointercancel",z=>{x?.id===z.pointerId&&(x=void 0,V(!0))},{signal:o}),c.addEventListener("touchstart",z=>{if(e.swipe===!1||!h()||z.touches.length!==1||!(z.target instanceof Element)||!l(z.target))return;let y=z.touches[0];Z={id:y.identifier,x:y.clientX,y:y.clientY}},{signal:o,passive:!0}),c.addEventListener("touchmove",z=>{let y=z.touches.length===1?z.touches[0]:void 0;Z&&y?.identifier===Z.id&&Math.hypot(y.clientX-Z.x,y.clientY-Z.y)>=8&&G(y,!0)},{signal:o,passive:!0}),c.addEventListener("touchend",z=>{if(!Z)return;let y=[...z.changedTouches].find(q=>q.identifier===Z?.id);if(!y)return;let _=Z;Z=void 0;let g=document.elementFromPoint(y.clientX,y.clientY),E=l(g),R=h()?d(g,!0):void 0;R&&!E&&Math.hypot(y.clientX-_.x,y.clientY-_.y)>=8?(S!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:S})),z.cancelable&&z.preventDefault(),R.click(),V(!1)):V(!E),S=void 0},{signal:o}),c.addEventListener("touchcancel",()=>{Z&&(Z=void 0,V(!0))},{signal:o}),window.addEventListener("wheel",()=>V(!1),{signal:o,passive:!0}),c.addEventListener("click",()=>V(!1),{signal:o,capture:!0}),()=>{x=Z=void 0,V(!1),r&&e.group&&(c.classList.remove("lg-navbar--hover-group"),r.delete(n),r.size||L3.delete(e.group))}}function m8(c,e,l,h,o){function m(b){let x=b.closest(".lg-popover");return[...(x??c).querySelectorAll("button, a[href]")].filter(Z=>Z.closest("[inert]")||Z.hidden||!Z.getClientRects().length||Z instanceof HTMLButtonElement&&Z.disabled?!1:!!x||!Z.closest(".lg-popover"))}function r(b,x){let S=b.map(A=>({control:A,box:A.getBoundingClientRect()}));S.sort((A,f)=>A.box.top-f.box.top);let Z=[];for(let A of S){let f=Z.at(-1),u=A.box.top+A.box.height/2;f&&u<f[0].box.bottom?f.push(A):Z.push([A])}return Z.map(A=>A.sort((f,u)=>x?u.box.left-f.box.left:f.box.left-u.box.left).map(({control:f})=>f))}c.addEventListener("keydown",b=>{if(h.keyboardNavigation===!1||b.altKey||b.ctrlKey||b.metaKey||b.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(b.key))return;let x=b.target instanceof HTMLElement?b.target.closest("button, a[href]"):null;if(!x||!c.contains(x))return;let S=m(x);if(!S.includes(x))return;let Z=getComputedStyle(c).direction==="rtl",f=!!x.closest(".lg-popover")||o.vertical(),u=f?[S]:r(S,Z),L=u.flat(),M;if(b.key==="Home")M=L[0];else if(b.key==="End")M=L.at(-1);else if(f){let F=b.key==="ArrowDown"?1:b.key==="ArrowUp"?-1:0;if(!F)return;M=L[(L.indexOf(x)+F+L.length)%L.length]}else if(b.key==="ArrowLeft"||b.key==="ArrowRight"){let F=b.key==="ArrowRight"!==Z;M=L[(L.indexOf(x)+(F?1:-1)+L.length)%L.length]}else{let F=u.findIndex(Y=>Y.includes(x)),K=u[F+(b.key==="ArrowDown"?1:-1)];if(!K)return;let I=x.getBoundingClientRect(),V=I.left+I.width/2;M=K.reduce((Y,G)=>{let j=z=>{let y=z.getBoundingClientRect();return Math.abs(y.left+y.width/2-V)};return j(G)<j(Y)?G:Y})}!M||M===x||(b.preventDefault(),M.focus())},{signal:e});let n;function d(b){n||(n=document.createElement("span"),n.className="lg-navbar__sr",n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),c.append(n),l.add(()=>n?.remove())),n.textContent="",l.frame(()=>{n&&(n.textContent=b)})}c.addEventListener("keydown",b=>{if(!h.reorderable||!b.altKey)return;let x=o.buttonAt(b);if(!x)return;let S=!o.vertical()&&getComputedStyle(c).direction==="rtl",Z=b.key===(o.vertical()?"ArrowUp":"ArrowLeft")?-1:b.key===(o.vertical()?"ArrowDown":"ArrowRight")?1:0,A=S?-Z:Z,f=o.reorderPeers(x),u=f[f.indexOf(x)+A];if(!A||!u)return;b.preventDefault(),o.moveTo(x,u);let L=o.reorderPeers(x),M=L.indexOf(x)+1;d(h.reorderAnnouncement?.(x,M,L.length)??`Moved ${x.getAttribute("aria-label")||x.textContent?.trim()||"item"} to position ${M} of ${L.length}`)},{signal:e})}function v8(c){let e=[],l=new Set,h=c.aborted,o=()=>{h=!0;for(let m of l)cancelAnimationFrame(m);l.clear();for(let m of e.splice(0).reverse())try{m()}catch(r){queueMicrotask(()=>{throw r})}};return h||c.addEventListener("abort",o,{once:!0}),{add(m){return h?m():e.push(m),m},frame(m){if(h)return 0;let r=requestAnimationFrame(n=>{l.delete(r),m(n)});return l.add(r),r},observe(m){return h?m.disconnect():e.push(()=>m.disconnect()),m},get disposed(){return h}}}function k3(c,e){let l=typeof c=="function"?c(e):typeof c=="object"?Object.entries(c).filter(([h])=>Number(h)<=e).sort(([h],[o])=>Number(o)-Number(h))[0]?.[1]:c;return l===void 0||Number.isNaN(l)?1/0:Math.max(0,Math.floor(l))}function g8(c,e){let l=c?.trim();if(!l)return 1/0;if(!l.includes(":"))return k3(Number(l),e);let h={};for(let o of l.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(o[1])]=o[2]==="none"?1/0:Number(o[2]);return k3(h,e)}var u8=0,p8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,d8='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function T4(c,e,l={}){let h=new AbortController,{signal:o}=h,m=l.container??c.closest(".lg-navbar")??document.body,r=m===document.body,n=document.createElement("div");n.className=`lg-popover${l.className?` ${l.className}`:""}`,n.id=`lg-popover-${++u8}`,n.hidden=!0,n.setAttribute("role","group");let d=l.label??c.getAttribute("aria-label")??c.textContent?.trim();d&&n.setAttribute("aria-label",d),r&&(n.style.position="fixed");let b=document.createElement("div");if(b.className="lg-popover__body",n.append(b),l.pointer!==!1){let g=document.createElement("span");g.className="lg-popover__pointer",g.setAttribute("aria-hidden","true"),n.append(g)}m.append(n);let x={controls:c.getAttribute("aria-controls"),expanded:c.getAttribute("aria-expanded"),popup:c.getAttribute("aria-haspopup")};c.setAttribute("aria-controls",n.id),c.setAttribute("aria-expanded","false");let S=!1,Z=0;function A(g){b.replaceChildren(...g instanceof Node?[g]:g),S&&u()}A(e);function f(){if(l.boundary)return l.boundary.getBoundingClientRect();let g=window.visualViewport,E=g?.offsetLeft??0,R=g?.offsetTop??0,q=E+(g?.width??document.documentElement.clientWidth),W=R+(g?.height??innerHeight);for(let e1=m.parentElement;e1&&e1!==document.body;e1=e1.parentElement){if(getComputedStyle(e1).overflow==="visible")continue;let o1=e1.getBoundingClientRect();E=Math.max(E,o1.left),R=Math.max(R,o1.top),q=Math.min(q,o1.right),W=Math.min(W,o1.bottom)}return new DOMRect(E,R,Math.max(0,q-E),Math.max(0,W-R))}function u(){if(!S)return;let g=f(),E=c.getBoundingClientRect(),q=((typeof l.anchor=="function"?l.anchor():l.anchor)??c).getBoundingClientRect(),W=l.gap??10,e1=8,o1=q.top-g.top-e1,C1=g.bottom-q.bottom-e1;b.style.maxHeight=`${Math.max(120,Math.max(o1,C1)-W-10)}px`,n.style.setProperty("--_lg-popover-room",`${Math.max(120,g.width-2*e1)}px`);let x1=n.offsetWidth,L1=n.offsetHeight,H=l.placement==="below"?"below":l.placement==="above"||E.top+E.height/2>g.top+g.height/2?"above":"below";H==="above"&&o1<L1+W&&C1>o1?H="below":H==="below"&&C1<L1+W&&o1>C1&&(H="above");let T=E.left+E.width/2,B=Math.max(g.left+e1,Math.min(T-x1/2,g.right-e1-x1)),U=H==="above"?q.top-W-L1:q.bottom+W,l1=0,a1=0;if(!r){let M1=m.getBoundingClientRect();l1=M1.left+m.clientLeft-m.scrollLeft,a1=M1.top+m.clientTop-m.scrollTop}n.style.left=`${Math.round(B-l1)}px`,n.style.top=`${Math.round(U-a1)}px`,n.dataset.side=H;let c1=parseFloat(getComputedStyle(n).borderTopLeftRadius)||12,w1=Math.min(x1/2,Math.max(10,Math.min(c1,L1/2)));n.style.setProperty("--lg-popover-pointer-x",`${Math.max(w1,Math.min(x1-w1,T-B))}px`)}function L(){Z||(Z=requestAnimationFrame(()=>{Z=0,u()}))}let M,F,K=()=>typeof l.spring=="function"?l.spring():!!l.spring;function I(g){let E=K();if(!M||F!==E){let R=M?.value??0;M?.stop(),F=E,M=N1(R,q=>{let W=n.dataset.side==="below"?-6:6;n.style.opacity=String(Math.max(0,Math.min(1,q))),n.style.transform=`translateY(${(W*(1-q)).toFixed(2)}px) scale(${(.9+.1*q).toFixed(4)})`},{response:E?.34:.26,dampingRatio:E?.72:1,precision:.002,onRest:q=>{if(q<.5)return V();n.style.removeProperty("opacity"),n.style.removeProperty("transform")}})}n.hidden=!1,n.style.pointerEvents=g?"":"none",g?n.removeAttribute("inert"):n.setAttribute("inert",""),M.moving||M.set(M.value),M.to(g?1:0)}function V(){M?.stop();for(let g of["opacity","transform","pointer-events"])n.style.removeProperty(g);n.removeAttribute("inert"),n.hidden=!0}function Y(g){if(p8()){V(),M=void 0,n.hidden=!g;return}I(g)}function G({focus:g=!1}={}){o.aborted||(S||(S=!0,c.setAttribute("aria-expanded","true"),n.hidden=!1,u(),Y(!0),l.onOpen?.()),g&&n.querySelector(d8)?.focus({preventScroll:!0}))}function j({restoreFocus:g,reason:E="api"}={}){if(!S)return;let R=n.contains(document.activeElement);S=!1,c.setAttribute("aria-expanded","false"),Y(!1),(g??R)&&c.focus({preventScroll:!0}),l.onClose?.(E)}function z(g){S?j({reason:"trigger"}):G(g)}l.bindTrigger!==!1&&c.addEventListener("click",g=>z({focus:g.detail===0}),{signal:o});let y;document.addEventListener("pointerdown",g=>{!S||!(g.target instanceof Node)||n.contains(g.target)||c.contains(g.target)||(l.closeOnScroll||g.pointerType==="mouse"?j({reason:"outside"}):y={id:g.pointerId,x:g.clientX,y:g.clientY})},{capture:!0,signal:o}),document.addEventListener("pointermove",g=>{y?.id===g.pointerId&&Math.hypot(g.clientX-y.x,g.clientY-y.y)>10&&(y=void 0)},{capture:!0,passive:!0,signal:o}),document.addEventListener("pointercancel",()=>{y=void 0},{capture:!0,signal:o}),document.addEventListener("pointerup",g=>{y?.id===g.pointerId&&(y=void 0,S&&j({reason:"outside"}))},{capture:!0,signal:o}),addEventListener("scroll",g=>{y&&(y=void 0),l.closeOnScroll&&S&&!(g.target instanceof Node&&n.contains(g.target))&&j({reason:"scroll"})},{passive:!0,capture:!0,signal:o}),document.addEventListener("keydown",g=>{if(!S||g.key!=="Escape")return;let E=n.contains(document.activeElement)||c===document.activeElement;j({reason:"escape",restoreFocus:E})},{signal:o}),n.addEventListener("focusout",g=>{let E=g.relatedTarget;S&&E instanceof Node&&!n.contains(E)&&!c.contains(E)&&j({reason:"outside",restoreFocus:!1})},{signal:o}),n.addEventListener("click",g=>{if(l.closeOnSelect===!1||!(g.target instanceof Element))return;let E=g.target.closest("button, a[href]");E&&n.contains(E)&&j({reason:"selection",restoreFocus:g.detail===0})},{signal:o}),addEventListener("resize",L,{passive:!0,signal:o}),addEventListener("scroll",L,{passive:!0,capture:!0,signal:o});let _=new ResizeObserver(L);return _.observe(n),_.observe(c),{element:n,body:b,trigger:c,get open(){return S},show:G,hide:j,toggle:z,position:u,setContent:A,destroy(){h.abort(),_.disconnect(),cancelAnimationFrame(Z),M?.stop(),n.remove();for(let[g,E]of[["aria-controls",x.controls],["aria-expanded",x.expanded],["aria-haspopup",x.popup]])E===null?c.removeAttribute(g):c.setAttribute(g,E)}}}var z8="http://www.w3.org/2000/svg",b8=0;function L0(c,e){let l=document.createElementNS(z8,c);for(let[h,o]of Object.entries(e))l.setAttribute(h,String(o));return l}function I4(c,e){if(e){let l=Math.max(6,Math.min(48,c*.95));return{rim:l,scale:Math.ceil(l*1.05),bevel:!0}}return{rim:Math.max(6,c*.7),scale:Math.round(c*3),bevel:!1}}function w8(c,e,l,h){let o=new Uint8ClampedArray(c*e*4),m=Math.max(4,Math.min(l,c/2,e/2)),{rim:r,scale:n,bevel:d}=I4(m,h),b=(f,u)=>Math.sign(f)*Math.max(0,Math.abs(f)-u),x=c/2-m,S=e/2-m,Z=Math.max(0,Math.ceil(m-.5)),A=(f,u,L,M)=>{let F=(u*c+f)*4;o[F]=L,o[F+1]=M,o[F+2]=128,o[F+3]=255};for(let f=0;f<Math.ceil(e/2);f++){let u=f+.5-e/2,L=b(u,S),M=e-1-f;for(let F=0;F<Math.ceil(c/2);F++){if(F>Z){let _=(f*c+Z)*4,g=(M*c+Z)*4;A(F,f,o[_],o[_+1]),A(c-1-F,f,o[_],o[_+1]),A(F,M,o[g],o[g+1]),A(c-1-F,M,o[g],o[g+1]);continue}let K=F+.5-c/2,I=b(K,x),V=Math.hypot(I,L),Y;if(d){let _=Math.min(r,Math.max(0,m-V));Y=_-r*(_/r)**4}else{let _=Math.min(1,Math.max(0,(V-m+r)/r));Y=-(1-Math.sqrt(1-_*_))*n/2}let G=Y*255/n/(V||1),j=I*G,z=L*G,y=_=>Math.min(255,Math.max(0,_));A(F,f,y(128+j),y(128+z)),A(c-1-F,f,y(128-j),y(128+z)),A(F,M,y(128+j),y(128-z)),A(c-1-F,M,y(128-j),y(128-z))}}return o}var H0=new Map,M8=24;function f8(c,e,l,h){let o=`${c}x${e}r${l}${h?"c":"t"}`,m=H0.get(o);if(m)return H0.delete(o),H0.set(o,m),m;let r=C8(c,e,l,h);return r&&(H0.set(o,r),H0.size>M8&&H0.delete(H0.keys().next().value)),r}function C8(c,e,l,h){let o=document.createElement("canvas");o.width=c,o.height=e;let m=o.getContext("2d");if(!m)return null;let r=m.createImageData(c,e);return r.data.set(w8(c,e,l,h)),m.putImageData(r,0,0),o.toDataURL()}var H3="--lg-nav-refraction-filter",A3="--lg-nav-blur";function x8(){return navigator.userAgentData?.brands?.some(({brand:e})=>e==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function L8(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&x8())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function H8(c,e,l){let h=l??"[data-navbar-refract]",o=L0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),m=new Map,r=matchMedia("(prefers-reduced-transparency: reduce)"),n=new AbortController,d,b=0;function x(H){let T=`lg-navbar-refraction-${++b8}`,B=e==="copy"?"objectBoundingBox":"userSpaceOnUse",U=L0("filter",{id:T,filterUnits:B,primitiveUnits:B,"color-interpolation-filters":"sRGB"});o.append(U),x1.observe(H);let l1={filter:U,version:0,width:0,height:0,radius:0,clear:!1};if(e==="copy"){l1.copy=document.createElement("span"),l1.copy.className="lg-navbar__refraction-copy",l1.copy.setAttribute("aria-hidden","true");let a1=document.createElement("span");a1.className="lg-navbar__refraction-lens";let c1=document.createElement("span");c1.className="lg-navbar__refraction-frame",a1.append(c1),l1.copy.append(a1),H.prepend(l1.copy),K(l1.copy)}return l1}let S=H=>!!H&&H!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(H);function Z(H){for(let T=H;T;T=T.parentElement){let B=getComputedStyle(T).backgroundColor;if(S(B))return B}return"canvas"}function A(H){for(let T=H;T;T=T.parentElement){let B=getComputedStyle(T).position;if(B==="fixed")return!0;if(B==="sticky")return!1}return!1}function f(){return[...typeof h=="string"?document.querySelectorAll(h):h()].filter(T=>!c.contains(T)&&(l!==void 0||T.getAttribute("data-navbar-refract")==="scroll"||A(T)))}let u=H=>H.firstElementChild,L=H=>u(H).firstElementChild;function M(H){if(!H.copy||!H.version)return;let T=H.flipped&&H.twin?H.twin:H.filter;u(H.copy).style.filter=`url(#${T.id})`}let F=new Map;function K(H){let T=[];for(let B of f()){let U=B.cloneNode(!0);U.removeAttribute("id");for(let l1 of U.querySelectorAll("[id]"))l1.removeAttribute("id");U.inert=!0,S(getComputedStyle(B).backgroundColor)||(U.style.backgroundColor=Z(B)),T.push([B,U])}L(H).replaceChildren(...T.map(([,B])=>B)),F.set(H,T)}function I(){V=0;for(let[H,T]of m){if(!T.copy)continue;let B=H.getBoundingClientRect();T.flipped=!T.flipped,M(T);for(let[U,l1]of F.get(T.copy)??[]){let a1=U.getBoundingClientRect(),c1=l1.style;c1.setProperty("position","absolute","important"),c1.setProperty("inset","auto","important"),c1.setProperty("margin","0","important"),c1.setProperty("box-sizing","border-box","important"),c1.left="0",c1.top="0",c1.width=`${a1.width}px`,c1.height=`${a1.height}px`;let w1=a1.left-B.left,M1=a1.top-B.top;c1.translate=`${w1}px ${M1}px`;let A1=U.firstElementChild,g1=l1.firstElementChild;if(A1&&g1){let V1=A1.getBoundingClientRect(),G1=g1.getBoundingClientRect();w1+=V1.left-G1.left,M1+=V1.top-G1.top,(w1!==a1.left-B.left||M1!==a1.top-B.top)&&(c1.translate=`${w1}px ${M1}px`)}}}}let V=0;function Y(){V||(V=requestAnimationFrame(I))}function G(){b=0;let H=d===void 0?!r.matches:d>0,T=d===100;for(let[B,U]of m){if(!H||U.copy&&!F.get(U.copy)?.length){B.style.removeProperty(H3),B.style.removeProperty(A3),U.copy&&u(U.copy).style.removeProperty("filter");continue}let l1=B.getBoundingClientRect(),a1=Math.round(l1.width),c1=Math.round(l1.height);if(a1<8||c1<8)continue;let w1=Math.round(Math.min(parseFloat(getComputedStyle(B).borderTopLeftRadius)||1/0,a1/2,c1/2));if(a1!==U.width||c1!==U.height||w1!==U.radius||T!==U.clear){let M1=f8(a1,c1,w1,T);if(!M1)continue;U.width=a1,U.height=c1,U.radius=w1,U.clear=T;let A1=I4(w1,T).scale;if(U.copy)C1(U,M1,a1,c1,A1);else{let g1=Math.ceil(w1*1.7);for(let[V1,G1]of Object.entries({x:-g1,y:-g1,width:a1+2*g1,height:c1+2*g1}))U.filter.setAttribute(V1,String(G1));U.filter.replaceChildren(L0("feImage",{href:M1,x:0,y:0,width:a1,height:c1,preserveAspectRatio:"none",result:"rim"}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:A1}))}}U.copy?M(U):B.style.setProperty(H3,`url(#${U.filter.id})`),B.style.setProperty(A3,"0px")}}function j(H){if(H instanceof HTMLImageElement||H instanceof HTMLVideoElement||H instanceof HTMLCanvasElement||H instanceof SVGSVGElement||H instanceof HTMLIFrameElement)return!0;for(let T of H.childNodes)if(T.nodeType===Node.TEXT_NODE&&T.textContent?.trim())return!0;return getComputedStyle(H).backgroundImage!=="none"}let z=new Map;function y(H){let T=z.get(H);if(T===void 0){let B=new Image;new URL(H,location.href).origin!==location.origin&&(B.crossOrigin="anonymous"),B.src=H,z.set(H,B.decode().then(()=>{let U=document.createElement("canvas");U.width=U.height=8;let l1=U.getContext("2d",{willReadFrequently:!0});if(!l1)throw new Error("no canvas");l1.drawImage(B,0,0,8,8);let a1=l1.getImageData(0,0,8,8).data,c1=0,w1=0,M1=0,A1=0;for(let g1=0;g1<a1.length;g1+=4){let V1=a1[g1+3]/255;c1+=a1[g1]*V1,w1+=a1[g1+1]*V1,M1+=a1[g1+2]*V1,A1+=V1}z.set(H,A1?[c1/A1,w1/A1,M1/A1]:null),W()}).catch(()=>{z.set(H,null)}));return}return T instanceof Promise?void 0:T}function _(H){return H instanceof HTMLImageElement?H.currentSrc||H.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(H).backgroundImage)?.[1]}function g(H){let T=H.getBoundingClientRect();if(!T.width||!T.height)return{busy:!1};let B=!1,U=0,l1=0,a1=0,c1=0;for(let w1 of[.2,.5,.8])for(let M1=0;M1<7;M1++){let A1=T.left+T.width*(M1+.5)/7,g1=T.top+T.height*w1;for(let V1 of document.elementsFromPoint(A1,g1)){if(c.contains(V1)||V1===document.documentElement||V1===document.body||!j(V1))continue;B=!0;let G1=_(V1),v0=G1?y(G1):void 0;v0&&(U+=v0[0],l1+=v0[1],a1+=v0[2],c1++);break}}return c1>=5?{busy:B,color:[U/c1,l1/c1,a1/c1]}:{busy:B}}let E=(H,T,B)=>H.map(U=>Math.round(U+(T-U)*B)).join(" "),R=0;function q(){R=0;for(let H of m.keys()){let{busy:T,color:B}=g(H);if(H.classList.toggle("lg-navbar__glass--busy",T),B)H.style.setProperty("--lg-nav-rim",`rgb(${E(B,255,.45)} / .8)`),H.style.setProperty("--lg-nav-highlight",`rgb(${E(B,255,.7)} / .95)`),H.style.setProperty("--lg-nav-shadow",`rgb(${E(B,0,.35)} / .38)`);else for(let U of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])H.style.removeProperty(U)}}function W(){R||(R=requestAnimationFrame(q))}let e1=!1;function o1(){if(document.hidden){e1=!0;return}b||(b=requestAnimationFrame(G)),Y(),W()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(b),cancelAnimationFrame(V),cancelAnimationFrame(R),(b||V||R)&&(e1=!0),b=V=R=0):e1&&(e1=!1,o1())},{signal:n.signal});async function C1(H,T,B,U,l1){let a1=new Image;a1.src=T;try{await a1.decode()}catch{return}if(H.width!==B||H.height!==U||!H.copy)return;let c1=Math.min(B,U),w1=c1/B,M1=c1/U;for(let[g1,V1]of Object.entries({x:0,y:0,width:1,height:1}))H.filter.setAttribute(g1,String(V1));H.filter.replaceChildren(L0("feImage",{href:T,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),L0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${w1} 0 0 0 ${(1-w1)/2} 0 ${M1} 0 0 ${(1-M1)/2} 0 0 1 0 0 0 0 0 1 0`}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:l1/c1})),H.filter.id=`${H.filter.id.replace(/-v\d+$/,"")}-v${++H.version}`,H.twin?.remove(),H.twin=H.filter.cloneNode(!0),H.twin.id=`${H.filter.id}-b`,H.filter.after(H.twin);let A1=()=>M(H);A1(),setTimeout(A1,60),setTimeout(A1,250)}let x1=new ResizeObserver(o1);r.addEventListener("change",o1,{signal:n.signal}),addEventListener("scroll",W,{capture:!0,passive:!0,signal:n.signal}),e==="copy"&&(addEventListener("scroll",I,{capture:!0,passive:!0,signal:n.signal}),x1.observe(document.documentElement),addEventListener("resize",Y,{passive:!0,signal:n.signal})),c.after(o);function L1(H,T){x1.unobserve(H),T.filter.remove(),T.twin?.remove(),H.style.removeProperty(H3),H.style.removeProperty(A3),H.classList.remove("lg-navbar__glass--busy");for(let B of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])H.style.removeProperty(B);T.copy&&(F.delete(T.copy),T.copy.remove()),m.delete(H)}return{sync(H){for(let[T,B]of m)H.includes(T)||L1(T,B);for(let T of H)m.has(T)||m.set(T,x(T));o1()},refreshSources(){for(let H of m.values())H.copy&&K(H.copy);o1()},setTransparency(H){d=H,o1()},destroy(){n.abort(),x1.disconnect(),cancelAnimationFrame(b),cancelAnimationFrame(V),cancelAnimationFrame(R);for(let[H,T]of m)L1(H,T);o.remove()}}}function A8(c){if(c.dataset.navbarKey!==void 0)return`key:${c.dataset.navbarKey}`;if(c.id)return`id:${c.id}`;let e=c.getAttribute("data-navbar-row");if(c.hasAttribute("data-navbar-section")&&e)return`row:${e}`;let l=c.getAttribute("href");if(l!==null)return`href:${l}`}function V8(c,e,l,h){let o=[...c].filter(r=>r.tagName===e.tagName),m=l(e);return o.find(r=>r===e)??(m===void 0?o.find(r=>l(r)===void 0&&h(r,e)):o.find(r=>l(r)===m))}function y8(c,e){if(!e||e==="none"||e==="auto"||e==="match-element"||!CSS.supports("view-transition-name",e))return;let l=["view-transition-name","view-transition-class"],h=l.map(m=>[c.style.getPropertyValue(m),c.style.getPropertyPriority(m)]);c.style.setProperty("view-transition-name",e),c.style.setProperty("view-transition-class","lg-navbar-live");let o=document.createElement("style");{let m=CSS.escape(e);o.textContent=`
      ::view-transition-group(${m}) { animation: none; }
      ::view-transition-image-pair(${m}) { isolation: auto; }
      ::view-transition-old(${m}) { display: none; }
      ::view-transition-new(${m}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(o)}return()=>{o.remove(),l.forEach((m,r)=>c.style.setProperty(m,...h[r]))}}var k8={distance:30,ratio:1.5,duration:0,delay:0},Z8=["up","down","left","right"],F8=c=>c==="left"||c==="right"?"x":"y",S8={up:0,right:90,down:180,left:-90};function L2(c,e){let l=new AbortController,{signal:h}=l,o=v8(h),m=new WeakMap;for(let t of[c,...c.querySelectorAll("*")])m.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let r=document.createElement("span");r.className="lg-navbar__lens",r.setAttribute("aria-hidden","true"),c.classList.add("lg-navbar"),c.prepend(r);let n=y8(c,e.viewTransitionName);n&&o.add(n);let d=L8(),b=d&&(d!=="copy"||e.refractionSources!==!1)?H8(c,d,e.refractionSources||void 0):void 0,x=c8(c,o,b),S=h8(()=>F0("badges")),Z=e.position,A=!1,f,u,L=!1,M=-1/0,F=e.layout??"row",K=e.maxRows,I=P4(e.overflow),V=!1,Y=new Set,G=new Map,j=e.enabled??(()=>!0),z=()=>Z==="left"||Z==="right",y=t=>!X1.state?.replace||!!t.closest(`[${V3}]`),_=()=>[c,...c.querySelectorAll(x2)].filter(t=>t===c||y(t)),g=()=>[..._().flatMap(Y1),...T1().flatMap(t=>Y1(t.host))].filter(y),E=()=>g().filter(t=>v1(t)&&!C3(t)),R=0,q=matchMedia("(prefers-reduced-motion: reduce)"),W=N1(0,t=>{r.style.translate=z()?`0 ${t}px`:`${t}px 0`,B&&G1()},{response:.38,dampingRatio:.78,onRest:T}),e1,o1=0,C1=()=>c.getBoundingClientRect().top+c.clientTop,x1=()=>o1+(e1===void 0?0:C1()-e1),L1=t=>{r.style.top=`${t-x1()}px`},H=N1(0,t=>{L1(t),B&&G1()},{response:.38,dampingRatio:.9,onRest:T});function T(){!u?.dragging&&!W.moving&&!H.moving&&J1()}let B,U="inset(0 100% 0 0)",l1=t=>t?getComputedStyle(t).color:"",a1=t=>({label:l1(t?.querySelector("[data-navbar-label]")),icon:l1(t?.querySelector("[data-navbar-icon]"))}),c1=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function w1(){return g().filter(t=>v1(t)&&!D2(t))}function M1(t,a){if(!a.getClientRects().length)return;let s=[a.style.translate,a.style.scale,t.style.scale];a.style.translate="none",a.style.scale="none",t.style.scale="none";let i=a.getBoundingClientRect(),v=t.getBoundingClientRect();[a.style.translate,a.style.scale,t.style.scale]=s;for(let w of[a,t])w.getAttribute("style")||w.removeAttribute("style");let p=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(i.left-v.left)/p-t.clientLeft,top:(i.top-v.top)/p-t.clientTop,width:i.width/p,height:i.height/p}}function A1(t,a,s,i){let v=t.map(w=>{let k=w===$?void 0:w.querySelector("[data-navbar-label]")??void 0,D=w.querySelector("[data-navbar-icon]")??void 0;return{item:w,label:k,icon:D,labelPlace:k&&M1(w,k),iconPlace:D&&M1(w,D)}}),p=(w,k,D,O)=>{if(!k)return;let C;return D&&(C=k.cloneNode(!0),C.removeAttribute("id"),C.querySelectorAll("[id]").forEach(X=>X.removeAttribute("id")),C.setAttribute("aria-hidden","true"),C.classList.add("lg-navbar__ink"),C.style.left=`${D.left}px`,C.style.top=`${D.top}px`,C.style.width=`${D.width}px`,C.style.height=`${D.height}px`,C.style.color=O,C.style.clipPath=U,w.append(C)),{element:k,copy:C,painted:""}};return v.map(({item:w,label:k,icon:D,labelPlace:O,iconPlace:C})=>({item:w,label:p(w,k,O,a.label),icon:p(w,D,C,a.icon),base:i&&!c1(w)?s:a1(w)}))}function g1(){if(B||r.hidden)return;let t=w1(),a=t.find(c1),s=a1(a),i=s;if(a){let v=a.hasAttribute("class");a.classList.add("lg-navbar__preview"),i=a1(a),a.classList.remove("lg-navbar__preview"),v||a.removeAttribute("class")}B={tabs:A1(t,i,s,!!a),accent:i,unselected:s},c.classList.add("lg-navbar--inking")}function V1(t,a,s){if((s?Math.min(t.right,a.right)-Math.max(t.left,a.left):Math.min(t.bottom,a.bottom)-Math.max(t.top,a.top))<=0)return;let v=s?a.top:a.left,p=s?a.height:a.width;if(!p)return;let w=((s?t.top:t.left)-v)/p,k=((s?t.bottom:t.right)-v)/p,D=Math.max(0,Math.min(1,w)),O=Math.max(0,Math.min(1,k));return O>D?[D,O]:void 0}function G1(){if(!B)return;if(r.hidden||c.classList.contains("lg-navbar--lens-away")){for(let i of B.tabs)v0(i,void 0,void 0);return}let t=r.getBoundingClientRect(),a=z(),s=B.tabs.map(i=>({label:i.label?.element.getBoundingClientRect(),icon:i.icon?.element.getBoundingClientRect()}));B.tabs.forEach((i,v)=>{let p=s[v];v0(i,p.label&&V1(t,p.label,a),p.icon&&V1(t,p.icon,a))})}function v0(t,a,s){U3(t.label,t.base.label,a),U3(t.icon,t.base.icon,s)}function U3(t,a,s){if(!t||(t.element.style.color!==a&&t.element.style.setProperty("color",a),!t.copy))return;let[i,v]=s??[0,0],p=k=>`${(k*100).toFixed(2)}%`,w=v<=i?U:z()?`inset(${p(i)} 0 ${p(1-v)} 0)`:`inset(0 ${p(1-v)} 0 ${p(i)})`;w!==t.painted&&(t.painted=w,t.copy.style.clipPath=w)}function r7(t,...a){if(t instanceof HTMLElement||t instanceof SVGElement){for(let s of a)t.style.removeProperty(s);t.getAttribute("style")===""&&t.removeAttribute("style")}}function J3(){if(!B)return;let t=w1(),a=B.tabs.filter(i=>t.includes(i.item));for(let i of B.tabs)a.includes(i)||Q3(i);let s=t.filter(i=>!a.some(v=>v.item===i));B.tabs=[...a,...A1(s,B.accent,B.unselected,!0)],G1()}function Q3(t){for(let a of[t.label,t.icon])a&&(r7(a.element,"color"),a.copy?.remove())}function J1(){if(B){for(let t of B.tabs)Q3(t);B=void 0,c.classList.remove("lg-navbar--inking")}}let D0,y0=[];function Z1(t){let a=c.getBoundingClientRect(),s=t.getBoundingClientRect(),i=l0.get(t),v=i?.spring.value??0;return{left:s.left-a.left-c.clientLeft+c.scrollLeft-(i?.dx??0)*v,top:s.top-a.top-c.clientTop+c.scrollTop-(i?.dy??0)*v,width:s.width,height:s.height}}function g0(t){let a=Z1(t);return z()?{start:a.top,size:a.height}:{start:a.left,size:a.width}}function k0(t,a,s=!1){let i=Z1(t),v=z()?i.width:a??i.width,p=z()?a??i.height:i.height;r.style.width=`${v}px`,r.style.height=`${p}px`,r.style.left=z()?`${i.left}px`:"0";let w=(z()?0:i.top)+x1();s&&!r.hidden?(Math.abs(H.target-w)>.05&&H.to(w),L1(H.value)):H.set(w),R=z()?p:v,r.hidden=!1}function n7(){for(let t of g()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let a=t.querySelector("[data-navbar-label]")?.textContent?.trim();a&&(t.setAttribute("aria-label",a),Y.add(t))}}let u0=new Map,T1=()=>[...u0.values()],k1=t=>t&&T1().find(a=>a.button===t||a.host.contains(t)),D2=t=>!!(k1(t)?.host.matches(".lg-navbar__overflow--menu")&&k1(t)?.host.contains(t)),Q1=t=>k1(t)?.button===t,q2=()=>T1().find(t=>t.popover.open),e2=()=>T1().forEach(t=>t.popover.hide()),q0=t=>{let a=p0(t);return c0(a===c?t:a)??1},p0=t=>F1.get(t)??t.parentElement??c,F1=new Map,P2=new Map,T2=new Map,P0=new WeakMap,s2=[];function m7(t){let a=u0.get(t);if(a)return a;let s=I??{},i=s.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let N of["data-navbar-action","data-navbar-generated"])v.setAttribute(N,"");v.setAttribute("data-navbar-overflow","never");let p=s.trigger==="dots",w=s.icon?s.icon.cloneNode(!0):y3(p?o8:i8);(p||s.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",s.label??"More")),w.setAttribute("data-navbar-icon",""),w.setAttribute("aria-hidden","true");let k=document.createElement("span");k.setAttribute("data-navbar-label",""),k.textContent=s.label??"More";let D=document.createElement("span");D.className="lg-navbar__badge",D.dataset.kind="dot",D.setAttribute("aria-hidden","true"),D.hidden=!0,v.append(w,k,D);let O=document.createElement("div");O.className=`lg-navbar__overflow lg-navbar__overflow--${i}`,i==="expand"&&O.classList.add(`lg-navbar__overflow--${s.surface??"shared"}`);let C=T4(v,O,{container:c,label:s.label??"More",className:`lg-navbar__popover lg-navbar__popover--${i}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:i==="expand"?12:10,...s.boundary?{boundary:s.boundary}:{},spring:()=>F0("popovers"),get closeOnScroll(){return I?.closeOnScroll??!1},onOpen:()=>m1(),onClose:()=>m1()}),X={button:v,dot:D,host:O,popover:C};return u0.set(t,X),X}function _2(t){for(let[a,s]of u0)if(!(t!==void 0&&t!==a)){for(let i of Y1(s.host))I2(i);u0.delete(a),s.popover.destroy(),o0(s.button),s.button.remove()}}function l2(){let t=a=>{let s=new Set(Y1(a).filter(i=>!Q1(i)&&y(i)));return[...a.childNodes].flatMap(i=>{let v=T2.get(i);return v&&y(v)?[v]:s.has(i)?[i]:a===c&&i instanceof HTMLElement&&i.hasAttribute("data-navbar-section")?t(i):[]})};return t(c)}function I2(t){let a=P2.get(t);a?.parentNode?a.replaceWith(t):(F1.get(t)??c).append(t),a&&T2.delete(a),P2.delete(t),F1.delete(t)}function X3(){for(let t of T1())for(let a of Y1(t.host))I2(a)}function R2(t){let a=getComputedStyle(t),s=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,f1.value)):1,i=0;for(let p of t.children){if(p.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let w=p.getBoundingClientRect().width/s;i=Math.max(i,w,p instanceof HTMLElement?p.scrollWidth:0)}let v=i+P1(a.paddingLeft)+P1(a.paddingRight)+P1(a.borderLeftWidth)+P1(a.borderRightWidth);return Math.ceil(Math.max(P1(a.minWidth),v)*100)/100}let G2=t=>[c.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function $3(t){if(!v7(t))return 0;let a=P0.get(t),s=a&&a.key===G2(t)?a.width:void 0;if(t.parentElement&&!k1(t)?.host.contains(t)){if(V)return s??R2(t);let i=R2(t);return P0.set(t,{key:G2(t),width:i}),i}return s}function v7(t){return t.hidden||!F1.has(t)&&t.closest("[hidden]")||F1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:k1(t)?.host.contains(t)||t.getClientRects().length>0}function g7(){if(Z==="top"||Z==="bottom"){let s=getComputedStyle(c),i=P1(s.getPropertyValue("--lg-nav-offset"))||12;return u7(s.position).clientWidth-2*i}let t=c.parentElement;if(!t)return 1/0;let a=getComputedStyle(t);return t.clientWidth-P1(a.paddingLeft)-P1(a.paddingRight)}function u7(t){if(t!=="fixed")return c.offsetParent??document.documentElement;for(let a=c.parentElement;a&&a!==document.body;a=a.parentElement){let s=getComputedStyle(a);if(s.transform!=="none"||s.filter!=="none"||s.backdropFilter!=="none"||/paint|layout|strict|content/.test(s.contain)||s.containerType!=="normal")return a}return document.documentElement}let j2=t=>{let a=getComputedStyle(t);return{pad:P1(a.paddingLeft)+P1(a.paddingRight)+P1(a.borderLeftWidth)+P1(a.borderRightWidth),gap:P1(a.columnGap)}};function N2(t,a,s,i,v,p=!1){if(v)return t.length?[t]:[];let w=[],k=[],D=i,O=t[0]?.row;for(let C of t){let X=(k.length?s:0)+C.width,N=k.length>0&&C.row!==void 0&&C.row!==O;k.length&&(N||!p&&D+X>a+.5)&&(w.push(k),k=[],D=i),C.row!==void 0&&(O=C.row),D+=(k.length?s:0)+C.width,k.push(C)}return k.length&&w.push(k),w}let O2=(t,a,s)=>s+t.reduce((i,v)=>i+v.width,0)+a*Math.max(0,t.length-1),T0=()=>!z()&&F!=="row",W2=()=>I?.style==="scroll"&&!T0(),p7=()=>!z()&&I!==void 0&&I.style!=="scroll",d7=()=>_().length>1,h2=new Set,Z0=[],_1=[];function t4(){for(let t of h2)t.style.removeProperty("order");h2=new Set,Z0.splice(0).forEach(t=>t.remove());for(let t of _1.filter(a=>a.parentElement===c))t.remove(),_1.splice(_1.indexOf(t),1);c.style.removeProperty("--_lg-rows-width"),c.style.removeProperty("--_lg-equal-width")}let K2=new Set;function c4(){for(let t of K2)t.style.removeProperty("--_lg-section-equal-width");K2.clear()}function z7(){if(c.classList.toggle("lg-navbar--scroll-overflow",W2()),X1.state)return;let t=T0(),a=t&&F==="rows"&&N0().some(J=>c0(J)!==void 0),s=d7(),i=a&&!s,v=p7(),p=v&&a,w=v&&t&&F==="rows"&&I?.perRow===!0;c.classList.toggle("lg-navbar--multirow",t),c.classList.toggle("lg-navbar--wrap",t&&F==="wrap"),c.classList.toggle("lg-navbar--split",i),W7(),c4();let k=[...i0.keys()].filter(J=>J.classList.contains("lg-navbar__collapse-hidden"));k.forEach(J=>J.classList.remove("lg-navbar__collapse-hidden"));let D=l2(),O=D.map($3);O.some(J=>J===void 0)&&(X3(),D=l2(),O=D.map($3));let C=O.map(J=>J??0),X=c.classList.contains("lg-navbar--equal")||h0,N=X?Math.max(0,...C):0;X&&t?(C=C.map(J=>J?N:0),c.style.setProperty("--_lg-equal-width",`${N}px`)):c.style.removeProperty("--_lg-equal-width");let P=new Map(D.map((J,h1)=>[J,C[h1]??0])),Q=D.filter(J=>(P.get(J)??0)>0),s1=w?[...new Set(Q.map(q0))].sort((J,h1)=>J-h1):v?[0]:[];for(let J of u0.keys())s1.includes(J)||_2(J);let t1=g7(),i1=j2(c),O1=v?K??(t?1/0:1):1/0;function u1(J){return a?q0(J):t?c0(p0(J)===c?J:p0(J)):void 0}function e0(J,h1,B1,x0=0,Y0=0){let W1=[],n0=new Map;for(let p1 of J){let y1=p0(p1),D1=P.get(p1)??0;if(y1===c)W1.push({element:p1,width:D1,row:u1(p1)});else{let q1=n0.get(y1)??[];q1.push(D1),n0.set(y1,q1)}}let f2=J.at(-1),C2=w?Y0:$?O0():f2&&u1(f2);h1&&B1===c?W1.push({element:h1.button,width:x0,row:C2}):h1&&B1&&n0.set(B1,[...n0.get(B1)??[],x0]);let t0=new Map;for(let p1 of _().slice(1)){let y1=n0.get(p1);if(!y1?.length)continue;let D1=j2(p1),q1=D1.pad+D1.gap*(y1.length-1),K1=p1.hasAttribute("data-navbar-equal")&&!z(),j1=K1?Math.max(...y1):0;K1&&t0.set(p1,{count:y1.length,overhead:q1,natural:j1}),W1.push({element:p1,width:q1+(K1?j1*y1.length:y1.reduce((n1,R1)=>n1+R1,0)),row:a?c0(p1)??1:t?c0(p1):void 0})}let U0=new Map;for(let p1 of W1){let y1=p1.row??1;U0.set(y1,[...U0.get(y1)??[],p1])}for(let p1 of U0.values()){let D1=i1.pad+i1.gap*Math.max(0,p1.length-1),q1=0;for(let j1 of p1){let n1=t0.get(j1.element);n1?(D1+=n1.overhead,q1+=n1.natural*n1.count):D1+=j1.width}let K1=q1?Math.min(1,Math.max(0,(t1-D1)/q1)):1;for(let j1 of p1){let n1=t0.get(j1.element);if(!n1)continue;let R1=Math.max(1,n1.natural*K1);j1.width=n1.overhead+n1.count*R1,j1.equalItemWidth=R1}}return W1.sort((p1,y1)=>(p1.row??1)-(y1.row??1))}let X7=J=>{let h1=N2(J,t1,i1.gap,i1.pad,!t,p);return h1.length<=O1&&h1.every(B1=>O2(B1,i1.gap,i1.pad)<=t1+.5)},f3=[],w2=[];v||w2.push(...e0(Q));for(let J of s1){let h1=m7(J),B1=w?Q.filter(n1=>q0(n1)===J):Q,x0=B1.at(-1)?p0(B1.at(-1)):c;h1.button.parentElement!==x0&&!h1.button.parentElement?.isConnected&&x0.append(h1.button),w&&x0===c?h1.button.dataset.navbarRow=String(J):delete h1.button.dataset.navbarRow;let Y0=Math.max(M7(h1),N),W1=B1.filter(n1=>n1.getAttribute("data-navbar-overflow")!=="never"),n0=r1&&a&&!w?[...W1].sort((n1,R1)=>Number(f0(n1))-Number(f0(R1))):W1,f2=b7(w?I?.rowLimits?.[J]??I?.maxVisible:I?.maxVisible),C2=new Map,t0=new Set(n0.filter(n1=>{let R1=p0(n1),J0=C2.get(R1)??0;return J0>=w7(R1)?!1:(C2.set(R1,J0+1),!0)}).slice(0,f2)),U0=new Set(B1.filter(n1=>!W1.includes(n1))),p1=()=>B1.filter(n1=>U0.has(n1)||t0.has(n1)),y1=$?.parentElement??void 0,D1=!w&&y1?y1:x0,q1,K1;for(;K1=t0.size<W1.length,q1=e0(p1(),K1?h1:void 0,D1,Y0,J),!X7(q1);){!K1&&t0.size&&(q1=e0(p1(),h1,D1,Y0,J));let R1=N2(q1,t1,i1.gap,i1.pad,!t,p).find(Q0=>O2(Q0,i1.gap,i1.pad)>t1+.5)?.[0]?.row,J0=n0.findLast(Q0=>t0.has(Q0)&&(R1===void 0||u1(Q0)===R1));if(!J0)break;t0.delete(J0)}let j1=W1.filter(n1=>!t0.has(n1));w2.push(...e0(p1(),K1?h1:void 0,D1,Y0,J)),f3.push(K1?{entry:h1,away:j1,host:D1}:{entry:h1,away:j1})}for(let[J]of F1)f3.find(({away:B1})=>B1.includes(J))?.entry.host.contains(J)||I2(J);k.forEach(J=>J.classList.add("lg-navbar__collapse-hidden"));for(let J of f3)f7(J.entry,J.away,J.host);let M2=D.filter(J=>F1.has(J));(M2.length!==s2.length||M2.some((J,h1)=>s2[h1]!==J))&&(s2=M2,e.onOverflowChange?.([...M2]));for(let{element:J,equalItemWidth:h1}of w2)h1!==void 0&&(K2.add(J),J.style.setProperty("--_lg-section-equal-width",`${h1}px`));let $7=w2.filter(({element:J,row:h1})=>!(f1.value===0&&$1(J,h1)));t?C7(N2($7,t1,i1.gap,i1.pad,!1,p),i1,i):t4(),M0()}function b7(t){return k3(t,window.innerWidth)}function w7(t){return t===c?1/0:g8(t.dataset.navbarMaxVisible,window.innerWidth)}function M7({button:t}){let a=t.hidden;t.hidden=!1;let s=P0.get(t),i=G2(t),v=V&&s?.key===i?s.width:R2(t);return V||P0.set(t,{key:i,width:v}),t.hidden=a,v}function f7(t,a,s){let i=document.activeElement,{button:v,host:p,popover:w}=t;for(let[k,D]of a.entries()){if(!p.contains(D)){S0(D);let O=document.createComment("navbar overflow");F1.set(D,p0(D)),D.before(O),P2.set(D,O),T2.set(O,D)}p.children[k]!==D&&p.insertBefore(D,p.children[k]??null)}v.hidden=!s,s&&(v.parentElement!==s||v.nextElementSibling)&&s.append(v),(!s||H1&&$1(s))&&w.open&&w.hide(),i instanceof HTMLElement&&i!==document.activeElement&&i.isConnected&&p.contains(i)&&(w.open?i:v).focus({preventScroll:!0}),t.dot.hidden=!a.some(k=>S.entries.has(k))}function C7(t,a,s){let i=Math.max(0,...t.map(p=>O2(p,a.gap,a.pad)));c.style.setProperty("--_lg-rows-width",`${Math.ceil(i+1)}px`);let v=new Set;t.forEach((p,w)=>{for(let k of p)v.add(k.element),k.element.style.order!==String(w*2)&&(k.element.style.order=String(w*2))});for(let p of h2)v.has(p)||p.style.removeProperty("order");for(h2=v;Z0.length<t.length-1;){let p=document.createElement("span");p.className="lg-navbar__break",p.setAttribute("aria-hidden","true"),c.append(p),Z0.push(p)}Z0.splice(Math.max(0,t.length-1)).forEach(p=>p.remove()),Z0.forEach((p,w)=>{p.style.order=String(w*2+1)}),v2=t,M0(),w4(s?t:[],a.pad/2)}function Y2(t,a,s){let i=_1.filter(v=>v.parentElement===a);for(;i.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),a.insertBefore(v,a===c?r.nextSibling:a.firstChild),_1.push(v),i.push(v)}for(let v of i.splice(t.length))v.remove(),_1.splice(_1.indexOf(v),1);t.forEach((v,p)=>{let w=i[p];if(!w)return;let k=v.map(N=>a===c?Z1(N):{left:N.offsetLeft,top:N.offsetTop,width:N.offsetWidth,height:N.offsetHeight}),D=Math.min(...k.map(N=>N.left))-s,O=Math.min(...k.map(N=>N.top))-s,C=Math.max(...k.map(N=>N.left+N.width))+s,X=Math.max(...k.map(N=>N.top+N.height))+s;Object.assign(w.style,{left:`${D}px`,top:`${O}px`,width:`${C-D}px`,height:`${X-O}px`})})}function x7(t){let a=Y1(c).filter(v1),s=t&&a.length>0&&!c.classList.contains("lg-navbar--multirow");c.classList.toggle("lg-navbar--mixed",s);for(let i of Y1(c))i.removeAttribute("data-lg-navbar-run");if(!s){if(!c.classList.contains("lg-navbar--split"))for(let i of _1.filter(v=>v.parentElement===c))i.remove(),_1.splice(_1.indexOf(i),1);return}a[0]?.setAttribute("data-lg-navbar-run",a.length===1?"only":"start"),a.length>1&&a[a.length-1]?.setAttribute("data-lg-navbar-run","end"),Y2([a],c,4)}function L7({focus:t=!1,row:a}={}){let s=a===void 0?T1().findLast(({button:i})=>v1(i)):u0.get(a);s&&U2(s,t)}function U2(t,a=!1){if(v1(t.button)){for(let s of T1())s!==t&&s.popover.hide();t.popover.show({focus:a})}}let J2={reflow:!1,popovers:!1,tap:!1,badges:!1},a4=!1,F0=t=>J2[t]&&!q.matches;function e4(t){let a=t===!0,s=typeof t=="object"?t:{};J2={reflow:a||!!s.reflow,popovers:a||!!s.popovers,tap:a||!!s.tap,badges:a||!!s.badges},c.classList.toggle("lg-navbar--anim-tap",J2.tap)}let l0=new Map,H7=()=>a4&&F0("reflow")&&!u?.dragging&&!c.classList.contains("lg-navbar--compacting")&&j();function Q2(){let t=new Map;for(let a of g())!k1(a)?.host.contains(a)&&v1(a)&&t.set(a,a.getBoundingClientRect());return t}function X2(t){for(let a of g()){if(k1(a)?.host.contains(a)||!v1(a))continue;let s=a.getBoundingClientRect(),i=l0.get(a),v=i?.spring.value??0,p=s.left-(i?i.dx*v:0),w=s.top-(i?i.dy*v:0),k=t.get(a),D=k?k.left-p:0,O=k?k.top-w:10;if(k&&Math.abs(D)<.5&&Math.abs(O)<.5)continue;let C=i??{dx:0,dy:0,entering:!k,translate:a.style.translate,opacity:a.style.opacity,spring:N1(0,X=>{let N=l0.get(a);N&&(a.style.translate=`${(N.dx*X).toFixed(2)}px ${(N.dy*X).toFixed(2)}px`,N.entering&&(a.style.opacity=String(Math.min(1,Math.max(0,1-X)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>S0(a)})};C.dx=D,C.dy=O,l0.set(a,C),C.spring.set(1),C.spring.to(0)}}let _0=new Map;function s4(t,a){if(!a||q.matches||!j())return;I0(t);let s=t.cloneNode(!0);for(let D of[s,...s.querySelectorAll("[id]")])D.removeAttribute("id");for(let{name:D}of[...s.attributes])(D.startsWith("data-")||D==="aria-current")&&s.removeAttribute(D);let{left:i,top:v}=c.getBoundingClientRect(),p=getComputedStyle(t);Object.assign(s.style,{position:"absolute",left:`${a.left-i-c.clientLeft}px`,top:`${a.top-v-c.clientTop}px`,width:`${a.width}px`,height:`${a.height}px`,boxSizing:"border-box",color:p.color,pointerEvents:"none",order:"",translate:"none",display:p.display,justifyItems:p.justifyItems,alignContent:p.alignContent,gap:p.gap,padding:p.padding,background:"transparent",border:"0",font:p.font}),s.inert=!0,s.setAttribute("aria-hidden","true"),s.setAttribute("data-navbar-generated","");let w=document.createElement("span");w.style.display="contents",w.append(s),c.append(w);let k=N1(1,D=>{s.style.opacity=String(D),s.style.translate=`0 ${(1-D)*8}px`},{precision:.002,onRest:()=>I0(t)});_0.set(t,{overlay:w,motion:k}),k.to(0)}function I0(t){let a=_0.get(t);a&&(a.motion.stop(),a.overlay.remove(),_0.delete(t))}function S0(t){let a=l0.get(t);a&&(a.spring.stop(),t.style.translate=a.translate,t.style.opacity=a.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),l0.delete(t))}function A7(t){if(!g().includes(t))throw new Error("The button does not belong to this navbar.")}let $2=new WeakSet;function V7(t,a){if(A7(t),$2.add(t),t.hidden===a)return;a||I0(t);let s=!q.matches&&j()&&!u?.dragging&&!f1.moving?Q2():void 0;a&&(s4(t,s?.get(t)),t.contains(document.activeElement)&&g().find(v=>v!==t&&c.contains(v)&&v1(v))?.focus({preventScroll:!0}),G.get(t)?.hide(),S0(t)),t.hidden=a,a0(!1),s&&X2(s)}let t3=!1;function y7(t,a={}){let{key:s,animate:i=!0}=a;if(h.aborted||t===c||c.contains(t))return;X1.hide(!1);let v=document.activeElement,p=i&&!q.matches&&j()?Q2():void 0,w=v instanceof HTMLElement&&c.contains(v);e2(),X3(),J1(),t3=!0;try{k7(t,s,p),a.layout!==void 0&&(F=a.layout),a.maxRows!==void 0&&(K=a.maxRows??void 0),a.collapsible!==void 0&&Y7(a.collapsible)}finally{t3=!1}a0(!p),p&&X2(p),w&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:g3()??$??T1().at(-1)?.button)?.focus({preventScroll:!0})}function k7(t,a,s){let i=new Set(g().filter(P=>P!==$&&!Q1(P)));for(let P of i)S0(P);let v=_().slice(1),p=t.ownerDocument!==document||!t.isConnected,w=P=>a?.(P)??A8(P),k=(P,Q)=>V8(P,Q,w,X);function D(P,Q,s1){if(P!==Q){for(let{name:t1}of[...P.attributes])!s1.has(t1)&&!Q.hasAttribute(t1)&&P.removeAttribute(t1);for(let{name:t1,value:i1}of Q.attributes)!s1.has(t1)&&P.getAttribute(t1)!==i1&&P.setAttribute(t1,i1)}}let O=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],C="lg-navbar__glass--busy",X=(P,Q)=>{let s1=P.cloneNode(!0);if(s1.style.removeProperty("order"),s1.removeAttribute("data-lg-navbar-run"),s1.getAttribute("style")===""&&s1.removeAttribute("style"),P instanceof HTMLButtonElement||P instanceof HTMLAnchorElement){Y.has(P)&&s1.removeAttribute("aria-label");for(let t1 of s1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))t1.remove()}if(P.hasAttribute("data-navbar-section")){s1.classList.remove(C),!s1.className&&!Q.hasAttribute("class")&&s1.removeAttribute("class");for(let t1 of O)Q.style.getPropertyValue(t1)||s1.style.removeProperty(t1);return s1.getAttribute("style")||s1.removeAttribute("style"),s1.cloneNode(!1).isEqualNode(Q.cloneNode(!1))}return s1.isEqualNode(Q)};function N(P){let Q=k(i,P);if(!Q){let u1=p?P:P.cloneNode(!0);return u1.getAttribute("data-navbar-hidden")==="false"&&(u1.hidden=!1),u1}i.delete(Q),o0(Q),Y.delete(Q)&&Q.removeAttribute("aria-label");let s1=S.entries.get(Q),t1=new Set(["data-lg-navbar-run"]);s1&&t1.add("aria-describedby"),G.has(Q)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(u1=>t1.add(u1));let i1=P.getAttribute("data-navbar-hidden");(P.hidden||i1==="false")&&$2.delete(Q),$2.has(Q)&&t1.add("hidden"),D(Q,P,t1),i1==="false"&&(Q.hidden=!1);let O1=Array.from(Q.childNodes).filter(u1=>u1!==s1?.badge&&u1!==s1?.text);if(O1.length!==P.childNodes.length||O1.some((u1,e0)=>!u1.isEqualNode(P.childNodes[e0]))){for(let u1 of O1)u1.parentNode?.removeChild(u1);Q.prepend(...Array.from(P.childNodes,u1=>u1.cloneNode(!0)))}return P0.delete(Q),Q}for(let P of t.querySelectorAll(`${x2}, ${_4}`)){if(!P.hasAttribute("data-navbar-section")){c.append(N(P));continue}let Q=k(v,P),s1=Q??(p?P:P.cloneNode(!1));if(Q){v.splice(v.indexOf(Q),1),o0(Q);let i1=Q.classList.contains(C),O1=O.map(u1=>[u1,Q.style.getPropertyValue(u1)]);D(Q,P,new Set),i1&&Q.classList.add(C);for(let[u1,e0]of O1)e0&&!Q.style.getPropertyValue(u1)&&Q.style.setProperty(u1,e0)}let t1=s1===P?null:s1.querySelector(":scope > [data-navbar-generated]");for(let i1 of Y1(P)){let O1=N(i1);s1!==P?s1.insertBefore(O1,t1):O1!==i1&&i1.replaceWith(O1)}c.append(s1)}for(let P of i){s4(P,s?.get(P)),G.get(P)?.destroy();let Q=S.entries.get(P);Q&&(Q.badge.remove(),Q.text.remove(),Q.describedBy===null?P.removeAttribute("aria-describedby"):P.setAttribute("aria-describedby",Q.describedBy),S.forget(P)),Y.delete(P)&&P.removeAttribute("aria-label"),o0(P),P.remove(),F1.delete(P),z0.get(P)?.stop(),z0.delete(P),C0.get(P)?.stop(),C0.delete(P)}v.forEach(P=>{o0(P),P.remove()})}let i2=!1;function m1(t=!1){if(t3||h.aborted||i2)return;let a=H7()&&!f1.moving?Q2():void 0;a0(a?!1:t),a&&X2(a)}function a0(t){if(!(h.aborted||i2)){i2=!0;try{Z7(t)}finally{i2=!1}}}function Z7(t){B&&!W.moving&&!H.moving&&!u?.dragging&&J1();let a=j();c.classList.toggle("lg-navbar--enabled",a),n7();let s=_().slice(1);c.classList.toggle("lg-navbar--sectioned",s.length>0),V&&c.classList.contains("lg-navbar--compacting")||z7(),x7(s.length>0);let i=c.classList.contains("lg-navbar--split"),v=s.length?s:i?_1.filter(O=>O.parentElement===c):[c],p=q2();if(p&&(p.host.classList.contains("lg-navbar__overflow--individual")&&Y2(Y1(p.host).map(O=>[O]),p.host,0),p.host.classList.contains("lg-navbar__overflow--shared")?v.push(p.host):p.host.classList.contains("lg-navbar__overflow--individual")&&v.push(..._1.filter(O=>O.parentElement===p.host))),b?.sync(a?v:[]),I7(),c.classList.toggle("lg-navbar--free",l4()),x.update(),b4())return;let w=g3();if(!w){r.hidden=!0,W.stop(),H.stop(),J1();return}k0(w,void 0,!t&&a);let{start:k}=g0(w),D=D0&&performance.now()-D0.at<600?D0.value:void 0;D0=void 0,t||!a?(u?.dragging||J1(),W.set(k)):((Math.abs(W.value-k)>.5||W.moving||H.moving)&&g1(),(Math.abs(W.target-k)>.05||!W.moving&&Math.abs(W.value-k)>.05||D!==void 0)&&W.to(k,D))}function l4(){return z()||A?!1:c.classList.contains("lg-navbar--multirow")||T1().some(({button:t})=>!t.hidden)||G.size>0}function R0(t){let a=t.target instanceof Element?t.target.closest("button, a[href]"):null;return a&&g().includes(a)&&v1(a)?a:null}function d0(t){let a=c.getBoundingClientRect();return{x:t.clientX-a.left-c.clientLeft,y:t.clientY-a.top-c.clientTop}}function h4(t){let a=d0(t);return z()?a.y:a.x}function o2(t){return t.parentElement?Y1(t.parentElement):[]}function i4(t){if(t.length===0)return;let a=t[0].parentElement,s=o2(t[0]).filter(p=>!Q1(p));if(!a||t.length!==s.length||new Set(t).size!==t.length||t.some(p=>!s.includes(p)||!g().includes(p)))throw new Error("Pass every button in one navbar section exactly once.");let i=document.activeElement;s.map(p=>{let w=document.createComment("navbar reorder");return p.before(w),w}).forEach((p,w)=>p.replaceWith(t[w])),(i instanceof HTMLButtonElement||i instanceof HTMLAnchorElement)&&t.includes(i)&&i.focus({preventScroll:!0}),e.onReorder?.([...t],a),m1(!0)}function o4(t,a){if(t===a)return;let s=o2(t).filter(v=>!Q1(v)),i=s.indexOf(a);i<0||(s.splice(s.indexOf(t),1),s.splice(i,0,t),i4(s))}let z0=new Map;function F7(t){let a=z0.get(t);return a||(a=N1(0,s=>{Math.abs(s)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",s.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),z0.set(t,a)),a}function r2(){for(let t of z0.values())t.to(0)}let n2=new Map;function S7(t){if(!F0("tap"))return;let a=t.querySelector("[data-navbar-icon]");if(!a)return;let s=n2.get(a);s||(s=N1(0,i=>{Math.abs(i)<.001?a.style.removeProperty("--_lg-bounce"):a.style.setProperty("--_lg-bounce",i.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),n2.set(a,s)),s.set(1),s.to(0)}function c3(t){t.getAttribute("aria-current")!=="page"&&S7(t);for(let a of c.querySelectorAll('[aria-current="page"]'))a.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function E7(t){e.autoSelect!==!1&&c3(t),e.onSelect?.(t)}function r4(t,{keyboard:a=!1,swipe:s=!1,keepOpen:i=!1}={}){if(t===$){f4();return}let v=k1(t);if(v?.button===t){!i&&v.popover.open?v.popover.hide({reason:"trigger"}):U2(v,a);return}let p=X1.state;if(p?.back&&t===p.back){let{onBack:D}=p;X1.hide(a),D?.();return}let w=G.get(t);if(w){i?w.show():w.toggle({focus:a});return}let k=v?.host.contains(t);C3(t)?e.onAction?.(t):s&&t instanceof HTMLAnchorElement?t.click():E7(t),k&&v?.popover.hide({reason:"selection",restoreFocus:a})}function n4(t,a){let s=t.map(({start:i,size:v})=>i+v/2);if(a<=s[0])return t[0].size;for(let i=1;i<t.length;i++)if(a<=s[i]){let v=(a-s[i-1])/(s[i]-s[i-1]||1);return t[i-1].size+(t[i].size-t[i-1].size)*v}return t[t.length-1].size}function B7(t){if(t.length<2)return 0;let a=t[0],s=t[t.length-1],i=(s.time-a.time)/1e3;return i>0?(s.position-a.position)/i:0}function G0(){return u?.draggedItem?o2(u.draggedItem).filter(t=>v1(t)&&!Q1(t)):g().filter(t=>v1(t)&&(x3(t)||t===$))}function m4(t,a){return t.reduce((s,i)=>{let{start:v,size:p}=g0(i);if(!s)return i;let w=g0(s);return Math.abs(v+p/2-a)<Math.abs(w.start+w.size/2-a)?i:s},void 0)}function v4(t,a){let s,i=1/0;for(let v of t){let p=Z1(v),w=Math.max(p.left-a.x,0,a.x-p.left-p.width),k=Math.max(p.top-a.y,0,a.y-p.top-p.height),D=w*w+k*k*1.4;D<i&&(s=v,i=D)}return s}let D7=(t,a)=>{let s=Z1(t);return z()?a.y>=s.top&&a.y<=s.top+s.height:a.x>=s.left&&a.x<=s.left+s.width},b0=(t,a,s)=>{let i=Z1(t);return a.x>=i.left-s&&a.x<=i.left+i.width+s&&a.y>=i.top-s&&a.y<=i.top+i.height+s};function q7(t){let a=t.getAttribute("data-navbar-item-swipe");if(a===null)return[];let s=a.split(/\s+/).filter(Boolean);return s.length?Z8.filter(i=>s.includes(i)):z()?["left","right"]:["up","down"]}function a3(t,a,s){let{distance:i,ratio:v,duration:p,delay:w}={...k8,...e.itemSwipe},k=t.clientX-a.x,D=t.clientY-a.y,O=s.axis??(Math.abs(k)>Math.abs(D)?"x":"y"),[C,X]=O==="x"?[k,D]:[D,k],N=O==="x"?C<0?"left":"right":C<0?"up":"down",P=s.movedAt??s.pressedAt,Q=P-s.pressedAt>=w&&(p<=0||performance.now()-P<=p)&&Math.abs(C)>=i&&Math.abs(C)>=Math.abs(X)*v&&s.directions.includes(N),s1=Math.abs(C);return{direction:N,distance:s1,progress:Math.min(1,s1/(i||1)),ready:Q}}let I1;function P7(t,a){if(!e.itemSwipe?.indicator)return;if(!a){I1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}I1||(I1=document.createElement("span"),I1.className="lg-navbar__swipe-hint",I1.setAttribute("aria-hidden","true"),c.append(I1));let s=Z1(t),i=6,v={up:{x:s.left+s.width/2,y:s.top-i},down:{x:s.left+s.width/2,y:s.top+s.height+i},left:{x:s.left-i,y:s.top+s.height/2},right:{x:s.left+s.width+i,y:s.top+s.height/2}}[a.direction],p=10+22*a.progress;I1.style.setProperty("--_lg-hint-x",`${v.x}px`),I1.style.setProperty("--_lg-hint-y",`${v.y}px`),I1.style.setProperty("--_lg-hint-length",`${p}px`),I1.style.setProperty("--_lg-hint-angle",`${S8[a.direction]}deg`),I1.classList.add("lg-navbar__swipe-hint--on"),I1.classList.toggle("lg-navbar__swipe-hint--ready",a.ready)}function e3(t,a){P7(t,a),e.onItemSwipeProgress?.(t,a)}function s3(t,a=!1){if(!u||u.id!==t.pointerId)return;let{dragging:s,draggedItem:i,free:v,openedOverflow:p,collapseBeforePreview:w,swipe:k,origin:D}=u;if(k?.active){u=void 0,c.classList.remove("lg-navbar--pressed"),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),M=performance.now();let N=a?void 0:a3(t,D,k);N?.ready&&e.onItemSwipe?.(k.item,N.direction),e3(k.item,null);return}let O=d0(t),C=s&&!a?v?l3(G0(),O):m4(G0(),h4(t)):void 0;C&&(Q1(C)||C===$)&&!b0(C,O,4)&&(C=void 0),C&&k1(C)?.host.contains(C)&&!b0(C,O,4)&&(C=void 0),u=void 0,s&&(D0={value:B7(y0),at:performance.now()}),y0=[],c.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),w3=!1,g().forEach(N=>N.classList.remove("lg-navbar__preview")),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),s&&(L=!0);let X=w!==void 0&&C!==void 0&&(C===$||w&&f0(C)&&b0(C,O,4));w!==void 0&&(X?K7(H1):(u2(w),C&&f0(C)&&w&&(C=void 0))),C&&!(X&&C===$)&&(i?o4(i,C):r4(C,{swipe:!0,keepOpen:p?.button===C})),p&&C!==p.button&&!(C&&p.host.contains(C))&&p.popover.hide({reason:"selection"}),m1(),f!==void 0&&p3(f)}c.addEventListener("dragstart",t=>{j()&&R0(t)&&t.preventDefault()},{signal:h}),c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;L=!1,M=-1/0;let a=R0(t);if(!a||!j())return;let s=A||x3(a)&&!W2(),i=A?[]:q7(a);!s&&!i.length||(u={id:t.pointerId,start:z()?t.clientY:t.clientX,crossStart:z()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:l4(),dragging:!1,draggedItem:A?a:null,lens:s,...i.length?{swipe:{item:a,directions:i,active:!1,pressedAt:performance.now()}}:{}},s&&c.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!u||u.id!==t.pointerId)return;let{swipe:a}=u;if(a&&!u.dragging){if(a.active){e3(a.item,a3(t,u.origin,a));return}let X=Math.abs(t.clientX-u.origin.x),N=Math.abs(t.clientY-u.origin.y),P=X>N?"x":"y";if(Math.max(X,N)>=6&&a.directions.some(Q=>F8(Q)===P)){a.active=!0,a.axis=P,a.movedAt=performance.now();try{c.setPointerCapture(t.pointerId)}catch{}c.classList.remove("lg-navbar--pressed"),r2(),e3(a.item,a3(t,u.origin,a));return}}if(!u.lens)return;let s=G0(),i=s.some(Q1);if(s.length<2&&!i)return;if(!u.dragging){if(u.free){if(Math.hypot(t.clientX-u.origin.x,t.clientY-u.origin.y)<6)return}else{let X=Math.abs((z()?t.clientY:t.clientX)-u.start),N=Math.abs((z()?t.clientX:t.clientY)-u.crossStart);if(X<6||X<N)return}u.dragging=!0;try{c.setPointerCapture(t.pointerId)}catch{}g1(),r2(),c.classList.add("lg-navbar--dragging")}if(w3)return;if(u.free)return _7(t,s);let v=h4(t),p=m4(s,v);if(!p)return;y0=[...y0.filter(X=>t.timeStamp-X.time<100),{position:v,time:t.timeStamp}],s=s.filter(X=>!k1(X)?.host.contains(X));let w=s.map(g0).sort((X,N)=>X.start-N.start),k=n4(w,v),D=v-k/2,O=w[0].start,C=w[w.length-1].start+w[w.length-1].size-k;k0(p,k),W.set(q4(D,O,C,k)),g().forEach(X=>X.classList.toggle("lg-navbar__preview",X===p))},{passive:!0,signal:h});function l3(t,a){let s=q2();if(s&&!b0(s.host,a,12)){let i=t.filter(v=>!s.host.contains(v));if(i.length)return v4(i,a)}return v4(t,a)}function T7(t){if(!$)return!1;let a=Z1($);return N0().some(s=>{if(!$1(s)||!s.getClientRects().length)return!1;let i=Z1(s);return b0(s,t,12)?!0:i.top<a.top&&t.y>=i.top&&t.y<=a.top+a.height/3&&t.x>=Math.min(i.left,a.left)-12&&t.x<=Math.max(i.left+i.width,a.left+a.width)+12})}function _7(t,a){if(!u)return;let s=d0(t),i=l3(a,s);if(!i)return;let v=$&&i===$&&b0($,s,4);if(v&&u.collapseBeforePreview===void 0)u.collapseBeforePreview=H1,u2(!H1),a=G0(),s=d0(t);else if(!v&&u.collapseBeforePreview!==void 0&&!(u.collapseBeforePreview&&T7(s))){let i1=u.collapseBeforePreview;if(delete u.collapseBeforePreview,u2(i1),a=G0(),s=d0(t),i=l3(a,s),!i)return}let p=k1(i),w=p?.button===i&&D7(i,s),k=u.openedOverflow,D=k?.host.contains(i)&&b0(k.host,s,12);w&&!p.popover.open?(U2(p),p.popover.open&&(u.openedOverflow=p),J3()):k?.popover.open&&!w&&!D&&(k.popover.hide({reason:"selection"}),J3()),y0=[...y0.filter(t1=>t.timeStamp-t1.time<100),{position:s.x,time:t.timeStamp}],g().forEach(t1=>t1.classList.toggle("lg-navbar__preview",t1===i));let O=D2(i);if(c.classList.toggle("lg-navbar--lens-away",O),O)return;let C=Z1(i),N=a.filter(t1=>k1(t1)?.host.contains(t1)!==p?.host.contains(i)?!1:Math.abs(Z1(t1).top-C.top)<4).map(t1=>({start:Z1(t1).left,size:Z1(t1).width})).sort((t1,i1)=>t1.start-i1.start),P=n4(N,s.x),Q=N[0].start,s1=N[N.length-1].start+N[N.length-1].size-P;k0(i,P),W.set(q4(s.x-P/2,Q,s1,P))}c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!F0("tap"))return;let a=R0(t);a&&F7(a).to(1)},{signal:h}),window.addEventListener("pointerup",r2,{signal:h}),window.addEventListener("pointercancel",r2,{signal:h}),window.addEventListener("pointerup",t=>s3(t),{signal:h}),window.addEventListener("pointercancel",t=>s3(t,!0),{signal:h}),c.addEventListener("lostpointercapture",t=>{t.target===c&&s3(t,!0)},{signal:h}),c.addEventListener("click",t=>{t.detail===0||performance.now()-M>1e3||(M=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),c.addEventListener("click",t=>{if(L&&t.detail>0){L=!1,t.stopPropagation();return}let a=R0(t);!a||A||(r4(a,{keyboard:t.detail===0}),m1())},{signal:h}),c.addEventListener("focusin",t=>{if(!W2()||!(t.target instanceof HTMLElement))return;let a=t.target.getBoundingClientRect(),s=c.getBoundingClientRect();z()?c.scrollTop+=Math.min(0,a.top-s.top)+Math.max(0,a.bottom-s.bottom):c.scrollLeft+=Math.min(0,a.left-s.left)+Math.max(0,a.right-s.right)},{signal:h}),m8(c,h,o,e,{vertical:z,buttonAt:R0,reorderPeers:t=>o2(t).filter(a=>v1(a)&&!Q1(a)),moveTo:o4});function g4(t){Z=t,t?c.dataset.lgNavbarPosition=t:delete c.dataset.lgNavbarPosition,c.classList.toggle("lg-navbar--vertical",z()),m1(!0)}let h0=!1,E0="natural";function I7(){c.classList.toggle("lg-navbar--equal",h0),c.classList.toggle("lg-navbar--equal-truncate",h0&&E0==="truncate"),c.classList.toggle("lg-navbar--equal-grow",h0&&E0==="grow"),h0&&E0==="natural"&&!c.classList.contains("lg-navbar--multirow")&&g().some(t=>v1(t)&&!k1(t)?.host.contains(t)&&!R7(t))&&c.classList.remove("lg-navbar--equal")}function R7(t){let a=getComputedStyle(t),s=t.getBoundingClientRect().width-parseFloat(a.paddingLeft)-parseFloat(a.paddingRight);return[...t.children].every(i=>i.classList.contains("lg-navbar__badge")||i.classList.contains("lg-navbar__sr")||i.getBoundingClientRect().width<=s+1)}function G7(t,a=E0){h0=t,E0=a,m1(!0)}function j7(t){c.classList.toggle("lg-navbar--no-labels",!t),m1(!0)}function u4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?c.style.removeProperty("--lg-nav-background"):c.style.setProperty("--lg-nav-background",t)}function p4({style:t,accent:a,background:s,radius:i,blur:v,pressScale:p,dragScale:w}={}){function k(C){if(C===void 0)return;let X=typeof C=="number"?[C]:C;if(X.some(N=>!Number.isFinite(N)||N<=0))throw new RangeError("Lens scales must be positive finite numbers.");return X.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");let D=k(p),O=k(w);t?r.dataset.navbarLens=t:delete r.dataset.navbarLens;for(let[C,X]of[["--lg-nav-lens-accent",a],["--lg-nav-lens-background",s],["--lg-nav-lens-radius",i],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",D],["--lg-nav-lens-drag-scale",O]])X===void 0?r.style.removeProperty(C):r.style.setProperty(C,X)}let h3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},X1=r8(c,h3,{items:g,closePopovers:()=>{e2();for(let t of G.values())t.hide()},markCurrent:c3,sync:()=>m1(!0),lastMore:()=>T1().at(-1)?.button}),N7=new Map(Object.values(h3).map(t=>[t,{value:c.style.getPropertyValue(t),priority:c.style.getPropertyPriority(t)}]));function i3(t={}){for(let[a,s]of Object.entries(h3)){let i=t[a];if(i)c.style.setProperty(s,i);else{let v=N7.get(s);v?.value?c.style.setProperty(s,v.value,v.priority):c.style.removeProperty(s)}}d4()}function d4(){B&&(J1(),g1(),G1())}let r1=e.collapsible===!0?{}:e.collapsible||void 0,H1=r1?.initial==="collapsed",w0=H1,j0=!1,o3=!1,m2,r3=N1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{o3=!1,m1()}}),v2=[],$,n3,i0=new Map,z4=0,m3=!1,f1=N1(H1?0:1,()=>{m3||(M0(),c.classList.contains("lg-navbar--split")&&w4(v2,j2(c).pad/2),b4()||H4(!0))},{response:.4,dampingRatio:1,...r1?.spring,precision:.001,onRest:g2});function g2(){if(o1=x1(),e1=void 0,m2&&u?.collapseBeforePreview===void 0){let{value:t}=m2;m2=void 0,L4(t)}else a0(q.matches);u?.collapseBeforePreview!==void 0||!j0||(j0=!1,e.onCollapseEnd?.(w0))}let v3=[];function O7(){let t=l2().filter(a=>a.getAttribute("aria-current")==="page");return e.warnOnMultipleCurrent&&t.length>1&&(t.length!==v3.length||t.some((a,s)=>a!==v3[s]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',c),v3=t,t.reduce((a,s)=>!a||F==="rows"&&q0(s)>q0(a)?s:a,void 0)}function g3(){let t=O7(),a=k1(t);for(let{button:p}of T1())p.toggleAttribute("data-navbar-overflow-current",a?.button===p);let s=q2();if(s&&v1(s.button))return s.button;let i=$ instanceof HTMLButtonElement||$ instanceof HTMLAnchorElement?$:void 0;if(o3&&i&&c.contains(i)&&v1(i))return i;if(t&&f0(t)&&(H1||!v1(a?.button??t))){let p=a?.button??t;return!H1&&f1.value>.35&&p.getClientRects().length&&!p.hidden?p:l2().find(w=>w.hasAttribute("data-navbar-collapsed-current")&&!f0(w)&&v1(w)&&!F1.has(w))??(i&&c.contains(i)&&v1(i)?i:void 0)??(a&&v1(a.button)?a.button:void 0)??E().find(w=>!f0(w)&&!F1.has(w))}let v=a?.button??t;return v&&v1(v)?v:void 0}function b4(){if(!u?.dragging||u.collapseBeforePreview===void 0)return!1;let t=g().find(a=>a.classList.contains("lg-navbar__preview")&&v1(a));if(t&&!k1(t)?.host.contains(t)&&(k0(t,R),t===$)){let{start:a,size:s}=g0(t);W.set(a+(s-R)/2)}return!0}function w4(t,a){if(Y2(t.map(v=>v.map(({element:p})=>p)),c,a),!r1)return;let s=_1.filter(v=>v.parentElement===c),i=O0();t.forEach((v,p)=>{let w=v.every(({element:k,row:D})=>$1(k,D,i));s[p]?.style.setProperty("opacity",w?String(f1.value):"1")})}function N0(){let t=[...F1.keys()].filter(a=>F1.get(a)===c);return[...c.querySelectorAll(x2),...Y1(c),...t].filter(a=>a!==$&&!Q1(a))}function O0(){return Math.max(1,...N0().map(t=>c0(t)??1))}function $1(t,a=c0(t)??1,s=O0()){return!!(r1&&T0()&&F==="rows"&&t!==$&&(!Q1(t)||I?.perRow===!0)&&!t.contains($??null)&&(r1.rows?.includes(a)??a<s))}function W7(){if(!r1||!$?.hasAttribute("data-navbar-generated"))return;let t=O0(),a=[...c.querySelectorAll(x2)].reverse().find(i=>!i.hidden&&(c0(i)??1)===t)??c,s=T1().find(({button:i})=>i.parentElement===a)?.button??null;($.parentElement!==a||a!==c&&$.nextElementSibling!==s)&&a.insertBefore($,s),a===c?$.dataset.navbarRow=String(t):delete $.dataset.navbarRow,$.hidden=!T0()||F!=="rows"||!N0().some(i=>$1(i,c0(i)??1,t))}function o0(t){let a=i0.get(t);a&&(t.inert=a.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),i0.delete(t))}function M0(t=!1){let a=Math.min(1,Math.max(0,f1.value)),s=a>0&&a<1,i=!!(r1&&T0()&&F==="rows"&&!X1.state),v=O0(),p=i?[...N0(),...T1().filter(({button:C})=>C.parentElement===c&&!C.hidden).map(({button:C})=>C)].filter(C=>!k1(C)?.host.contains(C)&&$1(C,c0(C)??1,v)):[];for(let C of i0.keys())(!p.includes(C)||!s&&!H1&&a===1)&&o0(C);if(!i){c.classList.remove("lg-navbar--collapsing");return}s&&!c.classList.contains("lg-navbar--collapsing")&&(z4=P1(getComputedStyle(c).rowGap)*2),c.classList.toggle("lg-navbar--collapsing",s),c.style.setProperty("--_lg-collapse-progress",String(a));let w=a>0&&p.some(C=>t||!C.style.getPropertyValue("--_lg-collapse-height")),k=r1?.anchor,D=typeof k=="string"?c.querySelector(k):k,O=w?(D??$)?.getBoundingClientRect():void 0;for(let C of p)if(!(!H1&&a===1)){if(i0.has(C)||i0.set(C,{inert:C.inert}),(t||!C.style.getPropertyValue("--_lg-collapse-height"))&&a>0){C.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let X=getComputedStyle(C),N=C.getBoundingClientRect();if(C.style.setProperty("--_lg-collapse-height",`${N.height}px`),C.style.removeProperty("--_lg-collapse-x"),C.style.removeProperty("--_lg-collapse-y"),O){C.style.setProperty("--_lg-collapse-x",`${O.left+(O.width-N.width)/2-N.left}px`);let P=Math.sign(O.top-N.top)*Math.min(20,Math.abs(O.top-N.top));C.style.setProperty("--_lg-collapse-y",`${P}px`)}C.style.setProperty("--_lg-collapse-padding",X.paddingTop)}C.inert=!0,C.classList.toggle("lg-navbar__collapse-hidden",a===0),C.classList.toggle("lg-navbar__collapse-unit",s)}Z0.forEach((C,X)=>{let P=[v2[X],v2[X+1]].some(Q=>Q?.every(({element:s1,row:t1})=>$1(s1,t1,v)));s?C.style.height=`${z4*(P?a:1)}px`:C.style.removeProperty("height")})}function f0(t){let a=F1.get(t)??t.closest("[data-navbar-section]");return $1(a&&a!==c?a:t)}function M4(t){if(!r1||h.aborted)return;u&&delete u.collapseBeforePreview;let a=w0!==t;a&&(j0=!0),w0=t,u2(t),a&&e.onCollapse?.(t),f1.moving||g2()}function K7(t){w0!==t&&(j0=!0,w0=t,e.onCollapse?.(t)),f1.moving||g2()}function f4(){!q.matches&&j()&&(o3=!0,r3.set(0),r3.to(1)),M4(!H1),m1()}function u2(t){if(!(!r1||t===H1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let a=document.activeElement,s=g().find(v=>v===a||v.contains(a)),i=s&&(F1.get(s)??s.closest("[data-navbar-section]")??s);i&&$1(i)&&($??E().find(v=>!$1(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(H1=t,e2(),p2(),q.matches||!j()||F!=="rows"||z())f1.set(t?0:1),a0(!0);else{if(e1??=C1(),!t&&f1.value===0){for(let a of i0.keys())o0(a);m3=!0,f1.set(1e-4),m3=!1,a0(!1),M0(!0)}else f1.moving||M0(!0);f1.to(t?0:1)}}}function p2(){if(!$||!r1||($.setAttribute("aria-expanded",String(!H1)),!$.classList.contains("lg-navbar__collapse-toggle")))return;let t=H1?r1.showLabel??"Show":r1.hideLabel??"Hide";$.setAttribute("aria-label",t);let a=$.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");a&&(a.textContent=t);let s=$.querySelector(".lg-navbar__collapse-sizing");s&&(s.dataset.label=H1?r1.hideLabel??"Hide":r1.showLabel??"Show")}function C4(){if(!(!r1||r1.toggle===!1)){if(r1.toggle instanceof HTMLElement){$=r1.toggle;let t=$,a=new AbortController,s=["data-navbar-action","data-navbar-overflow","aria-expanded"],i=s.map(v=>t.getAttribute(v));n3=()=>{a.abort(),s.forEach((v,p)=>{let w=i[p];w===null?t.removeAttribute(v):t.setAttribute(v,w)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),f4()},{signal:a.signal})}else{let t=document.createElement("button");$=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let a=y3("M6 9l6 6 6-6");a.setAttribute("data-navbar-icon",""),a.setAttribute("aria-hidden","true");let s=document.createElement("span");s.setAttribute("data-navbar-label","");let i=s.cloneNode();i.className="lg-navbar__collapse-sizing",i.setAttribute("aria-hidden","true"),t.append(a,s,i)}$.setAttribute("data-navbar-action",""),$.setAttribute("data-navbar-overflow","never"),p2()}}function x4(){$?.hasAttribute("data-navbar-generated")&&$.remove(),n3?.(),n3=void 0,$=void 0}function Y7(t){let a=r1;r1=t===!0?{}:t||void 0,(!a||!r1||(a.toggle??"auto")!==(r1.toggle??"auto"))&&(x4(),C4());let s=r1?a?w0:r1.initial==="collapsed":!1;(!r1||!a)&&(H1=w0=s,j0=!1,f1.set(s?0:1)),p2(),M0(!0)}function L4(t){let a=P4(t);(a?.style!==I?.style||a?.surface!==I?.surface||a?.trigger!==I?.trigger||a?.label!==I?.label||a?.icon!==I?.icon||a?.moreLabel!==I?.moreLabel||a?.boundary!==I?.boundary)&&_2(),I=a,m1(!1)}let d2,z2=new Set,B0=N1(0,t=>{c.style.setProperty("--_lg-compact",t.toFixed(4)),H4()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>u3(t>.5)});function H4(t=!1){let a=g3();if(u?.dragging)return;if(!a?.getClientRects().length){r.hidden=!0;return}k0(a,void 0,t&&!q.matches);let s=g0(a).start;t&&!q.matches?Math.abs(s-W.target)>.05&&(g1(),W.to(s)):(W.set(s),J1())}function u3(t){c.classList.toggle("lg-navbar--compact",t),c.classList.remove("lg-navbar--compacting"),c.style.removeProperty("--_lg-compact");for(let a of z2)a.style.removeProperty("--_lg-label-w"),a.style.removeProperty("--_lg-label-h");z2.clear(),m1(!0),f1.moving&&M0(!0)}function p3(t){if(u?.dragging){f=t;return}if(f=void 0,t!==V){if(V=t,e.onCompactChange?.(t),q.matches||!j()){B0.set(t?1:0),u3(t);return}c.classList.contains("lg-navbar--compacting")||(B0.set(t?0:1),c.style.setProperty("--_lg-compact",t?"0":"1")),c.classList.add("lg-navbar--compacting"),c.classList.remove("lg-navbar--compact");for(let a of c.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))z2.add(a),a.style.setProperty("--_lg-label-w",`${a.scrollWidth+1}px`),a.style.setProperty("--_lg-label-h",`${a.scrollHeight}px`);B0.to(t?1:0),t||m1(!0)}}function A4(t){d2?.(),d2=void 0,c.classList.toggle("lg-navbar--compactable",!!t),t&&(d2=Z3(t===!0?{}:t,p3))}let r0,C0=new Map,V4,W0=0;function U7(t){let a=C0.get(t);return a||(a=N1(0,s=>{s<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",s.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),C0.set(t,a)),a}function y4(){if(W0=0,!r0)return;let t=V4,a=r0.range;for(let s of g()){let i=0,v=D2(s);if(t&&v1(s)&&!v){let w=Z1(s),k=t.x-(w.left+w.width/2),D=t.y-(w.top+w.height/2),O=z()?Math.abs(D):Math.abs(k),C=Math.max(0,z()?Math.abs(k)-w.width/2:Math.abs(D)-w.height/2),X=Math.hypot(O,C*1.5),N=!!u?.dragging&&C>0;i=X<a&&!N?(1+Math.cos(Math.PI*X/a))/2:0}let p=C0.get(s);(i>0||p&&p.target!==0)&&U7(s).to(i)}}function K0(t){if(!(!r0||q.matches)){if(V4=t,!t){y4();return}W0||(W0=o.frame(y4))}}function d3(){cancelAnimationFrame(W0),W0=0;for(let[t,a]of C0)a.stop(),t.style.removeProperty("--_lg-magnify");C0.clear()}function k4(t){let a=t===!0?{}:t||void 0;r0=a?{scale:a.scale??1.4,lift:a.lift??10,range:a.range??110}:void 0,c.classList.toggle("lg-navbar--magnify",!!r0),r0?(c.style.setProperty("--_lg-magnify-scale",String(r0.scale)),c.style.setProperty("--_lg-magnify-lift",`${r0.lift}px`)):(c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),d3())}c.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!u&&K0(d0(t))},{signal:h,passive:!0}),c.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!u&&K0(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!u||u.id!==t.pointerId)return;let a=d0(t);if(u.dragging&&!r.hidden&&!c.classList.contains("lg-navbar--lens-away")){let s=Z1(r);z()?a.x=s.left+s.width/2:a.y=s.top+s.height/2}K0(a)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&K0(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>K0(void 0),{signal:h}),q.addEventListener("change",()=>{if(q.matches){d3(),f1.moving&&(f1.set(H1?0:1),g2()),B0.moving&&(B0.stop(),u3(V)),(W.moving||H.moving)&&a0(!0);for(let t of l0.keys())S0(t);for(let t of _0.keys())I0(t)}},{signal:h});let Z4=!1,z3=0,b2,F4=o.observe(new ResizeObserver(()=>{h.aborted||z3||(z3=o.frame(()=>{z3=0,!u?.dragging&&!f1.moving&&!c.classList.contains("lg-navbar--compacting")&&(Z4?m1(!0):a0(!0)),Z4=!0;let{width:t,height:a}=c.getBoundingClientRect();(!b2||b2.width!==t||b2.height!==a)&&(b2={width:t,height:a},e.onResize?.({width:t,height:a}))}))}));F4.observe(c),c.parentElement&&F4.observe(c.parentElement);let b3=0;addEventListener("resize",()=>{b3||(b3=o.frame(()=>{b3=0,(h0||I||F!=="row")&&!u?.dragging&&m1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>m1(!0),{signal:h}),h0=e.equalWidth??!1,E0=e.equalWidthOverflow??"natural",V=e.compact??!1,c.classList.toggle("lg-navbar--compact",V),c.classList.toggle("lg-navbar--no-labels",!(e.labels??!0)),u4(e.background),x.setTransparency(e.transparency),i3(e.colors);let w3=!1,M3;function J7(t){t!==M3&&(M3?.classList.remove("lg-navbar__preview"),M3=t,t?(c.classList.add("lg-navbar--dragging"),g1(),k0(t),W.to(g0(t).start),t.classList.add("lg-navbar__preview")):(c.classList.remove("lg-navbar--dragging"),J1(),m1()))}function Q7(t){if(w3=t,c.classList.toggle("lg-navbar--lens-away",t),t){for(let a of g())a.classList.remove("lg-navbar__preview");J1()}else u?.dragging&&g1()}let S4=e.hoverNavigation&&n8(c,e.hoverNavigation===!0?{}:e.hoverNavigation,t=>{let a=t?.closest("button, a[href]");return a&&g().includes(a)&&v1(a)&&!C3(a)&&x3(a)&&!a.closest("[data-navbar-no-hover]")?a:void 0},()=>j()&&!A,h,{handoff:J7,away:Q7});p4(e.lens),x.setContrast(e.contrast),A4(e.scrollCompact),k4(e.magnify),e4(e.animations);let E4=H1;return E4&&(H1=!1,f1.set(1)),C4(),g4(Z),E4&&(H1=!0,p2(),f1.set(0),a0(!0)),a4=!0,{sync:()=>m1(),setPosition:g4,setLabels:j7,setEqualWidth:G7,setBackground:u4,setTransparency:x.setTransparency,refreshRefraction:()=>b?.refreshSources(),setColors:i3,refreshColors:d4,setLens:p4,setCollapsed:M4,get collapsed(){return u?.collapseBeforePreview??H1},setItemHidden:V7,update:y7,setItemVisibility(t,{icon:a,label:s}){if(!g().includes(t))throw new Error("The button does not belong to this navbar.");a!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!a),s!==void 0&&t.toggleAttribute("data-navbar-hide-label",!s),m1(!0)},setReorderMode(t){A=!!(e.reorderable&&t),c.classList.toggle("lg-navbar--reordering",A),m1(!0)},reorder:i4,select(t){if(!g().includes(t))throw new Error("The button does not belong to this navbar.");c3(t),m1()},setLayout(t,a){F=t,K=a,m1(!0)},setOverflow(t){f1.moving?m2={value:t}:L4(t)},get overflowItems(){return[...s2]},openOverflow:L7,closeOverflow(){e2()},setBadge(t,a){if(!g().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");S.set(t,a),m1(!0)},setCompact:p3,setScrollCompact:A4,get compact(){return V},setContrast:x.setContrast,setBackdrop:x.setBackdrop,showContextActions:(t,a)=>X1.show(t,a),hideContextActions:()=>X1.hide(),get contextActive(){return X1.state!==void 0},setMagnify:k4,setAnimations:e4,createPopover(t,a,s={}){if(!g().includes(t))throw new Error("The button does not belong to this navbar.");G.get(t)?.destroy();let i=T4(t,a,{container:c,anchor:t.parentElement??c,spring:()=>F0("popovers"),...s,bindTrigger:!1,className:`lg-navbar__popover${s.className?` ${s.className}`:""}`}),v=i.destroy,p=Object.assign(Object.create(i),{destroy(){v(),G.get(t)===p&&G.delete(t),m1(!0)}});return G.set(t,p),m1(!0),p},destroy(){S4&&S4(),X1.hide(!1);for(let t of[...G.values()])t.destroy();S.destroy(),J1();for(let t of l0.keys())S0(t);for(let t of _0.keys())I0(t);for(let[t,a]of z0)a.stop(),t.style.removeProperty("--_lg-press");z0.clear();for(let[t,a]of n2)a.stop(),t.style.removeProperty("--_lg-bounce");n2.clear(),l.abort(),f1.stop(),H.stop(),W.stop();for(let t of i0.keys())o0(t);c.style.removeProperty("--_lg-collapse-progress"),r3.stop(),x4(),x.destroy(),d2?.(),B0.stop();for(let t of z2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");c.style.removeProperty("--_lg-compact"),d3(),c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),_2(),t4(),c4(),b?.destroy(),W.stop(),u&&c.hasPointerCapture(u.id)&&c.releasePointerCapture(u.id),g().forEach(t=>t.classList.remove("lg-navbar__preview")),Y.forEach(t=>t.removeAttribute("aria-label")),delete c.dataset.lgNavbarPosition,c.removeAttribute("data-lg-navbar-backdrop"),c.style.removeProperty("--lg-nav-background"),c.style.removeProperty("--lg-nav-tint"),i3();for(let t of[...c.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&c.classList.remove(t);r.remove(),I1?.remove();for(let t of[c,...c.querySelectorAll("*")]){let a=m.get(t);for(let s of["class","style"])!a?.[s]&&t.getAttribute(s)?.trim()===""&&t.removeAttribute(s)}}}}var R4=`.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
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
`;var d1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',z1='</title><path d="',b1='"/></svg>';var G4={title:".NET",slug:"dotnet",get svg(){return d1+".NET"+z1+this.path+b1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var j4={title:"C",slug:"c",get svg(){return d1+"C"+z1+this.path+b1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},N4={title:"C++",slug:"cplusplus",get svg(){return d1+"C++"+z1+this.path+b1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var O4={title:"Crystal",slug:"crystal",get svg(){return d1+"Crystal"+z1+this.path+b1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var W4={title:"Dart",slug:"dart",get svg(){return d1+"Dart"+z1+this.path+b1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var K4={title:"Discord",slug:"discord",get svg(){return d1+"Discord"+z1+this.path+b1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var Y4={title:"Elixir",slug:"elixir",get svg(){return d1+"Elixir"+z1+this.path+b1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var U4={title:"F#",slug:"fsharp",get svg(){return d1+"F#"+z1+this.path+b1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var J4={title:"GNU Bash",slug:"gnubash",get svg(){return d1+"GNU Bash"+z1+this.path+b1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var Q4={title:"Go",slug:"go",get svg(){return d1+"Go"+z1+this.path+b1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var X4={title:"Haxe",slug:"haxe",get svg(){return d1+"Haxe"+z1+this.path+b1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var $4={title:"JavaScript",slug:"javascript",get svg(){return d1+"JavaScript"+z1+this.path+b1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var t5={title:"Julia",slug:"julia",get svg(){return d1+"Julia"+z1+this.path+b1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var c5={title:"Kotlin",slug:"kotlin",get svg(){return d1+"Kotlin"+z1+this.path+b1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var a5={title:"Lua",slug:"lua",get svg(){return d1+"Lua"+z1+this.path+b1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var e5={title:"Nim",slug:"nim",get svg(){return d1+"Nim"+z1+this.path+b1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var s5={title:"OpenJDK",slug:"openjdk",get svg(){return d1+"OpenJDK"+z1+this.path+b1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var l5={title:"PHP",slug:"php",get svg(){return d1+"PHP"+z1+this.path+b1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var h5={title:"Python",slug:"python",get svg(){return d1+"Python"+z1+this.path+b1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var i5={title:"Ruby",slug:"ruby",get svg(){return d1+"Ruby"+z1+this.path+b1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var o5={title:"Rust",slug:"rust",get svg(){return d1+"Rust"+z1+this.path+b1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var r5={title:"Scala",slug:"scala",get svg(){return d1+"Scala"+z1+this.path+b1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var n5={title:"Swift",slug:"swift",get svg(){return d1+"Swift"+z1+this.path+b1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var m5={title:"TypeScript",slug:"typescript",get svg(){return d1+"TypeScript"+z1+this.path+b1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var v5={title:"Zig",slug:"zig",get svg(){return d1+"Zig"+z1+this.path+b1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var g5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F3=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Z5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var F5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var S5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var E5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var B5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var P5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var _5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var I5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var R5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var G5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var j5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var N5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var O5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var W5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var K5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Y5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var U5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var J5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var Q5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var X5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var $5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var t6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var c6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var a6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var e6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var s6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var l6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>';var h6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var i6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var o6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var r6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var n6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var m6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var v6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var g6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var u6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var p6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var d6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var z6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var b6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var w6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var M6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var f6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var C6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var x6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var L6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var H6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var A6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var V6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var y6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var Z6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var F6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var S6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var E6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var B6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var et={"issue-open":k6,"issue-closed":Z6,"pull-open":F6,"pull-closed":S6,"pull-merged":E6,"pull-draft":B6,"book-open":A5,package:V5,blocks:y5,"circle-dot":k5,"git-pull-request":Z5,pencil:F5,settings:h6,"arrow-left":e6,"layout-grid":S5,library:E5,monitor:B5,sun:D5,moon:q5,palette:P5,user:T5,shield:_5,inbox:I5,wrench:R5,"chevron-right":G5,"message-square-plus":j5,play:N5,pause:O5,"rotate-ccw":W5,"arrow-right":a6,"arrow-up":Q5,"arrow-down":X5,history:$5,ellipsis:t6,"chevron-left":c6,tag:J5,house:U5,"chevrons-down":K5,"chevrons-up":Y5,code:F3,github:l6,"external-link":s6,"git-commit":i6,"heart-pulse":r6,sparkles:o6,"calendar-clock":n6,"thumbs-up":m6,"thumbs-down":v6,gauge:g6,"trending-up":u6,users:p6,activity:d6,"shield-check":z6,newspaper:b6,info:w6,"circle-plus":M6,layers:f6,image:C6,shuffle:x6,"chart-bar":L6,"arrow-up-right":H6,discord:K4.svg,"volume-2":A6,"badge-check":V6,zap:y6,search:g5,star:C5,calendar:L5,boxes:H5,"git-fork":x5,"sliders-horizontal":u5,"refresh-cw":p5,plus:d5,x:z5,check:b5,minus:w5,"alert-triangle":M5,"list-filter":f5},D6={c:j4,"c++":N4,"c#":G4,"f#":U4,crystal:O4,dart:W4,elixir:Y4,go:Q4,haxe:X4,java:s5,javascript:$4,julia:t5,kotlin:c5,lua:a5,nim:e5,php:l5,python:h5,ruby:i5,rust:o5,scala:r5,shell:J4,swift:n5,typescript:m5,zig:v5},st={java:"E76F00"};function S3(c){let e=c.toLowerCase(),l=st[e]??D6[e]?.hex;return l?`#${l}`:void 0}function m0(c=document){for(let e of c.querySelectorAll("[data-icon], [data-language-icon]")){let l=e.dataset.languageIcon,h=l&&D6[l.toLowerCase()];e.innerHTML=l?h?h.svg:F3:et[e.dataset.icon??""]??"",e.setAttribute("aria-hidden","true");let o=l&&S3(l);o&&e.closest(".language-pill, .info-language")?.style.setProperty("--language-color",o)}}function A0(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function H2(c,e,{response:l=.35,dampingRatio:h=1,precision:o=.1,onRest:m}={}){let r=(2*Math.PI/l)**2,n=4*Math.PI*h/l,d=c,b=0,x=c,S=0,Z=0,A=()=>{d=x,b=0,S=0,e(d),m?.(d)},f=u=>{let L=Math.min((u-Z)/1e3,.1);Z=u;let M=Math.max(4,Math.ceil(L*240));for(let F=0;F<M;F++){let K=L/M;b+=(-r*(d-x)-n*b)*K,d+=b*K}if(Math.abs(b)<o*10&&Math.abs(d-x)<o){A();return}e(d),S=requestAnimationFrame(f)};return{to(u,L){if(x=u,A0()){cancelAnimationFrame(S),A();return}L!==void 0&&(b=L),S||(Z=performance.now(),S=requestAnimationFrame(f))},set(u){cancelAnimationFrame(S),S=0,d=x=u,b=0,e(d)},stop(){cancelAnimationFrame(S),S=0,b=0},get value(){return d},get target(){return x},get moving(){return S!==0}}}var _3=document.createElement("style");_3.dataset.liquidGlassNavbar="";_3.textContent=R4;document.head.append(_3);var E1=new Map,B3=()=>"startViewTransition"in document&&!A0();async function K6(c){let e=()=>{delete document.documentElement.dataset.navDirection};if(!B3()){c(),e();return}let l=document.startViewTransition(c);l.finished.finally(e),await l.updateCallbackDone.catch(()=>{})}function q6(c){let e=c.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),l=e?.parentElement,h=l?.dataset.navbarKey;if(!l||!h||!e)return;let o=[...l.querySelectorAll(":scope > [data-catalog-destination]")];return[h,y2(o,h,m=>m.dataset.catalogDestination??"").indexOf(e)]}var P6=new WeakMap;function lt(c=document){for(let e of c.querySelectorAll("input.switch")){let l=P6.get(e);l?l.set(e.checked?1:0):(l=H2(e.checked?1:0,h=>e.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),P6.set(e,l),l.set(e.checked?1:0),e.addEventListener("change",()=>l?.to(e.checked?1:0)))}}function ht(c=document){for(let e of c.querySelectorAll(".segmented")){if(e.dataset.sprung)continue;e.dataset.sprung="1";let l=document.createElement("span");l.className="segmented__thumb",l.setAttribute("aria-hidden","true"),e.prepend(l);let h=H2(0,n=>l.style.setProperty("--x",`${n}px`),{response:.36,dampingRatio:.9}),o=H2(0,n=>l.style.setProperty("--w",`${n}px`),{response:.36,dampingRatio:1}),m=!1,r=()=>{let n=e.querySelector("input:checked")?.closest("label");if(!n){l.hidden=!0;return}l.hidden=!1;let d=n.offsetLeft,b=n.offsetWidth;m?(h.to(d),o.to(b)):(h.set(d),o.set(b),m=!0)};e.addEventListener("change",r),new ResizeObserver(()=>{m=!1,r()}).observe(e),r()}}var Y6=matchMedia("(prefers-color-scheme: dark)"),U1=document.querySelector(".catalog-floating-navigation"),it=["device","light","dark"];function E2(c,e,l){try{let h=localStorage.getItem(c);return h&&e.includes(h)?h:l}catch{return l}}var U6=()=>E2("discord-libraries-mode",it,"device");try{for(let c of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(c)}catch{}function J6(){let c=U6(),e=document.documentElement;c==="device"?delete e.dataset.theme:e.dataset.theme=c,delete e.dataset.palette,delete e.dataset.corners,e.dataset.catalogFont="system",$6(),E1.forEach(Q6)}function Q6(c){c.setBackground(void 0),c.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var ot=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function X6(){try{let c=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return ot.includes(c)?c:""}catch{return""}}function rt(c){let[e,l,h]=[1,3,5].map(m=>{let r=parseInt(c.slice(m,m+2),16)/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4}),o=.2126*e+.7152*l+.0722*h;return(o+.05)/.05>1.05/(o+.05)?"#060607":"#ffffff"}function nt(c){let e=document.documentElement.style;c?(e.setProperty("--accent",c),e.setProperty("--on-accent",rt(c))):(e.removeProperty("--accent"),e.removeProperty("--on-accent"))}function $6(){nt(X6()),E1.forEach(c=>c.refreshColors())}var mt=matchMedia("(min-width: 900px)"),vt=()=>mt.matches?"top":"bottom",I3=()=>E2("catalog-navbar-position",["top","bottom","left","right"],vt());function t7(c){c==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=c}function c2(){let c=X6();for(let h of document.querySelectorAll('input[name="catalog-accent"]'))h.checked=h.value.toLowerCase()===c;for(let h of document.querySelectorAll('input[name="catalog-mode"]'))h.checked=h.value===U6();let e=document.querySelector('input[name="catalog-navbar-sticky"]');e&&(e.checked=document.documentElement.dataset.navbarSticky!=="off");let l=I3();for(let h of document.querySelectorAll('input[name="catalog-navbar-position"]'))h.checked=h.value===l}var gt=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function c7(c=document){let e=new Date,l=m=>`${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,"0")}-${String(m.getDate()).padStart(2,"0")}`,h=new Date(e.getTime()-864e5);for(let m of c.querySelectorAll("time[data-relative-day]"))m.dateTime===l(e)?m.textContent="Today":m.dateTime===l(h)&&(m.textContent="Yesterday");let o=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let m of c.querySelectorAll("time[data-relative-time]")){let r=new Date(m.dateTime);if(Number.isNaN(r.getTime()))continue;let n=(r.getTime()-Date.now())/1e3,[d,b]=o.find(([,x])=>Math.abs(n)>=x)??["second",1];m.textContent=gt.format(Math.round(n/b),d),m.title=r.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function S1(c,e,l){try{e===l?localStorage.removeItem(c):localStorage.setItem(c,e)}catch{}}Y6.addEventListener("change",J6);var ut=()=>!0,D3=()=>I3()==="bottom"?{threshold:24}:!1,T6=null;function _6(){let c=D3(),e=!!c;if(T6!==e){T6=e;for(let[l,h]of E1)l.hasAttribute("data-settings-nav")||h.setScrollCompact(c)}}var s0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),t2=()=>E2("catalog-bars",["open","collapsed"],"open")==="collapsed";function R3(c){let e=U1?.querySelector("[data-filter-strip]");e&&(e.hidden=c)}var q3=!1;function G3(c=!1){let e=s0()||scrollY>=innerHeight*.5;for(let l of E1.keys()){let h=l.querySelector("[data-scroll-jump]");if(!h)continue;let o=t2(),m=h.querySelector("[data-navbar-icon]");m&&(m.dataset.icon=e?"arrow-up":o?"chevrons-down":"chevrons-up"),m0(h);let r=e?"Back to the top":o?"Show navigation":"Hide navigation";h.setAttribute("aria-label",r);let n=s0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${r}. ${n}`,h.setAttribute("aria-description",n);let d=h.querySelector("[data-scroll-jump-label]");d&&(d.textContent=e?"Top":o?"Show":"Hide")}}function P3(){let c=!t2();S1("catalog-bars",c?"collapsed":"open","open");for(let[e,l]of E1)e.querySelector("[data-scroll-jump]")&&l.setCollapsed(c);R3(c),G3(!0)}function I6(c,e,{signal:l,selector:h}={}){let o=matchMedia("(max-width: 899px)"),m;c.addEventListener("pointerdown",r=>{r instanceof PointerEvent&&(!o.matches||r.pointerType!=="touch"||!r.isPrimary||h&&(!(r.target instanceof Element)||!r.target.closest(h))||(m={id:r.pointerId,x:r.clientX,y:r.clientY}))},{signal:l}),c.addEventListener("pointerup",r=>{if(!(r instanceof PointerEvent)||!m||m.id!==r.pointerId)return;let n=r.clientX-m.x,d=r.clientY-m.y;m=void 0,Math.abs(d)>=44&&Math.abs(d)>Math.abs(n)*1.5&&e(d<0?-1:1)},{signal:l}),c.addEventListener("pointercancel",r=>{r instanceof PointerEvent&&m?.id===r.pointerId&&(m=void 0)},{signal:l})}function A2(c){scrollTo({top:c?document.documentElement.scrollHeight:0,behavior:A0()?"auto":"smooth"})}var a7=-1/0;document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-jump]")||(c.preventDefault(),c.stopImmediatePropagation(),!(c.detail!==0&&performance.now()-a7<500)&&(s0()||scrollY>=innerHeight*.5?A2(!1):P3()))},{capture:!0});function V2(c=!1){G3(c);let e=scrollY>innerHeight*.9;if(!(e===q3&&!c)){q3=e;for(let[l,h]of E1){let o=l.querySelector("[data-scroll-top]");o&&h.setItemHidden(o,!e)}}}addEventListener("scroll",()=>requestAnimationFrame(()=>V2()),{passive:!0});document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-top]")||(c.preventDefault(),c.stopImmediatePropagation(),scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",c=>{let e=c.target;if(!(e instanceof HTMLInputElement)||e.name!=="within")return;let l=document.querySelector("#catalog-search-input");l&&(l.placeholder=e.checked?l.dataset.tabPlaceholder??l.placeholder:"Search everything\u2026")});document.addEventListener("change",c=>{let e=c.target;if(e instanceof HTMLInputElement&&e.name==="catalog-accent"){S1("discord-libraries-accent",e.value,""),$6(),c2();return}if(e instanceof HTMLInputElement&&e.name==="catalog-navbar-sticky"){S1("catalog-navbar-sticky",e.checked?"on":"off","on"),e.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",_6();return}if(!(!(e instanceof HTMLInputElement)||e.type!=="radio")){if(e.name==="catalog-navbar-position"){let l=e.value;S1("catalog-navbar-position",l,""),t7(l),_6();for(let[h,o]of E1)a2(h),o.setOverflow(s0()?!1:{}),o.sync();G3(!0);return}e.name==="catalog-mode"&&(S1("discord-libraries-mode",e.value,"device"),K6(J6))}});addEventListener("pageshow",()=>c2());document.addEventListener("click",c=>{if(!(c.target instanceof Element)||c.button!==0)return;if(c.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(c.preventDefault(),c.stopImmediatePropagation(),history.back());return}let l=c.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(l){if(c.preventDefault(),c.stopImmediatePropagation(),l==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(l==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:"smooth"})}}},{capture:!0});var e7=matchMedia("(max-width: 899px)"),B2=new WeakMap;function y2(c,e,l){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${e}`)??"null")}catch{return c}if(!Array.isArray(h))return c;let o=new Map(h.map((m,r)=>[m,r]));return c.sort((m,r)=>(o.get(l(m))??h.length)-(o.get(l(r))??h.length))}function k2(c,e){return E2(`catalog-navbar-placement-${c}-${e}`,["auto","bar","more","hidden"],"auto")}function j3(c){for(let e of c.querySelectorAll("[data-navbar-section][data-navbar-key]")){let l=[...e.querySelectorAll(":scope > [data-catalog-destination]")],h=y2([...l],e.dataset.navbarKey??"",m=>m.dataset.catalogDestination??"");h.some((m,r)=>m!==l[r])&&e.append(...h);for(let m of h)k2(e.dataset.navbarKey??"",m.dataset.catalogDestination??"")==="hidden"&&m.remove();if(!["preferences","library-bar"].includes(e.dataset.navbarKey??""))continue;let o=e.cloneNode(!1);o.dataset.navbarKey+="-more",o.removeAttribute("data-phone-cap"),o.dataset.navbarMaxVisible="0";for(let m of h){let r=k2(e.dataset.navbarKey??"",m.dataset.catalogDestination??"");r==="bar"&&(m.dataset.navbarOverflow="never"),r==="more"&&(m.dataset.navbarOverflow="auto",o.append(m))}o.childElementCount&&e.after(o)}}function pt(c){let e=document.querySelector('[data-detail-content="settings-navbar"]'),l=e?.querySelector("[data-navbar-edit]"),h=e?.querySelector("[data-navbar-save]"),o=e?.querySelector("[data-navbar-exit]");if(!e||!l||!h||!o)return;let m=!1,r=n=>{m=n,e.toggleAttribute("data-navbar-editing",n),l.hidden=n,h.hidden=o.hidden=!n;for(let d of e.querySelectorAll("[data-navbar-drag-label]"))d.draggable=n;(n?h:l).focus()};l.addEventListener("click",()=>r(!0),{signal:c}),h.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-save-draft")),r(!1)},{signal:c}),o.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-discard-draft")),r(!1)},{signal:c});for(let n of document.querySelectorAll("[data-navbar-order-settings]")){let d=n.dataset.navbarOrderSettings??"",b=n.querySelector("ol"),x=n.querySelector("[data-navbar-order-status]");if(!b||!x)continue;let S=[...b.querySelectorAll("[data-navbar-order-item]")],Z=V=>V.dataset.navbarOrderItem??"",A=y2([...S],d,Z),f=()=>{b.append(...A),A.forEach((V,Y)=>{V.querySelector('[data-navbar-move="-1"]').disabled=Y===0,V.querySelector('[data-navbar-move="1"]').disabled=Y===A.length-1})},u=()=>{for(let[V,Y]of E1){let G=B2.get(V);if(!G||!G.querySelector(`[data-navbar-key="${CSS.escape(d)}"]`))continue;let j=G.cloneNode(!0);j3(j),a2(j),Y.update(j,{key:s7})}};e.addEventListener("navbar-save-draft",()=>{S1(`catalog-navbar-order-${d}`,JSON.stringify(A.map(Z)),JSON.stringify(S.map(Z)));for(let V of S){let Y=V.querySelector("[data-navbar-placement]");Y&&S1(`catalog-navbar-placement-${d}-${Z(V)}`,Y.value,"auto")}u()},{signal:c}),e.addEventListener("navbar-discard-draft",()=>{A=y2([...S],d,Z);for(let V of S){let Y=V.querySelector("[data-navbar-placement]");Y&&(Y.value=k2(d,Z(V)))}f()},{signal:c});let L,M,F=(V,Y)=>{M?.removeAttribute("data-navbar-drop-target");let G=V?.closest("[data-navbar-order-item], [data-navbar-drop]");if(M=G&&n.contains(G)?G:void 0,!M)return;let j=M.getBoundingClientRect();M.dataset.navbarDropTarget=M.hasAttribute("data-navbar-drop")?"zone":Y<j.top+j.height/2?"before":"after"},K=()=>{n.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),F(null,0),L=void 0};c.addEventListener("abort",K,{once:!0}),n.addEventListener("dragstart",V=>{!m||!(V.target instanceof HTMLElement)||(L=V.target.closest("[data-navbar-order-item]")??void 0,L&&(V.dataTransfer?.setData("text/plain",Z(L)),L.dataset.navbarDragging="mouse"))},{signal:c}),n.addEventListener("dragend",K,{signal:c}),n.addEventListener("dragover",V=>{L&&V.target instanceof Element&&V.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(V.preventDefault(),F(V.target,V.clientY))},{signal:c});let I=(V,Y,G)=>{let j=Y.closest("[data-navbar-drop]"),z=Y.closest("[data-navbar-order-item]");if(j&&n.contains(j)){let _=V.querySelector("[data-navbar-placement]");return _?(_.value=j.dataset.navbarDrop??"auto",_.dispatchEvent(new Event("change")),!0):!1}if(!z||z===V||!A.includes(z))return!1;A.splice(A.indexOf(V),1);let y=z.getBoundingClientRect();return A.splice(A.indexOf(z)+ +(G>y.top+y.height/2),0,V),f(),!0};n.addEventListener("drop",V=>{!L||!(V.target instanceof Element)||(I(L,V.target,V.clientY)&&V.preventDefault(),K())},{signal:c});for(let V of S){let Y=V.querySelector("[data-navbar-placement]");Y&&(Y.value=k2(d,Z(V)));let G;V.addEventListener("pointerdown",y=>{!m||y.pointerType!=="touch"||!y.isPrimary||!(y.target instanceof Element)||!y.target.closest('[draggable="true"]')||(G={id:y.pointerId,x:y.clientX,y:y.clientY},V.setPointerCapture(y.pointerId))},{signal:c});let j=V.querySelector("[data-navbar-drag-label]"),z=()=>{G=void 0,j?.style.removeProperty("translate"),K()};V.addEventListener("pointermove",y=>{if(!G||G.id!==y.pointerId)return;let _=y.clientX-G.x,g=y.clientY-G.y;!V.hasAttribute("data-navbar-dragging")&&Math.hypot(_,g)<8||(V.dataset.navbarDragging="touch",j&&(j.style.translate=`${_}px ${g}px`),F(document.elementFromPoint(y.clientX,y.clientY),y.clientY))},{signal:c}),V.addEventListener("pointerup",y=>{if(!G||G.id!==y.pointerId)return;let _=y.clientX-G.x,g=y.clientY-G.y;if(z(),Math.abs(g)>=30&&Math.abs(g)>Math.abs(_)){let E=document.elementFromPoint(y.clientX,y.clientY);E&&I(V,E,y.clientY);return}!Y?.querySelector('option[value="more"]')||Math.abs(_)<40||Math.abs(_)<1.5*Math.abs(g)||(Y.value=_<0?"more":"bar",Y.dispatchEvent(new Event("change")),x.textContent=_<0?"Moved to More.":"Moved to the bar.")},{signal:c}),V.addEventListener("pointercancel",z,{signal:c})}f(),n.addEventListener("click",V=>{if(!m||!(V.target instanceof Element))return;let Y=V.target.closest("[data-navbar-move]"),G=Y?.closest("[data-navbar-order-item]");if(Y&&G){let j=A.indexOf(G),z=j+Number(Y.dataset.navbarMove);if(j<0||z<0||z>=A.length)return;[A[j],A[z]]=[A[z],A[j]],x.textContent=`${G.querySelector("span")?.textContent} moved to position ${z+1}.`}else if(V.target.closest("[data-navbar-order-reset]")){A=[...S];for(let j of S){let z=j.querySelector("[data-navbar-placement]");z&&(z.value="auto")}x.textContent="Default order restored."}else return;f(),G&&(Y?.disabled?G.querySelector("button:not(:disabled)"):Y)?.focus()},{signal:c})}}function a2(c){let e=s0();for(let l of c.querySelectorAll("[data-phone-cap]"))e7.matches&&!e?l.dataset.navbarMaxVisible=l.dataset.phoneCap:delete l.dataset.navbarMaxVisible}e7.addEventListener("change",()=>{let c=I3();t7(c),c2();for(let[e,l]of E1)a2(e),l.sync()});var E3={magnify:!1,animations:{reflow:!0,popovers:!0,tap:!0,badges:!0},lens:{pressScale:[1.04,1.04],dragScale:[1.08,1.08]},contrast:{halo:!1,glow:!1},refractionSources:!1};function N3(c){for(let[e,l]of E1)e.isConnected||(l.destroy(),E1.delete(e));for(let e of c.querySelectorAll("[data-catalog-navbar]")){if(E1.has(e))continue;B2.set(e,e.cloneNode(!0)),j3(e);let l;if(e.hasAttribute("data-settings-nav"))l=L2(e,{layout:"row",...E3});else if(e.hasAttribute("data-filter-strip"))l=L2(e,{layout:"row",...E3,scrollCompact:D3(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),e.hidden=t2();else{let h=e.hasAttribute("data-navbar-rows"),o=e.hasAttribute("data-library-nav"),m=h&&t2();a2(e),l=L2(e,{layout:h?"rows":"row",...h?{maxRows:2}:{},...E3,scrollCompact:D3(),overflow:s0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(r,n)=>{r.hasAttribute("data-scroll-jump")&&(a7=performance.now(),n==="up"||n==="down"?A2(n==="down"):s0()?A2(!1):P3())},onAction:r=>{r.hasAttribute("data-scroll-jump")&&(s0()||scrollY>=innerHeight*.5?A2(!1):P3())},...h&&e.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:m?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:r=>{S1("catalog-bars",r?"collapsed":"open","open"),R3(r)}}:{}})}E1.set(e,l),Q6(l)}V2(!0)}if(U1){let c=0;new ResizeObserver(()=>{let e=U1.offsetHeight;if(e<=0)return;(!U1.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||c===0)&&(c=e,document.documentElement.style.setProperty("--catalog-navigation-space",`${e+20}px`))}).observe(U1)}var R6=!1;function dt(c){let e=document.querySelector("[data-scroll-jump]");if(!e||R6||!matchMedia("(any-pointer: coarse)").matches)return;let l,h,o=()=>{window.clearTimeout(m),window.clearTimeout(h),l?.remove()},m=window.setTimeout(()=>{let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||document.hidden)return;R6=!0;let n=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];s0()||n.push("Swipe sideways to show or hide the extra row."),l=document.createElement("p"),l.className="catalog-swipe-tip",l.setAttribute("role","tooltip"),l.textContent=n[Math.floor(Math.random()*n.length)],document.body.append(l);let d=l.offsetWidth,b=l.offsetHeight;l.style.left=`${Math.max(12,Math.min(r.right-d,innerWidth-d-12))}px`,l.style.top=`${r.top>b+12?r.top-b-8:r.bottom+8}px`,h=window.setTimeout(o,3200)},2e3+Math.random()*2500);e.addEventListener("pointerdown",o,{once:!0,signal:c}),c.addEventListener("abort",o,{once:!0})}var Z2,T3;function F2(){Z2?.();let c=new AbortController;Z2=()=>c.abort();let e=document.querySelector("[data-surprise-notice]");if(e){let u=new URL(location.href);u.searchParams.delete("surprise"),history.replaceState(history.state,"",u);let L=e.querySelector("[data-dismiss-surprise]"),M=!1,F=()=>{if(M)return;if(M=!0,A0()){e.remove();return}e.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>e.remove(),()=>e.remove())};L&&(L.hidden=!1,L.addEventListener("click",F,{signal:c.signal}));let K=window.setTimeout(()=>{e.matches(":focus-within")||F()},9e3);c.signal.addEventListener("abort",()=>window.clearTimeout(K),{once:!0})}m0(),N3(document),dt(c.signal),pt(c.signal),c2(),c7(),lt(),ht();let l=document.getElementById("catalog-filters"),h=document.getElementById("open-catalog-filters"),o=document.getElementById("close-catalog-filters"),m=document.querySelector("[data-catalog-controls]");if(l&&h instanceof HTMLButtonElement&&o instanceof HTMLButtonElement&&m){let u=()=>l.style.setProperty("--filters-top",`${Math.round(m.getBoundingClientRect().bottom)}px`),L=[h,...document.querySelectorAll("[data-open-filters]")],M=()=>{for(let g of L)g.setAttribute("aria-expanded",String(!l.hidden))},F=[],K=h,I=document.documentElement,V=0,Y=g=>{K=g;for(let R=l;R.parentElement&&R!==document.body;R=R.parentElement)for(let q of R.parentElement.children)!(q instanceof HTMLElement)||q===R||q.inert||q.matches(".filter-backdrop, script")||(q.inert=!0,F.push(q));V=window.scrollY,I.style.setProperty("--catalog-filters-scroll-top",`-${V}px`),I.setAttribute("data-catalog-filters-open",""),u(),l.hidden=!1,M();let E=l.querySelector("#catalog-filter-title");E&&(E.tabIndex=-1,E.focus({preventScroll:!0}))},G=(g=!0)=>{if(!l.hidden){l.hidden=!0,I.removeAttribute("data-catalog-filters-open"),I.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:V,behavior:"instant"}),M();for(let E of F.splice(0))E.inert=!1;g&&K.focus({preventScroll:!0})}};T3=()=>G(!1),c.signal.addEventListener("abort",()=>{G(!1),T3=void 0},{once:!0});let j=g=>l.hidden?Y(g):G();l.hidden=!0,M();let z=-1/0;I6(h,g=>{g!==-1||!l.hidden||(z=performance.now(),Y(h))},{signal:c.signal});let y=l.querySelector("[data-filter-swipe-handle]");y&&I6(y,g=>{g===1&&G()},{signal:c.signal}),h.addEventListener("click",g=>{(g.detail===0||performance.now()-z>400)&&j(h)},{signal:c.signal});for(let g of L.slice(1))g.addEventListener("click",()=>j(g),{signal:c.signal});o.addEventListener("click",()=>G(),{signal:c.signal}),document.addEventListener("keydown",g=>{if(!l.hidden){if(g.key==="Escape")g.preventDefault(),G();else if(g.key==="Tab"){let E=[...l.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(e1=>e1.getClientRects().length&&(!(e1 instanceof HTMLInputElement)||e1.type!=="radio"||e1.checked)),R=E[0],q=E.at(-1),W=document.activeElement;R&&q&&(g.shiftKey&&(W===R||!(W instanceof HTMLElement&&E.includes(W)))||!g.shiftKey&&W===q)&&(g.preventDefault(),(g.shiftKey?q:R).focus())}}},{signal:c.signal}),document.addEventListener("pointerdown",g=>{l.hidden||!(g.target instanceof Element)||g.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||G()},{signal:c.signal});let _=()=>{l.hidden||requestAnimationFrame(u)};addEventListener("scroll",_,{passive:!0,signal:c.signal}),addEventListener("resize",_,{signal:c.signal}),new ResizeObserver(_).observe(m)}let r=document.querySelector("[data-catalog-controls]");if(r){let u=()=>{r.hasAttribute("data-compact")||(r.style.minHeight="",r.style.minHeight=`${Math.ceil(r.getBoundingClientRect().height)}px`)};u();let L=r.querySelector("[data-filter-count]"),M=r.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;L&&(L.textContent=String(M),L.hidden=M===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",M?`Filters, ${M} active`:"Filters"));let F=r.querySelector(".catalog-controls__chips"),K=new ResizeObserver(u);F&&K.observe(F),c.signal.addEventListener("abort",()=>K.disconnect());let I=()=>[...r.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],V=(q,W)=>{let e1=A0()?void 0:new Map(I().map(C1=>[C1,C1.getBoundingClientRect()]));if(q(),!e1)return;let o1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[C1,x1]of e1){let L1=C1.getBoundingClientRect();if(C1.classList.contains("catalog-controls__chips")){L1.width&&C1.animate([{opacity:0,transform:`translateY(${W?-6:6}px)`},{opacity:1,transform:"none"}],o1);continue}x1.width&&L1.width&&Math.abs(x1.width-L1.width)>1&&C1.animate([{width:`${x1.width}px`,flexBasis:`${x1.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${L1.width}px`,flexBasis:`${L1.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],o1)}if(W)for(let C1 of r.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))C1.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},Y=q=>{q!==r.hasAttribute("data-compact")&&V(()=>{r.toggleAttribute("data-compact",q),q||r.removeAttribute("data-search-open")},!q)},G=q=>{q!==r.hasAttribute("data-search-open")&&V(()=>r.toggleAttribute("data-search-open",q),q)},j=r.querySelector(".catalog-search"),z=j?.querySelector('input[type="search"]'),y=!1,_=()=>{let q=getComputedStyle(r);if(q.position!=="sticky")return!1;let W=parseFloat(q.top)||0;return r.getBoundingClientRect().top<=W+1},g=()=>{if(z&&document.activeElement===z||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let q=y&&_();q&&u(),Y(q)},E=Z3({threshold:24},q=>{y=q,g()}),R=0;addEventListener("scroll",()=>{R||(R=requestAnimationFrame(()=>{R=0,r.hasAttribute("data-compact")!==(y&&_())&&g()}))},{passive:!0,signal:c.signal}),c.signal.addEventListener("abort",E),j?.addEventListener("click",()=>{!r.hasAttribute("data-compact")||r.hasAttribute("data-search-open")||(G(!0),z?.focus({preventScroll:!0}))},{signal:c.signal}),z?.addEventListener("blur",()=>{z.value||G(!1),requestAnimationFrame(g)},{signal:c.signal})}let n=document.querySelector("#catalog-search-input"),d=document.getElementById("catalog-suggestions");if(n&&d){let u=new URL(location.href);u.searchParams.set("autocomplete","1");let L,M,F,K=[],I=-1;n.setAttribute("role","combobox"),n.setAttribute("aria-autocomplete","list"),n.setAttribute("aria-controls",d.id),n.setAttribute("aria-expanded","false");let V=()=>{d.hidden=!0,I=-1,n.setAttribute("aria-expanded","false"),n.removeAttribute("aria-activedescendant")},Y=E=>{I=(E+K.length)%K.length,K.forEach((q,W)=>q.parentElement?.setAttribute("aria-selected",String(W===I)));let R=K[I].parentElement;R&&(n.setAttribute("aria-activedescendant",R.id),R.scrollIntoView({block:"nearest"}))},G=E=>{if(!E.length)return V();d.replaceChildren(),K=E.map((R,q)=>{let W=document.createElement("li");W.id=`catalog-option-${q}`,W.setAttribute("role","option"),W.setAttribute("aria-selected","false");let e1=document.createElement("a");e1.href=R.href,e1.className="button",e1.tabIndex=-1;let o1=document.createElement("span");o1.className="suggestion-avatar",o1.setAttribute("aria-hidden","true");let C1=document.createElement("span");if(C1.dataset.icon="github",o1.append(C1),R.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let B=document.createElement("img");B.alt="",B.decoding="async",B.referrerPolicy="no-referrer",B.addEventListener("error",()=>B.remove(),{once:!0}),B.src=R.avatar,o1.append(B)}let x1=document.createElement("span");x1.className="suggestion-text";let L1=document.createElement("span");L1.className="suggestion-heading";let H=document.createElement("strong");if(H.textContent=R.name,L1.append(H),R.lang){let B=document.createElement("span");B.className="language-pill suggestion-language",B.textContent=R.lang;let U=S3(R.lang);U&&B.style.setProperty("--language-color",U),L1.append(B)}for(let[B,U]of[["fork","Fork"],["addon","Add-on"]]){if(!R[B])continue;let l1=document.createElement("span");l1.className=`kind-badge kind-badge--${B}`,l1.textContent=U,L1.append(l1)}let T=document.createElement("small");return T.textContent=R.repo,x1.append(L1,T),e1.append(o1,x1),W.append(e1),d.append(W),e1}),I=-1,m0(d),d.hidden=!1,n.setAttribute("aria-expanded","true"),n.removeAttribute("aria-activedescendant")},j=()=>{clearTimeout(F),F=void 0,M?.abort(),M=void 0},z=async E=>{F=void 0;let R=new AbortController;M=R,u.searchParams.set("q",E);try{let q=await fetch(u,{signal:R.signal});if(!q.ok)return;let W=await q.json();if(R.signal.aborted)return;L={query:E,matches:W},G(W)}catch{}finally{M===R&&(M=void 0)}},y=(E=0)=>{j(),V();let R=n.value.trim();if(!(R.length<2)){if(L?.query===R){G(L.matches);return}E?F=window.setTimeout(()=>{z(R)},E):z(R)}},_=()=>{j(),V()},g={signal:c.signal};c.signal.addEventListener("abort",j,{once:!0}),n.addEventListener("input",E=>{E instanceof InputEvent&&E.isComposing?_():y(90)},g),n.addEventListener("focus",()=>y(),g),n.addEventListener("blur",_,g),d.addEventListener("mousedown",E=>E.preventDefault(),g),n.addEventListener("keydown",E=>{if(E.key==="Escape"&&(!d.hidden||F!==void 0||M))E.preventDefault(),_();else if(E.key==="ArrowDown"||E.key==="ArrowUp"){if(d.hidden&&F===void 0&&!M&&y(),d.hidden||!K.length)return;E.preventDefault(),Y(E.key==="ArrowDown"?I+1:I<0?K.length-1:I-1)}else E.key==="Enter"&&!d.hidden&&I>=0&&(E.preventDefault(),K[I].click(),V())},g),d.addEventListener("click",_,g)}for(let u of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let L=u.dataset.healthSetting?`health-${u.dataset.healthSetting}`:`card-${u.dataset.cardSetting}`,M=`catalog-${L}`,F=`data-${L}`,K=u.dataset.healthDefault??u.dataset.cardDefault??"on";try{u.checked=(localStorage.getItem(M)??K)==="on"}catch{}u.addEventListener("change",()=>{let I=u.checked?"on":"off";S1(M,I,K),I===K?document.documentElement.removeAttribute(F):document.documentElement.setAttribute(F,I),L==="card-banner"&&f()},{signal:c.signal})}let b=document.documentElement,x=document.querySelector("[data-news-teaser-toggle]");if(x){let u=()=>{let L=b.dataset.newsTeaser==="collapsed";x.setAttribute("aria-expanded",String(!L));let M=L?"Expand recent releases":"Collapse recent releases";x.setAttribute("aria-label",M),x.title=M};u(),x.addEventListener("click",()=>{let M=b.dataset.newsTeaser==="collapsed"?"on":"collapsed";S1("catalog-news-teaser",M,"on"),M==="collapsed"?b.dataset.newsTeaser="collapsed":delete b.dataset.newsTeaser,u()},{signal:c.signal})}let S=document.querySelector("[data-news-teaser-hide]");S&&S.addEventListener("click",()=>{S1("catalog-news-teaser","off","on"),b.dataset.newsTeaser="off"},{signal:c.signal});let Z=document.querySelector("#catalog-news-teaser-show");if(Z){try{Z.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}Z.addEventListener("change",()=>{Z.checked?(S1("catalog-news-teaser","on","on"),delete b.dataset.newsTeaser):(S1("catalog-news-teaser","off","on"),b.dataset.newsTeaser="off")},{signal:c.signal})}let A=document.querySelector("#catalog-health-score-style");A&&(A.value=b.dataset.healthScoreStyle==="minimal"?"minimal":"round",A.addEventListener("change",()=>{let u=A.value;S1("catalog-health-score-style",u,"round"),u==="minimal"?b.dataset.healthScoreStyle=u:delete b.dataset.healthScoreStyle},{signal:c.signal}));let f=()=>{if(b.dataset.cardBanner!=="off")for(let u of document.querySelectorAll("template[data-card-banner]")){let L=u.content.querySelector("img")?.cloneNode();L instanceof HTMLImageElement&&(L.addEventListener("error",()=>L.remove(),{once:!0}),u.replaceWith(L))}};f();for(let u of document.querySelectorAll(".repo-avatar")){let L=()=>{u.hidden=!0,u.parentElement?.classList.remove("has-avatar")};u.addEventListener("error",L,{once:!0}),u.complete&&!u.naturalWidth&&L()}}var s7=c=>c.dataset.catalogDestination??c.getAttribute("aria-label")??void 0;function G6(c,e,l=!1){if(!U1)return;let h=U1.querySelector(c),o=e.querySelector(`.catalog-floating-navigation ${c}`),m=h?E1.get(h):void 0;if(h&&o&&m&&h.hasAttribute("data-navbar-rows")===o.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===o.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===o.hasAttribute("data-navbar-collapsible")){m0(o),B2.set(h,o.cloneNode(!0)),j3(o),a2(o),Y3(o);let n=o.querySelector("[data-scroll-top]");n&&(n.hidden=!q3),m.update(o,{key:s7});return}h&&(m?.destroy(),E1.delete(h),h.remove()),o&&(l?U1.prepend(o):U1.append(o),m0(o),N3(U1))}function j6(c){G6("[data-filter-strip]",c,!0),G6("[data-catalog-navbar]:not([data-filter-strip])",c),R3(t2())}var V0,N6,O6=new Map,$0=(document.body.dataset.catalogBase||"/discord/libraries").replace(/\/+$/,""),zt=c=>{let e=c.replace(/\/+$/,"")||"/";return e!==$0&&!e.startsWith(`${$0}/`)?!1:!e.startsWith(`${$0}/assets/`)&&e!==`${$0}/summary.json`};function l7(c){return new DOMParser().parseFromString(c,"text/html")}async function bt(c){let e=[...c.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(r=>r.getAttribute("href")).filter(r=>!!r),l=new Set(e),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],o=new Set(h.map(r=>r.getAttribute("href")??"")),m=[];for(let r of e){if(o.has(r))continue;let n=document.createElement("link");n.rel="stylesheet",n.href=r,n.setAttribute("data-page-style",""),m.push(new Promise(d=>{n.addEventListener("load",()=>d(),{once:!0}),n.addEventListener("error",()=>d(),{once:!0})})),document.head.append(n)}return m.length&&await Promise.all(m),()=>{for(let r of h){let n=r.getAttribute("href")??"";l.has(n)||r.remove()}}}var wt=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],W6=c=>{let e=(c.dataset.detailContent??"").split("-").pop()??"";return wt.indexOf(["pulls","commits","stars","changes"].includes(e)?"issues":e)};function Mt(c,e){let l=W6(c),h=W6(e);A0()||(e.style.setProperty("--tab-shift",l<0||h<0||l===h?"0px":h>l?"18px":"-18px"),e.classList.add("catalog-tab-in"),e.addEventListener("animationend",()=>e.classList.remove("catalog-tab-in"),{once:!0})),c.replaceWith(e),F2()}function h7(c){let e=c.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),l=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";e&&l.includes(e)&&localStorage.setItem(h,e);let o=localStorage.getItem(h);if(!o||!l.includes(o))return;for(let m of c.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let r=new URL(m.getAttribute("href")??"",location.href),n=r.pathname.match(/^(.*\/library\/\d+)(?:\/[^/]+)?$/);n?r.pathname=`${n[1]}/${o}`:r.searchParams.set("tab",o),m.setAttribute("href",r.pathname+r.search+r.hash)}}catch{}}function i7(c){let e=document.querySelector("main"),l=c.querySelector("main");if(!e||!l)return!1;h7(c);let h=e.querySelector("[data-detail-content]"),o=l.querySelector("[data-detail-content]"),m=!!(h&&o&&h.dataset.detailContent===o.dataset.detailContent),r=e.querySelector(".library-page[data-library]"),n=l.querySelector(".library-page[data-library]");if(!m&&h&&o&&r&&n&&r.dataset.library===n.dataset.library)return Mt(h,o),document.title=c.title,j6(c),V2(!0),!0;if(m&&h&&o){B3()||o.classList.add("catalog-swapped"),h.replaceWith(o),e.querySelector("[data-scan-status]")?.remove();let d=l.querySelector("[data-scan-status]");d&&o.before(d),m0(o),c7(o),N3(o),o.dataset.detailContent?.startsWith("settings")&&F2()}else Z2?.(),Z2=void 0,B3()||l.classList.add("catalog-swapped"),e.replaceWith(l),F2();return document.title=c.title,document.body.toggleAttribute("data-catalog-busy",c.body.hasAttribute("data-catalog-busy")),j6(c),c2(),V2(!0),m}function O3(){clearTimeout(N6),document.body.hasAttribute("data-catalog-busy")&&(N6=window.setTimeout(ft,2500))}async function ft(){let c=location.href;try{let e=await fetch(c,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(e.ok&&location.href===c&&!V0){let l=l7(await e.text());!l.body.hasAttribute("data-catalog-busy")&&location.href===c&&!V0&&i7(l)}}catch{}finally{O3()}}function Ct(c){let e=c?document.getElementById(decodeURIComponent(c.slice(1))):null;if(!e)return!1;let l=e.closest("details");return l&&(l.open=!0),e.scrollIntoView(),!0}async function W3(c,e,l){T3?.(),V0?.abort();let h=new AbortController;V0=h;let o=document.querySelector("main");o?.setAttribute("aria-busy","true");try{let m=await fetch(c,{method:l?"POST":"GET",body:l,signal:h.signal,cache:"no-store"});if(!m.ok)throw new Error("Catalog request failed.");let r=l7(await m.text());if(h.signal.aborted)return;if(!r.querySelector("main")||!r.querySelector(".catalog-floating-navigation"))throw new Error("Catalog response was incomplete.");let n=await bt(r);if(h.signal.aborted)return;let d=A=>(new URL(A).pathname.replace(/\/+$/,"")||"/")===$0,b=ut()&&d(location.href)&&d(c.href)?scrollY:null;if(e==="push"){O6.set(location.href,scrollY);let A=new URL(m.url);A.hash=c.hash,A.href!==location.href&&history.pushState({catalogVisit:!0},"",A)}let x=()=>{let A=i7(r);if(n(),e==="pop")scrollTo(0,O6.get(location.href)??0);else if(!Ct(location.hash)&&!l)if(b!==null)scrollTo(0,b);else if(A){let f=document.querySelector("[data-detail-content]");f&&f.getBoundingClientRect().top<0&&f.scrollIntoView({block:"start"})}else{scrollTo(0,0);let f=document.querySelector("main h1");f?.setAttribute("tabindex","-1"),f?.focus({preventScroll:!0})}},S=document.querySelector(".library-page[data-library]")?.dataset.library,Z=S!==void 0&&S===r.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,Z)x();else{let A=U1?.querySelector(".site-navbar"),f=A&&q6(B2.get(A)??A),u=r.querySelector(".catalog-floating-navigation .site-navbar"),L=u&&q6(u);f&&L&&f[0]===L[0]&&f[1]!==L[1]&&(document.documentElement.dataset.navDirection=L[1]>f[1]?"forward":"back"),await K6(x)}}catch{if(!h.signal.aborted)if(!l)location.assign(c);else{let m=document.createElement("p");m.className="status",m.setAttribute("role","alert"),m.textContent="Could not start the GitHub refresh. Try again in a moment.",o?.prepend(m)}}finally{V0===h&&(V0=void 0,o?.removeAttribute("aria-busy"),O3())}}document.addEventListener("click",c=>{let e=c.target instanceof Element?c.target:null;if(!e)return;let l=e.closest("[data-widget-embed]");if(l){let m=l.dataset.widgetEmbed,r=l.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(m&&r){let n=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&Y6.matches,d=document.createElement("iframe");d.src=`https://discord.com/widget?id=${encodeURIComponent(m)}&theme=${n?"dark":"light"}`,d.title="Discord server widget",d.width="100%",d.height="420",d.setAttribute("allowtransparency","true"),d.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),r.replaceChildren(d),r.hidden=!1,l.remove()}return}let h=e.closest("[data-dialog-open]");if(h){let m=h.dataset.dialogOpen,r=m?document.getElementById(m):null;r instanceof HTMLDialogElement&&r.showModal();return}let o=e.closest("[data-dialog-close]");if(o){let m=o.closest("dialog");m instanceof HTMLDialogElement&&m.close();return}e instanceof HTMLDialogElement&&e.classList.contains("feature-dialog")&&e.close()});document.addEventListener("click",c=>{if(c.defaultPrevented||c.button!==0||c.metaKey||c.ctrlKey||c.altKey||c.shiftKey)return;let e=c.target instanceof Element?c.target.closest("a[href]"):null;if(!e||e.target||e.hasAttribute("download"))return;let l=new URL(e.href);l.origin!==location.origin||!zt(l.pathname)||l.pathname===location.pathname&&l.search===location.search&&l.hash||(c.preventDefault(),l.href!==location.href&&W3(l,"push"))});document.addEventListener("submit",c=>{let e=c.target;if(!(e instanceof HTMLFormElement))return;let l=c.submitter instanceof HTMLButtonElement?c.submitter.value:"",h=e.method==="post"&&["discover","refresh-all","refresh"].includes(l);if(e.id!=="catalog-query"&&!h||(c.preventDefault(),h&&(V0||document.body.hasAttribute("data-catalog-busy"))))return;let o=new URLSearchParams;for(let[r,n]of new FormData(e,c.submitter))typeof n=="string"&&o.append(r,n);let m=new URL(e.getAttribute("action")||location.href,location.href);h||(m.search=o.toString()),W3(m,"push",h?o:void 0)});window.addEventListener("popstate",()=>{W3(new URL(location.href),"pop")});h7(document);F2();O3();function xt(c,e){let l=c.getBoundingClientRect(),h=e.offsetWidth,o=Math.min(Math.max(8,l.left+l.width/2-h/2),innerWidth-h-8),m=l.bottom+12+e.offsetHeight<=innerHeight;e.style.left=`${o}px`,e.style.top=`${m?l.bottom+12:Math.max(8,l.top-12-e.offsetHeight)}px`,e.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,l.left+l.width/2-o),h-16)}px`),e.dataset.side=m?"below":"above"}function K3(c){for(let e of document.querySelectorAll(".health-peek:popover-open"))c instanceof Node&&(e.contains(c)||document.querySelector(`[popovertarget="${e.id}"]`)?.contains(c))||e.hidePopover()}document.addEventListener("pointerdown",c=>K3(c.target),!0);addEventListener("scroll",()=>K3(),{passive:!0,capture:!0});addEventListener("resize",()=>K3());document.addEventListener("toggle",c=>{let e=c.target;if(!(e instanceof HTMLElement)||!e.classList.contains("health-peek")||!e.matches(":popover-open"))return;let l=document.querySelector(`[popovertarget="${e.id}"]`);l&&xt(l,e)},!0);var o7=matchMedia("(hover: hover) and (pointer: fine)"),S2=0;document.addEventListener("pointerover",c=>{if(!o7.matches)return;let e=c.target.closest("[data-health-peek]");e&&(clearTimeout(S2),S2=window.setTimeout(()=>{let l=document.getElementById(e.getAttribute("popovertarget")??"");l&&!l.matches(":popover-open")&&l.showPopover()},250))});document.addEventListener("pointerout",c=>{if(!o7.matches)return;let e=c.target.closest("[data-health-peek], .health-peek"),l=c.relatedTarget?.closest("[data-health-peek], .health-peek");!e||l||(clearTimeout(S2),S2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function Y3(c=document){let e=c.querySelector("[data-whats-new-tour]");if(!e||e.dataset.bound)return;e.dataset.bound="1";let l=e.dataset.latest??"",h=e.querySelector("[data-tour-slides]"),o=e.querySelector("[data-tour-count]"),m=e.querySelector('[data-tour-step="-1"]'),r=e.querySelector('[data-tour-step="1"]'),n=h.children.length,d=0,b=0,x=()=>Math.min(n-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),S=()=>{o.textContent=`${d+1} of ${n}`,m.disabled=d===0,r.textContent=d===n-1?r.dataset.doneLabel:r.dataset.nextLabel},Z=()=>{S1("catalog-whats-new-seen",l,""),e.hidden=!0,document.documentElement.removeAttribute("data-tour-showing")},A=M=>{let F=d+M;if(F>=n)return Z();d=Math.max(0,F),S(),b=Date.now(),h.scrollTo({left:d*h.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},f=0;h.addEventListener("scroll",()=>{clearTimeout(f),f=window.setTimeout(()=>{Date.now()-b<700||(d=x(),e.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),S())},120)},{passive:!0}),m.addEventListener("click",()=>A(-1)),r.addEventListener("click",()=>A(1));for(let M of e.querySelectorAll("[data-tour-close], [data-tour-done]"))M.addEventListener("click",Z);e.addEventListener("keydown",M=>{M.key==="Escape"?Z():M.key==="ArrowRight"?A(1):M.key==="ArrowLeft"&&A(-1)});let u=()=>{m0(e),e.hidden=!1,document.documentElement.setAttribute("data-tour-showing",""),d=0,h.scrollTo({left:0}),S(),r.focus({preventScroll:!0})};e.addEventListener("tour:open",u);let L=!1;try{L=localStorage.getItem("catalog-whats-new-seen")===l}catch{L=!0}e.hasAttribute("data-autoshow")&&!L&&u()}Y3();document.addEventListener("click",c=>{if(!c.target.closest("[data-tour-open]"))return;let e=document.querySelector("[data-whats-new-tour]");e&&(Y3(e.parentElement??document),e.dispatchEvent(new Event("tour:open")))});

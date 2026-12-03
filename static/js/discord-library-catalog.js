function S3(c,e){let h=(typeof c.source=="function"?c.source:()=>c.source)()??window,o=Math.max(1,c.threshold??16),m=new AbortController,i=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let d=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,d.scrollHeight-innerHeight))},n=!1,u=i(),g=0;return h.addEventListener("scroll",()=>{g||(g=requestAnimationFrame(()=>{g=0;let d=i();if(n){if(u=Math.max(u,d),u-d<o&&d>0)return;n=!1}else{if(u=Math.min(u,d),d-u<o)return;n=!0}u=d,e(n)}))},{passive:!0,signal:m.signal}),()=>{m.abort(),cancelAnimationFrame(g)}}function o8(c,e){let l=c.getBoundingClientRect(),h=l.width*l.height,o=0,m=0,i=!1;if(!h)return{tone:"light",busy:!1};for(let n of e){let u=(n.getAttribute("data-navbar-backdrop")??"").split(/\s+/),g=n.getBoundingClientRect(),d=Math.min(g.right,l.right)-Math.max(g.left,l.left),Z=Math.min(g.bottom,l.bottom)-Math.max(g.top,l.top);if(d<=0||Z<=0)continue;let y=d*Z/h;u.includes("dark")&&(o+=y),u.includes("light")&&(m+=y),u.includes("busy")&&y>.18&&(i=!0)}return{tone:o>=.5&&o>m?"dark":"light",busy:i}}function r8(c,e,l){let h,o,m,i={tone:"light",busy:!1},n=null,u,g=0;function d(){let f=o?.adaptiveTint,M=typeof f=="object"?f.busy??34:34,E=f&&i.busy?Math.min(h??60,M):h;E!==n&&(n=E,c.classList.toggle("lg-navbar--custom-tint",E!==void 0),c.classList.toggle("lg-navbar--clear",E===100),l?.setTransparency(E),E===void 0?c.style.removeProperty("--lg-nav-tint"):c.style.setProperty("--lg-nav-tint",String(1-E/100)))}function Z(){let f=o?.regions??"[data-navbar-backdrop]";return typeof f=="string"?document.querySelectorAll(f):f()}function y(){if(!o&&!m){c.hasAttribute("data-lg-navbar-backdrop")&&c.removeAttribute("data-lg-navbar-backdrop"),c.classList.remove("lg-navbar--busy"),i={tone:"light",busy:!1},d();return}let f=o?o8(c,Z()):{tone:"light",busy:!1};i={tone:m?.tone??f.tone,busy:m?.busy??f.busy},c.getAttribute("data-lg-navbar-backdrop")!==i.tone&&c.setAttribute("data-lg-navbar-backdrop",i.tone),c.classList.toggle("lg-navbar--busy",i.busy),d()}function V(){g||(g=e.frame(()=>{g=0,y()}))}return{setTransparency(f){if(f!==void 0&&(!Number.isFinite(f)||f<0||f>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=f,d()},setContrast(f){if(o=f===!0?{}:f||void 0,c.classList.toggle("lg-navbar--no-halo",o?.halo===!1),c.classList.toggle("lg-navbar--no-glow",o?.glow===!1),u?.abort(),u=void 0,o){u=new AbortController;let M={passive:!0,capture:!0,signal:u.signal};addEventListener("scroll",V,M),addEventListener("resize",V,M)}y()},setBackdrop(f){m=f&&(f.tone!==void 0||f.busy!==void 0)?{...f}:void 0,y()},update:y,destroy(){u?.abort()}}}var n8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,$0=new Set,I4=!1;function m8(c){$0.add(c),!(I4||typeof document>"u")&&(I4=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let e of[...$0])e()}))}function N1(c,e,{response:l=.35,dampingRatio:h=1,precision:o=.1,onRest:m}={}){let i=(2*Math.PI/l)**2,n=4*Math.PI*h/l,u=c,g=0,d=c,Z=0,y=0,V=()=>{cancelAnimationFrame(Z),f()},f=()=>{$0.delete(V),u=d,g=0,Z=0,e(u),m?.(u)},M=E=>{let F=Math.min((E-y)/1e3,.1);y=E;let z=Math.max(4,Math.ceil(F*240));for(let A=0;A<z;A++){let P=F/z;g+=(-i*(u-d)-n*g)*P,u+=g*P}if(Math.abs(g)<o*10&&Math.abs(u-d)<o){f();return}e(u),Z=requestAnimationFrame(M)};return{to(E,F){if(d=E,n8()){cancelAnimationFrame(Z),f();return}F!==void 0&&(g=F),Z||(y=performance.now(),Z=requestAnimationFrame(M),m8(V))},set(E){$0.delete(V),cancelAnimationFrame(Z),Z=0,u=d=E,g=0,e(u)},stop(){$0.delete(V),cancelAnimationFrame(Z),Z=0,g=0},get value(){return u},get target(){return d},get moving(){return Z!==0}}}var v8=.55;function R4(c,e,l=v8){if(e<=0||c===0)return 0;let h=(1-1/(l*Math.abs(c)/e+1))*e;return c<0?-h:h}function G4(c,e,l,h){return c>l?l+R4(c-l,h):c<e?e-R4(e-c,h):c}var g8=0;function u8(c){let e=new Map;function l(o,m,i,n){if(!c()){n?.();return}let u=N1(m,g=>{o.style.scale=String(Math.max(0,g))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{o.style.removeProperty("scale"),n?.()}});u.set(m),u.to(i)}function h(o,m){let i=e.get(o),n=m&&!("count"in m&&m.count<=0)?m:null;if(i&&(i.text.remove(),i.describedBy===null?o.removeAttribute("aria-describedby"):o.setAttribute("aria-describedby",i.describedBy),e.delete(o),!n)){let y=i.badge;l(y,1,0,()=>y.remove())}if(!n)return;let u=i?.badge??document.createElement("span"),g=u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"");u.className="lg-navbar__badge",u.setAttribute("aria-hidden","true"),delete u.dataset.tone;let d=document.createElement("span");if(d.className="lg-navbar__sr",d.id=`lg-navbar-badge-${++g8}`,"count"in n){let y=n.max??99;u.dataset.kind="count",u.textContent=n.count>y?`${y}+`:String(n.count),d.textContent=n.label??`${n.count} new`}else"dot"in n?(u.dataset.kind="dot",u.textContent="",d.textContent=n.label??"New"):(u.dataset.kind="status",u.dataset.tone=n.status,u.textContent="",d.textContent=n.label);let Z=o.getAttribute("aria-describedby");i||o.append(u),o.append(d),o.setAttribute("aria-describedby",[Z,d.id].filter(Boolean).join(" ")),e.set(o,{badge:u,text:d,describedBy:Z}),i?g!==u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"")&&l(u,1.35,1):l(u,0,1)}return{entries:e,set:h,forget:o=>{e.delete(o)},destroy(){for(let[o,m]of e)m.badge.remove(),m.text.remove(),m.describedBy===null?o.removeAttribute("aria-describedby"):o.setAttribute("aria-describedby",m.describedBy);e.clear()}}}var O4=":scope > button, :scope > a[href]",k3="data-navbar-context",p8="M5 12h.01M12 12h.01M19 12h.01",d8="M12 5h.01M12 12h.01M12 19h.01",H2=":scope > [data-navbar-section]",Y1=c=>[...c.querySelectorAll(O4)],L3=c=>c.hasAttribute("data-navbar-action"),H3=c=>!c.closest("[data-navbar-no-swipe]"),z1=c=>!c.hidden&&!(c instanceof HTMLButtonElement&&c.disabled)&&!c.closest("[inert]")&&c.getClientRects().length>0&&!(c.hasAttribute("data-navbar-hide-icon")&&c.hasAttribute("data-navbar-hide-label")),c0=c=>{let e=Number(c.getAttribute("data-navbar-row"));return Number.isFinite(e)&&e>0?e:void 0},T1=c=>parseFloat(c)||0;function Z3(c){let e="http://www.w3.org/2000/svg",l=document.createElementNS(e,"svg");for(let[o,m]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))l.setAttribute(o,m);l.setAttribute("data-navbar-icon","");let h=document.createElementNS(e,"path");return h.setAttribute("d",c),l.append(h),l}function j4(c){if(c)return c===!0?{style:"menu"}:typeof c=="string"?{style:c}:c}function z8(c,e,l){let h;function o(i,n={}){h&&m(!1),l.closePopovers();let u=c.contains(document.activeElement),g=n.placement??"replace",d=g instanceof HTMLElement?g:void 0;if(d&&(!c.contains(d)||d===c))throw new Error("The placement must be a section or item of this navbar.");let Z=d!==void 0&&!d.hasAttribute("data-navbar-section"),y=i.map(F=>({node:F,className:F.className,style:F.getAttribute("style")})),V;if(n.back){let F=n.back===!0?{}:n.back;V=document.createElement("button"),V.type="button",V.className="lg-navbar__back";for(let P of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])V.setAttribute(P,P==="data-navbar-overflow"?"never":"");let z=F.icon?F.icon.cloneNode(!0):Z3("M15 5l-7 7 7 7");z.setAttribute("data-navbar-icon",""),z.setAttribute("aria-hidden","true");let A=document.createElement("span");A.setAttribute("data-navbar-label",""),A.textContent=F.label??"Back",V.append(z,A)}let f=[],M=V?[V,...i]:[...i];if(Z)f.push(...M);else{let F;for(let z of M){if(z.hasAttribute("data-navbar-section")){F=void 0,f.push(z);continue}F||(F=document.createElement("div"),F.setAttribute("data-navbar-section",""),F.setAttribute("data-navbar-generated",""),f.push(F)),F.append(z)}}let E=n.look;for(let F of f)if(F.setAttribute(k3,""),n.className&&F.classList.add(...n.className.split(/\s+/).filter(Boolean)),!!E){for(let[z,A]of Object.entries(e)){let P=E.colors?.[z];P&&F.style.setProperty(A,P)}E.background!==void 0&&CSS.supports("background",E.background)&&F.style.setProperty("--lg-nav-background",E.background),E.transparency!==void 0&&F.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,E.transparency))/100))}if(h={inserted:f,restore:y,back:V,replace:g==="replace",hidden:d,onBack:n.onBack,current:l.items().find(F=>F.getAttribute("aria-current")==="page"),label:c.getAttribute("aria-label")},g==="replace")c.append(...f),c.classList.add("lg-navbar--context"),c.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),c.style.removeProperty("--_lg-rows-width");else if(g==="start"){let F=[...c.children].find(z=>z.matches("[data-navbar-section], button, a[href]"));for(let z of f)c.insertBefore(z,F??null)}else g==="end"?c.append(...f):d&&(d.after(...f),d.setAttribute("data-navbar-context-hidden",""));n.label&&c.setAttribute("aria-label",n.label),l.sync(),u&&(V??l.items().find(F=>f.some(z=>z.contains(F))&&z1(F)))?.focus({preventScroll:!0})}function m(i=!0){if(!h)return;let{inserted:n,restore:u,current:g,label:d,hidden:Z,back:y}=h,V=n.some(f=>f.contains(document.activeElement));for(let f of n){for(let M of f.querySelectorAll('[aria-current="page"]'))M.removeAttribute("aria-current");f.getAttribute("aria-current")==="page"&&f.removeAttribute("aria-current"),f.remove()}y?.remove();for(let{node:f,className:M,style:E}of u)f.remove(),f.removeAttribute(k3),f.className=M,E===null?f.removeAttribute("style"):f.setAttribute("style",E);Z?.removeAttribute("data-navbar-context-hidden"),h=void 0,c.classList.remove("lg-navbar--context"),d===null?c.removeAttribute("aria-label"):c.setAttribute("aria-label",d),g?.isConnected&&l.markCurrent(g),l.sync(),i&&V&&(g&&z1(g)?g:l.lastMore()??l.items().find(z1))?.focus({preventScroll:!0})}return{get state(){return h},show:o,hide:m}}var A3=new Map;function b8(c,e,l,h,o,m){let i=e.group?A3.get(e.group)??new Set:void 0,n={itemAt:l,enabled:h,hooks:m};i&&e.group&&(e.swipe!==!1&&c.classList.add("lg-navbar--hover-group"),i.add(n),A3.set(e.group,i));function u(w,k){let G=l(w);if(G||!k||!i)return G;for(let b of i){if(b===n||!b.enabled())continue;let O=b.itemAt(w);if(O)return O}}let g=matchMedia("(prefers-reduced-motion: reduce)"),d,Z,y,V,f,M,E=!1,F=0,z=0,A;function P(w){let k=w&&i&&!l(w)?[...i].find(G=>G!==n&&G.enabled()&&G.itemAt(w)):void 0;A&&A!==k&&A.hooks?.handoff(void 0),k&&k.hooks?.handoff(w),!!k!=!!A&&m?.away(!!k),A=k}function H(w){P(void 0),clearTimeout(f),V=void 0;let k=M;if(M=void 0,!!E&&(E=!1,w&&!e.keep)){for(let{scroller:G,x:b,y:O}of k??[])G.scrollTo({left:b,top:O,behavior:g.matches?"instant":"smooth"});e.onPreviewEnd?.()}}function j(w,k){if(e.onPreview){E=!0,e.onPreview(w);return}if(!(w instanceof HTMLAnchorElement))return;let G=new URL(w.href),b=new URL(location.href);if(!G.hash||G.origin!==b.origin||G.pathname!==b.pathname||G.search!==b.search)return;let O;try{O=decodeURIComponent(G.hash.slice(1))}catch{return}let e1=document.getElementById(O);if(e1){M??=[{scroller:window,x:scrollX,y:scrollY}];for(let B=e1.parentElement;B&&B!==document.scrollingElement;B=B.parentElement)!M.some(({scroller:N})=>N===B)&&(B.scrollHeight>B.clientHeight||B.scrollWidth>B.clientWidth)&&M.push({scroller:B,x:B.scrollLeft,y:B.scrollTop});E=!0,e1.scrollIntoView({block:"start",behavior:k||g.matches?"instant":"smooth"})}}function I(w,k=!1){F=w.clientX,z=w.clientY;let G=h()?u(document.elementFromPoint(F,z),k):void 0;if(!G){H(!0);return}if(k&&P(G),V===G)return;clearTimeout(f),V=G;let b=Number.isFinite(e.delay)?Math.max(0,e.delay??0):0,O=()=>{h()&&u(document.elementFromPoint(F,z),k)===G&&j(G,k)};b?f=setTimeout(O,b):O()}let W=w=>{w.pointerType!=="touch"&&!w.buttons&&I(w)};return c.addEventListener("pointerover",W,{signal:o}),c.addEventListener("pointermove",W,{signal:o}),c.addEventListener("pointerleave",()=>{!d&&!y&&H(!0)},{signal:o}),c.addEventListener("pointerdown",w=>{H(!1),e.swipe!==!1&&w.pointerType==="touch"&&w.isPrimary&&(Z=w.pointerId),e.swipe!==!1&&w.pointerType!=="touch"&&w.isPrimary&&w.button===0&&w.target instanceof Element&&l(w.target)&&(d={id:w.pointerId,x:w.clientX,y:w.clientY})},{signal:o}),window.addEventListener("pointermove",w=>{d?.id===w.pointerId&&Math.hypot(d.x-w.clientX,d.y-w.clientY)>=8&&I(w,!0)},{signal:o,passive:!0}),window.addEventListener("pointerup",w=>{if(d?.id!==w.pointerId&&!(y&&Z===w.pointerId))return;let k=document.elementFromPoint(w.clientX,w.clientY),G=l(k),b=h()?u(k,!0):void 0,O=d??y;d=void 0,b&&!G&&O&&Math.hypot(w.clientX-O.x,w.clientY-O.y)>=8?(y=void 0,w.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:w.pointerId})),b.click(),H(!1)):w.pointerType!=="touch"&&H(!G)},{capture:!0,signal:o}),window.addEventListener("pointercancel",w=>{d?.id===w.pointerId&&(d=void 0,H(!0))},{signal:o}),c.addEventListener("touchstart",w=>{if(e.swipe===!1||!h()||w.touches.length!==1||!(w.target instanceof Element)||!l(w.target))return;let k=w.touches[0];y={id:k.identifier,x:k.clientX,y:k.clientY}},{signal:o,passive:!0}),c.addEventListener("touchmove",w=>{let k=w.touches.length===1?w.touches[0]:void 0;y&&k?.identifier===y.id&&Math.hypot(k.clientX-y.x,k.clientY-y.y)>=8&&I(k,!0)},{signal:o,passive:!0}),c.addEventListener("touchend",w=>{if(!y)return;let k=[...w.changedTouches].find(B=>B.identifier===y?.id);if(!k)return;let G=y;y=void 0;let b=document.elementFromPoint(k.clientX,k.clientY),O=l(b),e1=h()?u(b,!0):void 0;e1&&!O&&Math.hypot(k.clientX-G.x,k.clientY-G.y)>=8?(Z!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:Z})),w.cancelable&&w.preventDefault(),e1.click(),H(!1)):H(!O),Z=void 0},{signal:o}),c.addEventListener("touchcancel",()=>{y&&(y=void 0,H(!0))},{signal:o}),window.addEventListener("wheel",()=>H(!1),{signal:o,passive:!0}),c.addEventListener("click",()=>H(!1),{signal:o,capture:!0}),()=>{d=y=void 0,H(!1),i&&e.group&&(c.classList.remove("lg-navbar--hover-group"),i.delete(n),i.size||A3.delete(e.group))}}function w8(c,e,l,h,o){function m(g){let d=g.closest(".lg-popover");return[...(d??c).querySelectorAll("button, a[href]")].filter(y=>y.closest("[inert]")||y.hidden||!y.getClientRects().length||y instanceof HTMLButtonElement&&y.disabled?!1:!!d||!y.closest(".lg-popover"))}function i(g,d){let Z=g.map(V=>({control:V,box:V.getBoundingClientRect()}));Z.sort((V,f)=>V.box.top-f.box.top);let y=[];for(let V of Z){let f=y.at(-1),M=V.box.top+V.box.height/2;f&&M<f[0].box.bottom?f.push(V):y.push([V])}return y.map(V=>V.sort((f,M)=>d?M.box.left-f.box.left:f.box.left-M.box.left).map(({control:f})=>f))}c.addEventListener("keydown",g=>{if(h.keyboardNavigation===!1||g.altKey||g.ctrlKey||g.metaKey||g.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(g.key))return;let d=g.target instanceof HTMLElement?g.target.closest("button, a[href]"):null;if(!d||!c.contains(d))return;let Z=m(d);if(!Z.includes(d))return;let y=getComputedStyle(c).direction==="rtl",f=!!d.closest(".lg-popover")||o.vertical(),M=f?[Z]:i(Z,y),E=M.flat(),F;if(g.key==="Home")F=E[0];else if(g.key==="End")F=E.at(-1);else if(f){let z=g.key==="ArrowDown"?1:g.key==="ArrowUp"?-1:0;if(!z)return;F=E[(E.indexOf(d)+z+E.length)%E.length]}else if(g.key==="ArrowLeft"||g.key==="ArrowRight"){let z=g.key==="ArrowRight"!==y;F=E[(E.indexOf(d)+(z?1:-1)+E.length)%E.length]}else{let z=M.findIndex(j=>j.includes(d)),A=M[z+(g.key==="ArrowDown"?1:-1)];if(!A)return;let P=d.getBoundingClientRect(),H=P.left+P.width/2;F=A.reduce((j,I)=>{let W=w=>{let k=w.getBoundingClientRect();return Math.abs(k.left+k.width/2-H)};return W(I)<W(j)?I:j})}!F||F===d||(g.preventDefault(),F.focus())},{signal:e});let n;function u(g){n||(n=document.createElement("span"),n.className="lg-navbar__sr",n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),c.append(n),l.add(()=>n?.remove())),n.textContent="",l.frame(()=>{n&&(n.textContent=g)})}c.addEventListener("keydown",g=>{if(!h.reorderable||!g.altKey)return;let d=o.buttonAt(g);if(!d)return;let Z=!o.vertical()&&getComputedStyle(c).direction==="rtl",y=g.key===(o.vertical()?"ArrowUp":"ArrowLeft")?-1:g.key===(o.vertical()?"ArrowDown":"ArrowRight")?1:0,V=Z?-y:y,f=o.reorderPeers(d),M=f[f.indexOf(d)+V];if(!V||!M)return;g.preventDefault(),o.moveTo(d,M);let E=o.reorderPeers(d),F=E.indexOf(d)+1;u(h.reorderAnnouncement?.(d,F,E.length)??`Moved ${d.getAttribute("aria-label")||d.textContent?.trim()||"item"} to position ${F} of ${E.length}`)},{signal:e})}function M8(c){let e=[],l=new Set,h=c.aborted,o=()=>{h=!0;for(let m of l)cancelAnimationFrame(m);l.clear();for(let m of e.splice(0).reverse())try{m()}catch(i){queueMicrotask(()=>{throw i})}};return h||c.addEventListener("abort",o,{once:!0}),{add(m){return h?m():e.push(m),m},frame(m){if(h)return 0;let i=requestAnimationFrame(n=>{l.delete(i),m(n)});return l.add(i),i},observe(m){return h?m.disconnect():e.push(()=>m.disconnect()),m},get disposed(){return h}}}function F3(c,e){let l=typeof c=="function"?c(e):typeof c=="object"?Object.entries(c).filter(([h])=>Number(h)<=e).sort(([h],[o])=>Number(o)-Number(h))[0]?.[1]:c;return l===void 0||Number.isNaN(l)?1/0:Math.max(0,Math.floor(l))}function f8(c,e){let l=c?.trim();if(!l)return 1/0;if(!l.includes(":"))return F3(Number(l),e);let h={};for(let o of l.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(o[1])]=o[2]==="none"?1/0:Number(o[2]);return F3(h,e)}var C8=0,x8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,L8='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function N4(c,e,l={}){let h=new AbortController,{signal:o}=h,m=l.container??c.closest(".lg-navbar")??document.body,i=m===document.body,n=document.createElement("div");n.className=`lg-popover${l.className?` ${l.className}`:""}`,n.id=`lg-popover-${++C8}`,n.hidden=!0,n.setAttribute("role","group");let u=l.label??c.getAttribute("aria-label")??c.textContent?.trim();u&&n.setAttribute("aria-label",u),i&&(n.style.position="fixed");let g=document.createElement("div");if(g.className="lg-popover__body",n.append(g),l.pointer!==!1){let b=document.createElement("span");b.className="lg-popover__pointer",b.setAttribute("aria-hidden","true"),n.append(b)}m.append(n);let d={controls:c.getAttribute("aria-controls"),expanded:c.getAttribute("aria-expanded"),popup:c.getAttribute("aria-haspopup")};c.setAttribute("aria-controls",n.id),c.setAttribute("aria-expanded","false");let Z=!1,y=0;function V(b){g.replaceChildren(...b instanceof Node?[b]:b),Z&&M()}V(e);function f(){if(l.boundary)return l.boundary.getBoundingClientRect();let b=window.visualViewport,O=b?.offsetLeft??0,e1=b?.offsetTop??0,B=O+(b?.width??document.documentElement.clientWidth),N=e1+(b?.height??innerHeight);for(let U=m.parentElement;U&&U!==document.body;U=U.parentElement){if(getComputedStyle(U).overflow==="visible")continue;let J=U.getBoundingClientRect();O=Math.max(O,J.left),e1=Math.max(e1,J.top),B=Math.min(B,J.right),N=Math.min(N,J.bottom)}return new DOMRect(O,e1,Math.max(0,B-O),Math.max(0,N-e1))}function M(){if(!Z)return;let b=f(),O=c.getBoundingClientRect(),B=((typeof l.anchor=="function"?l.anchor():l.anchor)??c).getBoundingClientRect(),N=l.gap??10,U=8,J=B.top-b.top-U,o1=b.bottom-B.bottom-U;g.style.maxHeight=`${Math.max(120,Math.max(J,o1)-N-10)}px`,n.style.setProperty("--_lg-popover-room",`${Math.max(120,b.width-2*U)}px`);let r1=n.offsetWidth,A1=n.offsetHeight,C=l.placement==="below"?"below":l.placement==="above"||O.top+O.height/2>b.top+b.height/2?"above":"below";C==="above"&&J<A1+N&&o1>J?C="below":C==="below"&&o1<A1+N&&J>o1&&(C="above");let q=O.left+O.width/2,D=Math.max(b.left+U,Math.min(q-r1/2,b.right-U-r1)),Q=C==="above"?B.top-N-A1:B.bottom+N,_=0,K=0;if(!i){let p1=m.getBoundingClientRect();_=p1.left+m.clientLeft-m.scrollLeft,K=p1.top+m.clientTop-m.scrollTop}n.style.left=`${Math.round(D-_)}px`,n.style.top=`${Math.round(Q-K)}px`,n.dataset.side=C;let c1=parseFloat(getComputedStyle(n).borderTopLeftRadius)||12,i1=Math.min(r1/2,Math.max(10,Math.min(c1,A1/2)));n.style.setProperty("--lg-popover-pointer-x",`${Math.max(i1,Math.min(r1-i1,q-D))}px`)}function E(){y||(y=requestAnimationFrame(()=>{y=0,M()}))}let F,z,A=()=>typeof l.spring=="function"?l.spring():!!l.spring;function P(b){let O=A();if(!F||z!==O){let e1=F?.value??0;F?.stop(),z=O,F=N1(e1,B=>{let N=n.dataset.side==="below"?-6:6;n.style.opacity=String(Math.max(0,Math.min(1,B))),n.style.transform=`translateY(${(N*(1-B)).toFixed(2)}px) scale(${(.9+.1*B).toFixed(4)})`},{response:O?.34:.26,dampingRatio:O?.72:1,precision:.002,onRest:B=>{if(B<.5)return H();n.style.removeProperty("opacity"),n.style.removeProperty("transform")}})}n.hidden=!1,n.style.pointerEvents=b?"":"none",b?n.removeAttribute("inert"):n.setAttribute("inert",""),F.moving||F.set(F.value),F.to(b?1:0)}function H(){F?.stop();for(let b of["opacity","transform","pointer-events"])n.style.removeProperty(b);n.removeAttribute("inert"),n.hidden=!0}function j(b){if(x8()){H(),F=void 0,n.hidden=!b;return}P(b)}function I({focus:b=!1}={}){o.aborted||(Z||(Z=!0,c.setAttribute("aria-expanded","true"),n.hidden=!1,M(),j(!0),l.onOpen?.()),b&&n.querySelector(L8)?.focus({preventScroll:!0}))}function W({restoreFocus:b,reason:O="api"}={}){if(!Z)return;let e1=n.contains(document.activeElement);Z=!1,c.setAttribute("aria-expanded","false"),j(!1),(b??e1)&&c.focus({preventScroll:!0}),l.onClose?.(O)}function w(b){Z?W({reason:"trigger"}):I(b)}l.bindTrigger!==!1&&c.addEventListener("click",b=>w({focus:b.detail===0}),{signal:o});let k;document.addEventListener("pointerdown",b=>{!Z||!(b.target instanceof Node)||n.contains(b.target)||c.contains(b.target)||(l.closeOnScroll||b.pointerType==="mouse"?W({reason:"outside"}):k={id:b.pointerId,x:b.clientX,y:b.clientY})},{capture:!0,signal:o}),document.addEventListener("pointermove",b=>{k?.id===b.pointerId&&Math.hypot(b.clientX-k.x,b.clientY-k.y)>10&&(k=void 0)},{capture:!0,passive:!0,signal:o}),document.addEventListener("pointercancel",()=>{k=void 0},{capture:!0,signal:o}),document.addEventListener("pointerup",b=>{k?.id===b.pointerId&&(k=void 0,Z&&W({reason:"outside"}))},{capture:!0,signal:o}),addEventListener("scroll",b=>{k&&(k=void 0),l.closeOnScroll&&Z&&!(b.target instanceof Node&&n.contains(b.target))&&W({reason:"scroll"})},{passive:!0,capture:!0,signal:o}),document.addEventListener("keydown",b=>{if(!Z||b.key!=="Escape")return;let O=n.contains(document.activeElement)||c===document.activeElement;W({reason:"escape",restoreFocus:O})},{signal:o}),n.addEventListener("focusout",b=>{let O=b.relatedTarget;Z&&O instanceof Node&&!n.contains(O)&&!c.contains(O)&&W({reason:"outside",restoreFocus:!1})},{signal:o}),n.addEventListener("click",b=>{if(l.closeOnSelect===!1||!(b.target instanceof Element))return;let O=b.target.closest("button, a[href]");O&&n.contains(O)&&W({reason:"selection",restoreFocus:b.detail===0})},{signal:o}),addEventListener("resize",E,{passive:!0,signal:o}),addEventListener("scroll",E,{passive:!0,capture:!0,signal:o});let G=new ResizeObserver(E);return G.observe(n),G.observe(c),{element:n,body:g,trigger:c,get open(){return Z},show:I,hide:W,toggle:w,position:M,setContent:V,destroy(){h.abort(),G.disconnect(),cancelAnimationFrame(y),F?.stop(),n.remove();for(let[b,O]of[["aria-controls",d.controls],["aria-expanded",d.expanded],["aria-haspopup",d.popup]])O===null?c.removeAttribute(b):c.setAttribute(b,O)}}}var H8="http://www.w3.org/2000/svg",A8=0;function L0(c,e){let l=document.createElementNS(H8,c);for(let[h,o]of Object.entries(e))l.setAttribute(h,String(o));return l}function W4(c,e){if(e){let l=Math.max(6,Math.min(48,c*.95));return{rim:l,scale:Math.ceil(l*1.05),bevel:!0}}return{rim:Math.max(6,c*.7),scale:Math.round(c*3),bevel:!1}}function V8(c,e,l,h){let o=new Uint8ClampedArray(c*e*4),m=Math.max(4,Math.min(l,c/2,e/2)),{rim:i,scale:n,bevel:u}=W4(m,h),g=(f,M)=>Math.sign(f)*Math.max(0,Math.abs(f)-M),d=c/2-m,Z=e/2-m,y=Math.max(0,Math.ceil(m-.5)),V=(f,M,E,F)=>{let z=(M*c+f)*4;o[z]=E,o[z+1]=F,o[z+2]=128,o[z+3]=255};for(let f=0;f<Math.ceil(e/2);f++){let M=f+.5-e/2,E=g(M,Z),F=e-1-f;for(let z=0;z<Math.ceil(c/2);z++){if(z>y){let G=(f*c+y)*4,b=(F*c+y)*4;V(z,f,o[G],o[G+1]),V(c-1-z,f,o[G],o[G+1]),V(z,F,o[b],o[b+1]),V(c-1-z,F,o[b],o[b+1]);continue}let A=z+.5-c/2,P=g(A,d),H=Math.hypot(P,E),j;if(u){let G=Math.min(i,Math.max(0,m-H));j=G-i*(G/i)**4}else{let G=Math.min(1,Math.max(0,(H-m+i)/i));j=-(1-Math.sqrt(1-G*G))*n/2}let I=j*255/n/(H||1),W=P*I,w=E*I,k=G=>Math.min(255,Math.max(0,G));V(z,f,k(128+W),k(128+w)),V(c-1-z,f,k(128-W),k(128+w)),V(z,F,k(128+W),k(128-w)),V(c-1-z,F,k(128-W),k(128-w))}}return o}var H0=new Map,y8=24;function k8(c,e,l,h){let o=`${c}x${e}r${l}${h?"c":"t"}`,m=H0.get(o);if(m)return H0.delete(o),H0.set(o,m),m;let i=Z8(c,e,l,h);return i&&(H0.set(o,i),H0.size>y8&&H0.delete(H0.keys().next().value)),i}function Z8(c,e,l,h){let o=document.createElement("canvas");o.width=c,o.height=e;let m=o.getContext("2d");if(!m)return null;let i=m.createImageData(c,e);return i.data.set(V8(c,e,l,h)),m.putImageData(i,0,0),o.toDataURL()}var V3="--lg-nav-refraction-filter",y3="--lg-nav-blur";function F8(){return navigator.userAgentData?.brands?.some(({brand:e})=>e==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function S8(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&F8())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function E8(c,e,l){let h=l??"[data-navbar-refract]",o=L0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),m=new Map,i=matchMedia("(prefers-reduced-transparency: reduce)"),n=new AbortController,u,g=0;function d(C){let q=`lg-navbar-refraction-${++A8}`,D=e==="copy"?"objectBoundingBox":"userSpaceOnUse",Q=L0("filter",{id:q,filterUnits:D,primitiveUnits:D,"color-interpolation-filters":"sRGB"});o.append(Q),r1.observe(C);let _={filter:Q,version:0,width:0,height:0,radius:0,clear:!1};if(e==="copy"){_.copy=document.createElement("span"),_.copy.className="lg-navbar__refraction-copy",_.copy.setAttribute("aria-hidden","true");let K=document.createElement("span");K.className="lg-navbar__refraction-lens";let c1=document.createElement("span");c1.className="lg-navbar__refraction-frame",K.append(c1),_.copy.append(K),C.prepend(_.copy),A(_.copy)}return _}let Z=C=>!!C&&C!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(C);function y(C){for(let q=C;q;q=q.parentElement){let D=getComputedStyle(q).backgroundColor;if(Z(D))return D}return"canvas"}function V(C){for(let q=C;q;q=q.parentElement){let D=getComputedStyle(q).position;if(D==="fixed")return!0;if(D==="sticky")return!1}return!1}function f(){return[...typeof h=="string"?document.querySelectorAll(h):h()].filter(q=>!c.contains(q)&&(l!==void 0||q.getAttribute("data-navbar-refract")==="scroll"||V(q)))}let M=C=>C.firstElementChild,E=C=>M(C).firstElementChild;function F(C){if(!C.copy||!C.version)return;let q=C.flipped&&C.twin?C.twin:C.filter;M(C.copy).style.filter=`url(#${q.id})`}let z=new Map;function A(C){let q=[];for(let D of f()){let Q=D.cloneNode(!0);Q.removeAttribute("id");for(let _ of Q.querySelectorAll("[id]"))_.removeAttribute("id");Q.inert=!0,Z(getComputedStyle(D).backgroundColor)||(Q.style.backgroundColor=y(D)),q.push([D,Q])}E(C).replaceChildren(...q.map(([,D])=>D)),z.set(C,q)}function P(){H=0;for(let[C,q]of m){if(!q.copy)continue;let D=C.getBoundingClientRect();q.flipped=!q.flipped,F(q);for(let[Q,_]of z.get(q.copy)??[]){let K=Q.getBoundingClientRect(),c1=_.style;c1.setProperty("position","absolute","important"),c1.setProperty("inset","auto","important"),c1.setProperty("margin","0","important"),c1.setProperty("box-sizing","border-box","important"),c1.left="0",c1.top="0",c1.width=`${K.width}px`,c1.height=`${K.height}px`;let i1=K.left-D.left,p1=K.top-D.top;c1.translate=`${i1}px ${p1}px`;let x1=Q.firstElementChild,v1=_.firstElementChild;if(x1&&v1){let L1=x1.getBoundingClientRect(),G1=v1.getBoundingClientRect();i1+=L1.left-G1.left,p1+=L1.top-G1.top,(i1!==K.left-D.left||p1!==K.top-D.top)&&(c1.translate=`${i1}px ${p1}px`)}}}}let H=0;function j(){H||(H=requestAnimationFrame(P))}function I(){g=0;let C=u===void 0?!i.matches:u>0,q=u===100;for(let[D,Q]of m){if(!C||Q.copy&&!z.get(Q.copy)?.length){D.style.removeProperty(V3),D.style.removeProperty(y3),Q.copy&&M(Q.copy).style.removeProperty("filter");continue}let _=D.getBoundingClientRect(),K=Math.round(_.width),c1=Math.round(_.height);if(K<8||c1<8)continue;let i1=Math.round(Math.min(parseFloat(getComputedStyle(D).borderTopLeftRadius)||1/0,K/2,c1/2));if(K!==Q.width||c1!==Q.height||i1!==Q.radius||q!==Q.clear){let p1=k8(K,c1,i1,q);if(!p1)continue;Q.width=K,Q.height=c1,Q.radius=i1,Q.clear=q;let x1=W4(i1,q).scale;if(Q.copy)o1(Q,p1,K,c1,x1);else{let v1=Math.ceil(i1*1.7);for(let[L1,G1]of Object.entries({x:-v1,y:-v1,width:K+2*v1,height:c1+2*v1}))Q.filter.setAttribute(L1,String(G1));Q.filter.replaceChildren(L0("feImage",{href:p1,x:0,y:0,width:K,height:c1,preserveAspectRatio:"none",result:"rim"}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:x1}))}}Q.copy?F(Q):D.style.setProperty(V3,`url(#${Q.filter.id})`),D.style.setProperty(y3,"0px")}}function W(C){if(C instanceof HTMLImageElement||C instanceof HTMLVideoElement||C instanceof HTMLCanvasElement||C instanceof SVGSVGElement||C instanceof HTMLIFrameElement)return!0;for(let q of C.childNodes)if(q.nodeType===Node.TEXT_NODE&&q.textContent?.trim())return!0;return getComputedStyle(C).backgroundImage!=="none"}let w=new Map;function k(C){let q=w.get(C);if(q===void 0){let D=new Image;new URL(C,location.href).origin!==location.origin&&(D.crossOrigin="anonymous"),D.src=C,w.set(C,D.decode().then(()=>{let Q=document.createElement("canvas");Q.width=Q.height=8;let _=Q.getContext("2d",{willReadFrequently:!0});if(!_)throw new Error("no canvas");_.drawImage(D,0,0,8,8);let K=_.getImageData(0,0,8,8).data,c1=0,i1=0,p1=0,x1=0;for(let v1=0;v1<K.length;v1+=4){let L1=K[v1+3]/255;c1+=K[v1]*L1,i1+=K[v1+1]*L1,p1+=K[v1+2]*L1,x1+=L1}w.set(C,x1?[c1/x1,i1/x1,p1/x1]:null),N()}).catch(()=>{w.set(C,null)}));return}return q instanceof Promise?void 0:q}function G(C){return C instanceof HTMLImageElement?C.currentSrc||C.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(C).backgroundImage)?.[1]}function b(C){let q=C.getBoundingClientRect();if(!q.width||!q.height)return{busy:!1};let D=!1,Q=0,_=0,K=0,c1=0;for(let i1 of[.2,.5,.8])for(let p1=0;p1<7;p1++){let x1=q.left+q.width*(p1+.5)/7,v1=q.top+q.height*i1;for(let L1 of document.elementsFromPoint(x1,v1)){if(c.contains(L1)||L1===document.documentElement||L1===document.body||!W(L1))continue;D=!0;let G1=G(L1),v0=G1?k(G1):void 0;v0&&(Q+=v0[0],_+=v0[1],K+=v0[2],c1++);break}}return c1>=5?{busy:D,color:[Q/c1,_/c1,K/c1]}:{busy:D}}let O=(C,q,D)=>C.map(Q=>Math.round(Q+(q-Q)*D)).join(" "),e1=0;function B(){e1=0;for(let C of m.keys()){let{busy:q,color:D}=b(C);if(C.classList.toggle("lg-navbar__glass--busy",q),D)C.style.setProperty("--lg-nav-rim",`rgb(${O(D,255,.45)} / .8)`),C.style.setProperty("--lg-nav-highlight",`rgb(${O(D,255,.7)} / .95)`),C.style.setProperty("--lg-nav-shadow",`rgb(${O(D,0,.35)} / .38)`);else for(let Q of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])C.style.removeProperty(Q)}}function N(){e1||(e1=requestAnimationFrame(B))}let U=!1;function J(){if(document.hidden){U=!0;return}g||(g=requestAnimationFrame(I)),j(),N()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(g),cancelAnimationFrame(H),cancelAnimationFrame(e1),(g||H||e1)&&(U=!0),g=H=e1=0):U&&(U=!1,J())},{signal:n.signal});async function o1(C,q,D,Q,_){let K=new Image;K.src=q;try{await K.decode()}catch{return}if(C.width!==D||C.height!==Q||!C.copy)return;let c1=Math.min(D,Q),i1=c1/D,p1=c1/Q;for(let[v1,L1]of Object.entries({x:0,y:0,width:1,height:1}))C.filter.setAttribute(v1,String(L1));C.filter.replaceChildren(L0("feImage",{href:q,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),L0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${i1} 0 0 0 ${(1-i1)/2} 0 ${p1} 0 0 ${(1-p1)/2} 0 0 1 0 0 0 0 0 1 0`}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:_/c1})),C.filter.id=`${C.filter.id.replace(/-v\d+$/,"")}-v${++C.version}`,C.twin?.remove(),C.twin=C.filter.cloneNode(!0),C.twin.id=`${C.filter.id}-b`,C.filter.after(C.twin);let x1=()=>F(C);x1(),setTimeout(x1,60),setTimeout(x1,250)}let r1=new ResizeObserver(J);i.addEventListener("change",J,{signal:n.signal}),addEventListener("scroll",N,{capture:!0,passive:!0,signal:n.signal}),e==="copy"&&(addEventListener("scroll",P,{capture:!0,passive:!0,signal:n.signal}),r1.observe(document.documentElement),addEventListener("resize",j,{passive:!0,signal:n.signal})),c.after(o);function A1(C,q){r1.unobserve(C),q.filter.remove(),q.twin?.remove(),C.style.removeProperty(V3),C.style.removeProperty(y3),C.classList.remove("lg-navbar__glass--busy");for(let D of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])C.style.removeProperty(D);q.copy&&(z.delete(q.copy),q.copy.remove()),m.delete(C)}return{sync(C){for(let[q,D]of m)C.includes(q)||A1(q,D);for(let q of C)m.has(q)||m.set(q,d(q));J()},refreshSources(){for(let C of m.values())C.copy&&A(C.copy);J()},setTransparency(C){u=C,J()},destroy(){n.abort(),r1.disconnect(),cancelAnimationFrame(g),cancelAnimationFrame(H),cancelAnimationFrame(e1);for(let[C,q]of m)A1(C,q);o.remove()}}}function B8(c){if(c.dataset.navbarKey!==void 0)return`key:${c.dataset.navbarKey}`;if(c.id)return`id:${c.id}`;let e=c.getAttribute("data-navbar-row");if(c.hasAttribute("data-navbar-section")&&e)return`row:${e}`;let l=c.getAttribute("href");if(l!==null)return`href:${l}`}function D8(c,e,l,h){let o=[...c].filter(i=>i.tagName===e.tagName),m=l(e);return o.find(i=>i===e)??(m===void 0?o.find(i=>l(i)===void 0&&h(i,e)):o.find(i=>l(i)===m))}function q8(c,e){if(!e||e==="none"||e==="auto"||e==="match-element"||!CSS.supports("view-transition-name",e))return;let l=["view-transition-name","view-transition-class"],h=l.map(m=>[c.style.getPropertyValue(m),c.style.getPropertyPriority(m)]);c.style.setProperty("view-transition-name",e),c.style.setProperty("view-transition-class","lg-navbar-live");let o=document.createElement("style");{let m=CSS.escape(e);o.textContent=`
      ::view-transition-group(${m}) { animation: none; }
      ::view-transition-image-pair(${m}) { isolation: auto; }
      ::view-transition-old(${m}) { display: none; }
      ::view-transition-new(${m}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(o)}return()=>{o.remove(),l.forEach((m,i)=>c.style.setProperty(m,...h[i]))}}var T8={distance:30,ratio:1.5,duration:0,delay:0},P8=["up","down","left","right"],_8=c=>c==="left"||c==="right"?"x":"y",I8={up:0,right:90,down:180,left:-90};function A2(c,e){let l=new AbortController,{signal:h}=l,o=M8(h),m=new WeakMap;for(let t of[c,...c.querySelectorAll("*")])m.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let i=document.createElement("span");i.className="lg-navbar__lens",i.setAttribute("aria-hidden","true"),c.classList.add("lg-navbar"),c.prepend(i);let n=q8(c,e.viewTransitionName);n&&o.add(n);let u=S8(),g=u&&(u!=="copy"||e.refractionSources!==!1)?E8(c,u,e.refractionSources||void 0):void 0,d=r8(c,o,g),Z=u8(()=>S0("badges")),y=e.position,V=!1,f,M,E=!1,F=-1/0,z=e.layout??"row",A=e.maxRows,P=j4(e.overflow),H=!1,j=new Set,I=new Map,W=e.enabled??(()=>!0),w=()=>y==="left"||y==="right",k=t=>!X1.state?.replace||!!t.closest(`[${k3}]`),G=()=>[c,...c.querySelectorAll(H2)].filter(t=>t===c||k(t)),b=()=>[...G().flatMap(Y1),...P1().flatMap(t=>Y1(t.host))].filter(k),O=()=>b().filter(t=>z1(t)&&!L3(t)),e1=0,B=matchMedia("(prefers-reduced-motion: reduce)"),N=N1(0,t=>{i.style.translate=w()?`0 ${t}px`:`${t}px 0`,D&&G1()},{response:.38,dampingRatio:.78,onRest:q}),U,J=0,o1=()=>c.getBoundingClientRect().top+c.clientTop,r1=()=>J+(U===void 0?0:o1()-U),A1=t=>{i.style.top=`${t-r1()}px`},C=N1(0,t=>{A1(t),D&&G1()},{response:.38,dampingRatio:.9,onRest:q});function q(){!M?.dragging&&!N.moving&&!C.moving&&J1()}let D,Q="inset(0 100% 0 0)",_=t=>t?getComputedStyle(t).color:"",K=t=>({label:_(t?.querySelector("[data-navbar-label]")),icon:_(t?.querySelector("[data-navbar-icon]"))}),c1=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function i1(){return b().filter(t=>z1(t)&&!T2(t))}function p1(t,a){if(!a.getClientRects().length)return;let s=[a.style.translate,a.style.scale,t.style.scale];a.style.translate="none",a.style.scale="none",t.style.scale="none";let r=a.getBoundingClientRect(),v=t.getBoundingClientRect();[a.style.translate,a.style.scale,t.style.scale]=s;for(let x of[a,t])x.getAttribute("style")||x.removeAttribute("style");let p=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(r.left-v.left)/p-t.clientLeft,top:(r.top-v.top)/p-t.clientTop,width:r.width/p,height:r.height/p}}function x1(t,a,s,r){let v=t.map(x=>{let S=x===s1?void 0:x.querySelector("[data-navbar-label]")??void 0,T=x.querySelector("[data-navbar-icon]")??void 0;return{item:x,label:S,icon:T,labelPlace:S&&p1(x,S),iconPlace:T&&p1(x,T)}}),p=(x,S,T,X)=>{if(!S)return;let L;return T&&(L=S.cloneNode(!0),L.removeAttribute("id"),L.querySelectorAll("[id]").forEach(a1=>a1.removeAttribute("id")),L.setAttribute("aria-hidden","true"),L.classList.add("lg-navbar__ink"),L.style.left=`${T.left}px`,L.style.top=`${T.top}px`,L.style.width=`${T.width}px`,L.style.height=`${T.height}px`,L.style.color=X,L.style.clipPath=Q,x.append(L)),{element:S,copy:L,painted:""}};return v.map(({item:x,label:S,icon:T,labelPlace:X,iconPlace:L})=>({item:x,label:p(x,S,X,a.label),icon:p(x,T,L,a.icon),base:r&&!c1(x)?s:K(x)}))}function v1(){if(D||i.hidden)return;let t=i1(),a=t.find(c1),s=K(a),r=s;if(a){let v=a.hasAttribute("class");a.classList.add("lg-navbar__preview"),r=K(a),a.classList.remove("lg-navbar__preview"),v||a.removeAttribute("class")}D={tabs:x1(t,r,s,!!a),accent:r,unselected:s},c.classList.add("lg-navbar--inking")}function L1(t,a,s){if((s?Math.min(t.right,a.right)-Math.max(t.left,a.left):Math.min(t.bottom,a.bottom)-Math.max(t.top,a.top))<=0)return;let v=s?a.top:a.left,p=s?a.height:a.width;if(!p)return;let x=((s?t.top:t.left)-v)/p,S=((s?t.bottom:t.right)-v)/p,T=Math.max(0,Math.min(1,x)),X=Math.max(0,Math.min(1,S));return X>T?[T,X]:void 0}function G1(){if(!D)return;if(i.hidden||c.classList.contains("lg-navbar--lens-away")){for(let r of D.tabs)v0(r,void 0,void 0);return}let t=i.getBoundingClientRect(),a=w(),s=D.tabs.map(r=>({label:r.label?.element.getBoundingClientRect(),icon:r.icon?.element.getBoundingClientRect()}));D.tabs.forEach((r,v)=>{let p=s[v];v0(r,p.label&&L1(t,p.label,a),p.icon&&L1(t,p.icon,a))})}function v0(t,a,s){c4(t.label,t.base.label,a),c4(t.icon,t.base.icon,s)}function c4(t,a,s){if(!t||(t.element.style.color!==a&&t.element.style.setProperty("color",a),!t.copy))return;let[r,v]=s??[0,0],p=S=>`${(S*100).toFixed(2)}%`,x=v<=r?Q:w()?`inset(${p(r)} 0 ${p(1-v)} 0)`:`inset(0 ${p(1-v)} 0 ${p(r)})`;x!==t.painted&&(t.painted=x,t.copy.style.clipPath=x)}function z7(t,...a){if(t instanceof HTMLElement||t instanceof SVGElement){for(let s of a)t.style.removeProperty(s);t.getAttribute("style")===""&&t.removeAttribute("style")}}function a4(){if(!D)return;let t=i1(),a=D.tabs.filter(r=>t.includes(r.item));for(let r of D.tabs)a.includes(r)||e4(r);let s=t.filter(r=>!a.some(v=>v.item===r));D.tabs=[...a,...x1(s,D.accent,D.unselected,!0)],G1()}function e4(t){for(let a of[t.label,t.icon])a&&(z7(a.element,"color"),a.copy?.remove())}function J1(){if(D){for(let t of D.tabs)e4(t);D=void 0,c.classList.remove("lg-navbar--inking")}}let q0,k0=[];function F1(t){let a=c.getBoundingClientRect(),s=t.getBoundingClientRect(),r=l0.get(t),v=r?.spring.value??0;return{left:s.left-a.left-c.clientLeft+c.scrollLeft-(r?.dx??0)*v,top:s.top-a.top-c.clientTop+c.scrollTop-(r?.dy??0)*v,width:s.width,height:s.height}}function g0(t){let a=F1(t);return w()?{start:a.top,size:a.height}:{start:a.left,size:a.width}}function Z0(t,a,s=!1){let r=F1(t),v=w()?r.width:a??r.width,p=w()?a??r.height:r.height;i.style.width=`${v}px`,i.style.height=`${p}px`,i.style.left=w()?`${r.left}px`:"0";let x=(w()?0:r.top)+r1();s&&!i.hidden?(Math.abs(C.target-x)>.05&&C.to(x),A1(C.value)):C.set(x),e1=w()?p:v,i.hidden=!1}function b7(){for(let t of b()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let a=t.querySelector("[data-navbar-label]")?.textContent?.trim();a&&(t.setAttribute("aria-label",a),j.add(t))}}let u0=new Map,P1=()=>[...u0.values()],Z1=t=>t&&P1().find(a=>a.button===t||a.host.contains(t)),T2=t=>!!(Z1(t)?.host.matches(".lg-navbar__overflow--menu")&&Z1(t)?.host.contains(t)),Q1=t=>Z1(t)?.button===t,P2=()=>P1().find(t=>t.popover.open),l2=()=>P1().forEach(t=>t.popover.hide()),T0=t=>{let a=p0(t);return c0(a===c?t:a)??1},p0=t=>S1.get(t)??t.parentElement??c,S1=new Map,_2=new Map,I2=new Map,P0=new WeakMap,h2=[];function w7(t){let a=u0.get(t);if(a)return a;let s=P??{},r=s.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let Y of["data-navbar-action","data-navbar-generated"])v.setAttribute(Y,"");v.setAttribute("data-navbar-overflow","never");let p=s.trigger==="dots",x=s.icon?s.icon.cloneNode(!0):Z3(p?d8:p8);(p||s.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",s.label??"More")),x.setAttribute("data-navbar-icon",""),x.setAttribute("aria-hidden","true");let S=document.createElement("span");S.setAttribute("data-navbar-label",""),S.textContent=s.label??"More";let T=document.createElement("span");T.className="lg-navbar__badge",T.dataset.kind="dot",T.setAttribute("aria-hidden","true"),T.hidden=!0,v.append(x,S,T);let X=document.createElement("div");X.className=`lg-navbar__overflow lg-navbar__overflow--${r}`,r==="expand"&&X.classList.add(`lg-navbar__overflow--${s.surface??"shared"}`);let L=N4(v,X,{container:c,label:s.label??"More",className:`lg-navbar__popover lg-navbar__popover--${r}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:r==="expand"?12:10,...s.boundary?{boundary:s.boundary}:{},spring:()=>S0("popovers"),get closeOnScroll(){return P?.closeOnScroll??!1},onOpen:()=>d1(),onClose:()=>d1()}),a1={button:v,dot:T,host:X,popover:L};return u0.set(t,a1),a1}function R2(t){for(let[a,s]of u0)if(!(t!==void 0&&t!==a)){for(let r of Y1(s.host))G2(r);u0.delete(a),s.popover.destroy(),o0(s.button),s.button.remove()}}function i2(){let t=a=>{let s=new Set(Y1(a).filter(r=>!Q1(r)&&k(r)));return[...a.childNodes].flatMap(r=>{let v=I2.get(r);return v&&k(v)?[v]:s.has(r)?[r]:a===c&&r instanceof HTMLElement&&r.hasAttribute("data-navbar-section")?t(r):[]})};return t(c)}function G2(t){let a=_2.get(t);a?.parentNode?a.replaceWith(t):(S1.get(t)??c).append(t),a&&I2.delete(a),_2.delete(t),S1.delete(t)}function s4(){for(let t of P1())for(let a of Y1(t.host))G2(a)}function j2(t){let a=getComputedStyle(t),s=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,H1.value)):1,r=0;for(let p of t.children){if(p.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let x=p.getBoundingClientRect().width/s;r=Math.max(r,x,p instanceof HTMLElement?p.scrollWidth:0)}let v=r+T1(a.paddingLeft)+T1(a.paddingRight)+T1(a.borderLeftWidth)+T1(a.borderRightWidth);return Math.ceil(Math.max(T1(a.minWidth),v)*100)/100}let N2=t=>[c.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function l4(t){if(!M7(t))return 0;let a=P0.get(t),s=a&&a.key===N2(t)?a.width:void 0;if(t.parentElement&&!Z1(t)?.host.contains(t)){if(H)return s??j2(t);let r=j2(t);return P0.set(t,{key:N2(t),width:r}),r}return s}function M7(t){return t.hidden||!S1.has(t)&&t.closest("[hidden]")||S1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:Z1(t)?.host.contains(t)||t.getClientRects().length>0}function f7(){if(y==="top"||y==="bottom"){let s=getComputedStyle(c),r=T1(s.getPropertyValue("--lg-nav-offset"))||12;return C7(s.position).clientWidth-2*r}let t=c.parentElement;if(!t)return 1/0;let a=getComputedStyle(t);return t.clientWidth-T1(a.paddingLeft)-T1(a.paddingRight)}function C7(t){if(t!=="fixed")return c.offsetParent??document.documentElement;for(let a=c.parentElement;a&&a!==document.body;a=a.parentElement){let s=getComputedStyle(a);if(s.transform!=="none"||s.filter!=="none"||s.backdropFilter!=="none"||/paint|layout|strict|content/.test(s.contain)||s.containerType!=="normal")return a}return document.documentElement}let O2=t=>{let a=getComputedStyle(t);return{pad:T1(a.paddingLeft)+T1(a.paddingRight)+T1(a.borderLeftWidth)+T1(a.borderRightWidth),gap:T1(a.columnGap)}};function W2(t,a,s,r,v,p=!1){if(v)return t.length?[t]:[];let x=[],S=[],T=r,X=t[0]?.row;for(let L of t){let a1=(S.length?s:0)+L.width,Y=S.length>0&&L.row!==void 0&&L.row!==X;S.length&&(Y||!p&&T+a1>a+.5)&&(x.push(S),S=[],T=r),L.row!==void 0&&(X=L.row),T+=(S.length?s:0)+L.width,S.push(L)}return S.length&&x.push(S),x}let K2=(t,a,s)=>s+t.reduce((r,v)=>r+v.width,0)+a*Math.max(0,t.length-1),_0=()=>!w()&&z!=="row",Y2=()=>P?.style==="scroll"&&!_0(),x7=()=>!w()&&P!==void 0&&P.style!=="scroll",L7=()=>G().length>1,o2=new Set,F0=[],_1=[];function h4(){for(let t of o2)t.style.removeProperty("order");o2=new Set,F0.splice(0).forEach(t=>t.remove());for(let t of _1.filter(a=>a.parentElement===c))t.remove(),_1.splice(_1.indexOf(t),1);c.style.removeProperty("--_lg-rows-width"),c.style.removeProperty("--_lg-equal-width")}let U2=new Set;function i4(){for(let t of U2)t.style.removeProperty("--_lg-section-equal-width");U2.clear()}function H7(){if(c.classList.toggle("lg-navbar--scroll-overflow",Y2()),X1.state)return;let t=_0(),a=t&&z==="rows"&&O0().some($=>c0($)!==void 0),s=L7(),r=a&&!s,v=x7(),p=v&&a,x=v&&t&&z==="rows"&&P?.perRow===!0;c.classList.toggle("lg-navbar--multirow",t),c.classList.toggle("lg-navbar--wrap",t&&z==="wrap"),c.classList.toggle("lg-navbar--split",r),t8(),i4();let S=[...i0.keys()].filter($=>$.classList.contains("lg-navbar__collapse-hidden"));S.forEach($=>$.classList.remove("lg-navbar__collapse-hidden"));let T=i2(),X=T.map(l4);X.some($=>$===void 0)&&(s4(),T=i2(),X=T.map(l4));let L=X.map($=>$??0),a1=c.classList.contains("lg-navbar--equal")||h0,Y=a1?Math.max(0,...L):0;a1&&t?(L=L.map($=>$?Y:0),c.style.setProperty("--_lg-equal-width",`${Y}px`)):c.style.removeProperty("--_lg-equal-width");let R=new Map(T.map(($,n1)=>[$,L[n1]??0])),t1=T.filter($=>(R.get($)??0)>0),h1=x?[...new Set(t1.map(T0))].sort(($,n1)=>$-n1):v?[0]:[];for(let $ of u0.keys())h1.includes($)||R2($);let l1=f7(),m1=O2(c),O1=v?A??(t?1/0:1):1/0;function b1($){return a?T0($):t?c0(p0($)===c?$:p0($)):void 0}function e0($,n1,B1,x0=0,U0=0){let W1=[],n0=new Map;for(let w1 of $){let y1=p0(w1),D1=R.get(w1)??0;if(y1===c)W1.push({element:w1,width:D1,row:b1(w1)});else{let q1=n0.get(y1)??[];q1.push(D1),n0.set(y1,q1)}}let x2=$.at(-1),L2=x?U0:s1?W0():x2&&b1(x2);n1&&B1===c?W1.push({element:n1.button,width:x0,row:L2}):n1&&B1&&n0.set(B1,[...n0.get(B1)??[],x0]);let t0=new Map;for(let w1 of G().slice(1)){let y1=n0.get(w1);if(!y1?.length)continue;let D1=O2(w1),q1=D1.pad+D1.gap*(y1.length-1),K1=w1.hasAttribute("data-navbar-equal")&&!w(),j1=K1?Math.max(...y1):0;K1&&t0.set(w1,{count:y1.length,overhead:q1,natural:j1}),W1.push({element:w1,width:q1+(K1?j1*y1.length:y1.reduce((u1,R1)=>u1+R1,0)),row:a?c0(w1)??1:t?c0(w1):void 0})}let J0=new Map;for(let w1 of W1){let y1=w1.row??1;J0.set(y1,[...J0.get(y1)??[],w1])}for(let w1 of J0.values()){let D1=m1.pad+m1.gap*Math.max(0,w1.length-1),q1=0;for(let j1 of w1){let u1=t0.get(j1.element);u1?(D1+=u1.overhead,q1+=u1.natural*u1.count):D1+=j1.width}let K1=q1?Math.min(1,Math.max(0,(l1-D1)/q1)):1;for(let j1 of w1){let u1=t0.get(j1.element);if(!u1)continue;let R1=Math.max(1,u1.natural*K1);j1.width=u1.overhead+u1.count*R1,j1.equalItemWidth=R1}}return W1.sort((w1,y1)=>(w1.row??1)-(y1.row??1))}let h8=$=>{let n1=W2($,l1,m1.gap,m1.pad,!t,p);return n1.length<=O1&&n1.every(B1=>K2(B1,m1.gap,m1.pad)<=l1+.5)},x3=[],f2=[];v||f2.push(...e0(t1));for(let $ of h1){let n1=w7($),B1=x?t1.filter(u1=>T0(u1)===$):t1,x0=B1.at(-1)?p0(B1.at(-1)):c;n1.button.parentElement!==x0&&!n1.button.parentElement?.isConnected&&x0.append(n1.button),x&&x0===c?n1.button.dataset.navbarRow=String($):delete n1.button.dataset.navbarRow;let U0=Math.max(y7(n1),Y),W1=B1.filter(u1=>u1.getAttribute("data-navbar-overflow")!=="never"),n0=g1&&a&&!x?[...W1].sort((u1,R1)=>Number(f0(u1))-Number(f0(R1))):W1,x2=A7(x?P?.rowLimits?.[$]??P?.maxVisible:P?.maxVisible),L2=new Map,t0=new Set(n0.filter(u1=>{let R1=p0(u1),Q0=L2.get(R1)??0;return Q0>=V7(R1)?!1:(L2.set(R1,Q0+1),!0)}).slice(0,x2)),J0=new Set(B1.filter(u1=>!W1.includes(u1))),w1=()=>B1.filter(u1=>J0.has(u1)||t0.has(u1)),y1=s1?.parentElement??void 0,D1=!x&&y1?y1:x0,q1,K1;for(;K1=t0.size<W1.length,q1=e0(w1(),K1?n1:void 0,D1,U0,$),!h8(q1);){!K1&&t0.size&&(q1=e0(w1(),n1,D1,U0,$));let R1=W2(q1,l1,m1.gap,m1.pad,!t,p).find(X0=>K2(X0,m1.gap,m1.pad)>l1+.5)?.[0]?.row,Q0=n0.findLast(X0=>t0.has(X0)&&(R1===void 0||b1(X0)===R1));if(!Q0)break;t0.delete(Q0)}let j1=W1.filter(u1=>!t0.has(u1));f2.push(...e0(w1(),K1?n1:void 0,D1,U0,$)),x3.push(K1?{entry:n1,away:j1,host:D1}:{entry:n1,away:j1})}for(let[$]of S1)x3.find(({away:B1})=>B1.includes($))?.entry.host.contains($)||G2($);S.forEach($=>$.classList.add("lg-navbar__collapse-hidden"));for(let $ of x3)k7($.entry,$.away,$.host);let C2=T.filter($=>S1.has($));(C2.length!==h2.length||C2.some(($,n1)=>h2[n1]!==$))&&(h2=C2,e.onOverflowChange?.([...C2]));for(let{element:$,equalItemWidth:n1}of f2)n1!==void 0&&(U2.add($),$.style.setProperty("--_lg-section-equal-width",`${n1}px`));let i8=f2.filter(({element:$,row:n1})=>!(H1.value===0&&$1($,n1)));t?Z7(W2(i8,l1,m1.gap,m1.pad,!1,p),m1,r):h4(),M0()}function A7(t){return F3(t,window.innerWidth)}function V7(t){return t===c?1/0:f8(t.dataset.navbarMaxVisible,window.innerWidth)}function y7({button:t}){let a=t.hidden;t.hidden=!1;let s=P0.get(t),r=N2(t),v=H&&s?.key===r?s.width:j2(t);return H||P0.set(t,{key:r,width:v}),t.hidden=a,v}function k7(t,a,s){let r=document.activeElement,{button:v,host:p,popover:x}=t;for(let[S,T]of a.entries()){if(!p.contains(T)){E0(T);let X=document.createComment("navbar overflow");S1.set(T,p0(T)),T.before(X),_2.set(T,X),I2.set(X,T)}p.children[S]!==T&&p.insertBefore(T,p.children[S]??null)}v.hidden=!s,s&&(v.parentElement!==s||v.nextElementSibling)&&s.append(v),(!s||V1&&$1(s))&&x.open&&x.hide(),r instanceof HTMLElement&&r!==document.activeElement&&r.isConnected&&p.contains(r)&&(x.open?r:v).focus({preventScroll:!0}),t.dot.hidden=!a.some(S=>Z.entries.has(S))}function Z7(t,a,s){let r=Math.max(0,...t.map(p=>K2(p,a.gap,a.pad)));c.style.setProperty("--_lg-rows-width",`${Math.ceil(r+1)}px`);let v=new Set;t.forEach((p,x)=>{for(let S of p)v.add(S.element),S.element.style.order!==String(x*2)&&(S.element.style.order=String(x*2))});for(let p of o2)v.has(p)||p.style.removeProperty("order");for(o2=v;F0.length<t.length-1;){let p=document.createElement("span");p.className="lg-navbar__break",p.setAttribute("aria-hidden","true"),c.append(p),F0.push(p)}F0.splice(Math.max(0,t.length-1)).forEach(p=>p.remove()),F0.forEach((p,x)=>{p.style.order=String(x*2+1)}),u2=t,M0(),H4(s?t:[],a.pad/2)}function J2(t,a,s){let r=_1.filter(v=>v.parentElement===a);for(;r.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),a.insertBefore(v,a===c?i.nextSibling:a.firstChild),_1.push(v),r.push(v)}for(let v of r.splice(t.length))v.remove(),_1.splice(_1.indexOf(v),1);t.forEach((v,p)=>{let x=r[p];if(!x)return;let S=v.map(Y=>a===c?F1(Y):{left:Y.offsetLeft,top:Y.offsetTop,width:Y.offsetWidth,height:Y.offsetHeight}),T=Math.min(...S.map(Y=>Y.left))-s,X=Math.min(...S.map(Y=>Y.top))-s,L=Math.max(...S.map(Y=>Y.left+Y.width))+s,a1=Math.max(...S.map(Y=>Y.top+Y.height))+s;Object.assign(x.style,{left:`${T}px`,top:`${X}px`,width:`${L-T}px`,height:`${a1-X}px`})})}function F7(t){let a=Y1(c).filter(z1),s=t&&a.length>0&&!c.classList.contains("lg-navbar--multirow");c.classList.toggle("lg-navbar--mixed",s);for(let r of Y1(c))r.removeAttribute("data-lg-navbar-run");if(!s){if(!c.classList.contains("lg-navbar--split"))for(let r of _1.filter(v=>v.parentElement===c))r.remove(),_1.splice(_1.indexOf(r),1);return}a[0]?.setAttribute("data-lg-navbar-run",a.length===1?"only":"start"),a.length>1&&a[a.length-1]?.setAttribute("data-lg-navbar-run","end"),J2([a],c,4)}function S7({focus:t=!1,row:a}={}){let s=a===void 0?P1().findLast(({button:r})=>z1(r)):u0.get(a);s&&Q2(s,t)}function Q2(t,a=!1){if(z1(t.button)){for(let s of P1())s!==t&&s.popover.hide();t.popover.show({focus:a})}}let X2={reflow:!1,popovers:!1,tap:!1,badges:!1},o4=!1,S0=t=>X2[t]&&!B.matches;function r4(t){let a=t===!0,s=typeof t=="object"?t:{};X2={reflow:a||!!s.reflow,popovers:a||!!s.popovers,tap:a||!!s.tap,badges:a||!!s.badges},c.classList.toggle("lg-navbar--anim-tap",X2.tap)}let l0=new Map,E7=()=>o4&&S0("reflow")&&!M?.dragging&&!c.classList.contains("lg-navbar--compacting")&&W();function $2(){let t=new Map;for(let a of b())!Z1(a)?.host.contains(a)&&z1(a)&&t.set(a,a.getBoundingClientRect());return t}function t3(t){for(let a of b()){if(Z1(a)?.host.contains(a)||!z1(a))continue;let s=a.getBoundingClientRect(),r=l0.get(a),v=r?.spring.value??0,p=s.left-(r?r.dx*v:0),x=s.top-(r?r.dy*v:0),S=t.get(a),T=S?S.left-p:0,X=S?S.top-x:10;if(S&&Math.abs(T)<.5&&Math.abs(X)<.5)continue;let L=r??{dx:0,dy:0,entering:!S,translate:a.style.translate,opacity:a.style.opacity,spring:N1(0,a1=>{let Y=l0.get(a);Y&&(a.style.translate=`${(Y.dx*a1).toFixed(2)}px ${(Y.dy*a1).toFixed(2)}px`,Y.entering&&(a.style.opacity=String(Math.min(1,Math.max(0,1-a1)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>E0(a)})};L.dx=T,L.dy=X,l0.set(a,L),L.spring.set(1),L.spring.to(0)}}let I0=new Map;function n4(t,a){if(!a||B.matches||!W())return;R0(t);let s=t.cloneNode(!0);for(let T of[s,...s.querySelectorAll("[id]")])T.removeAttribute("id");for(let{name:T}of[...s.attributes])(T.startsWith("data-")||T==="aria-current")&&s.removeAttribute(T);let{left:r,top:v}=c.getBoundingClientRect(),p=getComputedStyle(t);Object.assign(s.style,{position:"absolute",left:`${a.left-r-c.clientLeft}px`,top:`${a.top-v-c.clientTop}px`,width:`${a.width}px`,height:`${a.height}px`,boxSizing:"border-box",color:p.color,pointerEvents:"none",order:"",translate:"none",display:p.display,justifyItems:p.justifyItems,alignContent:p.alignContent,gap:p.gap,padding:p.padding,background:"transparent",border:"0",font:p.font}),s.inert=!0,s.setAttribute("aria-hidden","true"),s.setAttribute("data-navbar-generated","");let x=document.createElement("span");x.style.display="contents",x.append(s),c.append(x);let S=N1(1,T=>{s.style.opacity=String(T),s.style.translate=`0 ${(1-T)*8}px`},{precision:.002,onRest:()=>R0(t)});I0.set(t,{overlay:x,motion:S}),S.to(0)}function R0(t){let a=I0.get(t);a&&(a.motion.stop(),a.overlay.remove(),I0.delete(t))}function E0(t){let a=l0.get(t);a&&(a.spring.stop(),t.style.translate=a.translate,t.style.opacity=a.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),l0.delete(t))}function B7(t){if(!b().includes(t))throw new Error("The button does not belong to this navbar.")}let c3=new WeakSet;function D7(t,a){if(B7(t),c3.add(t),t.hidden===a)return;a||R0(t);let s=!B.matches&&W()&&!M?.dragging&&!H1.moving?$2():void 0;a&&(n4(t,s?.get(t)),t.contains(document.activeElement)&&b().find(v=>v!==t&&c.contains(v)&&z1(v))?.focus({preventScroll:!0}),I.get(t)?.hide(),E0(t)),t.hidden=a,a0(!1),s&&t3(s)}let a3=!1;function q7(t,a={}){let{key:s,animate:r=!0}=a;if(h.aborted||t===c||c.contains(t))return;X1.hide(!1);let v=document.activeElement,p=r&&!B.matches&&W()?$2():void 0,x=v instanceof HTMLElement&&c.contains(v);l2(),s4(),J1(),a3=!0;try{T7(t,s,p),a.layout!==void 0&&(z=a.layout),a.maxRows!==void 0&&(A=a.maxRows??void 0),a.collapsible!==void 0&&a8(a.collapsible)}finally{a3=!1}a0(!p),p&&t3(p),x&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:p3()??s1??P1().at(-1)?.button)?.focus({preventScroll:!0})}function T7(t,a,s){let r=new Set(b().filter(R=>R!==s1&&!Q1(R)));for(let R of r)E0(R);let v=G().slice(1),p=t.ownerDocument!==document||!t.isConnected,x=R=>a?.(R)??B8(R),S=(R,t1)=>D8(R,t1,x,a1);function T(R,t1,h1){if(R!==t1){for(let{name:l1}of[...R.attributes])!h1.has(l1)&&!t1.hasAttribute(l1)&&R.removeAttribute(l1);for(let{name:l1,value:m1}of t1.attributes)!h1.has(l1)&&R.getAttribute(l1)!==m1&&R.setAttribute(l1,m1)}}let X=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],L="lg-navbar__glass--busy",a1=(R,t1)=>{let h1=R.cloneNode(!0);if(h1.style.removeProperty("order"),h1.removeAttribute("data-lg-navbar-run"),h1.getAttribute("style")===""&&h1.removeAttribute("style"),R instanceof HTMLButtonElement||R instanceof HTMLAnchorElement){j.has(R)&&h1.removeAttribute("aria-label");for(let l1 of h1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))l1.remove()}if(R.hasAttribute("data-navbar-section")){h1.classList.remove(L),!h1.className&&!t1.hasAttribute("class")&&h1.removeAttribute("class");for(let l1 of X)t1.style.getPropertyValue(l1)||h1.style.removeProperty(l1);return h1.getAttribute("style")||h1.removeAttribute("style"),h1.cloneNode(!1).isEqualNode(t1.cloneNode(!1))}return h1.isEqualNode(t1)};function Y(R){let t1=S(r,R);if(!t1){let b1=p?R:R.cloneNode(!0);return b1.getAttribute("data-navbar-hidden")==="false"&&(b1.hidden=!1),b1}r.delete(t1),o0(t1),j.delete(t1)&&t1.removeAttribute("aria-label");let h1=Z.entries.get(t1),l1=new Set(["data-lg-navbar-run"]);h1&&l1.add("aria-describedby"),I.has(t1)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(b1=>l1.add(b1));let m1=R.getAttribute("data-navbar-hidden");(R.hidden||m1==="false")&&c3.delete(t1),c3.has(t1)&&l1.add("hidden"),T(t1,R,l1),m1==="false"&&(t1.hidden=!1);let O1=Array.from(t1.childNodes).filter(b1=>b1!==h1?.badge&&b1!==h1?.text);if(O1.length!==R.childNodes.length||O1.some((b1,e0)=>!b1.isEqualNode(R.childNodes[e0]))){for(let b1 of O1)b1.parentNode?.removeChild(b1);t1.prepend(...Array.from(R.childNodes,b1=>b1.cloneNode(!0)))}return P0.delete(t1),t1}for(let R of t.querySelectorAll(`${H2}, ${O4}`)){if(!R.hasAttribute("data-navbar-section")){c.append(Y(R));continue}let t1=S(v,R),h1=t1??(p?R:R.cloneNode(!1));if(t1){v.splice(v.indexOf(t1),1),o0(t1);let m1=t1.classList.contains(L),O1=X.map(b1=>[b1,t1.style.getPropertyValue(b1)]);T(t1,R,new Set),m1&&t1.classList.add(L);for(let[b1,e0]of O1)e0&&!t1.style.getPropertyValue(b1)&&t1.style.setProperty(b1,e0)}let l1=h1===R?null:h1.querySelector(":scope > [data-navbar-generated]");for(let m1 of Y1(R)){let O1=Y(m1);h1!==R?h1.insertBefore(O1,l1):O1!==m1&&m1.replaceWith(O1)}c.append(h1)}for(let R of r){n4(R,s?.get(R)),I.get(R)?.destroy();let t1=Z.entries.get(R);t1&&(t1.badge.remove(),t1.text.remove(),t1.describedBy===null?R.removeAttribute("aria-describedby"):R.setAttribute("aria-describedby",t1.describedBy),Z.forget(R)),j.delete(R)&&R.removeAttribute("aria-label"),o0(R),R.remove(),S1.delete(R),z0.get(R)?.stop(),z0.delete(R),C0.get(R)?.stop(),C0.delete(R)}v.forEach(R=>{o0(R),R.remove()})}let r2=!1;function d1(t=!1){if(a3||h.aborted||r2)return;let a=E7()&&!H1.moving?$2():void 0;a0(a?!1:t),a&&t3(a)}function a0(t){if(!(h.aborted||r2)){r2=!0;try{P7(t)}finally{r2=!1}}}function P7(t){D&&!N.moving&&!C.moving&&!M?.dragging&&J1();let a=W();c.classList.toggle("lg-navbar--enabled",a),b7();let s=G().slice(1);c.classList.toggle("lg-navbar--sectioned",s.length>0),H&&c.classList.contains("lg-navbar--compacting")||H7(),F7(s.length>0);let r=c.classList.contains("lg-navbar--split"),v=s.length?s:r?_1.filter(X=>X.parentElement===c):[c],p=P2();if(p&&(p.host.classList.contains("lg-navbar__overflow--individual")&&J2(Y1(p.host).map(X=>[X]),p.host,0),p.host.classList.contains("lg-navbar__overflow--shared")?v.push(p.host):p.host.classList.contains("lg-navbar__overflow--individual")&&v.push(..._1.filter(X=>X.parentElement===p.host))),g?.sync(a?v:[]),Y7(),c.classList.toggle("lg-navbar--free",m4()),d.update(),L4())return;let x=p3();if(!x){i.hidden=!0,N.stop(),C.stop(),J1();return}Z0(x,void 0,!t&&a);let{start:S}=g0(x),T=q0&&performance.now()-q0.at<600?q0.value:void 0;q0=void 0,t||!a?(M?.dragging||J1(),N.set(S)):((Math.abs(N.value-S)>.5||N.moving||C.moving)&&v1(),(Math.abs(N.target-S)>.05||!N.moving&&Math.abs(N.value-S)>.05||T!==void 0)&&N.to(S,T))}function m4(){return w()||V?!1:c.classList.contains("lg-navbar--multirow")||P1().some(({button:t})=>!t.hidden)||I.size>0}function G0(t){let a=t.target instanceof Element?t.target.closest("button, a[href]"):null;return a&&b().includes(a)&&z1(a)?a:null}function d0(t){let a=c.getBoundingClientRect();return{x:t.clientX-a.left-c.clientLeft,y:t.clientY-a.top-c.clientTop}}function v4(t){let a=d0(t);return w()?a.y:a.x}function n2(t){return t.parentElement?Y1(t.parentElement):[]}function g4(t){if(t.length===0)return;let a=t[0].parentElement,s=n2(t[0]).filter(p=>!Q1(p));if(!a||t.length!==s.length||new Set(t).size!==t.length||t.some(p=>!s.includes(p)||!b().includes(p)))throw new Error("Pass every button in one navbar section exactly once.");let r=document.activeElement;s.map(p=>{let x=document.createComment("navbar reorder");return p.before(x),x}).forEach((p,x)=>p.replaceWith(t[x])),(r instanceof HTMLButtonElement||r instanceof HTMLAnchorElement)&&t.includes(r)&&r.focus({preventScroll:!0}),e.onReorder?.([...t],a),d1(!0)}function u4(t,a){if(t===a)return;let s=n2(t).filter(v=>!Q1(v)),r=s.indexOf(a);r<0||(s.splice(s.indexOf(t),1),s.splice(r,0,t),g4(s))}let z0=new Map;function _7(t){let a=z0.get(t);return a||(a=N1(0,s=>{Math.abs(s)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",s.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),z0.set(t,a)),a}function m2(){for(let t of z0.values())t.to(0)}let v2=new Map;function I7(t){if(!S0("tap"))return;let a=t.querySelector("[data-navbar-icon]");if(!a)return;let s=v2.get(a);s||(s=N1(0,r=>{Math.abs(r)<.001?a.style.removeProperty("--_lg-bounce"):a.style.setProperty("--_lg-bounce",r.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),v2.set(a,s)),s.set(1),s.to(0)}function e3(t){t.getAttribute("aria-current")!=="page"&&I7(t);for(let a of c.querySelectorAll('[aria-current="page"]'))a.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function R7(t){e.autoSelect!==!1&&e3(t),e.onSelect?.(t)}function p4(t,{keyboard:a=!1,swipe:s=!1,keepOpen:r=!1}={}){if(t===s1){V4();return}let v=Z1(t);if(v?.button===t){!r&&v.popover.open?v.popover.hide({reason:"trigger"}):Q2(v,a);return}let p=X1.state;if(p?.back&&t===p.back){let{onBack:T}=p;X1.hide(a),T?.();return}let x=I.get(t);if(x){r?x.show():x.toggle({focus:a});return}let S=v?.host.contains(t);L3(t)?e.onAction?.(t):s&&t instanceof HTMLAnchorElement?t.click():R7(t),S&&v?.popover.hide({reason:"selection",restoreFocus:a})}function d4(t,a){let s=t.map(({start:r,size:v})=>r+v/2);if(a<=s[0])return t[0].size;for(let r=1;r<t.length;r++)if(a<=s[r]){let v=(a-s[r-1])/(s[r]-s[r-1]||1);return t[r-1].size+(t[r].size-t[r-1].size)*v}return t[t.length-1].size}function G7(t){if(t.length<2)return 0;let a=t[0],s=t[t.length-1],r=(s.time-a.time)/1e3;return r>0?(s.position-a.position)/r:0}function j0(){return M?.draggedItem?n2(M.draggedItem).filter(t=>z1(t)&&!Q1(t)):b().filter(t=>z1(t)&&(H3(t)||t===s1))}function z4(t,a){return t.reduce((s,r)=>{let{start:v,size:p}=g0(r);if(!s)return r;let x=g0(s);return Math.abs(v+p/2-a)<Math.abs(x.start+x.size/2-a)?r:s},void 0)}function b4(t,a){let s,r=1/0;for(let v of t){let p=F1(v),x=Math.max(p.left-a.x,0,a.x-p.left-p.width),S=Math.max(p.top-a.y,0,a.y-p.top-p.height),T=x*x+S*S*1.4;T<r&&(s=v,r=T)}return s}let j7=(t,a)=>{let s=F1(t);return w()?a.y>=s.top&&a.y<=s.top+s.height:a.x>=s.left&&a.x<=s.left+s.width},b0=(t,a,s)=>{let r=F1(t);return a.x>=r.left-s&&a.x<=r.left+r.width+s&&a.y>=r.top-s&&a.y<=r.top+r.height+s};function N7(t){let a=t.getAttribute("data-navbar-item-swipe");if(a===null)return[];let s=a.split(/\s+/).filter(Boolean);return s.length?P8.filter(r=>s.includes(r)):w()?["left","right"]:["up","down"]}function s3(t,a,s){let{distance:r,ratio:v,duration:p,delay:x}={...T8,...e.itemSwipe},S=t.clientX-a.x,T=t.clientY-a.y,X=s.axis??(Math.abs(S)>Math.abs(T)?"x":"y"),[L,a1]=X==="x"?[S,T]:[T,S],Y=X==="x"?L<0?"left":"right":L<0?"up":"down",R=s.movedAt??s.pressedAt,t1=R-s.pressedAt>=x&&(p<=0||performance.now()-R<=p)&&Math.abs(L)>=r&&Math.abs(L)>=Math.abs(a1)*v&&s.directions.includes(Y),h1=Math.abs(L);return{direction:Y,distance:h1,progress:Math.min(1,h1/(r||1)),ready:t1}}let I1;function O7(t,a){if(!e.itemSwipe?.indicator)return;if(!a){I1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}I1||(I1=document.createElement("span"),I1.className="lg-navbar__swipe-hint",I1.setAttribute("aria-hidden","true"),c.append(I1));let s=F1(t),r=6,v={up:{x:s.left+s.width/2,y:s.top-r},down:{x:s.left+s.width/2,y:s.top+s.height+r},left:{x:s.left-r,y:s.top+s.height/2},right:{x:s.left+s.width+r,y:s.top+s.height/2}}[a.direction],p=10+22*a.progress;I1.style.setProperty("--_lg-hint-x",`${v.x}px`),I1.style.setProperty("--_lg-hint-y",`${v.y}px`),I1.style.setProperty("--_lg-hint-length",`${p}px`),I1.style.setProperty("--_lg-hint-angle",`${I8[a.direction]}deg`),I1.classList.add("lg-navbar__swipe-hint--on"),I1.classList.toggle("lg-navbar__swipe-hint--ready",a.ready)}function l3(t,a){O7(t,a),e.onItemSwipeProgress?.(t,a)}function h3(t,a=!1){if(!M||M.id!==t.pointerId)return;let{dragging:s,draggedItem:r,free:v,openedOverflow:p,collapseBeforePreview:x,swipe:S,origin:T}=M;if(S?.active){M=void 0,c.classList.remove("lg-navbar--pressed"),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),F=performance.now();let Y=a?void 0:s3(t,T,S);Y?.ready&&e.onItemSwipe?.(S.item,Y.direction),l3(S.item,null);return}let X=d0(t),L=s&&!a?v?i3(j0(),X):z4(j0(),v4(t)):void 0;L&&(Q1(L)||L===s1)&&!b0(L,X,4)&&(L=void 0),L&&Z1(L)?.host.contains(L)&&!b0(L,X,4)&&(L=void 0),M=void 0,s&&(q0={value:G7(k0),at:performance.now()}),k0=[],c.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),f3=!1,b().forEach(Y=>Y.classList.remove("lg-navbar__preview")),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),s&&(E=!0);let a1=x!==void 0&&L!==void 0&&(L===s1||x&&f0(L)&&b0(L,X,4));x!==void 0&&(a1?c8(V1):(d2(x),L&&f0(L)&&x&&(L=void 0))),L&&!(a1&&L===s1)&&(r?u4(r,L):p4(L,{swipe:!0,keepOpen:p?.button===L})),p&&L!==p.button&&!(L&&p.host.contains(L))&&p.popover.hide({reason:"selection"}),d1(),f!==void 0&&z3(f)}c.addEventListener("dragstart",t=>{W()&&G0(t)&&t.preventDefault()},{signal:h}),c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;E=!1,F=-1/0;let a=G0(t);if(!a||!W())return;let s=V||H3(a)&&!Y2(),r=V?[]:N7(a);!s&&!r.length||(M={id:t.pointerId,start:w()?t.clientY:t.clientX,crossStart:w()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:m4(),dragging:!1,draggedItem:V?a:null,lens:s,...r.length?{swipe:{item:a,directions:r,active:!1,pressedAt:performance.now()}}:{}},s&&c.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!M||M.id!==t.pointerId)return;let{swipe:a}=M;if(a&&!M.dragging){if(a.active){l3(a.item,s3(t,M.origin,a));return}let a1=Math.abs(t.clientX-M.origin.x),Y=Math.abs(t.clientY-M.origin.y),R=a1>Y?"x":"y";if(Math.max(a1,Y)>=6&&a.directions.some(t1=>_8(t1)===R)){a.active=!0,a.axis=R,a.movedAt=performance.now();try{c.setPointerCapture(t.pointerId)}catch{}c.classList.remove("lg-navbar--pressed"),m2(),l3(a.item,s3(t,M.origin,a));return}}if(!M.lens)return;let s=j0(),r=s.some(Q1);if(s.length<2&&!r)return;if(!M.dragging){if(M.free){if(Math.hypot(t.clientX-M.origin.x,t.clientY-M.origin.y)<6)return}else{let a1=Math.abs((w()?t.clientY:t.clientX)-M.start),Y=Math.abs((w()?t.clientX:t.clientY)-M.crossStart);if(a1<6||a1<Y)return}M.dragging=!0;try{c.setPointerCapture(t.pointerId)}catch{}v1(),m2(),c.classList.add("lg-navbar--dragging")}if(f3)return;if(M.free)return K7(t,s);let v=v4(t),p=z4(s,v);if(!p)return;k0=[...k0.filter(a1=>t.timeStamp-a1.time<100),{position:v,time:t.timeStamp}],s=s.filter(a1=>!Z1(a1)?.host.contains(a1));let x=s.map(g0).sort((a1,Y)=>a1.start-Y.start),S=d4(x,v),T=v-S/2,X=x[0].start,L=x[x.length-1].start+x[x.length-1].size-S;Z0(p,S),N.set(G4(T,X,L,S)),b().forEach(a1=>a1.classList.toggle("lg-navbar__preview",a1===p))},{passive:!0,signal:h});function i3(t,a){let s=P2();if(s&&!b0(s.host,a,12)){let r=t.filter(v=>!s.host.contains(v));if(r.length)return b4(r,a)}return b4(t,a)}function W7(t){if(!s1)return!1;let a=F1(s1);return O0().some(s=>{if(!$1(s)||!s.getClientRects().length)return!1;let r=F1(s);return b0(s,t,12)?!0:r.top<a.top&&t.y>=r.top&&t.y<=a.top+a.height/3&&t.x>=Math.min(r.left,a.left)-12&&t.x<=Math.max(r.left+r.width,a.left+a.width)+12})}function K7(t,a){if(!M)return;let s=d0(t),r=i3(a,s);if(!r)return;let v=s1&&r===s1&&b0(s1,s,4);if(v&&M.collapseBeforePreview===void 0)M.collapseBeforePreview=V1,d2(!V1),a=j0(),s=d0(t);else if(!v&&M.collapseBeforePreview!==void 0&&!(M.collapseBeforePreview&&W7(s))){let m1=M.collapseBeforePreview;if(delete M.collapseBeforePreview,d2(m1),a=j0(),s=d0(t),r=i3(a,s),!r)return}let p=Z1(r),x=p?.button===r&&j7(r,s),S=M.openedOverflow,T=S?.host.contains(r)&&b0(S.host,s,12);x&&!p.popover.open?(Q2(p),p.popover.open&&(M.openedOverflow=p),a4()):S?.popover.open&&!x&&!T&&(S.popover.hide({reason:"selection"}),a4()),k0=[...k0.filter(l1=>t.timeStamp-l1.time<100),{position:s.x,time:t.timeStamp}],b().forEach(l1=>l1.classList.toggle("lg-navbar__preview",l1===r));let X=T2(r);if(c.classList.toggle("lg-navbar--lens-away",X),X)return;let L=F1(r),Y=a.filter(l1=>Z1(l1)?.host.contains(l1)!==p?.host.contains(r)?!1:Math.abs(F1(l1).top-L.top)<4).map(l1=>({start:F1(l1).left,size:F1(l1).width})).sort((l1,m1)=>l1.start-m1.start),R=d4(Y,s.x),t1=Y[0].start,h1=Y[Y.length-1].start+Y[Y.length-1].size-R;Z0(r,R),N.set(G4(s.x-R/2,t1,h1,R))}c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!S0("tap"))return;let a=G0(t);a&&_7(a).to(1)},{signal:h}),window.addEventListener("pointerup",m2,{signal:h}),window.addEventListener("pointercancel",m2,{signal:h}),window.addEventListener("pointerup",t=>h3(t),{signal:h}),window.addEventListener("pointercancel",t=>h3(t,!0),{signal:h}),c.addEventListener("lostpointercapture",t=>{t.target===c&&h3(t,!0)},{signal:h}),c.addEventListener("click",t=>{t.detail===0||performance.now()-F>1e3||(F=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),c.addEventListener("click",t=>{if(E&&t.detail>0){E=!1,t.stopPropagation();return}let a=G0(t);!a||V||(p4(a,{keyboard:t.detail===0}),d1())},{signal:h}),c.addEventListener("focusin",t=>{if(!Y2()||!(t.target instanceof HTMLElement))return;let a=t.target.getBoundingClientRect(),s=c.getBoundingClientRect();w()?c.scrollTop+=Math.min(0,a.top-s.top)+Math.max(0,a.bottom-s.bottom):c.scrollLeft+=Math.min(0,a.left-s.left)+Math.max(0,a.right-s.right)},{signal:h}),w8(c,h,o,e,{vertical:w,buttonAt:G0,reorderPeers:t=>n2(t).filter(a=>z1(a)&&!Q1(a)),moveTo:u4});function w4(t){y=t,t?c.dataset.lgNavbarPosition=t:delete c.dataset.lgNavbarPosition,c.classList.toggle("lg-navbar--vertical",w()),d1(!0)}let h0=!1,B0="natural";function Y7(){c.classList.toggle("lg-navbar--equal",h0),c.classList.toggle("lg-navbar--equal-truncate",h0&&B0==="truncate"),c.classList.toggle("lg-navbar--equal-grow",h0&&B0==="grow"),h0&&B0==="natural"&&!c.classList.contains("lg-navbar--multirow")&&b().some(t=>z1(t)&&!Z1(t)?.host.contains(t)&&!U7(t))&&c.classList.remove("lg-navbar--equal")}function U7(t){let a=getComputedStyle(t),s=t.getBoundingClientRect().width-parseFloat(a.paddingLeft)-parseFloat(a.paddingRight);return[...t.children].every(r=>r.classList.contains("lg-navbar__badge")||r.classList.contains("lg-navbar__sr")||r.getBoundingClientRect().width<=s+1)}function J7(t,a=B0){h0=t,B0=a,d1(!0)}function Q7(t){c.classList.toggle("lg-navbar--no-labels",!t),d1(!0)}function M4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?c.style.removeProperty("--lg-nav-background"):c.style.setProperty("--lg-nav-background",t)}function f4({style:t,accent:a,background:s,radius:r,blur:v,pressScale:p,dragScale:x}={}){function S(L){if(L===void 0)return;let a1=typeof L=="number"?[L]:L;if(a1.some(Y=>!Number.isFinite(Y)||Y<=0))throw new RangeError("Lens scales must be positive finite numbers.");return a1.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");let T=S(p),X=S(x);t?i.dataset.navbarLens=t:delete i.dataset.navbarLens;for(let[L,a1]of[["--lg-nav-lens-accent",a],["--lg-nav-lens-background",s],["--lg-nav-lens-radius",r],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",T],["--lg-nav-lens-drag-scale",X]])a1===void 0?i.style.removeProperty(L):i.style.setProperty(L,a1)}let o3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},X1=z8(c,o3,{items:b,closePopovers:()=>{l2();for(let t of I.values())t.hide()},markCurrent:e3,sync:()=>d1(!0),lastMore:()=>P1().at(-1)?.button}),X7=new Map(Object.values(o3).map(t=>[t,{value:c.style.getPropertyValue(t),priority:c.style.getPropertyPriority(t)}]));function r3(t={}){for(let[a,s]of Object.entries(o3)){let r=t[a];if(r)c.style.setProperty(s,r);else{let v=X7.get(s);v?.value?c.style.setProperty(s,v.value,v.priority):c.style.removeProperty(s)}}C4()}function C4(){D&&(J1(),v1(),G1())}let g1=e.collapsible===!0?{}:e.collapsible||void 0,V1=g1?.initial==="collapsed",w0=V1,N0=!1,n3=!1,g2,m3=N1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{n3=!1,d1()}}),u2=[],s1,v3,i0=new Map,x4=0,g3=!1,H1=N1(V1?0:1,()=>{g3||(M0(),c.classList.contains("lg-navbar--split")&&H4(u2,O2(c).pad/2),L4()||F4(!0))},{response:.4,dampingRatio:1,...g1?.spring,precision:.001,onRest:p2});function p2(){if(J=r1(),U=void 0,g2&&M?.collapseBeforePreview===void 0){let{value:t}=g2;g2=void 0,Z4(t)}else a0(B.matches);M?.collapseBeforePreview!==void 0||!N0||(N0=!1,e.onCollapseEnd?.(w0))}let u3=[];function $7(){let t=i2().filter(a=>a.getAttribute("aria-current")==="page");return e.warnOnMultipleCurrent&&t.length>1&&(t.length!==u3.length||t.some((a,s)=>a!==u3[s]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',c),u3=t,t.reduce((a,s)=>!a||z==="rows"&&T0(s)>T0(a)?s:a,void 0)}function p3(){let t=$7(),a=Z1(t);for(let{button:p}of P1())p.toggleAttribute("data-navbar-overflow-current",a?.button===p);let s=P2();if(s&&z1(s.button))return s.button;let r=s1 instanceof HTMLButtonElement||s1 instanceof HTMLAnchorElement?s1:void 0;if(n3&&r&&c.contains(r)&&z1(r))return r;if(t&&f0(t)&&(V1||!z1(a?.button??t))){let p=a?.button??t;return!V1&&H1.value>.35&&p.getClientRects().length&&!p.hidden?p:i2().find(x=>x.hasAttribute("data-navbar-collapsed-current")&&!f0(x)&&z1(x)&&!S1.has(x))??(r&&c.contains(r)&&z1(r)?r:void 0)??(a&&z1(a.button)?a.button:void 0)??O().find(x=>!f0(x)&&!S1.has(x))}let v=a?.button??t;return v&&z1(v)?v:void 0}function L4(){if(!M?.dragging||M.collapseBeforePreview===void 0)return!1;let t=b().find(a=>a.classList.contains("lg-navbar__preview")&&z1(a));if(t&&!Z1(t)?.host.contains(t)&&(Z0(t,e1),t===s1)){let{start:a,size:s}=g0(t);N.set(a+(s-e1)/2)}return!0}function H4(t,a){if(J2(t.map(v=>v.map(({element:p})=>p)),c,a),!g1)return;let s=_1.filter(v=>v.parentElement===c),r=W0();t.forEach((v,p)=>{let x=v.every(({element:S,row:T})=>$1(S,T,r));s[p]?.style.setProperty("opacity",x?String(H1.value):"1")})}function O0(){let t=[...S1.keys()].filter(a=>S1.get(a)===c);return[...c.querySelectorAll(H2),...Y1(c),...t].filter(a=>a!==s1&&!Q1(a))}function W0(){return Math.max(1,...O0().map(t=>c0(t)??1))}function $1(t,a=c0(t)??1,s=W0()){return!!(g1&&_0()&&z==="rows"&&t!==s1&&(!Q1(t)||P?.perRow===!0)&&!t.contains(s1??null)&&(g1.rows?.includes(a)??a<s))}function t8(){if(!g1||!s1?.hasAttribute("data-navbar-generated"))return;let t=W0(),a=[...c.querySelectorAll(H2)].reverse().find(r=>!r.hidden&&(c0(r)??1)===t)??c,s=P1().find(({button:r})=>r.parentElement===a)?.button??null;(s1.parentElement!==a||a!==c&&s1.nextElementSibling!==s)&&a.insertBefore(s1,s),a===c?s1.dataset.navbarRow=String(t):delete s1.dataset.navbarRow,s1.hidden=!_0()||z!=="rows"||!O0().some(r=>$1(r,c0(r)??1,t))}function o0(t){let a=i0.get(t);a&&(t.inert=a.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),i0.delete(t))}function M0(t=!1){let a=Math.min(1,Math.max(0,H1.value)),s=a>0&&a<1,r=!!(g1&&_0()&&z==="rows"&&!X1.state),v=W0(),p=r?[...O0(),...P1().filter(({button:L})=>L.parentElement===c&&!L.hidden).map(({button:L})=>L)].filter(L=>!Z1(L)?.host.contains(L)&&$1(L,c0(L)??1,v)):[];for(let L of i0.keys())(!p.includes(L)||!s&&!V1&&a===1)&&o0(L);if(!r){c.classList.remove("lg-navbar--collapsing");return}s&&!c.classList.contains("lg-navbar--collapsing")&&(x4=T1(getComputedStyle(c).rowGap)*2),c.classList.toggle("lg-navbar--collapsing",s),c.style.setProperty("--_lg-collapse-progress",String(a));let x=a>0&&p.some(L=>t||!L.style.getPropertyValue("--_lg-collapse-height")),S=g1?.anchor,T=typeof S=="string"?c.querySelector(S):S,X=x?(T??s1)?.getBoundingClientRect():void 0;for(let L of p)if(!(!V1&&a===1)){if(i0.has(L)||i0.set(L,{inert:L.inert}),(t||!L.style.getPropertyValue("--_lg-collapse-height"))&&a>0){L.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let a1=getComputedStyle(L),Y=L.getBoundingClientRect();if(L.style.setProperty("--_lg-collapse-height",`${Y.height}px`),L.style.removeProperty("--_lg-collapse-x"),L.style.removeProperty("--_lg-collapse-y"),X){L.style.setProperty("--_lg-collapse-x",`${X.left+(X.width-Y.width)/2-Y.left}px`);let R=Math.sign(X.top-Y.top)*Math.min(20,Math.abs(X.top-Y.top));L.style.setProperty("--_lg-collapse-y",`${R}px`)}L.style.setProperty("--_lg-collapse-padding",a1.paddingTop)}L.inert=!0,L.classList.toggle("lg-navbar__collapse-hidden",a===0),L.classList.toggle("lg-navbar__collapse-unit",s)}F0.forEach((L,a1)=>{let R=[u2[a1],u2[a1+1]].some(t1=>t1?.every(({element:h1,row:l1})=>$1(h1,l1,v)));s?L.style.height=`${x4*(R?a:1)}px`:L.style.removeProperty("height")})}function f0(t){let a=S1.get(t)??t.closest("[data-navbar-section]");return $1(a&&a!==c?a:t)}function A4(t){if(!g1||h.aborted)return;M&&delete M.collapseBeforePreview;let a=w0!==t;a&&(N0=!0),w0=t,d2(t),a&&e.onCollapse?.(t),H1.moving||p2()}function c8(t){w0!==t&&(N0=!0,w0=t,e.onCollapse?.(t)),H1.moving||p2()}function V4(){!B.matches&&W()&&(n3=!0,m3.set(0),m3.to(1)),A4(!V1),d1()}function d2(t){if(!(!g1||t===V1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let a=document.activeElement,s=b().find(v=>v===a||v.contains(a)),r=s&&(S1.get(s)??s.closest("[data-navbar-section]")??s);r&&$1(r)&&(s1??O().find(v=>!$1(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(V1=t,l2(),z2(),B.matches||!W()||z!=="rows"||w())H1.set(t?0:1),a0(!0);else{if(U??=o1(),!t&&H1.value===0){for(let a of i0.keys())o0(a);g3=!0,H1.set(1e-4),g3=!1,a0(!1),M0(!0)}else H1.moving||M0(!0);H1.to(t?0:1)}}}function z2(){if(!s1||!g1||(s1.setAttribute("aria-expanded",String(!V1)),!s1.classList.contains("lg-navbar__collapse-toggle")))return;let t=V1?g1.showLabel??"Show":g1.hideLabel??"Hide";s1.setAttribute("aria-label",t);let a=s1.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");a&&(a.textContent=t);let s=s1.querySelector(".lg-navbar__collapse-sizing");s&&(s.dataset.label=V1?g1.hideLabel??"Hide":g1.showLabel??"Show")}function y4(){if(!(!g1||g1.toggle===!1)){if(g1.toggle instanceof HTMLElement){s1=g1.toggle;let t=s1,a=new AbortController,s=["data-navbar-action","data-navbar-overflow","aria-expanded"],r=s.map(v=>t.getAttribute(v));v3=()=>{a.abort(),s.forEach((v,p)=>{let x=r[p];x===null?t.removeAttribute(v):t.setAttribute(v,x)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),V4()},{signal:a.signal})}else{let t=document.createElement("button");s1=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let a=Z3("M6 9l6 6 6-6");a.setAttribute("data-navbar-icon",""),a.setAttribute("aria-hidden","true");let s=document.createElement("span");s.setAttribute("data-navbar-label","");let r=s.cloneNode();r.className="lg-navbar__collapse-sizing",r.setAttribute("aria-hidden","true"),t.append(a,s,r)}s1.setAttribute("data-navbar-action",""),s1.setAttribute("data-navbar-overflow","never"),z2()}}function k4(){s1?.hasAttribute("data-navbar-generated")&&s1.remove(),v3?.(),v3=void 0,s1=void 0}function a8(t){let a=g1;g1=t===!0?{}:t||void 0,(!a||!g1||(a.toggle??"auto")!==(g1.toggle??"auto"))&&(k4(),y4());let s=g1?a?w0:g1.initial==="collapsed":!1;(!g1||!a)&&(V1=w0=s,N0=!1,H1.set(s?0:1)),z2(),M0(!0)}function Z4(t){let a=j4(t);(a?.style!==P?.style||a?.surface!==P?.surface||a?.trigger!==P?.trigger||a?.label!==P?.label||a?.icon!==P?.icon||a?.moreLabel!==P?.moreLabel||a?.boundary!==P?.boundary)&&R2(),P=a,d1(!1)}let b2,w2=new Set,D0=N1(0,t=>{c.style.setProperty("--_lg-compact",t.toFixed(4)),F4()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>d3(t>.5)});function F4(t=!1){let a=p3();if(M?.dragging)return;if(!a?.getClientRects().length){i.hidden=!0;return}Z0(a,void 0,t&&!B.matches);let s=g0(a).start;t&&!B.matches?Math.abs(s-N.target)>.05&&(v1(),N.to(s)):(N.set(s),J1())}function d3(t){c.classList.toggle("lg-navbar--compact",t),c.classList.remove("lg-navbar--compacting"),c.style.removeProperty("--_lg-compact");for(let a of w2)a.style.removeProperty("--_lg-label-w"),a.style.removeProperty("--_lg-label-h");w2.clear(),d1(!0),H1.moving&&M0(!0)}function z3(t){if(M?.dragging){f=t;return}if(f=void 0,t!==H){if(H=t,e.onCompactChange?.(t),B.matches||!W()){D0.set(t?1:0),d3(t);return}c.classList.contains("lg-navbar--compacting")||(D0.set(t?0:1),c.style.setProperty("--_lg-compact",t?"0":"1")),c.classList.add("lg-navbar--compacting"),c.classList.remove("lg-navbar--compact");for(let a of c.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))w2.add(a),a.style.setProperty("--_lg-label-w",`${a.scrollWidth+1}px`),a.style.setProperty("--_lg-label-h",`${a.scrollHeight}px`);D0.to(t?1:0),t||d1(!0)}}function S4(t){b2?.(),b2=void 0,c.classList.toggle("lg-navbar--compactable",!!t),t&&(b2=S3(t===!0?{}:t,z3))}let r0,C0=new Map,E4,K0=0;function e8(t){let a=C0.get(t);return a||(a=N1(0,s=>{s<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",s.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),C0.set(t,a)),a}function B4(){if(K0=0,!r0)return;let t=E4,a=r0.range;for(let s of b()){let r=0,v=T2(s);if(t&&z1(s)&&!v){let x=F1(s),S=t.x-(x.left+x.width/2),T=t.y-(x.top+x.height/2),X=w()?Math.abs(T):Math.abs(S),L=Math.max(0,w()?Math.abs(S)-x.width/2:Math.abs(T)-x.height/2),a1=Math.hypot(X,L*1.5),Y=!!M?.dragging&&L>0;r=a1<a&&!Y?(1+Math.cos(Math.PI*a1/a))/2:0}let p=C0.get(s);(r>0||p&&p.target!==0)&&e8(s).to(r)}}function Y0(t){if(!(!r0||B.matches)){if(E4=t,!t){B4();return}K0||(K0=o.frame(B4))}}function b3(){cancelAnimationFrame(K0),K0=0;for(let[t,a]of C0)a.stop(),t.style.removeProperty("--_lg-magnify");C0.clear()}function D4(t){let a=t===!0?{}:t||void 0;r0=a?{scale:a.scale??1.4,lift:a.lift??10,range:a.range??110}:void 0,c.classList.toggle("lg-navbar--magnify",!!r0),r0?(c.style.setProperty("--_lg-magnify-scale",String(r0.scale)),c.style.setProperty("--_lg-magnify-lift",`${r0.lift}px`)):(c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),b3())}c.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!M&&Y0(d0(t))},{signal:h,passive:!0}),c.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!M&&Y0(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!M||M.id!==t.pointerId)return;let a=d0(t);if(M.dragging&&!i.hidden&&!c.classList.contains("lg-navbar--lens-away")){let s=F1(i);w()?a.x=s.left+s.width/2:a.y=s.top+s.height/2}Y0(a)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&Y0(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>Y0(void 0),{signal:h}),B.addEventListener("change",()=>{if(B.matches){b3(),H1.moving&&(H1.set(V1?0:1),p2()),D0.moving&&(D0.stop(),d3(H)),(N.moving||C.moving)&&a0(!0);for(let t of l0.keys())E0(t);for(let t of I0.keys())R0(t)}},{signal:h});let q4=!1,w3=0,M2,T4=o.observe(new ResizeObserver(()=>{h.aborted||w3||(w3=o.frame(()=>{w3=0,!M?.dragging&&!H1.moving&&!c.classList.contains("lg-navbar--compacting")&&(q4?d1(!0):a0(!0)),q4=!0;let{width:t,height:a}=c.getBoundingClientRect();(!M2||M2.width!==t||M2.height!==a)&&(M2={width:t,height:a},e.onResize?.({width:t,height:a}))}))}));T4.observe(c),c.parentElement&&T4.observe(c.parentElement);let M3=0;addEventListener("resize",()=>{M3||(M3=o.frame(()=>{M3=0,(h0||P||z!=="row")&&!M?.dragging&&d1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>d1(!0),{signal:h}),h0=e.equalWidth??!1,B0=e.equalWidthOverflow??"natural",H=e.compact??!1,c.classList.toggle("lg-navbar--compact",H),c.classList.toggle("lg-navbar--no-labels",!(e.labels??!0)),M4(e.background),d.setTransparency(e.transparency),r3(e.colors);let f3=!1,C3;function s8(t){t!==C3&&(C3?.classList.remove("lg-navbar__preview"),C3=t,t?(c.classList.add("lg-navbar--dragging"),v1(),Z0(t),N.to(g0(t).start),t.classList.add("lg-navbar__preview")):(c.classList.remove("lg-navbar--dragging"),J1(),d1()))}function l8(t){if(f3=t,c.classList.toggle("lg-navbar--lens-away",t),t){for(let a of b())a.classList.remove("lg-navbar__preview");J1()}else M?.dragging&&v1()}let P4=e.hoverNavigation&&b8(c,e.hoverNavigation===!0?{}:e.hoverNavigation,t=>{let a=t?.closest("button, a[href]");return a&&b().includes(a)&&z1(a)&&!L3(a)&&H3(a)&&!a.closest("[data-navbar-no-hover]")?a:void 0},()=>W()&&!V,h,{handoff:s8,away:l8});f4(e.lens),d.setContrast(e.contrast),S4(e.scrollCompact),D4(e.magnify),r4(e.animations);let _4=V1;return _4&&(V1=!1,H1.set(1)),y4(),w4(y),_4&&(V1=!0,z2(),H1.set(0),a0(!0)),o4=!0,{sync:()=>d1(),setPosition:w4,setLabels:Q7,setEqualWidth:J7,setBackground:M4,setTransparency:d.setTransparency,refreshRefraction:()=>g?.refreshSources(),setColors:r3,refreshColors:C4,setLens:f4,setCollapsed:A4,get collapsed(){return M?.collapseBeforePreview??V1},setItemHidden:D7,update:q7,setItemVisibility(t,{icon:a,label:s}){if(!b().includes(t))throw new Error("The button does not belong to this navbar.");a!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!a),s!==void 0&&t.toggleAttribute("data-navbar-hide-label",!s),d1(!0)},setReorderMode(t){V=!!(e.reorderable&&t),c.classList.toggle("lg-navbar--reordering",V),d1(!0)},reorder:g4,select(t){if(!b().includes(t))throw new Error("The button does not belong to this navbar.");e3(t),d1()},setLayout(t,a){z=t,A=a,d1(!0)},setOverflow(t){H1.moving?g2={value:t}:Z4(t)},get overflowItems(){return[...h2]},openOverflow:S7,closeOverflow(){l2()},setBadge(t,a){if(!b().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");Z.set(t,a),d1(!0)},setCompact:z3,setScrollCompact:S4,get compact(){return H},setContrast:d.setContrast,setBackdrop:d.setBackdrop,showContextActions:(t,a)=>X1.show(t,a),hideContextActions:()=>X1.hide(),get contextActive(){return X1.state!==void 0},setMagnify:D4,setAnimations:r4,createPopover(t,a,s={}){if(!b().includes(t))throw new Error("The button does not belong to this navbar.");I.get(t)?.destroy();let r=N4(t,a,{container:c,anchor:t.parentElement??c,spring:()=>S0("popovers"),...s,bindTrigger:!1,className:`lg-navbar__popover${s.className?` ${s.className}`:""}`}),v=r.destroy,p=Object.assign(Object.create(r),{destroy(){v(),I.get(t)===p&&I.delete(t),d1(!0)}});return I.set(t,p),d1(!0),p},destroy(){P4&&P4(),X1.hide(!1);for(let t of[...I.values()])t.destroy();Z.destroy(),J1();for(let t of l0.keys())E0(t);for(let t of I0.keys())R0(t);for(let[t,a]of z0)a.stop(),t.style.removeProperty("--_lg-press");z0.clear();for(let[t,a]of v2)a.stop(),t.style.removeProperty("--_lg-bounce");v2.clear(),l.abort(),H1.stop(),C.stop(),N.stop();for(let t of i0.keys())o0(t);c.style.removeProperty("--_lg-collapse-progress"),m3.stop(),k4(),d.destroy(),b2?.(),D0.stop();for(let t of w2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");c.style.removeProperty("--_lg-compact"),b3(),c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),R2(),h4(),i4(),g?.destroy(),N.stop(),M&&c.hasPointerCapture(M.id)&&c.releasePointerCapture(M.id),b().forEach(t=>t.classList.remove("lg-navbar__preview")),j.forEach(t=>t.removeAttribute("aria-label")),delete c.dataset.lgNavbarPosition,c.removeAttribute("data-lg-navbar-backdrop"),c.style.removeProperty("--lg-nav-background"),c.style.removeProperty("--lg-nav-tint"),r3();for(let t of[...c.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&c.classList.remove(t);i.remove(),I1?.remove();for(let t of[c,...c.querySelectorAll("*")]){let a=m.get(t);for(let s of["class","style"])!a?.[s]&&t.getAttribute(s)?.trim()===""&&t.removeAttribute(s)}}}}var K4=`.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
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
`;var M1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',f1='</title><path d="',C1='"/></svg>';var Y4={title:".NET",slug:"dotnet",get svg(){return M1+".NET"+f1+this.path+C1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var U4={title:"C",slug:"c",get svg(){return M1+"C"+f1+this.path+C1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},J4={title:"C++",slug:"cplusplus",get svg(){return M1+"C++"+f1+this.path+C1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var Q4={title:"Crystal",slug:"crystal",get svg(){return M1+"Crystal"+f1+this.path+C1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var X4={title:"Dart",slug:"dart",get svg(){return M1+"Dart"+f1+this.path+C1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var $4={title:"Discord",slug:"discord",get svg(){return M1+"Discord"+f1+this.path+C1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var t5={title:"Elixir",slug:"elixir",get svg(){return M1+"Elixir"+f1+this.path+C1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var c5={title:"F#",slug:"fsharp",get svg(){return M1+"F#"+f1+this.path+C1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var a5={title:"GNU Bash",slug:"gnubash",get svg(){return M1+"GNU Bash"+f1+this.path+C1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var e5={title:"Go",slug:"go",get svg(){return M1+"Go"+f1+this.path+C1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var s5={title:"Haxe",slug:"haxe",get svg(){return M1+"Haxe"+f1+this.path+C1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var l5={title:"JavaScript",slug:"javascript",get svg(){return M1+"JavaScript"+f1+this.path+C1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var h5={title:"Julia",slug:"julia",get svg(){return M1+"Julia"+f1+this.path+C1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var i5={title:"Kotlin",slug:"kotlin",get svg(){return M1+"Kotlin"+f1+this.path+C1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var o5={title:"Lua",slug:"lua",get svg(){return M1+"Lua"+f1+this.path+C1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var r5={title:"Nim",slug:"nim",get svg(){return M1+"Nim"+f1+this.path+C1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var n5={title:"OpenJDK",slug:"openjdk",get svg(){return M1+"OpenJDK"+f1+this.path+C1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var m5={title:"PHP",slug:"php",get svg(){return M1+"PHP"+f1+this.path+C1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var v5={title:"Python",slug:"python",get svg(){return M1+"Python"+f1+this.path+C1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var g5={title:"Ruby",slug:"ruby",get svg(){return M1+"Ruby"+f1+this.path+C1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var u5={title:"Rust",slug:"rust",get svg(){return M1+"Rust"+f1+this.path+C1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var p5={title:"Scala",slug:"scala",get svg(){return M1+"Scala"+f1+this.path+C1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var d5={title:"Swift",slug:"swift",get svg(){return M1+"Swift"+f1+this.path+C1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var z5={title:"TypeScript",slug:"typescript",get svg(){return M1+"TypeScript"+f1+this.path+C1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var b5={title:"Zig",slug:"zig",get svg(){return M1+"Zig"+f1+this.path+C1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var w5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var D6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var q6=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var T6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var P6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var _6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var I6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var R6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var G6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var gt={"issue-open":T6,"issue-closed":P6,"pull-open":_6,"pull-closed":I6,"pull-merged":R6,"pull-draft":G6,"book-open":S5,package:E5,blocks:B5,"circle-dot":D5,"git-pull-request":q5,pencil:T5,settings:v6,"arrow-left":r6,"layout-grid":P5,library:_5,monitor:I5,sun:R5,moon:G5,palette:j5,user:N5,shield:O5,inbox:W5,wrench:K5,"chevron-right":Y5,"message-square-plus":U5,play:J5,pause:Q5,"rotate-ccw":X5,"arrow-right":o6,"arrow-up":e6,"arrow-down":s6,history:l6,ellipsis:h6,"chevron-left":i6,tag:a6,house:c6,"chevrons-down":$5,"chevrons-up":t6,code:E3,github:m6,"external-link":n6,"git-commit":g6,"heart-pulse":p6,sparkles:u6,"calendar-clock":d6,"thumbs-up":z6,"thumbs-down":b6,gauge:w6,"trending-up":M6,users:f6,activity:C6,"shield-check":x6,newspaper:L6,info:H6,"circle-plus":A6,layers:V6,image:y6,shuffle:k6,"chart-bar":Z6,"arrow-up-right":F6,discord:$4.svg,"volume-2":S6,"badge-check":E6,zap:B6,"zoom-in":D6,"zoom-out":q6,search:w5,star:y5,calendar:Z5,boxes:F5,"git-fork":k5,"sliders-horizontal":M5,"refresh-cw":f5,plus:C5,x:x5,check:L5,minus:H5,"alert-triangle":A5,"list-filter":V5},j6={c:U4,"c++":J4,"c#":Y4,"f#":c5,crystal:Q4,dart:X4,elixir:t5,go:e5,haxe:s5,java:n5,javascript:l5,julia:h5,kotlin:i5,lua:o5,nim:r5,php:m5,python:v5,ruby:g5,rust:u5,scala:p5,shell:a5,swift:d5,typescript:z5,zig:b5},ut={java:"E76F00"};function B3(c){let e=c.toLowerCase(),l=ut[e]??j6[e]?.hex;return l?`#${l}`:void 0}function m0(c=document){for(let e of c.querySelectorAll("[data-icon], [data-language-icon]")){let l=e.dataset.languageIcon,h=l&&j6[l.toLowerCase()];e.innerHTML=l?h?h.svg:E3:gt[e.dataset.icon??""]??"",e.setAttribute("aria-hidden","true");let o=l&&B3(l);o&&e.closest(".language-pill, .info-language")?.style.setProperty("--language-color",o)}}function A0(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function V2(c,e,{response:l=.35,dampingRatio:h=1,precision:o=.1,onRest:m}={}){let i=(2*Math.PI/l)**2,n=4*Math.PI*h/l,u=c,g=0,d=c,Z=0,y=0,V=()=>{u=d,g=0,Z=0,e(u),m?.(u)},f=M=>{let E=Math.min((M-y)/1e3,.1);y=M;let F=Math.max(4,Math.ceil(E*240));for(let z=0;z<F;z++){let A=E/F;g+=(-i*(u-d)-n*g)*A,u+=g*A}if(Math.abs(g)<o*10&&Math.abs(u-d)<o){V();return}e(u),Z=requestAnimationFrame(f)};return{to(M,E){if(d=M,A0()){cancelAnimationFrame(Z),V();return}E!==void 0&&(g=E),Z||(y=performance.now(),Z=requestAnimationFrame(f))},set(M){cancelAnimationFrame(Z),Z=0,u=d=M,g=0,e(u)},stop(){cancelAnimationFrame(Z),Z=0,g=0},get value(){return u},get target(){return d},get moving(){return Z!==0}}}var O3=document.createElement("style");O3.dataset.liquidGlassNavbar="";O3.textContent=K4;document.head.append(O3);var E1=new Map,T3=()=>"startViewTransition"in document&&!A0();async function P3(c){let e=()=>{delete document.documentElement.dataset.navDirection};if(!T3()){c(),e();return}let l=document.startViewTransition(c);l.finished.finally(e),await l.updateCallbackDone.catch(()=>{})}function N6(c){let e=c.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),l=e?.parentElement,h=l?.dataset.navbarKey;if(!l||!h||!e)return;let o=[...l.querySelectorAll(":scope > [data-catalog-destination]")];return[h,Z2(o,h,m=>m.dataset.catalogDestination??"").indexOf(e)]}var O6=new WeakMap;function pt(c=document){for(let e of c.querySelectorAll("input.switch")){let l=O6.get(e);l?l.set(e.checked?1:0):(l=V2(e.checked?1:0,h=>e.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),O6.set(e,l),l.set(e.checked?1:0),e.addEventListener("change",()=>l?.to(e.checked?1:0)))}}function dt(c=document){for(let e of c.querySelectorAll(".segmented")){if(e.dataset.sprung)continue;e.dataset.sprung="1";let l=document.createElement("span");l.className="segmented__thumb",l.setAttribute("aria-hidden","true"),e.prepend(l);let h=V2(0,n=>l.style.setProperty("--x",`${n}px`),{response:.36,dampingRatio:.9}),o=V2(0,n=>l.style.setProperty("--w",`${n}px`),{response:.36,dampingRatio:1}),m=!1,i=()=>{let n=e.querySelector("input:checked")?.closest("label");if(!n){l.hidden=!0;return}l.hidden=!1;let u=n.offsetLeft,g=n.offsetWidth;m?(h.to(u),o.to(g)):(h.set(u),o.set(g),m=!0)};e.addEventListener("change",i),new ResizeObserver(()=>{m=!1,i()}).observe(e),i()}}var c7=matchMedia("(prefers-color-scheme: dark)"),U1=document.querySelector(".catalog-floating-navigation"),zt=["device","light","dark"];function D2(c,e,l){try{let h=localStorage.getItem(c);return h&&e.includes(h)?h:l}catch{return l}}var a7=()=>D2("discord-libraries-mode",zt,"device");try{for(let c of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(c)}catch{}function e7(){let c=a7(),e=document.documentElement;c==="device"?delete e.dataset.theme:e.dataset.theme=c,delete e.dataset.palette,delete e.dataset.corners,e.dataset.catalogFont="system",_3(),E1.forEach(s7)}function s7(c){c.setBackground(void 0),c.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var bt=["matte","discord","nord","solarized","rose-pine","midnight"],wt=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function l7(){try{let c=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return wt.includes(c)?c:""}catch{return""}}function Mt(c){let[e,l,h]=[1,3,5].map(m=>{let i=parseInt(c.slice(m,m+2),16)/255;return i<=.03928?i/12.92:((i+.055)/1.055)**2.4}),o=.2126*e+.7152*l+.0722*h;return(o+.05)/.05>1.05/(o+.05)?"#060607":"#ffffff"}function ft(c){let e=document.documentElement.style;c?(e.setProperty("--accent",c),e.setProperty("--on-accent",Mt(c))):(e.removeProperty("--accent"),e.removeProperty("--on-accent"))}function _3(){ft(l7()),E1.forEach(c=>c.refreshColors())}var Ct=matchMedia("(min-width: 900px)"),xt=()=>Ct.matches?"top":"bottom",W3=()=>D2("catalog-navbar-position",["top","bottom","left","right"],xt());function h7(c){c==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=c}function e2(){let c=l7();for(let o of document.querySelectorAll('input[name="catalog-accent"]'))o.checked=o.value.toLowerCase()===c;for(let o of document.querySelectorAll('input[name="catalog-mode"]'))o.checked=o.value===a7();let e=document.documentElement.dataset.style??"default";for(let o of document.querySelectorAll('input[name="catalog-style"]'))o.checked=o.value===e;let l=document.querySelector('input[name="catalog-navbar-sticky"]');l&&(l.checked=document.documentElement.dataset.navbarSticky!=="off");let h=W3();for(let o of document.querySelectorAll('input[name="catalog-navbar-position"]'))o.checked=o.value===h}var Lt=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function i7(c=document){let e=new Date,l=m=>`${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,"0")}-${String(m.getDate()).padStart(2,"0")}`,h=new Date(e.getTime()-864e5);for(let m of c.querySelectorAll("time[data-relative-day]"))m.dateTime===l(e)?m.textContent="Today":m.dateTime===l(h)&&(m.textContent="Yesterday");let o=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let m of c.querySelectorAll("time[data-relative-time]")){let i=new Date(m.dateTime);if(Number.isNaN(i.getTime()))continue;let n=(i.getTime()-Date.now())/1e3,[u,g]=o.find(([,d])=>Math.abs(n)>=d)??["second",1];m.textContent=Lt.format(Math.round(n/g),u),m.title=i.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function k1(c,e,l){try{e===l?localStorage.removeItem(c):localStorage.setItem(c,e)}catch{}}c7.addEventListener("change",e7);var Ht=()=>!0,I3=()=>W3()==="bottom"?{threshold:24}:!1,W6=null;function K6(){let c=I3(),e=!!c;if(W6!==e){W6=e;for(let[l,h]of E1)l.hasAttribute("data-settings-nav")||h.setScrollCompact(c)}}var s0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),a2=()=>D2("catalog-bars",["open","collapsed"],"open")==="collapsed";function K3(c){let e=U1?.querySelector("[data-filter-strip]");e&&(e.hidden=c)}var R3=!1;function Y3(c=!1){let e=s0()||scrollY>=innerHeight*.5;for(let l of E1.keys()){let h=l.querySelector("[data-scroll-jump]");if(!h)continue;let o=a2(),m=h.querySelector("[data-navbar-icon]");m&&(m.dataset.icon=e?"arrow-up":o?"chevrons-down":"chevrons-up"),m0(h);let i=e?"Back to the top":o?"Show navigation":"Hide navigation";h.setAttribute("aria-label",i);let n=s0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${i}. ${n}`,h.setAttribute("aria-description",n);let u=h.querySelector("[data-scroll-jump-label]");u&&(u.textContent=e?"Top":o?"Show":"Hide")}}function G3(){let c=!a2();k1("catalog-bars",c?"collapsed":"open","open");for(let[e,l]of E1)e.querySelector("[data-scroll-jump]")&&l.setCollapsed(c);K3(c),Y3(!0)}function Y6(c,e,{signal:l,selector:h}={}){let o=matchMedia("(max-width: 899px)"),m;c.addEventListener("pointerdown",i=>{i instanceof PointerEvent&&(!o.matches||i.pointerType!=="touch"||!i.isPrimary||h&&(!(i.target instanceof Element)||!i.target.closest(h))||(m={id:i.pointerId,x:i.clientX,y:i.clientY}))},{signal:l}),c.addEventListener("pointerup",i=>{if(!(i instanceof PointerEvent)||!m||m.id!==i.pointerId)return;let n=i.clientX-m.x,u=i.clientY-m.y;m=void 0,Math.abs(u)>=44&&Math.abs(u)>Math.abs(n)*1.5&&e(u<0?-1:1)},{signal:l}),c.addEventListener("pointercancel",i=>{i instanceof PointerEvent&&m?.id===i.pointerId&&(m=void 0)},{signal:l})}function y2(c){scrollTo({top:c?document.documentElement.scrollHeight:0,behavior:A0()?"auto":"smooth"})}var o7=-1/0;document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-jump]")||(c.preventDefault(),c.stopImmediatePropagation(),!(c.detail!==0&&performance.now()-o7<500)&&(s0()||scrollY>=innerHeight*.5?y2(!1):G3()))},{capture:!0});function k2(c=!1){Y3(c);let e=scrollY>innerHeight*.9;if(!(e===R3&&!c)){R3=e;for(let[l,h]of E1){let o=l.querySelector("[data-scroll-top]");o&&h.setItemHidden(o,!e)}}}addEventListener("scroll",()=>requestAnimationFrame(()=>k2()),{passive:!0});document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-top]")||(c.preventDefault(),c.stopImmediatePropagation(),scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",c=>{let e=c.target;if(!(e instanceof HTMLInputElement)||e.name!=="within")return;let l=document.querySelector("#catalog-search-input");l&&(l.placeholder=e.checked?l.dataset.tabPlaceholder??l.placeholder:"Search everything\u2026")});document.addEventListener("change",c=>{let e=c.target;if(e instanceof HTMLInputElement&&e.name==="catalog-accent"){k1("discord-libraries-accent",e.value,""),_3(),e2();return}if(e instanceof HTMLInputElement&&e.name==="catalog-navbar-sticky"){k1("catalog-navbar-sticky",e.checked?"on":"off","on"),e.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",K6();return}if(!(!(e instanceof HTMLInputElement)||e.type!=="radio")){if(e.name==="catalog-navbar-position"){let l=e.value;k1("catalog-navbar-position",l,""),h7(l),K6();for(let[h,o]of E1)s2(h),o.setOverflow(s0()?!1:{}),o.sync();Y3(!0);return}if(e.name==="catalog-style"){k1("catalog-style",e.value,"default"),P3(()=>{bt.includes(e.value)?document.documentElement.dataset.style=e.value:delete document.documentElement.dataset.style,_3()});return}e.name==="catalog-mode"&&(k1("discord-libraries-mode",e.value,"device"),P3(e7))}});addEventListener("pageshow",()=>e2());document.addEventListener("click",c=>{if(!(c.target instanceof Element)||c.button!==0)return;if(c.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(c.preventDefault(),c.stopImmediatePropagation(),history.back());return}let l=c.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(l){if(c.preventDefault(),c.stopImmediatePropagation(),l==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(l==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:"smooth"})}}},{capture:!0});var r7=matchMedia("(max-width: 899px)"),q2=new WeakMap;function Z2(c,e,l){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${e}`)??"null")}catch{return c}if(!Array.isArray(h))return c;let o=new Map(h.map((m,i)=>[m,i]));return c.sort((m,i)=>(o.get(l(m))??h.length)-(o.get(l(i))??h.length))}function F2(c,e){return D2(`catalog-navbar-placement-${c}-${e}`,["auto","bar","more","hidden"],"auto")}function U3(c){for(let e of c.querySelectorAll("[data-navbar-section][data-navbar-key]")){let l=[...e.querySelectorAll(":scope > [data-catalog-destination]")],h=Z2([...l],e.dataset.navbarKey??"",m=>m.dataset.catalogDestination??"");h.some((m,i)=>m!==l[i])&&e.append(...h);for(let m of h)F2(e.dataset.navbarKey??"",m.dataset.catalogDestination??"")==="hidden"&&m.remove();if(!["preferences","library-bar"].includes(e.dataset.navbarKey??""))continue;let o=e.cloneNode(!1);o.dataset.navbarKey+="-more",o.removeAttribute("data-phone-cap"),o.dataset.navbarMaxVisible="0";for(let m of h){let i=F2(e.dataset.navbarKey??"",m.dataset.catalogDestination??"");i==="bar"&&(m.dataset.navbarOverflow="never"),i==="more"&&(m.dataset.navbarOverflow="auto",o.append(m))}o.childElementCount&&e.after(o)}}function At(c){let e=document.querySelector('[data-detail-content="settings-navbar"]'),l=e?.querySelector("[data-navbar-edit]"),h=e?.querySelector("[data-navbar-save]"),o=e?.querySelector("[data-navbar-exit]");if(!e||!l||!h||!o)return;let m=!1,i=n=>{m=n,e.toggleAttribute("data-navbar-editing",n),l.hidden=n,h.hidden=o.hidden=!n;for(let u of e.querySelectorAll("[data-navbar-drag-label]"))u.draggable=n;(n?h:l).focus()};l.addEventListener("click",()=>i(!0),{signal:c}),h.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-save-draft")),i(!1)},{signal:c}),o.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-discard-draft")),i(!1)},{signal:c});for(let n of document.querySelectorAll("[data-navbar-order-settings]")){let u=n.dataset.navbarOrderSettings??"",g=n.querySelector("ol"),d=n.querySelector("[data-navbar-order-status]");if(!g||!d)continue;let Z=[...g.querySelectorAll("[data-navbar-order-item]")],y=H=>H.dataset.navbarOrderItem??"",V=Z2([...Z],u,y),f=()=>{g.append(...V),V.forEach((H,j)=>{H.querySelector('[data-navbar-move="-1"]').disabled=j===0,H.querySelector('[data-navbar-move="1"]').disabled=j===V.length-1})},M=()=>{for(let[H,j]of E1){let I=q2.get(H);if(!I||!I.querySelector(`[data-navbar-key="${CSS.escape(u)}"]`))continue;let W=I.cloneNode(!0);U3(W),s2(W),j.update(W,{key:v7})}};e.addEventListener("navbar-save-draft",()=>{k1(`catalog-navbar-order-${u}`,JSON.stringify(V.map(y)),JSON.stringify(Z.map(y)));for(let H of Z){let j=H.querySelector("[data-navbar-placement]");j&&k1(`catalog-navbar-placement-${u}-${y(H)}`,j.value,"auto")}M()},{signal:c}),e.addEventListener("navbar-discard-draft",()=>{V=Z2([...Z],u,y);for(let H of Z){let j=H.querySelector("[data-navbar-placement]");j&&(j.value=F2(u,y(H)))}f()},{signal:c});let E,F,z=(H,j)=>{F?.removeAttribute("data-navbar-drop-target");let I=H?.closest("[data-navbar-order-item], [data-navbar-drop]");if(F=I&&n.contains(I)?I:void 0,!F)return;let W=F.getBoundingClientRect();F.dataset.navbarDropTarget=F.hasAttribute("data-navbar-drop")?"zone":j<W.top+W.height/2?"before":"after"},A=()=>{n.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),z(null,0),E=void 0};c.addEventListener("abort",A,{once:!0}),n.addEventListener("dragstart",H=>{!m||!(H.target instanceof HTMLElement)||(E=H.target.closest("[data-navbar-order-item]")??void 0,E&&(H.dataTransfer?.setData("text/plain",y(E)),E.dataset.navbarDragging="mouse"))},{signal:c}),n.addEventListener("dragend",A,{signal:c}),n.addEventListener("dragover",H=>{E&&H.target instanceof Element&&H.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(H.preventDefault(),z(H.target,H.clientY))},{signal:c});let P=(H,j,I)=>{let W=j.closest("[data-navbar-drop]"),w=j.closest("[data-navbar-order-item]");if(W&&n.contains(W)){let G=H.querySelector("[data-navbar-placement]");return G?(G.value=W.dataset.navbarDrop??"auto",G.dispatchEvent(new Event("change")),!0):!1}if(!w||w===H||!V.includes(w))return!1;V.splice(V.indexOf(H),1);let k=w.getBoundingClientRect();return V.splice(V.indexOf(w)+ +(I>k.top+k.height/2),0,H),f(),!0};n.addEventListener("drop",H=>{!E||!(H.target instanceof Element)||(P(E,H.target,H.clientY)&&H.preventDefault(),A())},{signal:c});for(let H of Z){let j=H.querySelector("[data-navbar-placement]");j&&(j.value=F2(u,y(H)));let I;H.addEventListener("pointerdown",k=>{!m||k.pointerType!=="touch"||!k.isPrimary||!(k.target instanceof Element)||!k.target.closest('[draggable="true"]')||(I={id:k.pointerId,x:k.clientX,y:k.clientY},H.setPointerCapture(k.pointerId))},{signal:c});let W=H.querySelector("[data-navbar-drag-label]"),w=()=>{I=void 0,W?.style.removeProperty("translate"),A()};H.addEventListener("pointermove",k=>{if(!I||I.id!==k.pointerId)return;let G=k.clientX-I.x,b=k.clientY-I.y;!H.hasAttribute("data-navbar-dragging")&&Math.hypot(G,b)<8||(H.dataset.navbarDragging="touch",W&&(W.style.translate=`${G}px ${b}px`),z(document.elementFromPoint(k.clientX,k.clientY),k.clientY))},{signal:c}),H.addEventListener("pointerup",k=>{if(!I||I.id!==k.pointerId)return;let G=k.clientX-I.x,b=k.clientY-I.y;if(w(),Math.abs(b)>=30&&Math.abs(b)>Math.abs(G)){let O=document.elementFromPoint(k.clientX,k.clientY);O&&P(H,O,k.clientY);return}!j?.querySelector('option[value="more"]')||Math.abs(G)<40||Math.abs(G)<1.5*Math.abs(b)||(j.value=G<0?"more":"bar",j.dispatchEvent(new Event("change")),d.textContent=G<0?"Moved to More.":"Moved to the bar.")},{signal:c}),H.addEventListener("pointercancel",w,{signal:c})}f(),n.addEventListener("click",H=>{if(!m||!(H.target instanceof Element))return;let j=H.target.closest("[data-navbar-move]"),I=j?.closest("[data-navbar-order-item]");if(j&&I){let W=V.indexOf(I),w=W+Number(j.dataset.navbarMove);if(W<0||w<0||w>=V.length)return;[V[W],V[w]]=[V[w],V[W]],d.textContent=`${I.querySelector("span")?.textContent} moved to position ${w+1}.`}else if(H.target.closest("[data-navbar-order-reset]")){V=[...Z];for(let W of Z){let w=W.querySelector("[data-navbar-placement]");w&&(w.value="auto")}d.textContent="Default order restored."}else return;f(),I&&(j?.disabled?I.querySelector("button:not(:disabled)"):j)?.focus()},{signal:c})}}function s2(c){let e=s0();for(let l of c.querySelectorAll("[data-phone-cap]"))r7.matches&&!e?l.dataset.navbarMaxVisible=l.dataset.phoneCap:delete l.dataset.navbarMaxVisible}r7.addEventListener("change",()=>{let c=W3();h7(c),e2();for(let[e,l]of E1)s2(e),l.sync()});var D3={magnify:!1,animations:{reflow:!0,popovers:!0,tap:!0,badges:!0},lens:{pressScale:[1.04,1.04],dragScale:[1.08,1.08]},contrast:{halo:!1,glow:!1},refractionSources:!1};function J3(c){for(let[e,l]of E1)e.isConnected||(l.destroy(),E1.delete(e));for(let e of c.querySelectorAll("[data-catalog-navbar]")){if(E1.has(e))continue;q2.set(e,e.cloneNode(!0)),U3(e);let l;if(e.hasAttribute("data-settings-nav"))l=A2(e,{layout:"row",...D3});else if(e.hasAttribute("data-filter-strip"))l=A2(e,{layout:"row",...D3,scrollCompact:I3(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),e.hidden=a2();else{let h=e.hasAttribute("data-navbar-rows"),o=e.hasAttribute("data-library-nav"),m=h&&a2();s2(e),l=A2(e,{layout:h?"rows":"row",...h?{maxRows:2}:{},...D3,scrollCompact:I3(),overflow:s0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(i,n)=>{i.hasAttribute("data-scroll-jump")&&(o7=performance.now(),n==="up"||n==="down"?y2(n==="down"):s0()?y2(!1):G3())},onAction:i=>{i.hasAttribute("data-scroll-jump")&&(s0()||scrollY>=innerHeight*.5?y2(!1):G3())},...h&&e.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:m?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:i=>{k1("catalog-bars",i?"collapsed":"open","open"),K3(i)}}:{}})}E1.set(e,l),s7(l)}k2(!0)}if(U1){let c=0;new ResizeObserver(()=>{let e=U1.offsetHeight;if(e<=0)return;(!U1.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||c===0)&&(c=e,document.documentElement.style.setProperty("--catalog-navigation-space",`${e+20}px`))}).observe(U1)}var U6=!1;function Vt(c){let e=document.querySelector("[data-scroll-jump]");if(!e||U6||!matchMedia("(any-pointer: coarse)").matches)return;let l,h,o=()=>{window.clearTimeout(m),window.clearTimeout(h),l?.remove()},m=window.setTimeout(()=>{let i=e.getBoundingClientRect();if(i.top<0||i.bottom>innerHeight||document.hidden)return;U6=!0;let n=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];s0()||n.push("Swipe sideways to show or hide the extra row."),l=document.createElement("p"),l.className="catalog-swipe-tip",l.setAttribute("role","tooltip"),l.textContent=n[Math.floor(Math.random()*n.length)],document.body.append(l);let u=l.offsetWidth,g=l.offsetHeight;l.style.left=`${Math.max(12,Math.min(i.right-u,innerWidth-u-12))}px`,l.style.top=`${i.top>g+12?i.top-g-8:i.bottom+8}px`,h=window.setTimeout(o,3200)},2e3+Math.random()*2500);e.addEventListener("pointerdown",o,{once:!0,signal:c}),c.addEventListener("abort",o,{once:!0})}var S2,j3,n7="catalog-banner-tones",t2=null,c2=[],N3=0;function m7(){if(t2)return t2;try{t2=JSON.parse(localStorage.getItem(n7)||"{}")||{}}catch{t2={}}return t2}function yt(c,e){let l=m7();l[c]=e;let h=Object.keys(l);for(let o of h.slice(0,Math.max(0,h.length-600)))delete l[o];try{localStorage.setItem(n7,JSON.stringify(l))}catch{}}async function kt(c){let e=await fetch(`${y0}/banner/${encodeURIComponent(c)}`,{credentials:"same-origin"});if(!e.ok)return null;let l=URL.createObjectURL(await e.blob());try{let h=new Image;h.decoding="async",h.src=l,await h.decode();let o=document.createElement("canvas");o.width=o.height=40;let m=o.getContext("2d",{willReadFrequently:!0});if(!m)return null;m.drawImage(h,0,0,40,40);let i=m.getImageData(0,0,40,40).data,n=0,u=0;for(let g=0;g<i.length;g+=4){let d=i[g+3]/255;n+=d*(.2126*i[g]+.7152*i[g+1]+.0722*i[g+2])/255,u+=d}return u<i.length/4*.15?"dark":n/u>.5?"light":"dark"}catch{return null}finally{URL.revokeObjectURL(l)}}async function Zt(){N3+=1;try{for(let c=c2.shift();c;c=c2.shift()){let e=c.dataset.bannerId,l=c.dataset.bannerSrc;if(!e||!l)continue;let h=await kt(e).catch(()=>null);if(h){yt(l,h);for(let o of document.querySelectorAll(".banner-frame[data-banner-src]"))o.dataset.bannerSrc===l&&(o.dataset.tone=h)}}}finally{N3-=1}}function q3(c){let e=c.dataset.theme==="dark"||!c.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches,l=m7(),h=new Set(c2.map(o=>o.dataset.bannerSrc));for(let o of document.querySelectorAll(".banner-frame[data-banner-src]")){let m=o.dataset.bannerSrc;if(l[m]){o.dataset.tone=l[m];continue}!e||c.dataset.cardBannerTheme==="off"||h.has(m)||(h.add(m),c2.push(o))}for(;N3<3&&c2.length;)Zt()}function E2(){S2?.();let c=new AbortController;S2=()=>c.abort();let e=document.querySelector("[data-surprise-notice]");if(e){let z=new URL(location.href);z.searchParams.delete("surprise"),history.replaceState(history.state,"",z);let A=e.querySelector("[data-dismiss-surprise]"),P=!1,H=()=>{if(P)return;if(P=!0,A0()){e.remove();return}e.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>e.remove(),()=>e.remove())};A&&(A.hidden=!1,A.addEventListener("click",H,{signal:c.signal}));let j=window.setTimeout(()=>{e.matches(":focus-within")||H()},9e3);c.signal.addEventListener("abort",()=>window.clearTimeout(j),{once:!0})}m0(),J3(document),Vt(c.signal),At(c.signal),e2(),i7(),pt(),dt();let l=document.getElementById("catalog-filters"),h=document.getElementById("open-catalog-filters"),o=document.getElementById("close-catalog-filters"),m=document.querySelector("[data-catalog-controls]");if(l&&h instanceof HTMLButtonElement&&o instanceof HTMLButtonElement&&m){let z=()=>l.style.setProperty("--filters-top",`${Math.round(m.getBoundingClientRect().bottom)}px`),A=[h,...document.querySelectorAll("[data-open-filters]")],P=()=>{for(let B of A)B.setAttribute("aria-expanded",String(!l.hidden))},H=[],j=h,I=document.documentElement,W=0,w=B=>{j=B;for(let U=l;U.parentElement&&U!==document.body;U=U.parentElement)for(let J of U.parentElement.children)!(J instanceof HTMLElement)||J===U||J.inert||J.matches(".filter-backdrop, script")||(J.inert=!0,H.push(J));W=window.scrollY,I.style.setProperty("--catalog-filters-scroll-top",`-${W}px`),I.setAttribute("data-catalog-filters-open",""),z(),l.hidden=!1,P();let N=l.querySelector("#catalog-filter-title");N&&(N.tabIndex=-1,N.focus({preventScroll:!0}))},k=(B=!0)=>{if(!l.hidden){l.hidden=!0,I.removeAttribute("data-catalog-filters-open"),I.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:W,behavior:"instant"}),P();for(let N of H.splice(0))N.inert=!1;B&&j.focus({preventScroll:!0})}};j3=()=>k(!1),c.signal.addEventListener("abort",()=>{k(!1),j3=void 0},{once:!0});let G=B=>l.hidden?w(B):k();l.hidden=!0,P();let b=-1/0;Y6(h,B=>{B!==-1||!l.hidden||(b=performance.now(),w(h))},{signal:c.signal});let O=l.querySelector("[data-filter-swipe-handle]");O&&Y6(O,B=>{B===1&&k()},{signal:c.signal}),h.addEventListener("click",B=>{(B.detail===0||performance.now()-b>400)&&G(h)},{signal:c.signal});for(let B of A.slice(1))B.addEventListener("click",()=>G(B),{signal:c.signal});o.addEventListener("click",()=>k(),{signal:c.signal}),document.addEventListener("keydown",B=>{if(!l.hidden){if(B.key==="Escape")B.preventDefault(),k();else if(B.key==="Tab"){let N=[...l.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(r1=>r1.getClientRects().length&&(!(r1 instanceof HTMLInputElement)||r1.type!=="radio"||r1.checked)),U=N[0],J=N.at(-1),o1=document.activeElement;U&&J&&(B.shiftKey&&(o1===U||!(o1 instanceof HTMLElement&&N.includes(o1)))||!B.shiftKey&&o1===J)&&(B.preventDefault(),(B.shiftKey?J:U).focus())}}},{signal:c.signal}),document.addEventListener("pointerdown",B=>{l.hidden||!(B.target instanceof Element)||B.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||k()},{signal:c.signal});let e1=()=>{l.hidden||requestAnimationFrame(z)};addEventListener("scroll",e1,{passive:!0,signal:c.signal}),addEventListener("resize",e1,{signal:c.signal}),new ResizeObserver(e1).observe(m)}let i=document.querySelector("[data-catalog-controls]");if(i){let z=()=>{i.hasAttribute("data-compact")||(i.style.minHeight="",i.style.minHeight=`${Math.ceil(i.getBoundingClientRect().height)}px`)};z();let A=i.querySelector("[data-filter-count]"),P=i.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;A&&(A.textContent=String(P),A.hidden=P===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",P?`Filters, ${P} active`:"Filters"));let H=i.querySelector(".catalog-controls__chips"),j=new ResizeObserver(z);H&&j.observe(H),c.signal.addEventListener("abort",()=>j.disconnect());let I=()=>[...i.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],W=(J,o1)=>{let r1=A0()?void 0:new Map(I().map(C=>[C,C.getBoundingClientRect()]));if(J(),!r1)return;let A1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[C,q]of r1){let D=C.getBoundingClientRect();if(C.classList.contains("catalog-controls__chips")){D.width&&C.animate([{opacity:0,transform:`translateY(${o1?-6:6}px)`},{opacity:1,transform:"none"}],A1);continue}q.width&&D.width&&Math.abs(q.width-D.width)>1&&C.animate([{width:`${q.width}px`,flexBasis:`${q.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${D.width}px`,flexBasis:`${D.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],A1)}if(o1)for(let C of i.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))C.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},w=J=>{J!==i.hasAttribute("data-compact")&&W(()=>{i.toggleAttribute("data-compact",J),J||i.removeAttribute("data-search-open")},!J)},k=J=>{J!==i.hasAttribute("data-search-open")&&W(()=>i.toggleAttribute("data-search-open",J),J)},G=i.querySelector(".catalog-search"),b=G?.querySelector('input[type="search"]'),O=!1,e1=()=>{let J=getComputedStyle(i);if(J.position!=="sticky")return!1;let o1=parseFloat(J.top)||0;return i.getBoundingClientRect().top<=o1+1},B=()=>{if(b&&document.activeElement===b||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let J=O&&e1();J&&z(),w(J)},N=S3({threshold:24},J=>{O=J,B()}),U=0;addEventListener("scroll",()=>{U||(U=requestAnimationFrame(()=>{U=0,i.hasAttribute("data-compact")!==(O&&e1())&&B()}))},{passive:!0,signal:c.signal}),c.signal.addEventListener("abort",N),G?.addEventListener("click",()=>{!i.hasAttribute("data-compact")||i.hasAttribute("data-search-open")||(k(!0),b?.focus({preventScroll:!0}))},{signal:c.signal}),b?.addEventListener("blur",()=>{b.value||k(!1),requestAnimationFrame(B)},{signal:c.signal})}let n=document.querySelector("#catalog-search-input"),u=document.getElementById("catalog-suggestions");if(n&&u){let z=new URL(location.href);z.searchParams.set("autocomplete","1");let A,P,H,j=[],I=-1;n.setAttribute("role","combobox"),n.setAttribute("aria-autocomplete","list"),n.setAttribute("aria-controls",u.id),n.setAttribute("aria-expanded","false");let W=()=>{u.hidden=!0,I=-1,n.setAttribute("aria-expanded","false"),n.removeAttribute("aria-activedescendant")},w=N=>{I=(N+j.length)%j.length,j.forEach((J,o1)=>J.parentElement?.setAttribute("aria-selected",String(o1===I)));let U=j[I].parentElement;U&&(n.setAttribute("aria-activedescendant",U.id),U.scrollIntoView({block:"nearest"}))},k=N=>{if(!N.length)return W();u.replaceChildren(),j=N.map((U,J)=>{let o1=document.createElement("li");o1.id=`catalog-option-${J}`,o1.setAttribute("role","option"),o1.setAttribute("aria-selected","false");let r1=document.createElement("a");r1.href=U.href,r1.className="button",r1.tabIndex=-1;let A1=document.createElement("span");A1.className="suggestion-avatar",A1.setAttribute("aria-hidden","true");let C=document.createElement("span");if(C.dataset.icon="github",A1.append(C),U.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let K=document.createElement("img");K.alt="",K.decoding="async",K.referrerPolicy="no-referrer",K.addEventListener("error",()=>K.remove(),{once:!0}),K.src=U.avatar,A1.append(K)}let q=document.createElement("span");q.className="suggestion-text";let D=document.createElement("span");D.className="suggestion-heading";let Q=document.createElement("strong");if(Q.textContent=U.name,D.append(Q),U.lang){let K=document.createElement("span");K.className="language-pill suggestion-language",K.textContent=U.lang;let c1=B3(U.lang);c1&&K.style.setProperty("--language-color",c1),D.append(K)}for(let[K,c1]of[["fork","Fork"],["addon","Add-on"]]){if(!U[K])continue;let i1=document.createElement("span");i1.className=`kind-badge kind-badge--${K}`,i1.textContent=c1,D.append(i1)}let _=document.createElement("small");return _.textContent=U.repo,q.append(D,_),r1.append(A1,q),o1.append(r1),u.append(o1),r1}),I=-1,m0(u),u.hidden=!1,n.setAttribute("aria-expanded","true"),n.removeAttribute("aria-activedescendant")},G=()=>{clearTimeout(H),H=void 0,P?.abort(),P=void 0},b=async N=>{H=void 0;let U=new AbortController;P=U,z.searchParams.set("q",N);try{let J=await fetch(z,{signal:U.signal});if(!J.ok)return;let o1=await J.json();if(U.signal.aborted)return;A={query:N,matches:o1},k(o1)}catch{}finally{P===U&&(P=void 0)}},O=(N=0)=>{G(),W();let U=n.value.trim();if(!(U.length<2)){if(A?.query===U){k(A.matches);return}N?H=window.setTimeout(()=>{b(U)},N):b(U)}},e1=()=>{G(),W()},B={signal:c.signal};c.signal.addEventListener("abort",G,{once:!0}),n.addEventListener("input",N=>{N instanceof InputEvent&&N.isComposing?e1():O(90)},B),n.addEventListener("focus",()=>O(),B),n.addEventListener("blur",e1,B),u.addEventListener("mousedown",N=>N.preventDefault(),B),n.addEventListener("keydown",N=>{if(N.key==="Escape"&&(!u.hidden||H!==void 0||P))N.preventDefault(),e1();else if(N.key==="ArrowDown"||N.key==="ArrowUp"){if(u.hidden&&H===void 0&&!P&&O(),u.hidden||!j.length)return;N.preventDefault(),w(N.key==="ArrowDown"?I+1:I<0?j.length-1:I-1)}else N.key==="Enter"&&!u.hidden&&I>=0&&(N.preventDefault(),j[I].click(),W())},B),u.addEventListener("click",e1,B)}for(let z of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let A=z.dataset.healthSetting?`health-${z.dataset.healthSetting}`:`card-${z.dataset.cardSetting}`,P=`catalog-${A}`,H=`data-${A}`,j=z.dataset.healthDefault??z.dataset.cardDefault??"on";try{z.checked=(localStorage.getItem(P)??j)==="on"}catch{}z.addEventListener("change",()=>{let I=z.checked?"on":"off";k1(P,I,j),I===j?document.documentElement.removeAttribute(H):document.documentElement.setAttribute(H,I),A==="card-banner"&&(F(),q3(g)),A==="card-banner-theme"&&q3(g)},{signal:c.signal})}let g=document.documentElement,d=document.querySelector("[data-news-teaser-toggle]");if(d){let z=()=>{let A=g.dataset.newsTeaser==="collapsed";d.setAttribute("aria-expanded",String(!A));let P=A?"Expand recent releases":"Collapse recent releases";d.setAttribute("aria-label",P),d.title=P};z(),d.addEventListener("click",()=>{let P=g.dataset.newsTeaser==="collapsed"?"on":"collapsed";k1("catalog-news-teaser",P,"on"),P==="collapsed"?g.dataset.newsTeaser="collapsed":delete g.dataset.newsTeaser,z()},{signal:c.signal})}let Z=document.querySelector("[data-news-teaser-hide]");Z&&Z.addEventListener("click",()=>{k1("catalog-news-teaser","off","on"),g.dataset.newsTeaser="off"},{signal:c.signal});let y=document.querySelector("#catalog-news-teaser-show");if(y){try{y.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}y.addEventListener("change",()=>{y.checked?(k1("catalog-news-teaser","on","on"),delete g.dataset.newsTeaser):(k1("catalog-news-teaser","off","on"),g.dataset.newsTeaser="off")},{signal:c.signal})}let V=document.querySelector("#catalog-health-score-style");V&&(V.value=g.dataset.healthScoreStyle==="minimal"?"minimal":"round",V.addEventListener("change",()=>{let z=V.value;k1("catalog-health-score-style",z,"round"),z==="minimal"?g.dataset.healthScoreStyle=z:delete g.dataset.healthScoreStyle},{signal:c.signal}));let f=document.querySelector("#catalog-banner-size");f&&(f.value=g.dataset.bannerSize??"medium",f.addEventListener("change",()=>{let z=f.value;k1("catalog-banner-size",z,"medium"),z==="medium"?delete g.dataset.bannerSize:g.dataset.bannerSize=z},{signal:c.signal}));let M=document.querySelector("[data-card-preview-toggle]");if(M){let z=()=>M.setAttribute("aria-expanded",String(g.dataset.cardPreview!=="collapsed"));z(),M.addEventListener("click",()=>{let A=g.dataset.cardPreview!=="collapsed";A?g.dataset.cardPreview="collapsed":delete g.dataset.cardPreview,k1("catalog-card-preview",A?"collapsed":"open","open"),z()},{signal:c.signal})}let E=()=>{let z=document.getElementById("banner-theme-setting");if(!z)return!1;let A=document.querySelector(".card-preview"),P=A&&getComputedStyle(A).position==="sticky"?A.getBoundingClientRect().height:0,H=innerHeight-P,j=z.getBoundingClientRect();return scrollTo({top:scrollY+j.top-P-Math.max(16,(H-j.height)/2),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),z.classList.remove("setting-row--highlight"),z.offsetWidth,z.classList.add("setting-row--highlight"),z.querySelector("input")?.focus({preventScroll:!0}),!0};location.hash==="#banner-theme-setting"&&setTimeout(()=>E(),60),document.addEventListener("click",z=>{z.target instanceof Element&&z.target.closest(".banner-adapted")&&(z.preventDefault(),z.stopPropagation(),E()||location.assign(`${y0}/settings/cards#banner-theme-setting`))},{capture:!0,signal:c.signal});let F=()=>{if(g.dataset.cardBanner!=="off")for(let z of document.querySelectorAll("template[data-card-banner]")){let A=z.content.firstElementChild?.cloneNode(!0),P=A instanceof HTMLElement?A.querySelector("img"):null;!(A instanceof HTMLElement)||!P||(P.addEventListener("error",()=>A.remove(),{once:!0}),z.replaceWith(A))}};F(),q3(g);for(let z of document.querySelectorAll(".repo-avatar")){let A=()=>{z.hidden=!0,z.parentElement?.classList.remove("has-avatar")};z.addEventListener("error",A,{once:!0}),z.complete&&!z.naturalWidth&&A()}}var v7=c=>c.dataset.catalogDestination??c.getAttribute("aria-label")??void 0;function J6(c,e,l=!1){if(!U1)return;let h=U1.querySelector(c),o=e.querySelector(`.catalog-floating-navigation ${c}`),m=h?E1.get(h):void 0;if(h&&o&&m&&h.hasAttribute("data-navbar-rows")===o.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===o.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===o.hasAttribute("data-navbar-collapsible")){m0(o),q2.set(h,o.cloneNode(!0)),U3(o),s2(o),t4(o);let n=o.querySelector("[data-scroll-top]");n&&(n.hidden=!R3),m.update(o,{key:v7});return}h&&(m?.destroy(),E1.delete(h),h.remove()),o&&(l?U1.prepend(o):U1.append(o),m0(o),J3(U1))}function Q6(c){J6("[data-filter-strip]",c,!0),J6("[data-catalog-navbar]:not([data-filter-strip])",c),K3(a2())}var V0,X6,$6=new Map,y0=(document.body.dataset.catalogBase||"/discord/libraries").replace(/\/+$/,""),Ft=c=>{let e=c.replace(/\/+$/,"")||"/";return e!==y0&&!e.startsWith(`${y0}/`)?!1:!e.startsWith(`${y0}/assets/`)&&e!==`${y0}/summary.json`};function g7(c){return new DOMParser().parseFromString(c,"text/html")}async function St(c){let e=[...c.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(i=>i.getAttribute("href")).filter(i=>!!i),l=new Set(e),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],o=new Set(h.map(i=>i.getAttribute("href")??"")),m=[];for(let i of e){if(o.has(i))continue;let n=document.createElement("link");n.rel="stylesheet",n.href=i,n.setAttribute("data-page-style",""),m.push(new Promise(u=>{n.addEventListener("load",()=>u(),{once:!0}),n.addEventListener("error",()=>u(),{once:!0})})),document.head.append(n)}return m.length&&await Promise.all(m),()=>{for(let i of h){let n=i.getAttribute("href")??"";l.has(n)||i.remove()}}}var Et=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],t7=c=>{let e=(c.dataset.detailContent??"").split("-").pop()??"";return Et.indexOf(["pulls","commits","stars","changes"].includes(e)?"issues":e)};function Bt(c,e){let l=t7(c),h=t7(e);A0()||(e.style.setProperty("--tab-shift",l<0||h<0||l===h?"0px":h>l?"18px":"-18px"),e.classList.add("catalog-tab-in"),e.addEventListener("animationend",()=>e.classList.remove("catalog-tab-in"),{once:!0})),c.replaceWith(e),E2()}function u7(c){let e=c.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),l=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";e&&l.includes(e)&&localStorage.setItem(h,e);let o=localStorage.getItem(h);if(!o||!l.includes(o))return;for(let m of c.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let i=new URL(m.getAttribute("href")??"",location.href),n=i.pathname.match(/^(.*\/library\/\d+)(?:\/[^/]+)?$/);n?i.pathname=`${n[1]}/${o}`:i.searchParams.set("tab",o),m.setAttribute("href",i.pathname+i.search+i.hash)}}catch{}}function p7(c){let e=document.querySelector("main"),l=c.querySelector("main");if(!e||!l)return!1;u7(c);let h=e.querySelector("[data-detail-content]"),o=l.querySelector("[data-detail-content]"),m=!!(h&&o&&h.dataset.detailContent===o.dataset.detailContent),i=e.querySelector(".library-page[data-library]"),n=l.querySelector(".library-page[data-library]");if(!m&&h&&o&&i&&n&&i.dataset.library===n.dataset.library)return Bt(h,o),document.title=c.title,Q6(c),k2(!0),!0;if(m&&h&&o){T3()||o.classList.add("catalog-swapped"),h.replaceWith(o),e.querySelector("[data-scan-status]")?.remove();let u=l.querySelector("[data-scan-status]");u&&o.before(u),m0(o),i7(o),J3(o),o.dataset.detailContent?.startsWith("settings")&&E2()}else S2?.(),S2=void 0,T3()||l.classList.add("catalog-swapped"),e.replaceWith(l),E2();return document.title=c.title,document.body.toggleAttribute("data-catalog-busy",c.body.hasAttribute("data-catalog-busy")),Q6(c),e2(),k2(!0),m}function Q3(){clearTimeout(X6),document.body.hasAttribute("data-catalog-busy")&&(X6=window.setTimeout(Dt,2500))}async function Dt(){let c=location.href;try{let e=await fetch(c,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(e.ok&&location.href===c&&!V0){let l=g7(await e.text());!l.body.hasAttribute("data-catalog-busy")&&location.href===c&&!V0&&p7(l)}}catch{}finally{Q3()}}function qt(c){let e=c?document.getElementById(decodeURIComponent(c.slice(1))):null;if(!e)return!1;let l=e.closest("details");return l&&(l.open=!0),e.scrollIntoView(),!0}async function X3(c,e,l){j3?.(),V0?.abort();let h=new AbortController;V0=h;let o=document.querySelector("main");o?.setAttribute("aria-busy","true");try{let m=await fetch(c,{method:l?"POST":"GET",body:l,signal:h.signal,cache:"no-store"});if(!m.ok)throw new Error("Catalog request failed.");let i=g7(await m.text());if(h.signal.aborted)return;if(!i.querySelector("main")||!i.querySelector(".catalog-floating-navigation"))throw new Error("Catalog response was incomplete.");let n=await St(i);if(h.signal.aborted)return;let u=V=>(new URL(V).pathname.replace(/\/+$/,"")||"/")===y0,g=Ht()&&u(location.href)&&u(c.href)?scrollY:null;if(e==="push"){$6.set(location.href,scrollY);let V=new URL(m.url);V.hash=c.hash,V.href!==location.href&&history.pushState({catalogVisit:!0},"",V)}let d=()=>{let V=p7(i);if(n(),e==="pop")scrollTo(0,$6.get(location.href)??0);else if(!qt(location.hash)&&!l)if(g!==null)scrollTo(0,g);else if(V){let f=document.querySelector("[data-detail-content]");f&&f.getBoundingClientRect().top<0&&f.scrollIntoView({block:"start"})}else{scrollTo(0,0);let f=document.querySelector("main h1");f?.setAttribute("tabindex","-1"),f?.focus({preventScroll:!0})}},Z=document.querySelector(".library-page[data-library]")?.dataset.library,y=Z!==void 0&&Z===i.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,y)d();else{let V=U1?.querySelector(".site-navbar"),f=V&&N6(q2.get(V)??V),M=i.querySelector(".catalog-floating-navigation .site-navbar"),E=M&&N6(M);f&&E&&f[0]===E[0]&&f[1]!==E[1]&&(document.documentElement.dataset.navDirection=E[1]>f[1]?"forward":"back"),await P3(d)}}catch{if(!h.signal.aborted)if(!l)location.assign(c);else{let m=document.createElement("p");m.className="status",m.setAttribute("role","alert"),m.textContent="Could not start the GitHub refresh. Try again in a moment.",o?.prepend(m)}}finally{V0===h&&(V0=void 0,o?.removeAttribute("aria-busy"),Q3())}}document.addEventListener("click",c=>{let e=c.target instanceof Element?c.target:null;if(!e)return;let l=e.closest("[data-widget-embed]");if(l){let i=l.dataset.widgetEmbed,n=l.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(i&&n){let u=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&c7.matches,g=document.createElement("iframe");g.src=`https://discord.com/widget?id=${encodeURIComponent(i)}&theme=${u?"dark":"light"}`,g.title="Discord server widget",g.width="100%",g.height="420",g.setAttribute("allowtransparency","true"),g.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),n.replaceChildren(g),n.hidden=!1,l.remove()}return}let h=e.closest("[data-media-view]");if(h){c.preventDefault(),c.stopPropagation();let i=document.querySelector("[data-media-lightbox]");if(i&&!i.open){let n=h.dataset.mediaGroup,u=n?[...document.querySelectorAll(`[data-media-view][data-media-group="${CSS.escape(n)}"]`)]:[h],g=Math.max(0,u.indexOf(h)),d=1,Z=0,y=0,V=null,f=0,M=0,E=0,F=0,z=i.querySelector("[data-lightbox-stage]"),A=i.querySelector("[data-lightbox-img]"),P=i.querySelector("[data-lightbox-caption]"),H=i.querySelector("[data-lightbox-count]"),j=i.querySelector("[data-lightbox-open]"),I=i.querySelector('[data-lightbox-step="-1"]'),W=i.querySelector('[data-lightbox-step="1"]'),w=i.querySelector('[data-lightbox-zoom="out"]'),k=i.querySelector('[data-lightbox-zoom="in"]'),G=i.querySelector('[data-lightbox-zoom="reset"]'),b=i.querySelector('[data-lightbox-zoom="reset-btn"]'),O=(_=!1)=>{if(d<=1)Z=0,y=0;else if(z&&A){let K=Math.max(0,(A.offsetWidth*d-z.clientWidth)/2+40),c1=Math.max(0,(A.offsetHeight*d-z.clientHeight)/2+40);Z=Math.min(K,Math.max(-K,Z)),y=Math.min(c1,Math.max(-c1,y))}A&&(A.dataset.animate=_?"1":"",A.style.transform=d===1&&Z===0&&y===0?"":`translate3d(${Z}px, ${y}px, 0) scale(${d})`,A.dataset.zoomed=d>1?"1":""),G&&(G.textContent=`${Math.round(d*100)}%`),w&&(w.disabled=d<=1),k&&(k.disabled=d>=4),b&&(b.disabled=d===1&&Z===0&&y===0)},e1=(_,K=!1)=>{d=Math.min(4,Math.max(1,Math.round(_*4)/4)),O(K)},B=(_=!1)=>{d=1,Z=0,y=0,O(_)},N=u.map(_=>{let K=new Image;return K.decoding="async",K.src=_.dataset.mediaSrc||"",K}),U=0,J=_=>{g=(_+u.length)%u.length;let K=u[g],c1=K.dataset.mediaSrc||"",i1=K.dataset.mediaAlt||"",p1=K.dataset.mediaCaption||i1;P&&(P.textContent=p1),j&&(j.href=c1);let x1=u.length>1;if(H&&(H.textContent=`${g+1} / ${u.length}`,H.hidden=!x1),I&&(I.hidden=!x1),W&&(W.hidden=!x1),B(!1),A){let v1=++U;if(A.alt=i1,A.getAttribute("src")!==c1){A.dataset.loading="1";let L1=()=>{v1===U&&(A.dataset.loading="")};A.addEventListener("load",L1,{once:!0}),A.addEventListener("error",L1,{once:!0}),A.src=c1,A.complete&&A.naturalWidth>0&&L1()}}},o1=_=>{let K=_.target instanceof Element?_.target.closest("[data-lightbox-step]"):null;if(K){_.preventDefault(),_.stopPropagation(),J(g+Number(K.dataset.lightboxStep||0));return}let c1=_.target instanceof Element?_.target.closest("[data-lightbox-zoom]"):null;if(!c1)return;_.preventDefault(),_.stopPropagation();let i1=c1.dataset.lightboxZoom;i1==="in"?e1(d+.5,!0):i1==="out"?e1(d-.5,!0):B(!0)},r1=_=>{_.key==="+"||_.key==="="?(_.preventDefault(),e1(d+.5,!0)):_.key==="-"||_.key==="_"?(_.preventDefault(),e1(d-.5,!0)):_.key==="0"?(_.preventDefault(),B(!0)):u.length>1&&_.key==="ArrowLeft"?(_.preventDefault(),J(g-1)):u.length>1&&_.key==="ArrowRight"&&(_.preventDefault(),J(g+1))},A1=_=>{_.preventDefault(),e1(d+(_.deltaY<0?.25:-.25),!1)},C=()=>{d>1?B(!0):e1(2,!0)},q=_=>{d<=1||_.button!==0||!A||(V=_.pointerId,f=_.clientX,M=_.clientY,E=Z,F=y,A.dataset.dragging="1",A.setPointerCapture(_.pointerId))},D=_=>{V===_.pointerId&&(Z=E+(_.clientX-f),y=F+(_.clientY-M),O(!1))},Q=_=>{V===_.pointerId&&(V=null,A&&(A.dataset.dragging="",A.hasPointerCapture(_.pointerId)&&A.releasePointerCapture(_.pointerId)))};i.addEventListener("click",o1),i.addEventListener("keydown",r1),z?.addEventListener("wheel",A1,{passive:!1}),A?.addEventListener("dblclick",C),A?.addEventListener("pointerdown",q),A?.addEventListener("pointermove",D),A?.addEventListener("pointerup",Q),A?.addEventListener("pointercancel",Q),i.addEventListener("close",()=>{i.removeEventListener("click",o1),i.removeEventListener("keydown",r1),z?.removeEventListener("wheel",A1),A?.removeEventListener("dblclick",C),A?.removeEventListener("pointerdown",q),A?.removeEventListener("pointermove",D),A?.removeEventListener("pointerup",Q),A?.removeEventListener("pointercancel",Q)},{once:!0}),J(g),i.showModal()}return}let o=e.closest("[data-dialog-open]");if(o){let i=o.dataset.dialogOpen,n=i?document.getElementById(i):null;n instanceof HTMLDialogElement&&(n.addEventListener("close",()=>{for(let u of n.querySelectorAll("video"))u.pause()},{once:!0}),n.showModal());return}let m=e.closest("[data-dialog-close]");if(m){let i=m.closest("dialog");i instanceof HTMLDialogElement&&i.close();return}e instanceof HTMLDialogElement&&(e.classList.contains("feature-dialog")||e.classList.contains("media-lightbox"))&&e.close()});document.addEventListener("keydown",c=>{if(c.key!=="Enter"&&c.key!==" ")return;let e=c.target instanceof HTMLElement?c.target.closest("[data-media-view]"):null;!e||e.tagName==="BUTTON"||e.tagName==="A"||(c.preventDefault(),e.click())});document.addEventListener("click",c=>{if(c.defaultPrevented||c.button!==0||c.metaKey||c.ctrlKey||c.altKey||c.shiftKey)return;let e=c.target instanceof Element?c.target.closest("a[href]"):null;if(!e||e.target||e.hasAttribute("download"))return;let l=new URL(e.href);l.origin!==location.origin||!Ft(l.pathname)||l.pathname===location.pathname&&l.search===location.search&&l.hash||(c.preventDefault(),l.href!==location.href&&X3(l,"push"))});document.addEventListener("submit",c=>{let e=c.target;if(!(e instanceof HTMLFormElement))return;let l=c.submitter instanceof HTMLButtonElement?c.submitter.value:"",h=e.method==="post"&&["discover","refresh-all","refresh"].includes(l);if(e.id!=="catalog-query"&&!h||(c.preventDefault(),h&&(V0||document.body.hasAttribute("data-catalog-busy"))))return;let o=new URLSearchParams;for(let[i,n]of new FormData(e,c.submitter))typeof n=="string"&&o.append(i,n);let m=new URL(e.getAttribute("action")||location.href,location.href);h||(m.search=o.toString()),X3(m,"push",h?o:void 0)});window.addEventListener("popstate",()=>{X3(new URL(location.href),"pop")});u7(document);E2();Q3();function Tt(c,e){let l=c.getBoundingClientRect(),h=e.offsetWidth,o=Math.min(Math.max(8,l.left+l.width/2-h/2),innerWidth-h-8),m=l.bottom+12+e.offsetHeight<=innerHeight;e.style.left=`${o}px`,e.style.top=`${m?l.bottom+12:Math.max(8,l.top-12-e.offsetHeight)}px`,e.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,l.left+l.width/2-o),h-16)}px`),e.dataset.side=m?"below":"above"}function $3(c){for(let e of document.querySelectorAll(".health-peek:popover-open"))c instanceof Node&&(e.contains(c)||document.querySelector(`[popovertarget="${e.id}"]`)?.contains(c))||e.hidePopover()}document.addEventListener("pointerdown",c=>$3(c.target),!0);addEventListener("scroll",()=>$3(),{passive:!0,capture:!0});addEventListener("resize",()=>$3());document.addEventListener("toggle",c=>{let e=c.target;if(!(e instanceof HTMLElement)||!e.classList.contains("health-peek")||!e.matches(":popover-open"))return;let l=document.querySelector(`[popovertarget="${e.id}"]`);l&&Tt(l,e)},!0);var d7=matchMedia("(hover: hover) and (pointer: fine)"),B2=0;document.addEventListener("pointerover",c=>{if(!d7.matches)return;let e=c.target.closest("[data-health-peek]");e&&(clearTimeout(B2),B2=window.setTimeout(()=>{let l=document.getElementById(e.getAttribute("popovertarget")??"");l&&!l.matches(":popover-open")&&l.showPopover()},250))});document.addEventListener("pointerout",c=>{if(!d7.matches)return;let e=c.target.closest("[data-health-peek], .health-peek"),l=c.relatedTarget?.closest("[data-health-peek], .health-peek");!e||l||(clearTimeout(B2),B2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function t4(c=document){let e=c.querySelector("[data-whats-new-tour]");if(!e||e.dataset.bound)return;e.dataset.bound="1";let l=e.dataset.latest??"",h=e.querySelector("[data-tour-slides]"),o=e.querySelector("[data-tour-count]"),m=e.querySelector('[data-tour-step="-1"]'),i=e.querySelector('[data-tour-step="1"]'),n=h.children.length,u=0,g=0,d=()=>Math.min(n-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),Z=()=>{o.textContent=`${u+1} of ${n}`,m.disabled=u===0,i.textContent=u===n-1?i.dataset.doneLabel:i.dataset.nextLabel},y=()=>{k1("catalog-whats-new-seen",l,""),e.hidden=!0,document.documentElement.removeAttribute("data-tour-showing")},V=F=>{let z=u+F;if(z>=n)return y();u=Math.max(0,z),Z(),g=Date.now(),h.scrollTo({left:u*h.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},f=0;h.addEventListener("scroll",()=>{clearTimeout(f),f=window.setTimeout(()=>{Date.now()-g<700||(u=d(),e.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),Z())},120)},{passive:!0}),m.addEventListener("click",()=>V(-1)),i.addEventListener("click",()=>V(1));for(let F of e.querySelectorAll("[data-tour-close], [data-tour-done]"))F.addEventListener("click",y);e.addEventListener("keydown",F=>{F.key==="Escape"?y():F.key==="ArrowRight"?V(1):F.key==="ArrowLeft"&&V(-1)});let M=()=>{m0(e),e.hidden=!1,document.documentElement.setAttribute("data-tour-showing",""),u=0,h.scrollTo({left:0}),Z(),i.focus({preventScroll:!0})};e.addEventListener("tour:open",M);let E=!1;try{E=localStorage.getItem("catalog-whats-new-seen")===l}catch{E=!0}e.hasAttribute("data-autoshow")&&!E&&M()}t4();document.addEventListener("click",c=>{if(!c.target.closest("[data-tour-open]"))return;let e=document.querySelector("[data-whats-new-tour]");e&&(t4(e.parentElement??document),e.dispatchEvent(new Event("tour:open")))});

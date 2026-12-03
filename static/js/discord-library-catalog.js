function Z3(c,e){let h=(typeof c.source=="function"?c.source:()=>c.source)()??window,o=Math.max(1,c.threshold??16),m=new AbortController,r=()=>{if(h instanceof HTMLElement)return Math.max(0,Math.min(h.scrollTop,h.scrollHeight-h.clientHeight));let H=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,H.scrollHeight-innerHeight))},n=!1,u=r(),d=0;return h.addEventListener("scroll",()=>{d||(d=requestAnimationFrame(()=>{d=0;let H=r();if(n){if(u=Math.max(u,H),u-H<o&&H>0)return;n=!1}else{if(u=Math.min(u,H),H-u<o)return;n=!0}u=H,e(n)}))},{passive:!0,signal:m.signal}),()=>{m.abort(),cancelAnimationFrame(d)}}function t8(c,e){let l=c.getBoundingClientRect(),h=l.width*l.height,o=0,m=0,r=!1;if(!h)return{tone:"light",busy:!1};for(let n of e){let u=(n.getAttribute("data-navbar-backdrop")??"").split(/\s+/),d=n.getBoundingClientRect(),H=Math.min(d.right,l.right)-Math.max(d.left,l.left),E=Math.min(d.bottom,l.bottom)-Math.max(d.top,l.top);if(H<=0||E<=0)continue;let F=H*E/h;u.includes("dark")&&(o+=F),u.includes("light")&&(m+=F),u.includes("busy")&&F>.18&&(r=!0)}return{tone:o>=.5&&o>m?"dark":"light",busy:r}}function c8(c,e,l){let h,o,m,r={tone:"light",busy:!1},n=null,u,d=0;function H(){let f=o?.adaptiveTint,C=typeof f=="object"?f.busy??34:34,w=f&&r.busy?Math.min(h??60,C):h;w!==n&&(n=w,c.classList.toggle("lg-navbar--custom-tint",w!==void 0),c.classList.toggle("lg-navbar--clear",w===100),l?.setTransparency(w),w===void 0?c.style.removeProperty("--lg-nav-tint"):c.style.setProperty("--lg-nav-tint",String(1-w/100)))}function E(){let f=o?.regions??"[data-navbar-backdrop]";return typeof f=="string"?document.querySelectorAll(f):f()}function F(){if(!o&&!m){c.hasAttribute("data-lg-navbar-backdrop")&&c.removeAttribute("data-lg-navbar-backdrop"),c.classList.remove("lg-navbar--busy"),r={tone:"light",busy:!1},H();return}let f=o?t8(c,E()):{tone:"light",busy:!1};r={tone:m?.tone??f.tone,busy:m?.busy??f.busy},c.getAttribute("data-lg-navbar-backdrop")!==r.tone&&c.setAttribute("data-lg-navbar-backdrop",r.tone),c.classList.toggle("lg-navbar--busy",r.busy),H()}function y(){d||(d=e.frame(()=>{d=0,F()}))}return{setTransparency(f){if(f!==void 0&&(!Number.isFinite(f)||f<0||f>100))throw new RangeError("Navbar transparency must be between 0 and 100.");h=f,H()},setContrast(f){if(o=f===!0?{}:f||void 0,c.classList.toggle("lg-navbar--no-halo",o?.halo===!1),c.classList.toggle("lg-navbar--no-glow",o?.glow===!1),u?.abort(),u=void 0,o){u=new AbortController;let C={passive:!0,capture:!0,signal:u.signal};addEventListener("scroll",y,C),addEventListener("resize",y,C)}F()},setBackdrop(f){m=f&&(f.tone!==void 0||f.busy!==void 0)?{...f}:void 0,F()},update:F,destroy(){u?.abort()}}}var a8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,X0=new Set,B4=!1;function e8(c){X0.add(c),!(B4||typeof document>"u")&&(B4=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let e of[...X0])e()}))}function N1(c,e,{response:l=.35,dampingRatio:h=1,precision:o=.1,onRest:m}={}){let r=(2*Math.PI/l)**2,n=4*Math.PI*h/l,u=c,d=0,H=c,E=0,F=0,y=()=>{cancelAnimationFrame(E),f()},f=()=>{X0.delete(y),u=H,d=0,E=0,e(u),m?.(u)},C=w=>{let M=Math.min((w-F)/1e3,.1);F=w;let V=Math.max(4,Math.ceil(M*240));for(let Q=0;Q<V;Q++){let j=M/V;d+=(-r*(u-H)-n*d)*j,u+=d*j}if(Math.abs(d)<o*10&&Math.abs(u-H)<o){f();return}e(u),E=requestAnimationFrame(C)};return{to(w,M){if(H=w,a8()){cancelAnimationFrame(E),f();return}M!==void 0&&(d=M),E||(F=performance.now(),E=requestAnimationFrame(C),e8(y))},set(w){X0.delete(y),cancelAnimationFrame(E),E=0,u=H=w,d=0,e(u)},stop(){X0.delete(y),cancelAnimationFrame(E),E=0,d=0},get value(){return u},get target(){return H},get moving(){return E!==0}}}var s8=.55;function D4(c,e,l=s8){if(e<=0||c===0)return 0;let h=(1-1/(l*Math.abs(c)/e+1))*e;return c<0?-h:h}function q4(c,e,l,h){return c>l?l+D4(c-l,h):c<e?e-D4(e-c,h):c}var l8=0;function h8(c){let e=new Map;function l(o,m,r,n){if(!c()){n?.();return}let u=N1(m,d=>{o.style.scale=String(Math.max(0,d))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{o.style.removeProperty("scale"),n?.()}});u.set(m),u.to(r)}function h(o,m){let r=e.get(o),n=m&&!("count"in m&&m.count<=0)?m:null;if(r&&(r.text.remove(),r.describedBy===null?o.removeAttribute("aria-describedby"):o.setAttribute("aria-describedby",r.describedBy),e.delete(o),!n)){let F=r.badge;l(F,1,0,()=>F.remove())}if(!n)return;let u=r?.badge??document.createElement("span"),d=u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"");u.className="lg-navbar__badge",u.setAttribute("aria-hidden","true"),delete u.dataset.tone;let H=document.createElement("span");if(H.className="lg-navbar__sr",H.id=`lg-navbar-badge-${++l8}`,"count"in n){let F=n.max??99;u.dataset.kind="count",u.textContent=n.count>F?`${F}+`:String(n.count),H.textContent=n.label??`${n.count} new`}else"dot"in n?(u.dataset.kind="dot",u.textContent="",H.textContent=n.label??"New"):(u.dataset.kind="status",u.dataset.tone=n.status,u.textContent="",H.textContent=n.label);let E=o.getAttribute("aria-describedby");r||o.append(u),o.append(H),o.setAttribute("aria-describedby",[E,H.id].filter(Boolean).join(" ")),e.set(o,{badge:u,text:H,describedBy:E}),r?d!==u.textContent+(u.dataset.kind??"")+(u.dataset.tone??"")&&l(u,1.35,1):l(u,0,1)}return{entries:e,set:h,forget:o=>{e.delete(o)},destroy(){for(let[o,m]of e)m.badge.remove(),m.text.remove(),m.describedBy===null?o.removeAttribute("aria-describedby"):o.setAttribute("aria-describedby",m.describedBy);e.clear()}}}var _4=":scope > button, :scope > a[href]",V3="data-navbar-context",i8="M5 12h.01M12 12h.01M19 12h.01",o8="M12 5h.01M12 12h.01M12 19h.01",x2=":scope > [data-navbar-section]",Y1=c=>[...c.querySelectorAll(_4)],C3=c=>c.hasAttribute("data-navbar-action"),x3=c=>!c.closest("[data-navbar-no-swipe]"),g1=c=>!c.hidden&&!(c instanceof HTMLButtonElement&&c.disabled)&&!c.closest("[inert]")&&c.getClientRects().length>0&&!(c.hasAttribute("data-navbar-hide-icon")&&c.hasAttribute("data-navbar-hide-label")),c0=c=>{let e=Number(c.getAttribute("data-navbar-row"));return Number.isFinite(e)&&e>0?e:void 0},P1=c=>parseFloat(c)||0;function y3(c){let e="http://www.w3.org/2000/svg",l=document.createElementNS(e,"svg");for(let[o,m]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))l.setAttribute(o,m);l.setAttribute("data-navbar-icon","");let h=document.createElementNS(e,"path");return h.setAttribute("d",c),l.append(h),l}function P4(c){if(c)return c===!0?{style:"menu"}:typeof c=="string"?{style:c}:c}function r8(c,e,l){let h;function o(r,n={}){h&&m(!1),l.closePopovers();let u=c.contains(document.activeElement),d=n.placement??"replace",H=d instanceof HTMLElement?d:void 0;if(H&&(!c.contains(H)||H===c))throw new Error("The placement must be a section or item of this navbar.");let E=H!==void 0&&!H.hasAttribute("data-navbar-section"),F=r.map(M=>({node:M,className:M.className,style:M.getAttribute("style")})),y;if(n.back){let M=n.back===!0?{}:n.back;y=document.createElement("button"),y.type="button",y.className="lg-navbar__back";for(let j of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])y.setAttribute(j,j==="data-navbar-overflow"?"never":"");let V=M.icon?M.icon.cloneNode(!0):y3("M15 5l-7 7 7 7");V.setAttribute("data-navbar-icon",""),V.setAttribute("aria-hidden","true");let Q=document.createElement("span");Q.setAttribute("data-navbar-label",""),Q.textContent=M.label??"Back",y.append(V,Q)}let f=[],C=y?[y,...r]:[...r];if(E)f.push(...C);else{let M;for(let V of C){if(V.hasAttribute("data-navbar-section")){M=void 0,f.push(V);continue}M||(M=document.createElement("div"),M.setAttribute("data-navbar-section",""),M.setAttribute("data-navbar-generated",""),f.push(M)),M.append(V)}}let w=n.look;for(let M of f)if(M.setAttribute(V3,""),n.className&&M.classList.add(...n.className.split(/\s+/).filter(Boolean)),!!w){for(let[V,Q]of Object.entries(e)){let j=w.colors?.[V];j&&M.style.setProperty(Q,j)}w.background!==void 0&&CSS.supports("background",w.background)&&M.style.setProperty("--lg-nav-background",w.background),w.transparency!==void 0&&M.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,w.transparency))/100))}if(h={inserted:f,restore:F,back:y,replace:d==="replace",hidden:H,onBack:n.onBack,current:l.items().find(M=>M.getAttribute("aria-current")==="page"),label:c.getAttribute("aria-label")},d==="replace")c.append(...f),c.classList.add("lg-navbar--context"),c.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),c.style.removeProperty("--_lg-rows-width");else if(d==="start"){let M=[...c.children].find(V=>V.matches("[data-navbar-section], button, a[href]"));for(let V of f)c.insertBefore(V,M??null)}else d==="end"?c.append(...f):H&&(H.after(...f),H.setAttribute("data-navbar-context-hidden",""));n.label&&c.setAttribute("aria-label",n.label),l.sync(),u&&(y??l.items().find(M=>f.some(V=>V.contains(M))&&g1(M)))?.focus({preventScroll:!0})}function m(r=!0){if(!h)return;let{inserted:n,restore:u,current:d,label:H,hidden:E,back:F}=h,y=n.some(f=>f.contains(document.activeElement));for(let f of n){for(let C of f.querySelectorAll('[aria-current="page"]'))C.removeAttribute("aria-current");f.getAttribute("aria-current")==="page"&&f.removeAttribute("aria-current"),f.remove()}F?.remove();for(let{node:f,className:C,style:w}of u)f.remove(),f.removeAttribute(V3),f.className=C,w===null?f.removeAttribute("style"):f.setAttribute("style",w);E?.removeAttribute("data-navbar-context-hidden"),h=void 0,c.classList.remove("lg-navbar--context"),H===null?c.removeAttribute("aria-label"):c.setAttribute("aria-label",H),d?.isConnected&&l.markCurrent(d),l.sync(),r&&y&&(d&&g1(d)?d:l.lastMore()??l.items().find(g1))?.focus({preventScroll:!0})}return{get state(){return h},show:o,hide:m}}var L3=new Map;function n8(c,e,l,h,o,m){let r=e.group?L3.get(e.group)??new Set:void 0,n={itemAt:l,enabled:h,hooks:m};r&&e.group&&(e.swipe!==!1&&c.classList.add("lg-navbar--hover-group"),r.add(n),L3.set(e.group,r));function u(z,k){let _=l(z);if(_||!k||!r)return _;for(let p of r){if(p===n||!p.enabled())continue;let S=p.itemAt(z);if(S)return S}}let d=matchMedia("(prefers-reduced-motion: reduce)"),H,E,F,y,f,C,w=!1,M=0,V=0,Q;function j(z){let k=z&&r&&!l(z)?[...r].find(_=>_!==n&&_.enabled()&&_.itemAt(z)):void 0;Q&&Q!==k&&Q.hooks?.handoff(void 0),k&&k.hooks?.handoff(z),!!k!=!!Q&&m?.away(!!k),Q=k}function A(z){j(void 0),clearTimeout(f),y=void 0;let k=C;if(C=void 0,!!w&&(w=!1,z&&!e.keep)){for(let{scroller:_,x:p,y:S}of k??[])_.scrollTo({left:p,top:S,behavior:d.matches?"instant":"smooth"});e.onPreviewEnd?.()}}function W(z,k){if(e.onPreview){w=!0,e.onPreview(z);return}if(!(z instanceof HTMLAnchorElement))return;let _=new URL(z.href),p=new URL(location.href);if(!_.hash||_.origin!==p.origin||_.pathname!==p.pathname||_.search!==p.search)return;let S;try{S=decodeURIComponent(_.hash.slice(1))}catch{return}let N=document.getElementById(S);if(N){C??=[{scroller:window,x:scrollX,y:scrollY}];for(let D=N.parentElement;D&&D!==document.scrollingElement;D=D.parentElement)!C.some(({scroller:I})=>I===D)&&(D.scrollHeight>D.clientHeight||D.scrollWidth>D.clientWidth)&&C.push({scroller:D,x:D.scrollLeft,y:D.scrollTop});w=!0,N.scrollIntoView({block:"start",behavior:k||d.matches?"instant":"smooth"})}}function K(z,k=!1){M=z.clientX,V=z.clientY;let _=h()?u(document.elementFromPoint(M,V),k):void 0;if(!_){A(!0);return}if(k&&j(_),y===_)return;clearTimeout(f),y=_;let p=Number.isFinite(e.delay)?Math.max(0,e.delay??0):0,S=()=>{h()&&u(document.elementFromPoint(M,V),k)===_&&W(_,k)};p?f=setTimeout(S,p):S()}let R=z=>{z.pointerType!=="touch"&&!z.buttons&&K(z)};return c.addEventListener("pointerover",R,{signal:o}),c.addEventListener("pointermove",R,{signal:o}),c.addEventListener("pointerleave",()=>{!H&&!F&&A(!0)},{signal:o}),c.addEventListener("pointerdown",z=>{A(!1),e.swipe!==!1&&z.pointerType==="touch"&&z.isPrimary&&(E=z.pointerId),e.swipe!==!1&&z.pointerType!=="touch"&&z.isPrimary&&z.button===0&&z.target instanceof Element&&l(z.target)&&(H={id:z.pointerId,x:z.clientX,y:z.clientY})},{signal:o}),window.addEventListener("pointermove",z=>{H?.id===z.pointerId&&Math.hypot(H.x-z.clientX,H.y-z.clientY)>=8&&K(z,!0)},{signal:o,passive:!0}),window.addEventListener("pointerup",z=>{if(H?.id!==z.pointerId&&!(F&&E===z.pointerId))return;let k=document.elementFromPoint(z.clientX,z.clientY),_=l(k),p=h()?u(k,!0):void 0,S=H??F;H=void 0,p&&!_&&S&&Math.hypot(z.clientX-S.x,z.clientY-S.y)>=8?(F=void 0,z.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:z.pointerId})),p.click(),A(!1)):z.pointerType!=="touch"&&A(!_)},{capture:!0,signal:o}),window.addEventListener("pointercancel",z=>{H?.id===z.pointerId&&(H=void 0,A(!0))},{signal:o}),c.addEventListener("touchstart",z=>{if(e.swipe===!1||!h()||z.touches.length!==1||!(z.target instanceof Element)||!l(z.target))return;let k=z.touches[0];F={id:k.identifier,x:k.clientX,y:k.clientY}},{signal:o,passive:!0}),c.addEventListener("touchmove",z=>{let k=z.touches.length===1?z.touches[0]:void 0;F&&k?.identifier===F.id&&Math.hypot(k.clientX-F.x,k.clientY-F.y)>=8&&K(k,!0)},{signal:o,passive:!0}),c.addEventListener("touchend",z=>{if(!F)return;let k=[...z.changedTouches].find(D=>D.identifier===F?.id);if(!k)return;let _=F;F=void 0;let p=document.elementFromPoint(k.clientX,k.clientY),S=l(p),N=h()?u(p,!0):void 0;N&&!S&&Math.hypot(k.clientX-_.x,k.clientY-_.y)>=8?(E!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:E})),z.cancelable&&z.preventDefault(),N.click(),A(!1)):A(!S),E=void 0},{signal:o}),c.addEventListener("touchcancel",()=>{F&&(F=void 0,A(!0))},{signal:o}),window.addEventListener("wheel",()=>A(!1),{signal:o,passive:!0}),c.addEventListener("click",()=>A(!1),{signal:o,capture:!0}),()=>{H=F=void 0,A(!1),r&&e.group&&(c.classList.remove("lg-navbar--hover-group"),r.delete(n),r.size||L3.delete(e.group))}}function m8(c,e,l,h,o){function m(d){let H=d.closest(".lg-popover");return[...(H??c).querySelectorAll("button, a[href]")].filter(F=>F.closest("[inert]")||F.hidden||!F.getClientRects().length||F instanceof HTMLButtonElement&&F.disabled?!1:!!H||!F.closest(".lg-popover"))}function r(d,H){let E=d.map(y=>({control:y,box:y.getBoundingClientRect()}));E.sort((y,f)=>y.box.top-f.box.top);let F=[];for(let y of E){let f=F.at(-1),C=y.box.top+y.box.height/2;f&&C<f[0].box.bottom?f.push(y):F.push([y])}return F.map(y=>y.sort((f,C)=>H?C.box.left-f.box.left:f.box.left-C.box.left).map(({control:f})=>f))}c.addEventListener("keydown",d=>{if(h.keyboardNavigation===!1||d.altKey||d.ctrlKey||d.metaKey||d.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(d.key))return;let H=d.target instanceof HTMLElement?d.target.closest("button, a[href]"):null;if(!H||!c.contains(H))return;let E=m(H);if(!E.includes(H))return;let F=getComputedStyle(c).direction==="rtl",f=!!H.closest(".lg-popover")||o.vertical(),C=f?[E]:r(E,F),w=C.flat(),M;if(d.key==="Home")M=w[0];else if(d.key==="End")M=w.at(-1);else if(f){let V=d.key==="ArrowDown"?1:d.key==="ArrowUp"?-1:0;if(!V)return;M=w[(w.indexOf(H)+V+w.length)%w.length]}else if(d.key==="ArrowLeft"||d.key==="ArrowRight"){let V=d.key==="ArrowRight"!==F;M=w[(w.indexOf(H)+(V?1:-1)+w.length)%w.length]}else{let V=C.findIndex(W=>W.includes(H)),Q=C[V+(d.key==="ArrowDown"?1:-1)];if(!Q)return;let j=H.getBoundingClientRect(),A=j.left+j.width/2;M=Q.reduce((W,K)=>{let R=z=>{let k=z.getBoundingClientRect();return Math.abs(k.left+k.width/2-A)};return R(K)<R(W)?K:W})}!M||M===H||(d.preventDefault(),M.focus())},{signal:e});let n;function u(d){n||(n=document.createElement("span"),n.className="lg-navbar__sr",n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),c.append(n),l.add(()=>n?.remove())),n.textContent="",l.frame(()=>{n&&(n.textContent=d)})}c.addEventListener("keydown",d=>{if(!h.reorderable||!d.altKey)return;let H=o.buttonAt(d);if(!H)return;let E=!o.vertical()&&getComputedStyle(c).direction==="rtl",F=d.key===(o.vertical()?"ArrowUp":"ArrowLeft")?-1:d.key===(o.vertical()?"ArrowDown":"ArrowRight")?1:0,y=E?-F:F,f=o.reorderPeers(H),C=f[f.indexOf(H)+y];if(!y||!C)return;d.preventDefault(),o.moveTo(H,C);let w=o.reorderPeers(H),M=w.indexOf(H)+1;u(h.reorderAnnouncement?.(H,M,w.length)??`Moved ${H.getAttribute("aria-label")||H.textContent?.trim()||"item"} to position ${M} of ${w.length}`)},{signal:e})}function v8(c){let e=[],l=new Set,h=c.aborted,o=()=>{h=!0;for(let m of l)cancelAnimationFrame(m);l.clear();for(let m of e.splice(0).reverse())try{m()}catch(r){queueMicrotask(()=>{throw r})}};return h||c.addEventListener("abort",o,{once:!0}),{add(m){return h?m():e.push(m),m},frame(m){if(h)return 0;let r=requestAnimationFrame(n=>{l.delete(r),m(n)});return l.add(r),r},observe(m){return h?m.disconnect():e.push(()=>m.disconnect()),m},get disposed(){return h}}}function k3(c,e){let l=typeof c=="function"?c(e):typeof c=="object"?Object.entries(c).filter(([h])=>Number(h)<=e).sort(([h],[o])=>Number(o)-Number(h))[0]?.[1]:c;return l===void 0||Number.isNaN(l)?1/0:Math.max(0,Math.floor(l))}function g8(c,e){let l=c?.trim();if(!l)return 1/0;if(!l.includes(":"))return k3(Number(l),e);let h={};for(let o of l.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))h[Number(o[1])]=o[2]==="none"?1/0:Number(o[2]);return k3(h,e)}var u8=0,p8=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,d8='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function T4(c,e,l={}){let h=new AbortController,{signal:o}=h,m=l.container??c.closest(".lg-navbar")??document.body,r=m===document.body,n=document.createElement("div");n.className=`lg-popover${l.className?` ${l.className}`:""}`,n.id=`lg-popover-${++u8}`,n.hidden=!0,n.setAttribute("role","group");let u=l.label??c.getAttribute("aria-label")??c.textContent?.trim();u&&n.setAttribute("aria-label",u),r&&(n.style.position="fixed");let d=document.createElement("div");if(d.className="lg-popover__body",n.append(d),l.pointer!==!1){let p=document.createElement("span");p.className="lg-popover__pointer",p.setAttribute("aria-hidden","true"),n.append(p)}m.append(n);let H={controls:c.getAttribute("aria-controls"),expanded:c.getAttribute("aria-expanded"),popup:c.getAttribute("aria-haspopup")};c.setAttribute("aria-controls",n.id),c.setAttribute("aria-expanded","false");let E=!1,F=0;function y(p){d.replaceChildren(...p instanceof Node?[p]:p),E&&C()}y(e);function f(){if(l.boundary)return l.boundary.getBoundingClientRect();let p=window.visualViewport,S=p?.offsetLeft??0,N=p?.offsetTop??0,D=S+(p?.width??document.documentElement.clientWidth),I=N+(p?.height??innerHeight);for(let t1=m.parentElement;t1&&t1!==document.body;t1=t1.parentElement){if(getComputedStyle(t1).overflow==="visible")continue;let h1=t1.getBoundingClientRect();S=Math.max(S,h1.left),N=Math.max(N,h1.top),D=Math.min(D,h1.right),I=Math.min(I,h1.bottom)}return new DOMRect(S,N,Math.max(0,D-S),Math.max(0,I-N))}function C(){if(!E)return;let p=f(),S=c.getBoundingClientRect(),D=((typeof l.anchor=="function"?l.anchor():l.anchor)??c).getBoundingClientRect(),I=l.gap??10,t1=8,h1=D.top-p.top-t1,y1=p.bottom-D.bottom-t1;d.style.maxHeight=`${Math.max(120,Math.max(h1,y1)-I-10)}px`,n.style.setProperty("--_lg-popover-room",`${Math.max(120,p.width-2*t1)}px`);let m1=n.offsetWidth,A1=n.offsetHeight,x=l.placement==="below"?"below":l.placement==="above"||S.top+S.height/2>p.top+p.height/2?"above":"below";x==="above"&&h1<A1+I&&y1>h1?x="below":x==="below"&&y1<A1+I&&h1>y1&&(x="above");let P=S.left+S.width/2,T=Math.max(p.left+t1,Math.min(P-m1/2,p.right-t1-m1)),G=x==="above"?D.top-I-A1:D.bottom+I,l1=0,a1=0;if(!r){let f1=m.getBoundingClientRect();l1=f1.left+m.clientLeft-m.scrollLeft,a1=f1.top+m.clientTop-m.scrollTop}n.style.left=`${Math.round(T-l1)}px`,n.style.top=`${Math.round(G-a1)}px`,n.dataset.side=x;let e1=parseFloat(getComputedStyle(n).borderTopLeftRadius)||12,M1=Math.min(m1/2,Math.max(10,Math.min(e1,A1/2)));n.style.setProperty("--lg-popover-pointer-x",`${Math.max(M1,Math.min(m1-M1,P-T))}px`)}function w(){F||(F=requestAnimationFrame(()=>{F=0,C()}))}let M,V,Q=()=>typeof l.spring=="function"?l.spring():!!l.spring;function j(p){let S=Q();if(!M||V!==S){let N=M?.value??0;M?.stop(),V=S,M=N1(N,D=>{let I=n.dataset.side==="below"?-6:6;n.style.opacity=String(Math.max(0,Math.min(1,D))),n.style.transform=`translateY(${(I*(1-D)).toFixed(2)}px) scale(${(.9+.1*D).toFixed(4)})`},{response:S?.34:.26,dampingRatio:S?.72:1,precision:.002,onRest:D=>{if(D<.5)return A();n.style.removeProperty("opacity"),n.style.removeProperty("transform")}})}n.hidden=!1,n.style.pointerEvents=p?"":"none",p?n.removeAttribute("inert"):n.setAttribute("inert",""),M.moving||M.set(M.value),M.to(p?1:0)}function A(){M?.stop();for(let p of["opacity","transform","pointer-events"])n.style.removeProperty(p);n.removeAttribute("inert"),n.hidden=!0}function W(p){if(p8()){A(),M=void 0,n.hidden=!p;return}j(p)}function K({focus:p=!1}={}){o.aborted||(E||(E=!0,c.setAttribute("aria-expanded","true"),n.hidden=!1,C(),W(!0),l.onOpen?.()),p&&n.querySelector(d8)?.focus({preventScroll:!0}))}function R({restoreFocus:p,reason:S="api"}={}){if(!E)return;let N=n.contains(document.activeElement);E=!1,c.setAttribute("aria-expanded","false"),W(!1),(p??N)&&c.focus({preventScroll:!0}),l.onClose?.(S)}function z(p){E?R({reason:"trigger"}):K(p)}l.bindTrigger!==!1&&c.addEventListener("click",p=>z({focus:p.detail===0}),{signal:o});let k;document.addEventListener("pointerdown",p=>{!E||!(p.target instanceof Node)||n.contains(p.target)||c.contains(p.target)||(l.closeOnScroll||p.pointerType==="mouse"?R({reason:"outside"}):k={id:p.pointerId,x:p.clientX,y:p.clientY})},{capture:!0,signal:o}),document.addEventListener("pointermove",p=>{k?.id===p.pointerId&&Math.hypot(p.clientX-k.x,p.clientY-k.y)>10&&(k=void 0)},{capture:!0,passive:!0,signal:o}),document.addEventListener("pointercancel",()=>{k=void 0},{capture:!0,signal:o}),document.addEventListener("pointerup",p=>{k?.id===p.pointerId&&(k=void 0,E&&R({reason:"outside"}))},{capture:!0,signal:o}),addEventListener("scroll",p=>{k&&(k=void 0),l.closeOnScroll&&E&&!(p.target instanceof Node&&n.contains(p.target))&&R({reason:"scroll"})},{passive:!0,capture:!0,signal:o}),document.addEventListener("keydown",p=>{if(!E||p.key!=="Escape")return;let S=n.contains(document.activeElement)||c===document.activeElement;R({reason:"escape",restoreFocus:S})},{signal:o}),n.addEventListener("focusout",p=>{let S=p.relatedTarget;E&&S instanceof Node&&!n.contains(S)&&!c.contains(S)&&R({reason:"outside",restoreFocus:!1})},{signal:o}),n.addEventListener("click",p=>{if(l.closeOnSelect===!1||!(p.target instanceof Element))return;let S=p.target.closest("button, a[href]");S&&n.contains(S)&&R({reason:"selection",restoreFocus:p.detail===0})},{signal:o}),addEventListener("resize",w,{passive:!0,signal:o}),addEventListener("scroll",w,{passive:!0,capture:!0,signal:o});let _=new ResizeObserver(w);return _.observe(n),_.observe(c),{element:n,body:d,trigger:c,get open(){return E},show:K,hide:R,toggle:z,position:C,setContent:y,destroy(){h.abort(),_.disconnect(),cancelAnimationFrame(F),M?.stop(),n.remove();for(let[p,S]of[["aria-controls",H.controls],["aria-expanded",H.expanded],["aria-haspopup",H.popup]])S===null?c.removeAttribute(p):c.setAttribute(p,S)}}}var z8="http://www.w3.org/2000/svg",b8=0;function L0(c,e){let l=document.createElementNS(z8,c);for(let[h,o]of Object.entries(e))l.setAttribute(h,String(o));return l}function I4(c,e){if(e){let l=Math.max(6,Math.min(48,c*.95));return{rim:l,scale:Math.ceil(l*1.05),bevel:!0}}return{rim:Math.max(6,c*.7),scale:Math.round(c*3),bevel:!1}}function w8(c,e,l,h){let o=new Uint8ClampedArray(c*e*4),m=Math.max(4,Math.min(l,c/2,e/2)),{rim:r,scale:n,bevel:u}=I4(m,h),d=(f,C)=>Math.sign(f)*Math.max(0,Math.abs(f)-C),H=c/2-m,E=e/2-m,F=Math.max(0,Math.ceil(m-.5)),y=(f,C,w,M)=>{let V=(C*c+f)*4;o[V]=w,o[V+1]=M,o[V+2]=128,o[V+3]=255};for(let f=0;f<Math.ceil(e/2);f++){let C=f+.5-e/2,w=d(C,E),M=e-1-f;for(let V=0;V<Math.ceil(c/2);V++){if(V>F){let _=(f*c+F)*4,p=(M*c+F)*4;y(V,f,o[_],o[_+1]),y(c-1-V,f,o[_],o[_+1]),y(V,M,o[p],o[p+1]),y(c-1-V,M,o[p],o[p+1]);continue}let Q=V+.5-c/2,j=d(Q,H),A=Math.hypot(j,w),W;if(u){let _=Math.min(r,Math.max(0,m-A));W=_-r*(_/r)**4}else{let _=Math.min(1,Math.max(0,(A-m+r)/r));W=-(1-Math.sqrt(1-_*_))*n/2}let K=W*255/n/(A||1),R=j*K,z=w*K,k=_=>Math.min(255,Math.max(0,_));y(V,f,k(128+R),k(128+z)),y(c-1-V,f,k(128-R),k(128+z)),y(V,M,k(128+R),k(128-z)),y(c-1-V,M,k(128-R),k(128-z))}}return o}var H0=new Map,M8=24;function f8(c,e,l,h){let o=`${c}x${e}r${l}${h?"c":"t"}`,m=H0.get(o);if(m)return H0.delete(o),H0.set(o,m),m;let r=C8(c,e,l,h);return r&&(H0.set(o,r),H0.size>M8&&H0.delete(H0.keys().next().value)),r}function C8(c,e,l,h){let o=document.createElement("canvas");o.width=c,o.height=e;let m=o.getContext("2d");if(!m)return null;let r=m.createImageData(c,e);return r.data.set(w8(c,e,l,h)),m.putImageData(r,0,0),o.toDataURL()}var H3="--lg-nav-refraction-filter",A3="--lg-nav-blur";function x8(){return navigator.userAgentData?.brands?.some(({brand:e})=>e==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function L8(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&x8())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function H8(c,e,l){let h=l??"[data-navbar-refract]",o=L0("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),m=new Map,r=matchMedia("(prefers-reduced-transparency: reduce)"),n=new AbortController,u,d=0;function H(x){let P=`lg-navbar-refraction-${++b8}`,T=e==="copy"?"objectBoundingBox":"userSpaceOnUse",G=L0("filter",{id:P,filterUnits:T,primitiveUnits:T,"color-interpolation-filters":"sRGB"});o.append(G),m1.observe(x);let l1={filter:G,version:0,width:0,height:0,radius:0,clear:!1};if(e==="copy"){l1.copy=document.createElement("span"),l1.copy.className="lg-navbar__refraction-copy",l1.copy.setAttribute("aria-hidden","true");let a1=document.createElement("span");a1.className="lg-navbar__refraction-lens";let e1=document.createElement("span");e1.className="lg-navbar__refraction-frame",a1.append(e1),l1.copy.append(a1),x.prepend(l1.copy),Q(l1.copy)}return l1}let E=x=>!!x&&x!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(x);function F(x){for(let P=x;P;P=P.parentElement){let T=getComputedStyle(P).backgroundColor;if(E(T))return T}return"canvas"}function y(x){for(let P=x;P;P=P.parentElement){let T=getComputedStyle(P).position;if(T==="fixed")return!0;if(T==="sticky")return!1}return!1}function f(){return[...typeof h=="string"?document.querySelectorAll(h):h()].filter(P=>!c.contains(P)&&(l!==void 0||P.getAttribute("data-navbar-refract")==="scroll"||y(P)))}let C=x=>x.firstElementChild,w=x=>C(x).firstElementChild;function M(x){if(!x.copy||!x.version)return;let P=x.flipped&&x.twin?x.twin:x.filter;C(x.copy).style.filter=`url(#${P.id})`}let V=new Map;function Q(x){let P=[];for(let T of f()){let G=T.cloneNode(!0);G.removeAttribute("id");for(let l1 of G.querySelectorAll("[id]"))l1.removeAttribute("id");G.inert=!0,E(getComputedStyle(T).backgroundColor)||(G.style.backgroundColor=F(T)),P.push([T,G])}w(x).replaceChildren(...P.map(([,T])=>T)),V.set(x,P)}function j(){A=0;for(let[x,P]of m){if(!P.copy)continue;let T=x.getBoundingClientRect();P.flipped=!P.flipped,M(P);for(let[G,l1]of V.get(P.copy)??[]){let a1=G.getBoundingClientRect(),e1=l1.style;e1.setProperty("position","absolute","important"),e1.setProperty("inset","auto","important"),e1.setProperty("margin","0","important"),e1.setProperty("box-sizing","border-box","important"),e1.left="0",e1.top="0",e1.width=`${a1.width}px`,e1.height=`${a1.height}px`;let M1=a1.left-T.left,f1=a1.top-T.top;e1.translate=`${M1}px ${f1}px`;let L1=G.firstElementChild,u1=l1.firstElementChild;if(L1&&u1){let H1=L1.getBoundingClientRect(),G1=u1.getBoundingClientRect();M1+=H1.left-G1.left,f1+=H1.top-G1.top,(M1!==a1.left-T.left||f1!==a1.top-T.top)&&(e1.translate=`${M1}px ${f1}px`)}}}}let A=0;function W(){A||(A=requestAnimationFrame(j))}function K(){d=0;let x=u===void 0?!r.matches:u>0,P=u===100;for(let[T,G]of m){if(!x||G.copy&&!V.get(G.copy)?.length){T.style.removeProperty(H3),T.style.removeProperty(A3),G.copy&&C(G.copy).style.removeProperty("filter");continue}let l1=T.getBoundingClientRect(),a1=Math.round(l1.width),e1=Math.round(l1.height);if(a1<8||e1<8)continue;let M1=Math.round(Math.min(parseFloat(getComputedStyle(T).borderTopLeftRadius)||1/0,a1/2,e1/2));if(a1!==G.width||e1!==G.height||M1!==G.radius||P!==G.clear){let f1=f8(a1,e1,M1,P);if(!f1)continue;G.width=a1,G.height=e1,G.radius=M1,G.clear=P;let L1=I4(M1,P).scale;if(G.copy)y1(G,f1,a1,e1,L1);else{let u1=Math.ceil(M1*1.7);for(let[H1,G1]of Object.entries({x:-u1,y:-u1,width:a1+2*u1,height:e1+2*u1}))G.filter.setAttribute(H1,String(G1));G.filter.replaceChildren(L0("feImage",{href:f1,x:0,y:0,width:a1,height:e1,preserveAspectRatio:"none",result:"rim"}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:L1}))}}G.copy?M(G):T.style.setProperty(H3,`url(#${G.filter.id})`),T.style.setProperty(A3,"0px")}}function R(x){if(x instanceof HTMLImageElement||x instanceof HTMLVideoElement||x instanceof HTMLCanvasElement||x instanceof SVGSVGElement||x instanceof HTMLIFrameElement)return!0;for(let P of x.childNodes)if(P.nodeType===Node.TEXT_NODE&&P.textContent?.trim())return!0;return getComputedStyle(x).backgroundImage!=="none"}let z=new Map;function k(x){let P=z.get(x);if(P===void 0){let T=new Image;new URL(x,location.href).origin!==location.origin&&(T.crossOrigin="anonymous"),T.src=x,z.set(x,T.decode().then(()=>{let G=document.createElement("canvas");G.width=G.height=8;let l1=G.getContext("2d",{willReadFrequently:!0});if(!l1)throw new Error("no canvas");l1.drawImage(T,0,0,8,8);let a1=l1.getImageData(0,0,8,8).data,e1=0,M1=0,f1=0,L1=0;for(let u1=0;u1<a1.length;u1+=4){let H1=a1[u1+3]/255;e1+=a1[u1]*H1,M1+=a1[u1+1]*H1,f1+=a1[u1+2]*H1,L1+=H1}z.set(x,L1?[e1/L1,M1/L1,f1/L1]:null),I()}).catch(()=>{z.set(x,null)}));return}return P instanceof Promise?void 0:P}function _(x){return x instanceof HTMLImageElement?x.currentSrc||x.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(x).backgroundImage)?.[1]}function p(x){let P=x.getBoundingClientRect();if(!P.width||!P.height)return{busy:!1};let T=!1,G=0,l1=0,a1=0,e1=0;for(let M1 of[.2,.5,.8])for(let f1=0;f1<7;f1++){let L1=P.left+P.width*(f1+.5)/7,u1=P.top+P.height*M1;for(let H1 of document.elementsFromPoint(L1,u1)){if(c.contains(H1)||H1===document.documentElement||H1===document.body||!R(H1))continue;T=!0;let G1=_(H1),v0=G1?k(G1):void 0;v0&&(G+=v0[0],l1+=v0[1],a1+=v0[2],e1++);break}}return e1>=5?{busy:T,color:[G/e1,l1/e1,a1/e1]}:{busy:T}}let S=(x,P,T)=>x.map(G=>Math.round(G+(P-G)*T)).join(" "),N=0;function D(){N=0;for(let x of m.keys()){let{busy:P,color:T}=p(x);if(x.classList.toggle("lg-navbar__glass--busy",P),T)x.style.setProperty("--lg-nav-rim",`rgb(${S(T,255,.45)} / .8)`),x.style.setProperty("--lg-nav-highlight",`rgb(${S(T,255,.7)} / .95)`),x.style.setProperty("--lg-nav-shadow",`rgb(${S(T,0,.35)} / .38)`);else for(let G of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])x.style.removeProperty(G)}}function I(){N||(N=requestAnimationFrame(D))}let t1=!1;function h1(){if(document.hidden){t1=!0;return}d||(d=requestAnimationFrame(K)),W(),I()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(d),cancelAnimationFrame(A),cancelAnimationFrame(N),(d||A||N)&&(t1=!0),d=A=N=0):t1&&(t1=!1,h1())},{signal:n.signal});async function y1(x,P,T,G,l1){let a1=new Image;a1.src=P;try{await a1.decode()}catch{return}if(x.width!==T||x.height!==G||!x.copy)return;let e1=Math.min(T,G),M1=e1/T,f1=e1/G;for(let[u1,H1]of Object.entries({x:0,y:0,width:1,height:1}))x.filter.setAttribute(u1,String(H1));x.filter.replaceChildren(L0("feImage",{href:P,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),L0("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${M1} 0 0 0 ${(1-M1)/2} 0 ${f1} 0 0 ${(1-f1)/2} 0 0 1 0 0 0 0 0 1 0`}),L0("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:l1/e1})),x.filter.id=`${x.filter.id.replace(/-v\d+$/,"")}-v${++x.version}`,x.twin?.remove(),x.twin=x.filter.cloneNode(!0),x.twin.id=`${x.filter.id}-b`,x.filter.after(x.twin);let L1=()=>M(x);L1(),setTimeout(L1,60),setTimeout(L1,250)}let m1=new ResizeObserver(h1);r.addEventListener("change",h1,{signal:n.signal}),addEventListener("scroll",I,{capture:!0,passive:!0,signal:n.signal}),e==="copy"&&(addEventListener("scroll",j,{capture:!0,passive:!0,signal:n.signal}),m1.observe(document.documentElement),addEventListener("resize",W,{passive:!0,signal:n.signal})),c.after(o);function A1(x,P){m1.unobserve(x),P.filter.remove(),P.twin?.remove(),x.style.removeProperty(H3),x.style.removeProperty(A3),x.classList.remove("lg-navbar__glass--busy");for(let T of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])x.style.removeProperty(T);P.copy&&(V.delete(P.copy),P.copy.remove()),m.delete(x)}return{sync(x){for(let[P,T]of m)x.includes(P)||A1(P,T);for(let P of x)m.has(P)||m.set(P,H(P));h1()},refreshSources(){for(let x of m.values())x.copy&&Q(x.copy);h1()},setTransparency(x){u=x,h1()},destroy(){n.abort(),m1.disconnect(),cancelAnimationFrame(d),cancelAnimationFrame(A),cancelAnimationFrame(N);for(let[x,P]of m)A1(x,P);o.remove()}}}function A8(c){if(c.dataset.navbarKey!==void 0)return`key:${c.dataset.navbarKey}`;if(c.id)return`id:${c.id}`;let e=c.getAttribute("data-navbar-row");if(c.hasAttribute("data-navbar-section")&&e)return`row:${e}`;let l=c.getAttribute("href");if(l!==null)return`href:${l}`}function V8(c,e,l,h){let o=[...c].filter(r=>r.tagName===e.tagName),m=l(e);return o.find(r=>r===e)??(m===void 0?o.find(r=>l(r)===void 0&&h(r,e)):o.find(r=>l(r)===m))}function y8(c,e){if(!e||e==="none"||e==="auto"||e==="match-element"||!CSS.supports("view-transition-name",e))return;let l=["view-transition-name","view-transition-class"],h=l.map(m=>[c.style.getPropertyValue(m),c.style.getPropertyPriority(m)]);c.style.setProperty("view-transition-name",e),c.style.setProperty("view-transition-class","lg-navbar-live");let o=document.createElement("style");{let m=CSS.escape(e);o.textContent=`
      ::view-transition-group(${m}) { animation: none; }
      ::view-transition-image-pair(${m}) { isolation: auto; }
      ::view-transition-old(${m}) { display: none; }
      ::view-transition-new(${m}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(o)}return()=>{o.remove(),l.forEach((m,r)=>c.style.setProperty(m,...h[r]))}}var k8={distance:30,ratio:1.5,duration:0,delay:0},Z8=["up","down","left","right"],F8=c=>c==="left"||c==="right"?"x":"y",S8={up:0,right:90,down:180,left:-90};function L2(c,e){let l=new AbortController,{signal:h}=l,o=v8(h),m=new WeakMap;for(let t of[c,...c.querySelectorAll("*")])m.set(t,{class:t.hasAttribute("class"),style:t.hasAttribute("style")});let r=document.createElement("span");r.className="lg-navbar__lens",r.setAttribute("aria-hidden","true"),c.classList.add("lg-navbar"),c.prepend(r);let n=y8(c,e.viewTransitionName);n&&o.add(n);let u=L8(),d=u&&(u!=="copy"||e.refractionSources!==!1)?H8(c,u,e.refractionSources||void 0):void 0,H=c8(c,o,d),E=h8(()=>F0("badges")),F=e.position,y=!1,f,C,w=!1,M=-1/0,V=e.layout??"row",Q=e.maxRows,j=P4(e.overflow),A=!1,W=new Set,K=new Map,R=e.enabled??(()=>!0),z=()=>F==="left"||F==="right",k=t=>!X1.state?.replace||!!t.closest(`[${V3}]`),_=()=>[c,...c.querySelectorAll(x2)].filter(t=>t===c||k(t)),p=()=>[..._().flatMap(Y1),...T1().flatMap(t=>Y1(t.host))].filter(k),S=()=>p().filter(t=>g1(t)&&!C3(t)),N=0,D=matchMedia("(prefers-reduced-motion: reduce)"),I=N1(0,t=>{r.style.translate=z()?`0 ${t}px`:`${t}px 0`,T&&G1()},{response:.38,dampingRatio:.78,onRest:P}),t1,h1=0,y1=()=>c.getBoundingClientRect().top+c.clientTop,m1=()=>h1+(t1===void 0?0:y1()-t1),A1=t=>{r.style.top=`${t-m1()}px`},x=N1(0,t=>{A1(t),T&&G1()},{response:.38,dampingRatio:.9,onRest:P});function P(){!C?.dragging&&!I.moving&&!x.moving&&J1()}let T,G="inset(0 100% 0 0)",l1=t=>t?getComputedStyle(t).color:"",a1=t=>({label:l1(t?.querySelector("[data-navbar-label]")),icon:l1(t?.querySelector("[data-navbar-icon]"))}),e1=t=>t.getAttribute("aria-current")!=="page"&&!t.classList.contains("lg-navbar__preview");function M1(){return p().filter(t=>g1(t)&&!D2(t))}function f1(t,a){if(!a.getClientRects().length)return;let s=[a.style.translate,a.style.scale,t.style.scale];a.style.translate="none",a.style.scale="none",t.style.scale="none";let i=a.getBoundingClientRect(),v=t.getBoundingClientRect();[a.style.translate,a.style.scale,t.style.scale]=s;for(let b of[a,t])b.getAttribute("style")||b.removeAttribute("style");let g=t.offsetWidth&&Math.abs(v.width-t.offsetWidth)>1?v.width/t.offsetWidth:1;return{left:(i.left-v.left)/g-t.clientLeft,top:(i.top-v.top)/g-t.clientTop,width:i.width/g,height:i.height/g}}function L1(t,a,s,i){let v=t.map(b=>{let Z=b===$?void 0:b.querySelector("[data-navbar-label]")??void 0,B=b.querySelector("[data-navbar-icon]")??void 0;return{item:b,label:Z,icon:B,labelPlace:Z&&f1(b,Z),iconPlace:B&&f1(b,B)}}),g=(b,Z,B,Y)=>{if(!Z)return;let L;return B&&(L=Z.cloneNode(!0),L.removeAttribute("id"),L.querySelectorAll("[id]").forEach(X=>X.removeAttribute("id")),L.setAttribute("aria-hidden","true"),L.classList.add("lg-navbar__ink"),L.style.left=`${B.left}px`,L.style.top=`${B.top}px`,L.style.width=`${B.width}px`,L.style.height=`${B.height}px`,L.style.color=Y,L.style.clipPath=G,b.append(L)),{element:Z,copy:L,painted:""}};return v.map(({item:b,label:Z,icon:B,labelPlace:Y,iconPlace:L})=>({item:b,label:g(b,Z,Y,a.label),icon:g(b,B,L,a.icon),base:i&&!e1(b)?s:a1(b)}))}function u1(){if(T||r.hidden)return;let t=M1(),a=t.find(e1),s=a1(a),i=s;if(a){let v=a.hasAttribute("class");a.classList.add("lg-navbar__preview"),i=a1(a),a.classList.remove("lg-navbar__preview"),v||a.removeAttribute("class")}T={tabs:L1(t,i,s,!!a),accent:i,unselected:s},c.classList.add("lg-navbar--inking")}function H1(t,a,s){if((s?Math.min(t.right,a.right)-Math.max(t.left,a.left):Math.min(t.bottom,a.bottom)-Math.max(t.top,a.top))<=0)return;let v=s?a.top:a.left,g=s?a.height:a.width;if(!g)return;let b=((s?t.top:t.left)-v)/g,Z=((s?t.bottom:t.right)-v)/g,B=Math.max(0,Math.min(1,b)),Y=Math.max(0,Math.min(1,Z));return Y>B?[B,Y]:void 0}function G1(){if(!T)return;if(r.hidden||c.classList.contains("lg-navbar--lens-away")){for(let i of T.tabs)v0(i,void 0,void 0);return}let t=r.getBoundingClientRect(),a=z(),s=T.tabs.map(i=>({label:i.label?.element.getBoundingClientRect(),icon:i.icon?.element.getBoundingClientRect()}));T.tabs.forEach((i,v)=>{let g=s[v];v0(i,g.label&&H1(t,g.label,a),g.icon&&H1(t,g.icon,a))})}function v0(t,a,s){U3(t.label,t.base.label,a),U3(t.icon,t.base.icon,s)}function U3(t,a,s){if(!t||(t.element.style.color!==a&&t.element.style.setProperty("color",a),!t.copy))return;let[i,v]=s??[0,0],g=Z=>`${(Z*100).toFixed(2)}%`,b=v<=i?G:z()?`inset(${g(i)} 0 ${g(1-v)} 0)`:`inset(0 ${g(1-v)} 0 ${g(i)})`;b!==t.painted&&(t.painted=b,t.copy.style.clipPath=b)}function r7(t,...a){if(t instanceof HTMLElement||t instanceof SVGElement){for(let s of a)t.style.removeProperty(s);t.getAttribute("style")===""&&t.removeAttribute("style")}}function J3(){if(!T)return;let t=M1(),a=T.tabs.filter(i=>t.includes(i.item));for(let i of T.tabs)a.includes(i)||Q3(i);let s=t.filter(i=>!a.some(v=>v.item===i));T.tabs=[...a,...L1(s,T.accent,T.unselected,!0)],G1()}function Q3(t){for(let a of[t.label,t.icon])a&&(r7(a.element,"color"),a.copy?.remove())}function J1(){if(T){for(let t of T.tabs)Q3(t);T=void 0,c.classList.remove("lg-navbar--inking")}}let D0,y0=[];function F1(t){let a=c.getBoundingClientRect(),s=t.getBoundingClientRect(),i=l0.get(t),v=i?.spring.value??0;return{left:s.left-a.left-c.clientLeft+c.scrollLeft-(i?.dx??0)*v,top:s.top-a.top-c.clientTop+c.scrollTop-(i?.dy??0)*v,width:s.width,height:s.height}}function g0(t){let a=F1(t);return z()?{start:a.top,size:a.height}:{start:a.left,size:a.width}}function k0(t,a,s=!1){let i=F1(t),v=z()?i.width:a??i.width,g=z()?a??i.height:i.height;r.style.width=`${v}px`,r.style.height=`${g}px`,r.style.left=z()?`${i.left}px`:"0";let b=(z()?0:i.top)+m1();s&&!r.hidden?(Math.abs(x.target-b)>.05&&x.to(b),A1(x.value)):x.set(b),N=z()?g:v,r.hidden=!1}function n7(){for(let t of p()){if(t.hasAttribute("aria-label")||t.hasAttribute("aria-labelledby"))continue;let a=t.querySelector("[data-navbar-label]")?.textContent?.trim();a&&(t.setAttribute("aria-label",a),W.add(t))}}let u0=new Map,T1=()=>[...u0.values()],k1=t=>t&&T1().find(a=>a.button===t||a.host.contains(t)),D2=t=>!!(k1(t)?.host.matches(".lg-navbar__overflow--menu")&&k1(t)?.host.contains(t)),Q1=t=>k1(t)?.button===t,q2=()=>T1().find(t=>t.popover.open),e2=()=>T1().forEach(t=>t.popover.hide()),q0=t=>{let a=p0(t);return c0(a===c?t:a)??1},p0=t=>S1.get(t)??t.parentElement??c,S1=new Map,P2=new Map,T2=new Map,P0=new WeakMap,s2=[];function m7(t){let a=u0.get(t);if(a)return a;let s=j??{},i=s.style??"menu",v=document.createElement("button");v.type="button",v.className="lg-navbar__more",v.hidden=!0;for(let O of["data-navbar-action","data-navbar-generated"])v.setAttribute(O,"");v.setAttribute("data-navbar-overflow","never");let g=s.trigger==="dots",b=s.icon?s.icon.cloneNode(!0):y3(g?o8:i8);(g||s.moreLabel===!1)&&(v.setAttribute("data-navbar-hide-label",""),v.setAttribute("aria-label",s.label??"More")),b.setAttribute("data-navbar-icon",""),b.setAttribute("aria-hidden","true");let Z=document.createElement("span");Z.setAttribute("data-navbar-label",""),Z.textContent=s.label??"More";let B=document.createElement("span");B.className="lg-navbar__badge",B.dataset.kind="dot",B.setAttribute("aria-hidden","true"),B.hidden=!0,v.append(b,Z,B);let Y=document.createElement("div");Y.className=`lg-navbar__overflow lg-navbar__overflow--${i}`,i==="expand"&&Y.classList.add(`lg-navbar__overflow--${s.surface??"shared"}`);let L=T4(v,Y,{container:c,label:s.label??"More",className:`lg-navbar__popover lg-navbar__popover--${i}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>v.parentElement,gap:i==="expand"?12:10,...s.boundary?{boundary:s.boundary}:{},spring:()=>F0("popovers"),get closeOnScroll(){return j?.closeOnScroll??!1},onOpen:()=>v1(),onClose:()=>v1()}),X={button:v,dot:B,host:Y,popover:L};return u0.set(t,X),X}function _2(t){for(let[a,s]of u0)if(!(t!==void 0&&t!==a)){for(let i of Y1(s.host))I2(i);u0.delete(a),s.popover.destroy(),o0(s.button),s.button.remove()}}function l2(){let t=a=>{let s=new Set(Y1(a).filter(i=>!Q1(i)&&k(i)));return[...a.childNodes].flatMap(i=>{let v=T2.get(i);return v&&k(v)?[v]:s.has(i)?[i]:a===c&&i instanceof HTMLElement&&i.hasAttribute("data-navbar-section")?t(i):[]})};return t(c)}function I2(t){let a=P2.get(t);a?.parentNode?a.replaceWith(t):(S1.get(t)??c).append(t),a&&T2.delete(a),P2.delete(t),S1.delete(t)}function X3(){for(let t of T1())for(let a of Y1(t.host))I2(a)}function R2(t){let a=getComputedStyle(t),s=t.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,C1.value)):1,i=0;for(let g of t.children){if(g.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let b=g.getBoundingClientRect().width/s;i=Math.max(i,b,g instanceof HTMLElement?g.scrollWidth:0)}let v=i+P1(a.paddingLeft)+P1(a.paddingRight)+P1(a.borderLeftWidth)+P1(a.borderRightWidth);return Math.ceil(Math.max(P1(a.minWidth),v)*100)/100}let G2=t=>[c.classList.contains("lg-navbar--no-labels"),t.hasAttribute("data-navbar-hide-icon"),t.hasAttribute("data-navbar-hide-label"),t.hidden,t.querySelector("[data-navbar-label]")?.textContent].join("|");function $3(t){if(!v7(t))return 0;let a=P0.get(t),s=a&&a.key===G2(t)?a.width:void 0;if(t.parentElement&&!k1(t)?.host.contains(t)){if(A)return s??R2(t);let i=R2(t);return P0.set(t,{key:G2(t),width:i}),i}return s}function v7(t){return t.hidden||!S1.has(t)&&t.closest("[hidden]")||S1.get(t)?.hidden||t.hasAttribute("data-navbar-hide-icon")&&t.hasAttribute("data-navbar-hide-label")?!1:k1(t)?.host.contains(t)||t.getClientRects().length>0}function g7(){if(F==="top"||F==="bottom"){let s=getComputedStyle(c),i=P1(s.getPropertyValue("--lg-nav-offset"))||12;return u7(s.position).clientWidth-2*i}let t=c.parentElement;if(!t)return 1/0;let a=getComputedStyle(t);return t.clientWidth-P1(a.paddingLeft)-P1(a.paddingRight)}function u7(t){if(t!=="fixed")return c.offsetParent??document.documentElement;for(let a=c.parentElement;a&&a!==document.body;a=a.parentElement){let s=getComputedStyle(a);if(s.transform!=="none"||s.filter!=="none"||s.backdropFilter!=="none"||/paint|layout|strict|content/.test(s.contain)||s.containerType!=="normal")return a}return document.documentElement}let j2=t=>{let a=getComputedStyle(t);return{pad:P1(a.paddingLeft)+P1(a.paddingRight)+P1(a.borderLeftWidth)+P1(a.borderRightWidth),gap:P1(a.columnGap)}};function N2(t,a,s,i,v,g=!1){if(v)return t.length?[t]:[];let b=[],Z=[],B=i,Y=t[0]?.row;for(let L of t){let X=(Z.length?s:0)+L.width,O=Z.length>0&&L.row!==void 0&&L.row!==Y;Z.length&&(O||!g&&B+X>a+.5)&&(b.push(Z),Z=[],B=i),L.row!==void 0&&(Y=L.row),B+=(Z.length?s:0)+L.width,Z.push(L)}return Z.length&&b.push(Z),b}let O2=(t,a,s)=>s+t.reduce((i,v)=>i+v.width,0)+a*Math.max(0,t.length-1),T0=()=>!z()&&V!=="row",W2=()=>j?.style==="scroll"&&!T0(),p7=()=>!z()&&j!==void 0&&j.style!=="scroll",d7=()=>_().length>1,h2=new Set,Z0=[],_1=[];function t4(){for(let t of h2)t.style.removeProperty("order");h2=new Set,Z0.splice(0).forEach(t=>t.remove());for(let t of _1.filter(a=>a.parentElement===c))t.remove(),_1.splice(_1.indexOf(t),1);c.style.removeProperty("--_lg-rows-width"),c.style.removeProperty("--_lg-equal-width")}let K2=new Set;function c4(){for(let t of K2)t.style.removeProperty("--_lg-section-equal-width");K2.clear()}function z7(){if(c.classList.toggle("lg-navbar--scroll-overflow",W2()),X1.state)return;let t=T0(),a=t&&V==="rows"&&N0().some(U=>c0(U)!==void 0),s=d7(),i=a&&!s,v=p7(),g=v&&a,b=v&&t&&V==="rows"&&j?.perRow===!0;c.classList.toggle("lg-navbar--multirow",t),c.classList.toggle("lg-navbar--wrap",t&&V==="wrap"),c.classList.toggle("lg-navbar--split",i),W7(),c4();let Z=[...i0.keys()].filter(U=>U.classList.contains("lg-navbar__collapse-hidden"));Z.forEach(U=>U.classList.remove("lg-navbar__collapse-hidden"));let B=l2(),Y=B.map($3);Y.some(U=>U===void 0)&&(X3(),B=l2(),Y=B.map($3));let L=Y.map(U=>U??0),X=c.classList.contains("lg-navbar--equal")||h0,O=X?Math.max(0,...L):0;X&&t?(L=L.map(U=>U?O:0),c.style.setProperty("--_lg-equal-width",`${O}px`)):c.style.removeProperty("--_lg-equal-width");let q=new Map(B.map((U,i1)=>[U,L[i1]??0])),J=B.filter(U=>(q.get(U)??0)>0),s1=b?[...new Set(J.map(q0))].sort((U,i1)=>U-i1):v?[0]:[];for(let U of u0.keys())s1.includes(U)||_2(U);let c1=g7(),o1=j2(c),O1=v?Q??(t?1/0:1):1/0;function p1(U){return a?q0(U):t?c0(p0(U)===c?U:p0(U)):void 0}function e0(U,i1,B1,x0=0,Y0=0){let W1=[],n0=new Map;for(let d1 of U){let V1=p0(d1),D1=q.get(d1)??0;if(V1===c)W1.push({element:d1,width:D1,row:p1(d1)});else{let q1=n0.get(V1)??[];q1.push(D1),n0.set(V1,q1)}}let f2=U.at(-1),C2=b?Y0:$?O0():f2&&p1(f2);i1&&B1===c?W1.push({element:i1.button,width:x0,row:C2}):i1&&B1&&n0.set(B1,[...n0.get(B1)??[],x0]);let t0=new Map;for(let d1 of _().slice(1)){let V1=n0.get(d1);if(!V1?.length)continue;let D1=j2(d1),q1=D1.pad+D1.gap*(V1.length-1),K1=d1.hasAttribute("data-navbar-equal")&&!z(),j1=K1?Math.max(...V1):0;K1&&t0.set(d1,{count:V1.length,overhead:q1,natural:j1}),W1.push({element:d1,width:q1+(K1?j1*V1.length:V1.reduce((n1,R1)=>n1+R1,0)),row:a?c0(d1)??1:t?c0(d1):void 0})}let U0=new Map;for(let d1 of W1){let V1=d1.row??1;U0.set(V1,[...U0.get(V1)??[],d1])}for(let d1 of U0.values()){let D1=o1.pad+o1.gap*Math.max(0,d1.length-1),q1=0;for(let j1 of d1){let n1=t0.get(j1.element);n1?(D1+=n1.overhead,q1+=n1.natural*n1.count):D1+=j1.width}let K1=q1?Math.min(1,Math.max(0,(c1-D1)/q1)):1;for(let j1 of d1){let n1=t0.get(j1.element);if(!n1)continue;let R1=Math.max(1,n1.natural*K1);j1.width=n1.overhead+n1.count*R1,j1.equalItemWidth=R1}}return W1.sort((d1,V1)=>(d1.row??1)-(V1.row??1))}let X7=U=>{let i1=N2(U,c1,o1.gap,o1.pad,!t,g);return i1.length<=O1&&i1.every(B1=>O2(B1,o1.gap,o1.pad)<=c1+.5)},f3=[],w2=[];v||w2.push(...e0(J));for(let U of s1){let i1=m7(U),B1=b?J.filter(n1=>q0(n1)===U):J,x0=B1.at(-1)?p0(B1.at(-1)):c;i1.button.parentElement!==x0&&!i1.button.parentElement?.isConnected&&x0.append(i1.button),b&&x0===c?i1.button.dataset.navbarRow=String(U):delete i1.button.dataset.navbarRow;let Y0=Math.max(M7(i1),O),W1=B1.filter(n1=>n1.getAttribute("data-navbar-overflow")!=="never"),n0=r1&&a&&!b?[...W1].sort((n1,R1)=>Number(f0(n1))-Number(f0(R1))):W1,f2=b7(b?j?.rowLimits?.[U]??j?.maxVisible:j?.maxVisible),C2=new Map,t0=new Set(n0.filter(n1=>{let R1=p0(n1),J0=C2.get(R1)??0;return J0>=w7(R1)?!1:(C2.set(R1,J0+1),!0)}).slice(0,f2)),U0=new Set(B1.filter(n1=>!W1.includes(n1))),d1=()=>B1.filter(n1=>U0.has(n1)||t0.has(n1)),V1=$?.parentElement??void 0,D1=!b&&V1?V1:x0,q1,K1;for(;K1=t0.size<W1.length,q1=e0(d1(),K1?i1:void 0,D1,Y0,U),!X7(q1);){!K1&&t0.size&&(q1=e0(d1(),i1,D1,Y0,U));let R1=N2(q1,c1,o1.gap,o1.pad,!t,g).find(Q0=>O2(Q0,o1.gap,o1.pad)>c1+.5)?.[0]?.row,J0=n0.findLast(Q0=>t0.has(Q0)&&(R1===void 0||p1(Q0)===R1));if(!J0)break;t0.delete(J0)}let j1=W1.filter(n1=>!t0.has(n1));w2.push(...e0(d1(),K1?i1:void 0,D1,Y0,U)),f3.push(K1?{entry:i1,away:j1,host:D1}:{entry:i1,away:j1})}for(let[U]of S1)f3.find(({away:B1})=>B1.includes(U))?.entry.host.contains(U)||I2(U);Z.forEach(U=>U.classList.add("lg-navbar__collapse-hidden"));for(let U of f3)f7(U.entry,U.away,U.host);let M2=B.filter(U=>S1.has(U));(M2.length!==s2.length||M2.some((U,i1)=>s2[i1]!==U))&&(s2=M2,e.onOverflowChange?.([...M2]));for(let{element:U,equalItemWidth:i1}of w2)i1!==void 0&&(K2.add(U),U.style.setProperty("--_lg-section-equal-width",`${i1}px`));let $7=w2.filter(({element:U,row:i1})=>!(C1.value===0&&$1(U,i1)));t?C7(N2($7,c1,o1.gap,o1.pad,!1,g),o1,i):t4(),M0()}function b7(t){return k3(t,window.innerWidth)}function w7(t){return t===c?1/0:g8(t.dataset.navbarMaxVisible,window.innerWidth)}function M7({button:t}){let a=t.hidden;t.hidden=!1;let s=P0.get(t),i=G2(t),v=A&&s?.key===i?s.width:R2(t);return A||P0.set(t,{key:i,width:v}),t.hidden=a,v}function f7(t,a,s){let i=document.activeElement,{button:v,host:g,popover:b}=t;for(let[Z,B]of a.entries()){if(!g.contains(B)){S0(B);let Y=document.createComment("navbar overflow");S1.set(B,p0(B)),B.before(Y),P2.set(B,Y),T2.set(Y,B)}g.children[Z]!==B&&g.insertBefore(B,g.children[Z]??null)}v.hidden=!s,s&&(v.parentElement!==s||v.nextElementSibling)&&s.append(v),(!s||x1&&$1(s))&&b.open&&b.hide(),i instanceof HTMLElement&&i!==document.activeElement&&i.isConnected&&g.contains(i)&&(b.open?i:v).focus({preventScroll:!0}),t.dot.hidden=!a.some(Z=>E.entries.has(Z))}function C7(t,a,s){let i=Math.max(0,...t.map(g=>O2(g,a.gap,a.pad)));c.style.setProperty("--_lg-rows-width",`${Math.ceil(i+1)}px`);let v=new Set;t.forEach((g,b)=>{for(let Z of g)v.add(Z.element),Z.element.style.order!==String(b*2)&&(Z.element.style.order=String(b*2))});for(let g of h2)v.has(g)||g.style.removeProperty("order");for(h2=v;Z0.length<t.length-1;){let g=document.createElement("span");g.className="lg-navbar__break",g.setAttribute("aria-hidden","true"),c.append(g),Z0.push(g)}Z0.splice(Math.max(0,t.length-1)).forEach(g=>g.remove()),Z0.forEach((g,b)=>{g.style.order=String(b*2+1)}),v2=t,M0(),w4(s?t:[],a.pad/2)}function Y2(t,a,s){let i=_1.filter(v=>v.parentElement===a);for(;i.length<t.length;){let v=document.createElement("span");v.className="lg-navbar__surface",v.setAttribute("aria-hidden","true"),a.insertBefore(v,a===c?r.nextSibling:a.firstChild),_1.push(v),i.push(v)}for(let v of i.splice(t.length))v.remove(),_1.splice(_1.indexOf(v),1);t.forEach((v,g)=>{let b=i[g];if(!b)return;let Z=v.map(O=>a===c?F1(O):{left:O.offsetLeft,top:O.offsetTop,width:O.offsetWidth,height:O.offsetHeight}),B=Math.min(...Z.map(O=>O.left))-s,Y=Math.min(...Z.map(O=>O.top))-s,L=Math.max(...Z.map(O=>O.left+O.width))+s,X=Math.max(...Z.map(O=>O.top+O.height))+s;Object.assign(b.style,{left:`${B}px`,top:`${Y}px`,width:`${L-B}px`,height:`${X-Y}px`})})}function x7(t){let a=Y1(c).filter(g1),s=t&&a.length>0&&!c.classList.contains("lg-navbar--multirow");c.classList.toggle("lg-navbar--mixed",s);for(let i of Y1(c))i.removeAttribute("data-lg-navbar-run");if(!s){if(!c.classList.contains("lg-navbar--split"))for(let i of _1.filter(v=>v.parentElement===c))i.remove(),_1.splice(_1.indexOf(i),1);return}a[0]?.setAttribute("data-lg-navbar-run",a.length===1?"only":"start"),a.length>1&&a[a.length-1]?.setAttribute("data-lg-navbar-run","end"),Y2([a],c,4)}function L7({focus:t=!1,row:a}={}){let s=a===void 0?T1().findLast(({button:i})=>g1(i)):u0.get(a);s&&U2(s,t)}function U2(t,a=!1){if(g1(t.button)){for(let s of T1())s!==t&&s.popover.hide();t.popover.show({focus:a})}}let J2={reflow:!1,popovers:!1,tap:!1,badges:!1},a4=!1,F0=t=>J2[t]&&!D.matches;function e4(t){let a=t===!0,s=typeof t=="object"?t:{};J2={reflow:a||!!s.reflow,popovers:a||!!s.popovers,tap:a||!!s.tap,badges:a||!!s.badges},c.classList.toggle("lg-navbar--anim-tap",J2.tap)}let l0=new Map,H7=()=>a4&&F0("reflow")&&!C?.dragging&&!c.classList.contains("lg-navbar--compacting")&&R();function Q2(){let t=new Map;for(let a of p())!k1(a)?.host.contains(a)&&g1(a)&&t.set(a,a.getBoundingClientRect());return t}function X2(t){for(let a of p()){if(k1(a)?.host.contains(a)||!g1(a))continue;let s=a.getBoundingClientRect(),i=l0.get(a),v=i?.spring.value??0,g=s.left-(i?i.dx*v:0),b=s.top-(i?i.dy*v:0),Z=t.get(a),B=Z?Z.left-g:0,Y=Z?Z.top-b:10;if(Z&&Math.abs(B)<.5&&Math.abs(Y)<.5)continue;let L=i??{dx:0,dy:0,entering:!Z,translate:a.style.translate,opacity:a.style.opacity,spring:N1(0,X=>{let O=l0.get(a);O&&(a.style.translate=`${(O.dx*X).toFixed(2)}px ${(O.dy*X).toFixed(2)}px`,O.entering&&(a.style.opacity=String(Math.min(1,Math.max(0,1-X)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>S0(a)})};L.dx=B,L.dy=Y,l0.set(a,L),L.spring.set(1),L.spring.to(0)}}let _0=new Map;function s4(t,a){if(!a||D.matches||!R())return;I0(t);let s=t.cloneNode(!0);for(let B of[s,...s.querySelectorAll("[id]")])B.removeAttribute("id");for(let{name:B}of[...s.attributes])(B.startsWith("data-")||B==="aria-current")&&s.removeAttribute(B);let{left:i,top:v}=c.getBoundingClientRect(),g=getComputedStyle(t);Object.assign(s.style,{position:"absolute",left:`${a.left-i-c.clientLeft}px`,top:`${a.top-v-c.clientTop}px`,width:`${a.width}px`,height:`${a.height}px`,boxSizing:"border-box",color:g.color,pointerEvents:"none",order:"",translate:"none",display:g.display,justifyItems:g.justifyItems,alignContent:g.alignContent,gap:g.gap,padding:g.padding,background:"transparent",border:"0",font:g.font}),s.inert=!0,s.setAttribute("aria-hidden","true"),s.setAttribute("data-navbar-generated","");let b=document.createElement("span");b.style.display="contents",b.append(s),c.append(b);let Z=N1(1,B=>{s.style.opacity=String(B),s.style.translate=`0 ${(1-B)*8}px`},{precision:.002,onRest:()=>I0(t)});_0.set(t,{overlay:b,motion:Z}),Z.to(0)}function I0(t){let a=_0.get(t);a&&(a.motion.stop(),a.overlay.remove(),_0.delete(t))}function S0(t){let a=l0.get(t);a&&(a.spring.stop(),t.style.translate=a.translate,t.style.opacity=a.opacity,t.getAttribute("style")===""&&t.removeAttribute("style"),l0.delete(t))}function A7(t){if(!p().includes(t))throw new Error("The button does not belong to this navbar.")}let $2=new WeakSet;function V7(t,a){if(A7(t),$2.add(t),t.hidden===a)return;a||I0(t);let s=!D.matches&&R()&&!C?.dragging&&!C1.moving?Q2():void 0;a&&(s4(t,s?.get(t)),t.contains(document.activeElement)&&p().find(v=>v!==t&&c.contains(v)&&g1(v))?.focus({preventScroll:!0}),K.get(t)?.hide(),S0(t)),t.hidden=a,a0(!1),s&&X2(s)}let t3=!1;function y7(t,a={}){let{key:s,animate:i=!0}=a;if(h.aborted||t===c||c.contains(t))return;X1.hide(!1);let v=document.activeElement,g=i&&!D.matches&&R()?Q2():void 0,b=v instanceof HTMLElement&&c.contains(v);e2(),X3(),J1(),t3=!0;try{k7(t,s,g),a.layout!==void 0&&(V=a.layout),a.maxRows!==void 0&&(Q=a.maxRows??void 0),a.collapsible!==void 0&&Y7(a.collapsible)}finally{t3=!1}a0(!g),g&&X2(g),b&&v instanceof HTMLElement&&(v.isConnected&&!v.closest("[inert]")&&v.getClientRects().length?v:g3()??$??T1().at(-1)?.button)?.focus({preventScroll:!0})}function k7(t,a,s){let i=new Set(p().filter(q=>q!==$&&!Q1(q)));for(let q of i)S0(q);let v=_().slice(1),g=t.ownerDocument!==document||!t.isConnected,b=q=>a?.(q)??A8(q),Z=(q,J)=>V8(q,J,b,X);function B(q,J,s1){if(q!==J){for(let{name:c1}of[...q.attributes])!s1.has(c1)&&!J.hasAttribute(c1)&&q.removeAttribute(c1);for(let{name:c1,value:o1}of J.attributes)!s1.has(c1)&&q.getAttribute(c1)!==o1&&q.setAttribute(c1,o1)}}let Y=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],L="lg-navbar__glass--busy",X=(q,J)=>{let s1=q.cloneNode(!0);if(s1.style.removeProperty("order"),s1.removeAttribute("data-lg-navbar-run"),s1.getAttribute("style")===""&&s1.removeAttribute("style"),q instanceof HTMLButtonElement||q instanceof HTMLAnchorElement){W.has(q)&&s1.removeAttribute("aria-label");for(let c1 of s1.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))c1.remove()}if(q.hasAttribute("data-navbar-section")){s1.classList.remove(L),!s1.className&&!J.hasAttribute("class")&&s1.removeAttribute("class");for(let c1 of Y)J.style.getPropertyValue(c1)||s1.style.removeProperty(c1);return s1.getAttribute("style")||s1.removeAttribute("style"),s1.cloneNode(!1).isEqualNode(J.cloneNode(!1))}return s1.isEqualNode(J)};function O(q){let J=Z(i,q);if(!J){let p1=g?q:q.cloneNode(!0);return p1.getAttribute("data-navbar-hidden")==="false"&&(p1.hidden=!1),p1}i.delete(J),o0(J),W.delete(J)&&J.removeAttribute("aria-label");let s1=E.entries.get(J),c1=new Set(["data-lg-navbar-run"]);s1&&c1.add("aria-describedby"),K.has(J)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(p1=>c1.add(p1));let o1=q.getAttribute("data-navbar-hidden");(q.hidden||o1==="false")&&$2.delete(J),$2.has(J)&&c1.add("hidden"),B(J,q,c1),o1==="false"&&(J.hidden=!1);let O1=Array.from(J.childNodes).filter(p1=>p1!==s1?.badge&&p1!==s1?.text);if(O1.length!==q.childNodes.length||O1.some((p1,e0)=>!p1.isEqualNode(q.childNodes[e0]))){for(let p1 of O1)p1.parentNode?.removeChild(p1);J.prepend(...Array.from(q.childNodes,p1=>p1.cloneNode(!0)))}return P0.delete(J),J}for(let q of t.querySelectorAll(`${x2}, ${_4}`)){if(!q.hasAttribute("data-navbar-section")){c.append(O(q));continue}let J=Z(v,q),s1=J??(g?q:q.cloneNode(!1));if(J){v.splice(v.indexOf(J),1),o0(J);let o1=J.classList.contains(L),O1=Y.map(p1=>[p1,J.style.getPropertyValue(p1)]);B(J,q,new Set),o1&&J.classList.add(L);for(let[p1,e0]of O1)e0&&!J.style.getPropertyValue(p1)&&J.style.setProperty(p1,e0)}let c1=s1===q?null:s1.querySelector(":scope > [data-navbar-generated]");for(let o1 of Y1(q)){let O1=O(o1);s1!==q?s1.insertBefore(O1,c1):O1!==o1&&o1.replaceWith(O1)}c.append(s1)}for(let q of i){s4(q,s?.get(q)),K.get(q)?.destroy();let J=E.entries.get(q);J&&(J.badge.remove(),J.text.remove(),J.describedBy===null?q.removeAttribute("aria-describedby"):q.setAttribute("aria-describedby",J.describedBy),E.forget(q)),W.delete(q)&&q.removeAttribute("aria-label"),o0(q),q.remove(),S1.delete(q),z0.get(q)?.stop(),z0.delete(q),C0.get(q)?.stop(),C0.delete(q)}v.forEach(q=>{o0(q),q.remove()})}let i2=!1;function v1(t=!1){if(t3||h.aborted||i2)return;let a=H7()&&!C1.moving?Q2():void 0;a0(a?!1:t),a&&X2(a)}function a0(t){if(!(h.aborted||i2)){i2=!0;try{Z7(t)}finally{i2=!1}}}function Z7(t){T&&!I.moving&&!x.moving&&!C?.dragging&&J1();let a=R();c.classList.toggle("lg-navbar--enabled",a),n7();let s=_().slice(1);c.classList.toggle("lg-navbar--sectioned",s.length>0),A&&c.classList.contains("lg-navbar--compacting")||z7(),x7(s.length>0);let i=c.classList.contains("lg-navbar--split"),v=s.length?s:i?_1.filter(Y=>Y.parentElement===c):[c],g=q2();if(g&&(g.host.classList.contains("lg-navbar__overflow--individual")&&Y2(Y1(g.host).map(Y=>[Y]),g.host,0),g.host.classList.contains("lg-navbar__overflow--shared")?v.push(g.host):g.host.classList.contains("lg-navbar__overflow--individual")&&v.push(..._1.filter(Y=>Y.parentElement===g.host))),d?.sync(a?v:[]),I7(),c.classList.toggle("lg-navbar--free",l4()),H.update(),b4())return;let b=g3();if(!b){r.hidden=!0,I.stop(),x.stop(),J1();return}k0(b,void 0,!t&&a);let{start:Z}=g0(b),B=D0&&performance.now()-D0.at<600?D0.value:void 0;D0=void 0,t||!a?(C?.dragging||J1(),I.set(Z)):((Math.abs(I.value-Z)>.5||I.moving||x.moving)&&u1(),(Math.abs(I.target-Z)>.05||!I.moving&&Math.abs(I.value-Z)>.05||B!==void 0)&&I.to(Z,B))}function l4(){return z()||y?!1:c.classList.contains("lg-navbar--multirow")||T1().some(({button:t})=>!t.hidden)||K.size>0}function R0(t){let a=t.target instanceof Element?t.target.closest("button, a[href]"):null;return a&&p().includes(a)&&g1(a)?a:null}function d0(t){let a=c.getBoundingClientRect();return{x:t.clientX-a.left-c.clientLeft,y:t.clientY-a.top-c.clientTop}}function h4(t){let a=d0(t);return z()?a.y:a.x}function o2(t){return t.parentElement?Y1(t.parentElement):[]}function i4(t){if(t.length===0)return;let a=t[0].parentElement,s=o2(t[0]).filter(g=>!Q1(g));if(!a||t.length!==s.length||new Set(t).size!==t.length||t.some(g=>!s.includes(g)||!p().includes(g)))throw new Error("Pass every button in one navbar section exactly once.");let i=document.activeElement;s.map(g=>{let b=document.createComment("navbar reorder");return g.before(b),b}).forEach((g,b)=>g.replaceWith(t[b])),(i instanceof HTMLButtonElement||i instanceof HTMLAnchorElement)&&t.includes(i)&&i.focus({preventScroll:!0}),e.onReorder?.([...t],a),v1(!0)}function o4(t,a){if(t===a)return;let s=o2(t).filter(v=>!Q1(v)),i=s.indexOf(a);i<0||(s.splice(s.indexOf(t),1),s.splice(i,0,t),i4(s))}let z0=new Map;function F7(t){let a=z0.get(t);return a||(a=N1(0,s=>{Math.abs(s)<.001?t.style.removeProperty("--_lg-press"):t.style.setProperty("--_lg-press",s.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),z0.set(t,a)),a}function r2(){for(let t of z0.values())t.to(0)}let n2=new Map;function S7(t){if(!F0("tap"))return;let a=t.querySelector("[data-navbar-icon]");if(!a)return;let s=n2.get(a);s||(s=N1(0,i=>{Math.abs(i)<.001?a.style.removeProperty("--_lg-bounce"):a.style.setProperty("--_lg-bounce",i.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),n2.set(a,s)),s.set(1),s.to(0)}function c3(t){t.getAttribute("aria-current")!=="page"&&S7(t);for(let a of c.querySelectorAll('[aria-current="page"]'))a.removeAttribute("aria-current");t.setAttribute("aria-current","page")}function E7(t){e.autoSelect!==!1&&c3(t),e.onSelect?.(t)}function r4(t,{keyboard:a=!1,swipe:s=!1,keepOpen:i=!1}={}){if(t===$){f4();return}let v=k1(t);if(v?.button===t){!i&&v.popover.open?v.popover.hide({reason:"trigger"}):U2(v,a);return}let g=X1.state;if(g?.back&&t===g.back){let{onBack:B}=g;X1.hide(a),B?.();return}let b=K.get(t);if(b){i?b.show():b.toggle({focus:a});return}let Z=v?.host.contains(t);C3(t)?e.onAction?.(t):s&&t instanceof HTMLAnchorElement?t.click():E7(t),Z&&v?.popover.hide({reason:"selection",restoreFocus:a})}function n4(t,a){let s=t.map(({start:i,size:v})=>i+v/2);if(a<=s[0])return t[0].size;for(let i=1;i<t.length;i++)if(a<=s[i]){let v=(a-s[i-1])/(s[i]-s[i-1]||1);return t[i-1].size+(t[i].size-t[i-1].size)*v}return t[t.length-1].size}function B7(t){if(t.length<2)return 0;let a=t[0],s=t[t.length-1],i=(s.time-a.time)/1e3;return i>0?(s.position-a.position)/i:0}function G0(){return C?.draggedItem?o2(C.draggedItem).filter(t=>g1(t)&&!Q1(t)):p().filter(t=>g1(t)&&(x3(t)||t===$))}function m4(t,a){return t.reduce((s,i)=>{let{start:v,size:g}=g0(i);if(!s)return i;let b=g0(s);return Math.abs(v+g/2-a)<Math.abs(b.start+b.size/2-a)?i:s},void 0)}function v4(t,a){let s,i=1/0;for(let v of t){let g=F1(v),b=Math.max(g.left-a.x,0,a.x-g.left-g.width),Z=Math.max(g.top-a.y,0,a.y-g.top-g.height),B=b*b+Z*Z*1.4;B<i&&(s=v,i=B)}return s}let D7=(t,a)=>{let s=F1(t);return z()?a.y>=s.top&&a.y<=s.top+s.height:a.x>=s.left&&a.x<=s.left+s.width},b0=(t,a,s)=>{let i=F1(t);return a.x>=i.left-s&&a.x<=i.left+i.width+s&&a.y>=i.top-s&&a.y<=i.top+i.height+s};function q7(t){let a=t.getAttribute("data-navbar-item-swipe");if(a===null)return[];let s=a.split(/\s+/).filter(Boolean);return s.length?Z8.filter(i=>s.includes(i)):z()?["left","right"]:["up","down"]}function a3(t,a,s){let{distance:i,ratio:v,duration:g,delay:b}={...k8,...e.itemSwipe},Z=t.clientX-a.x,B=t.clientY-a.y,Y=s.axis??(Math.abs(Z)>Math.abs(B)?"x":"y"),[L,X]=Y==="x"?[Z,B]:[B,Z],O=Y==="x"?L<0?"left":"right":L<0?"up":"down",q=s.movedAt??s.pressedAt,J=q-s.pressedAt>=b&&(g<=0||performance.now()-q<=g)&&Math.abs(L)>=i&&Math.abs(L)>=Math.abs(X)*v&&s.directions.includes(O),s1=Math.abs(L);return{direction:O,distance:s1,progress:Math.min(1,s1/(i||1)),ready:J}}let I1;function P7(t,a){if(!e.itemSwipe?.indicator)return;if(!a){I1?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}I1||(I1=document.createElement("span"),I1.className="lg-navbar__swipe-hint",I1.setAttribute("aria-hidden","true"),c.append(I1));let s=F1(t),i=6,v={up:{x:s.left+s.width/2,y:s.top-i},down:{x:s.left+s.width/2,y:s.top+s.height+i},left:{x:s.left-i,y:s.top+s.height/2},right:{x:s.left+s.width+i,y:s.top+s.height/2}}[a.direction],g=10+22*a.progress;I1.style.setProperty("--_lg-hint-x",`${v.x}px`),I1.style.setProperty("--_lg-hint-y",`${v.y}px`),I1.style.setProperty("--_lg-hint-length",`${g}px`),I1.style.setProperty("--_lg-hint-angle",`${S8[a.direction]}deg`),I1.classList.add("lg-navbar__swipe-hint--on"),I1.classList.toggle("lg-navbar__swipe-hint--ready",a.ready)}function e3(t,a){P7(t,a),e.onItemSwipeProgress?.(t,a)}function s3(t,a=!1){if(!C||C.id!==t.pointerId)return;let{dragging:s,draggedItem:i,free:v,openedOverflow:g,collapseBeforePreview:b,swipe:Z,origin:B}=C;if(Z?.active){C=void 0,c.classList.remove("lg-navbar--pressed"),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),M=performance.now();let O=a?void 0:a3(t,B,Z);O?.ready&&e.onItemSwipe?.(Z.item,O.direction),e3(Z.item,null);return}let Y=d0(t),L=s&&!a?v?l3(G0(),Y):m4(G0(),h4(t)):void 0;L&&(Q1(L)||L===$)&&!b0(L,Y,4)&&(L=void 0),L&&k1(L)?.host.contains(L)&&!b0(L,Y,4)&&(L=void 0),C=void 0,s&&(D0={value:B7(y0),at:performance.now()}),y0=[],c.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),w3=!1,p().forEach(O=>O.classList.remove("lg-navbar__preview")),c.hasPointerCapture(t.pointerId)&&c.releasePointerCapture(t.pointerId),s&&(w=!0);let X=b!==void 0&&L!==void 0&&(L===$||b&&f0(L)&&b0(L,Y,4));b!==void 0&&(X?K7(x1):(u2(b),L&&f0(L)&&b&&(L=void 0))),L&&!(X&&L===$)&&(i?o4(i,L):r4(L,{swipe:!0,keepOpen:g?.button===L})),g&&L!==g.button&&!(L&&g.host.contains(L))&&g.popover.hide({reason:"selection"}),v1(),f!==void 0&&p3(f)}c.addEventListener("dragstart",t=>{R()&&R0(t)&&t.preventDefault()},{signal:h}),c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0)return;w=!1,M=-1/0;let a=R0(t);if(!a||!R())return;let s=y||x3(a)&&!W2(),i=y?[]:q7(a);!s&&!i.length||(C={id:t.pointerId,start:z()?t.clientY:t.clientX,crossStart:z()?t.clientX:t.clientY,origin:{x:t.clientX,y:t.clientY},free:l4(),dragging:!1,draggedItem:y?a:null,lens:s,...i.length?{swipe:{item:a,directions:i,active:!1,pressedAt:performance.now()}}:{}},s&&c.classList.add("lg-navbar--pressed"))},{signal:h}),window.addEventListener("pointermove",t=>{if(!C||C.id!==t.pointerId)return;let{swipe:a}=C;if(a&&!C.dragging){if(a.active){e3(a.item,a3(t,C.origin,a));return}let X=Math.abs(t.clientX-C.origin.x),O=Math.abs(t.clientY-C.origin.y),q=X>O?"x":"y";if(Math.max(X,O)>=6&&a.directions.some(J=>F8(J)===q)){a.active=!0,a.axis=q,a.movedAt=performance.now();try{c.setPointerCapture(t.pointerId)}catch{}c.classList.remove("lg-navbar--pressed"),r2(),e3(a.item,a3(t,C.origin,a));return}}if(!C.lens)return;let s=G0(),i=s.some(Q1);if(s.length<2&&!i)return;if(!C.dragging){if(C.free){if(Math.hypot(t.clientX-C.origin.x,t.clientY-C.origin.y)<6)return}else{let X=Math.abs((z()?t.clientY:t.clientX)-C.start),O=Math.abs((z()?t.clientX:t.clientY)-C.crossStart);if(X<6||X<O)return}C.dragging=!0;try{c.setPointerCapture(t.pointerId)}catch{}u1(),r2(),c.classList.add("lg-navbar--dragging")}if(w3)return;if(C.free)return _7(t,s);let v=h4(t),g=m4(s,v);if(!g)return;y0=[...y0.filter(X=>t.timeStamp-X.time<100),{position:v,time:t.timeStamp}],s=s.filter(X=>!k1(X)?.host.contains(X));let b=s.map(g0).sort((X,O)=>X.start-O.start),Z=n4(b,v),B=v-Z/2,Y=b[0].start,L=b[b.length-1].start+b[b.length-1].size-Z;k0(g,Z),I.set(q4(B,Y,L,Z)),p().forEach(X=>X.classList.toggle("lg-navbar__preview",X===g))},{passive:!0,signal:h});function l3(t,a){let s=q2();if(s&&!b0(s.host,a,12)){let i=t.filter(v=>!s.host.contains(v));if(i.length)return v4(i,a)}return v4(t,a)}function T7(t){if(!$)return!1;let a=F1($);return N0().some(s=>{if(!$1(s)||!s.getClientRects().length)return!1;let i=F1(s);return b0(s,t,12)?!0:i.top<a.top&&t.y>=i.top&&t.y<=a.top+a.height/3&&t.x>=Math.min(i.left,a.left)-12&&t.x<=Math.max(i.left+i.width,a.left+a.width)+12})}function _7(t,a){if(!C)return;let s=d0(t),i=l3(a,s);if(!i)return;let v=$&&i===$&&b0($,s,4);if(v&&C.collapseBeforePreview===void 0)C.collapseBeforePreview=x1,u2(!x1),a=G0(),s=d0(t);else if(!v&&C.collapseBeforePreview!==void 0&&!(C.collapseBeforePreview&&T7(s))){let o1=C.collapseBeforePreview;if(delete C.collapseBeforePreview,u2(o1),a=G0(),s=d0(t),i=l3(a,s),!i)return}let g=k1(i),b=g?.button===i&&D7(i,s),Z=C.openedOverflow,B=Z?.host.contains(i)&&b0(Z.host,s,12);b&&!g.popover.open?(U2(g),g.popover.open&&(C.openedOverflow=g),J3()):Z?.popover.open&&!b&&!B&&(Z.popover.hide({reason:"selection"}),J3()),y0=[...y0.filter(c1=>t.timeStamp-c1.time<100),{position:s.x,time:t.timeStamp}],p().forEach(c1=>c1.classList.toggle("lg-navbar__preview",c1===i));let Y=D2(i);if(c.classList.toggle("lg-navbar--lens-away",Y),Y)return;let L=F1(i),O=a.filter(c1=>k1(c1)?.host.contains(c1)!==g?.host.contains(i)?!1:Math.abs(F1(c1).top-L.top)<4).map(c1=>({start:F1(c1).left,size:F1(c1).width})).sort((c1,o1)=>c1.start-o1.start),q=n4(O,s.x),J=O[0].start,s1=O[O.length-1].start+O[O.length-1].size-q;k0(i,q),I.set(q4(s.x-q/2,J,s1,q))}c.addEventListener("pointerdown",t=>{if(!t.isPrimary||t.button!==0||!F0("tap"))return;let a=R0(t);a&&F7(a).to(1)},{signal:h}),window.addEventListener("pointerup",r2,{signal:h}),window.addEventListener("pointercancel",r2,{signal:h}),window.addEventListener("pointerup",t=>s3(t),{signal:h}),window.addEventListener("pointercancel",t=>s3(t,!0),{signal:h}),c.addEventListener("lostpointercapture",t=>{t.target===c&&s3(t,!0)},{signal:h}),c.addEventListener("click",t=>{t.detail===0||performance.now()-M>1e3||(M=-1/0,t.preventDefault(),t.stopImmediatePropagation())},{capture:!0,signal:h}),c.addEventListener("click",t=>{if(w&&t.detail>0){w=!1,t.stopPropagation();return}let a=R0(t);!a||y||(r4(a,{keyboard:t.detail===0}),v1())},{signal:h}),c.addEventListener("focusin",t=>{if(!W2()||!(t.target instanceof HTMLElement))return;let a=t.target.getBoundingClientRect(),s=c.getBoundingClientRect();z()?c.scrollTop+=Math.min(0,a.top-s.top)+Math.max(0,a.bottom-s.bottom):c.scrollLeft+=Math.min(0,a.left-s.left)+Math.max(0,a.right-s.right)},{signal:h}),m8(c,h,o,e,{vertical:z,buttonAt:R0,reorderPeers:t=>o2(t).filter(a=>g1(a)&&!Q1(a)),moveTo:o4});function g4(t){F=t,t?c.dataset.lgNavbarPosition=t:delete c.dataset.lgNavbarPosition,c.classList.toggle("lg-navbar--vertical",z()),v1(!0)}let h0=!1,E0="natural";function I7(){c.classList.toggle("lg-navbar--equal",h0),c.classList.toggle("lg-navbar--equal-truncate",h0&&E0==="truncate"),c.classList.toggle("lg-navbar--equal-grow",h0&&E0==="grow"),h0&&E0==="natural"&&!c.classList.contains("lg-navbar--multirow")&&p().some(t=>g1(t)&&!k1(t)?.host.contains(t)&&!R7(t))&&c.classList.remove("lg-navbar--equal")}function R7(t){let a=getComputedStyle(t),s=t.getBoundingClientRect().width-parseFloat(a.paddingLeft)-parseFloat(a.paddingRight);return[...t.children].every(i=>i.classList.contains("lg-navbar__badge")||i.classList.contains("lg-navbar__sr")||i.getBoundingClientRect().width<=s+1)}function G7(t,a=E0){h0=t,E0=a,v1(!0)}function j7(t){c.classList.toggle("lg-navbar--no-labels",!t),v1(!0)}function u4(t){if(t!==void 0&&!CSS.supports("background",t))throw new Error("Invalid navbar background.");t===void 0?c.style.removeProperty("--lg-nav-background"):c.style.setProperty("--lg-nav-background",t)}function p4({style:t,accent:a,background:s,radius:i,blur:v,pressScale:g,dragScale:b}={}){function Z(L){if(L===void 0)return;let X=typeof L=="number"?[L]:L;if(X.some(O=>!Number.isFinite(O)||O<=0))throw new RangeError("Lens scales must be positive finite numbers.");return X.join(" ")}if(v!==void 0&&(!Number.isFinite(v)||v<0))throw new RangeError("Lens blur must be a non-negative finite number.");let B=Z(g),Y=Z(b);t?r.dataset.navbarLens=t:delete r.dataset.navbarLens;for(let[L,X]of[["--lg-nav-lens-accent",a],["--lg-nav-lens-background",s],["--lg-nav-lens-radius",i],["--lg-nav-lens-blur",v===void 0?void 0:`${v}px`],["--lg-nav-lens-press-scale",B],["--lg-nav-lens-drag-scale",Y]])X===void 0?r.style.removeProperty(L):r.style.setProperty(L,X)}let h3={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},X1=r8(c,h3,{items:p,closePopovers:()=>{e2();for(let t of K.values())t.hide()},markCurrent:c3,sync:()=>v1(!0),lastMore:()=>T1().at(-1)?.button}),N7=new Map(Object.values(h3).map(t=>[t,{value:c.style.getPropertyValue(t),priority:c.style.getPropertyPriority(t)}]));function i3(t={}){for(let[a,s]of Object.entries(h3)){let i=t[a];if(i)c.style.setProperty(s,i);else{let v=N7.get(s);v?.value?c.style.setProperty(s,v.value,v.priority):c.style.removeProperty(s)}}d4()}function d4(){T&&(J1(),u1(),G1())}let r1=e.collapsible===!0?{}:e.collapsible||void 0,x1=r1?.initial==="collapsed",w0=x1,j0=!1,o3=!1,m2,r3=N1(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{o3=!1,v1()}}),v2=[],$,n3,i0=new Map,z4=0,m3=!1,C1=N1(x1?0:1,()=>{m3||(M0(),c.classList.contains("lg-navbar--split")&&w4(v2,j2(c).pad/2),b4()||H4(!0))},{response:.4,dampingRatio:1,...r1?.spring,precision:.001,onRest:g2});function g2(){if(h1=m1(),t1=void 0,m2&&C?.collapseBeforePreview===void 0){let{value:t}=m2;m2=void 0,L4(t)}else a0(D.matches);C?.collapseBeforePreview!==void 0||!j0||(j0=!1,e.onCollapseEnd?.(w0))}let v3=[];function O7(){let t=l2().filter(a=>a.getAttribute("aria-current")==="page");return e.warnOnMultipleCurrent&&t.length>1&&(t.length!==v3.length||t.some((a,s)=>a!==v3[s]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',c),v3=t,t.reduce((a,s)=>!a||V==="rows"&&q0(s)>q0(a)?s:a,void 0)}function g3(){let t=O7(),a=k1(t);for(let{button:g}of T1())g.toggleAttribute("data-navbar-overflow-current",a?.button===g);let s=q2();if(s&&g1(s.button))return s.button;let i=$ instanceof HTMLButtonElement||$ instanceof HTMLAnchorElement?$:void 0;if(o3&&i&&c.contains(i)&&g1(i))return i;if(t&&f0(t)&&(x1||!g1(a?.button??t))){let g=a?.button??t;return!x1&&C1.value>.35&&g.getClientRects().length&&!g.hidden?g:l2().find(b=>b.hasAttribute("data-navbar-collapsed-current")&&!f0(b)&&g1(b)&&!S1.has(b))??(i&&c.contains(i)&&g1(i)?i:void 0)??(a&&g1(a.button)?a.button:void 0)??S().find(b=>!f0(b)&&!S1.has(b))}let v=a?.button??t;return v&&g1(v)?v:void 0}function b4(){if(!C?.dragging||C.collapseBeforePreview===void 0)return!1;let t=p().find(a=>a.classList.contains("lg-navbar__preview")&&g1(a));if(t&&!k1(t)?.host.contains(t)&&(k0(t,N),t===$)){let{start:a,size:s}=g0(t);I.set(a+(s-N)/2)}return!0}function w4(t,a){if(Y2(t.map(v=>v.map(({element:g})=>g)),c,a),!r1)return;let s=_1.filter(v=>v.parentElement===c),i=O0();t.forEach((v,g)=>{let b=v.every(({element:Z,row:B})=>$1(Z,B,i));s[g]?.style.setProperty("opacity",b?String(C1.value):"1")})}function N0(){let t=[...S1.keys()].filter(a=>S1.get(a)===c);return[...c.querySelectorAll(x2),...Y1(c),...t].filter(a=>a!==$&&!Q1(a))}function O0(){return Math.max(1,...N0().map(t=>c0(t)??1))}function $1(t,a=c0(t)??1,s=O0()){return!!(r1&&T0()&&V==="rows"&&t!==$&&(!Q1(t)||j?.perRow===!0)&&!t.contains($??null)&&(r1.rows?.includes(a)??a<s))}function W7(){if(!r1||!$?.hasAttribute("data-navbar-generated"))return;let t=O0(),a=[...c.querySelectorAll(x2)].reverse().find(i=>!i.hidden&&(c0(i)??1)===t)??c,s=T1().find(({button:i})=>i.parentElement===a)?.button??null;($.parentElement!==a||a!==c&&$.nextElementSibling!==s)&&a.insertBefore($,s),a===c?$.dataset.navbarRow=String(t):delete $.dataset.navbarRow,$.hidden=!T0()||V!=="rows"||!N0().some(i=>$1(i,c0(i)??1,t))}function o0(t){let a=i0.get(t);a&&(t.inert=a.inert,t.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),t.style.removeProperty("--_lg-collapse-height"),t.style.removeProperty("--_lg-collapse-padding"),t.style.removeProperty("--_lg-collapse-x"),t.style.removeProperty("--_lg-collapse-y"),i0.delete(t))}function M0(t=!1){let a=Math.min(1,Math.max(0,C1.value)),s=a>0&&a<1,i=!!(r1&&T0()&&V==="rows"&&!X1.state),v=O0(),g=i?[...N0(),...T1().filter(({button:L})=>L.parentElement===c&&!L.hidden).map(({button:L})=>L)].filter(L=>!k1(L)?.host.contains(L)&&$1(L,c0(L)??1,v)):[];for(let L of i0.keys())(!g.includes(L)||!s&&!x1&&a===1)&&o0(L);if(!i){c.classList.remove("lg-navbar--collapsing");return}s&&!c.classList.contains("lg-navbar--collapsing")&&(z4=P1(getComputedStyle(c).rowGap)*2),c.classList.toggle("lg-navbar--collapsing",s),c.style.setProperty("--_lg-collapse-progress",String(a));let b=a>0&&g.some(L=>t||!L.style.getPropertyValue("--_lg-collapse-height")),Z=r1?.anchor,B=typeof Z=="string"?c.querySelector(Z):Z,Y=b?(B??$)?.getBoundingClientRect():void 0;for(let L of g)if(!(!x1&&a===1)){if(i0.has(L)||i0.set(L,{inert:L.inert}),(t||!L.style.getPropertyValue("--_lg-collapse-height"))&&a>0){L.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let X=getComputedStyle(L),O=L.getBoundingClientRect();if(L.style.setProperty("--_lg-collapse-height",`${O.height}px`),L.style.removeProperty("--_lg-collapse-x"),L.style.removeProperty("--_lg-collapse-y"),Y){L.style.setProperty("--_lg-collapse-x",`${Y.left+(Y.width-O.width)/2-O.left}px`);let q=Math.sign(Y.top-O.top)*Math.min(20,Math.abs(Y.top-O.top));L.style.setProperty("--_lg-collapse-y",`${q}px`)}L.style.setProperty("--_lg-collapse-padding",X.paddingTop)}L.inert=!0,L.classList.toggle("lg-navbar__collapse-hidden",a===0),L.classList.toggle("lg-navbar__collapse-unit",s)}Z0.forEach((L,X)=>{let q=[v2[X],v2[X+1]].some(J=>J?.every(({element:s1,row:c1})=>$1(s1,c1,v)));s?L.style.height=`${z4*(q?a:1)}px`:L.style.removeProperty("height")})}function f0(t){let a=S1.get(t)??t.closest("[data-navbar-section]");return $1(a&&a!==c?a:t)}function M4(t){if(!r1||h.aborted)return;C&&delete C.collapseBeforePreview;let a=w0!==t;a&&(j0=!0),w0=t,u2(t),a&&e.onCollapse?.(t),C1.moving||g2()}function K7(t){w0!==t&&(j0=!0,w0=t,e.onCollapse?.(t)),C1.moving||g2()}function f4(){!D.matches&&R()&&(o3=!0,r3.set(0),r3.to(1)),M4(!x1),v1()}function u2(t){if(!(!r1||t===x1||h.aborted)){if(t&&document.activeElement instanceof HTMLElement){let a=document.activeElement,s=p().find(v=>v===a||v.contains(a)),i=s&&(S1.get(s)??s.closest("[data-navbar-section]")??s);i&&$1(i)&&($??S().find(v=>!$1(v.closest("[data-navbar-section]")??v)))?.focus({preventScroll:!0})}if(x1=t,e2(),p2(),D.matches||!R()||V!=="rows"||z())C1.set(t?0:1),a0(!0);else{if(t1??=y1(),!t&&C1.value===0){for(let a of i0.keys())o0(a);m3=!0,C1.set(1e-4),m3=!1,a0(!1),M0(!0)}else C1.moving||M0(!0);C1.to(t?0:1)}}}function p2(){if(!$||!r1||($.setAttribute("aria-expanded",String(!x1)),!$.classList.contains("lg-navbar__collapse-toggle")))return;let t=x1?r1.showLabel??"Show":r1.hideLabel??"Hide";$.setAttribute("aria-label",t);let a=$.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");a&&(a.textContent=t);let s=$.querySelector(".lg-navbar__collapse-sizing");s&&(s.dataset.label=x1?r1.hideLabel??"Hide":r1.showLabel??"Show")}function C4(){if(!(!r1||r1.toggle===!1)){if(r1.toggle instanceof HTMLElement){$=r1.toggle;let t=$,a=new AbortController,s=["data-navbar-action","data-navbar-overflow","aria-expanded"],i=s.map(v=>t.getAttribute(v));n3=()=>{a.abort(),s.forEach((v,g)=>{let b=i[g];b===null?t.removeAttribute(v):t.setAttribute(v,b)})},t.addEventListener("click",v=>{v.preventDefault(),v.stopPropagation(),f4()},{signal:a.signal})}else{let t=document.createElement("button");$=t,t.type="button",t.className="lg-navbar__collapse-toggle",t.setAttribute("data-navbar-generated",""),t.setAttribute("data-navbar-no-swipe","");let a=y3("M6 9l6 6 6-6");a.setAttribute("data-navbar-icon",""),a.setAttribute("aria-hidden","true");let s=document.createElement("span");s.setAttribute("data-navbar-label","");let i=s.cloneNode();i.className="lg-navbar__collapse-sizing",i.setAttribute("aria-hidden","true"),t.append(a,s,i)}$.setAttribute("data-navbar-action",""),$.setAttribute("data-navbar-overflow","never"),p2()}}function x4(){$?.hasAttribute("data-navbar-generated")&&$.remove(),n3?.(),n3=void 0,$=void 0}function Y7(t){let a=r1;r1=t===!0?{}:t||void 0,(!a||!r1||(a.toggle??"auto")!==(r1.toggle??"auto"))&&(x4(),C4());let s=r1?a?w0:r1.initial==="collapsed":!1;(!r1||!a)&&(x1=w0=s,j0=!1,C1.set(s?0:1)),p2(),M0(!0)}function L4(t){let a=P4(t);(a?.style!==j?.style||a?.surface!==j?.surface||a?.trigger!==j?.trigger||a?.label!==j?.label||a?.icon!==j?.icon||a?.moreLabel!==j?.moreLabel||a?.boundary!==j?.boundary)&&_2(),j=a,v1(!1)}let d2,z2=new Set,B0=N1(0,t=>{c.style.setProperty("--_lg-compact",t.toFixed(4)),H4()},{response:.34,dampingRatio:1,precision:.002,onRest:t=>u3(t>.5)});function H4(t=!1){let a=g3();if(C?.dragging)return;if(!a?.getClientRects().length){r.hidden=!0;return}k0(a,void 0,t&&!D.matches);let s=g0(a).start;t&&!D.matches?Math.abs(s-I.target)>.05&&(u1(),I.to(s)):(I.set(s),J1())}function u3(t){c.classList.toggle("lg-navbar--compact",t),c.classList.remove("lg-navbar--compacting"),c.style.removeProperty("--_lg-compact");for(let a of z2)a.style.removeProperty("--_lg-label-w"),a.style.removeProperty("--_lg-label-h");z2.clear(),v1(!0),C1.moving&&M0(!0)}function p3(t){if(C?.dragging){f=t;return}if(f=void 0,t!==A){if(A=t,e.onCompactChange?.(t),D.matches||!R()){B0.set(t?1:0),u3(t);return}c.classList.contains("lg-navbar--compacting")||(B0.set(t?0:1),c.style.setProperty("--_lg-compact",t?"0":"1")),c.classList.add("lg-navbar--compacting"),c.classList.remove("lg-navbar--compact");for(let a of c.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))z2.add(a),a.style.setProperty("--_lg-label-w",`${a.scrollWidth+1}px`),a.style.setProperty("--_lg-label-h",`${a.scrollHeight}px`);B0.to(t?1:0),t||v1(!0)}}function A4(t){d2?.(),d2=void 0,c.classList.toggle("lg-navbar--compactable",!!t),t&&(d2=Z3(t===!0?{}:t,p3))}let r0,C0=new Map,V4,W0=0;function U7(t){let a=C0.get(t);return a||(a=N1(0,s=>{s<.001?t.style.removeProperty("--_lg-magnify"):t.style.setProperty("--_lg-magnify",s.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),C0.set(t,a)),a}function y4(){if(W0=0,!r0)return;let t=V4,a=r0.range;for(let s of p()){let i=0,v=D2(s);if(t&&g1(s)&&!v){let b=F1(s),Z=t.x-(b.left+b.width/2),B=t.y-(b.top+b.height/2),Y=z()?Math.abs(B):Math.abs(Z),L=Math.max(0,z()?Math.abs(Z)-b.width/2:Math.abs(B)-b.height/2),X=Math.hypot(Y,L*1.5),O=!!C?.dragging&&L>0;i=X<a&&!O?(1+Math.cos(Math.PI*X/a))/2:0}let g=C0.get(s);(i>0||g&&g.target!==0)&&U7(s).to(i)}}function K0(t){if(!(!r0||D.matches)){if(V4=t,!t){y4();return}W0||(W0=o.frame(y4))}}function d3(){cancelAnimationFrame(W0),W0=0;for(let[t,a]of C0)a.stop(),t.style.removeProperty("--_lg-magnify");C0.clear()}function k4(t){let a=t===!0?{}:t||void 0;r0=a?{scale:a.scale??1.4,lift:a.lift??10,range:a.range??110}:void 0,c.classList.toggle("lg-navbar--magnify",!!r0),r0?(c.style.setProperty("--_lg-magnify-scale",String(r0.scale)),c.style.setProperty("--_lg-magnify-lift",`${r0.lift}px`)):(c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),d3())}c.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&!C&&K0(d0(t))},{signal:h,passive:!0}),c.addEventListener("pointerleave",t=>{t.pointerType==="mouse"&&!C&&K0(void 0)},{signal:h}),window.addEventListener("pointermove",t=>{if(!C||C.id!==t.pointerId)return;let a=d0(t);if(C.dragging&&!r.hidden&&!c.classList.contains("lg-navbar--lens-away")){let s=F1(r);z()?a.x=s.left+s.width/2:a.y=s.top+s.height/2}K0(a)},{signal:h,passive:!0}),window.addEventListener("pointerup",t=>{t.pointerType!=="mouse"&&K0(void 0)},{signal:h}),window.addEventListener("pointercancel",()=>K0(void 0),{signal:h}),D.addEventListener("change",()=>{if(D.matches){d3(),C1.moving&&(C1.set(x1?0:1),g2()),B0.moving&&(B0.stop(),u3(A)),(I.moving||x.moving)&&a0(!0);for(let t of l0.keys())S0(t);for(let t of _0.keys())I0(t)}},{signal:h});let Z4=!1,z3=0,b2,F4=o.observe(new ResizeObserver(()=>{h.aborted||z3||(z3=o.frame(()=>{z3=0,!C?.dragging&&!C1.moving&&!c.classList.contains("lg-navbar--compacting")&&(Z4?v1(!0):a0(!0)),Z4=!0;let{width:t,height:a}=c.getBoundingClientRect();(!b2||b2.width!==t||b2.height!==a)&&(b2={width:t,height:a},e.onResize?.({width:t,height:a}))}))}));F4.observe(c),c.parentElement&&F4.observe(c.parentElement);let b3=0;addEventListener("resize",()=>{b3||(b3=o.frame(()=>{b3=0,(h0||j||V!=="row")&&!C?.dragging&&v1(!0)}))},{signal:h,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>v1(!0),{signal:h}),h0=e.equalWidth??!1,E0=e.equalWidthOverflow??"natural",A=e.compact??!1,c.classList.toggle("lg-navbar--compact",A),c.classList.toggle("lg-navbar--no-labels",!(e.labels??!0)),u4(e.background),H.setTransparency(e.transparency),i3(e.colors);let w3=!1,M3;function J7(t){t!==M3&&(M3?.classList.remove("lg-navbar__preview"),M3=t,t?(c.classList.add("lg-navbar--dragging"),u1(),k0(t),I.to(g0(t).start),t.classList.add("lg-navbar__preview")):(c.classList.remove("lg-navbar--dragging"),J1(),v1()))}function Q7(t){if(w3=t,c.classList.toggle("lg-navbar--lens-away",t),t){for(let a of p())a.classList.remove("lg-navbar__preview");J1()}else C?.dragging&&u1()}let S4=e.hoverNavigation&&n8(c,e.hoverNavigation===!0?{}:e.hoverNavigation,t=>{let a=t?.closest("button, a[href]");return a&&p().includes(a)&&g1(a)&&!C3(a)&&x3(a)&&!a.closest("[data-navbar-no-hover]")?a:void 0},()=>R()&&!y,h,{handoff:J7,away:Q7});p4(e.lens),H.setContrast(e.contrast),A4(e.scrollCompact),k4(e.magnify),e4(e.animations);let E4=x1;return E4&&(x1=!1,C1.set(1)),C4(),g4(F),E4&&(x1=!0,p2(),C1.set(0),a0(!0)),a4=!0,{sync:()=>v1(),setPosition:g4,setLabels:j7,setEqualWidth:G7,setBackground:u4,setTransparency:H.setTransparency,refreshRefraction:()=>d?.refreshSources(),setColors:i3,refreshColors:d4,setLens:p4,setCollapsed:M4,get collapsed(){return C?.collapseBeforePreview??x1},setItemHidden:V7,update:y7,setItemVisibility(t,{icon:a,label:s}){if(!p().includes(t))throw new Error("The button does not belong to this navbar.");a!==void 0&&t.toggleAttribute("data-navbar-hide-icon",!a),s!==void 0&&t.toggleAttribute("data-navbar-hide-label",!s),v1(!0)},setReorderMode(t){y=!!(e.reorderable&&t),c.classList.toggle("lg-navbar--reordering",y),v1(!0)},reorder:i4,select(t){if(!p().includes(t))throw new Error("The button does not belong to this navbar.");c3(t),v1()},setLayout(t,a){V=t,Q=a,v1(!0)},setOverflow(t){C1.moving?m2={value:t}:L4(t)},get overflowItems(){return[...s2]},openOverflow:L7,closeOverflow(){e2()},setBadge(t,a){if(!p().includes(t)&&!t.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");E.set(t,a),v1(!0)},setCompact:p3,setScrollCompact:A4,get compact(){return A},setContrast:H.setContrast,setBackdrop:H.setBackdrop,showContextActions:(t,a)=>X1.show(t,a),hideContextActions:()=>X1.hide(),get contextActive(){return X1.state!==void 0},setMagnify:k4,setAnimations:e4,createPopover(t,a,s={}){if(!p().includes(t))throw new Error("The button does not belong to this navbar.");K.get(t)?.destroy();let i=T4(t,a,{container:c,anchor:t.parentElement??c,spring:()=>F0("popovers"),...s,bindTrigger:!1,className:`lg-navbar__popover${s.className?` ${s.className}`:""}`}),v=i.destroy,g=Object.assign(Object.create(i),{destroy(){v(),K.get(t)===g&&K.delete(t),v1(!0)}});return K.set(t,g),v1(!0),g},destroy(){S4&&S4(),X1.hide(!1);for(let t of[...K.values()])t.destroy();E.destroy(),J1();for(let t of l0.keys())S0(t);for(let t of _0.keys())I0(t);for(let[t,a]of z0)a.stop(),t.style.removeProperty("--_lg-press");z0.clear();for(let[t,a]of n2)a.stop(),t.style.removeProperty("--_lg-bounce");n2.clear(),l.abort(),C1.stop(),x.stop(),I.stop();for(let t of i0.keys())o0(t);c.style.removeProperty("--_lg-collapse-progress"),r3.stop(),x4(),H.destroy(),d2?.(),B0.stop();for(let t of z2)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");c.style.removeProperty("--_lg-compact"),d3(),c.style.removeProperty("--_lg-magnify-scale"),c.style.removeProperty("--_lg-magnify-lift"),_2(),t4(),c4(),d?.destroy(),I.stop(),C&&c.hasPointerCapture(C.id)&&c.releasePointerCapture(C.id),p().forEach(t=>t.classList.remove("lg-navbar__preview")),W.forEach(t=>t.removeAttribute("aria-label")),delete c.dataset.lgNavbarPosition,c.removeAttribute("data-lg-navbar-backdrop"),c.style.removeProperty("--lg-nav-background"),c.style.removeProperty("--lg-nav-tint"),i3();for(let t of[...c.classList])(t==="lg-navbar"||t.startsWith("lg-navbar--"))&&c.classList.remove(t);r.remove(),I1?.remove();for(let t of[c,...c.querySelectorAll("*")]){let a=m.get(t);for(let s of["class","style"])!a?.[s]&&t.getAttribute(s)?.trim()===""&&t.removeAttribute(s)}}}}var R4=`.lg-navbar.lg-navbar--enabled:not(.lg-navbar--sectioned) {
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
`;var z1='<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>',b1='</title><path d="',w1='"/></svg>';var G4={title:".NET",slug:"dotnet",get svg(){return z1+".NET"+b1+this.path+w1},path:"M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.32c.167.261.275.442.323.54h.024c-.04-.233-.06-.629-.06-1.185V7.529h1.372zm-8.703-.693a.868.829 0 0 1-.869.829.868.829 0 0 1-.868-.83.868.829 0 0 1 .868-.828.868.829 0 0 1 .869.829Z",source:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg",hex:"512BD4",guidelines:"https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/dotnet-styleGuide-2024.pdf",license:{type:"CC0-1.0",url:"https://spdx.org/licenses/CC0-1.0"}};var j4={title:"C",slug:"c",get svg(){return z1+"C"+b1+this.path+w1},path:"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",source:"https://commons.wikimedia.org/wiki/File:The_C_Programming_Language_logo.svg",hex:"A8B9CC"},N4={title:"C++",slug:"cplusplus",get svg(){return z1+"C++"+b1+this.path+w1},path:"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",source:"https://github.com/isocpp/logos/tree/64ef037049f87ac74875dbe72695e59118b52186",hex:"00599C"};var O4={title:"Crystal",slug:"crystal",get svg(){return z1+"Crystal"+b1+this.path+w1},path:"M23.964 15.266l-8.687 8.669c-.034.035-.086.052-.121.035L3.29 20.79c-.052-.017-.087-.052-.087-.086L.007 8.856c-.018-.053 0-.087.035-.122L8.728.065c.035-.035.087-.052.121-.035l11.866 3.18c.052.017.087.052.087.086l3.18 11.848c.034.053.016.087-.018.122zm-11.64-9.433L.667 8.943c-.017 0-.035.034-.017.052l8.53 8.512c.017.017.052.017.052-.017l3.127-11.64c.017 0-.018-.035-.035-.017Z",source:"https://crystal-lang.org/media/",hex:"000000"};var W4={title:"Dart",slug:"dart",get svg(){return z1+"Dart"+b1+this.path+w1},path:"M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z",source:"https://github.com/dart-lang/site-shared/tree/18458ff440afd3d06f04e5cb871c4c5eda29c9d5/src/_assets/image/dart/logo",hex:"0175C2"};var K4={title:"Discord",slug:"discord",get svg(){return z1+"Discord"+b1+this.path+w1},path:"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",source:"https://discord.com/branding",hex:"5865F2",guidelines:"https://discord.com/branding"};var Y4={title:"Elixir",slug:"elixir",get svg(){return z1+"Elixir"+b1+this.path+w1},path:"M19.793 16.575c0 3.752-2.927 7.426-7.743 7.426-5.249 0-7.843-3.71-7.843-8.29 0-5.21 3.892-12.952 8-15.647a.397.397 0 0 1 .61.371 9.716 9.716 0 0 0 1.694 6.518c.522.795 1.092 1.478 1.763 2.352.94 1.227 1.637 1.906 2.644 3.842l.015.028a7.107 7.107 0 0 1 .86 3.4z",source:"https://github.com/elixir-lang/elixir-lang.github.com/tree/031746384ee23b9be19298c92a9699c56cc05845/images/logo",hex:"8847B9",guidelines:"https://elixir-lang.org/trademarks/"};var U4={title:"F#",slug:"fsharp",get svg(){return z1+"F#"+b1+this.path+w1},path:"M0 12 11.39.61v5.695L5.695 12l5.695 5.695v5.695L0 12zm7.322 0 4.068-4.068v8.136L7.322 12zM24 12 12.203.61v5.695L17.898 12l-5.695 5.695v5.695L24 12z",source:"https://foundation.fsharp.org/logo",hex:"378BBA",guidelines:"https://foundation.fsharp.org/logo"};var J4={title:"GNU Bash",slug:"gnubash",get svg(){return z1+"GNU Bash"+b1+this.path+w1},path:"M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z",source:"https://github.com/odb/official-bash-logo/tree/61eff022f2dad3c7468f5deb4f06652d15f2c143",hex:"4EAA25",guidelines:"https://github.com/odb/official-bash-logo",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var Q4={title:"Go",slug:"go",get svg(){return z1+"Go"+b1+this.path+w1},path:"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",source:"https://blog.golang.org/go-brand",hex:"00ADD8",guidelines:"https://blog.golang.org/go-brand"};var X4={title:"Haxe",slug:"haxe",get svg(){return z1+"Haxe"+b1+this.path+w1},path:"M23.784 0a.221.221 0 0 0-.043.003h-5.853a.221.221 0 0 0-.1.023L12 2.918 6.21.026a.221.221 0 0 0-.098-.023H.238a.221.221 0 0 0-.026 0 .221.221 0 0 0-.21.256v5.853a.221.221 0 0 0 .024.1l2.894 5.785L.026 17.79a.221.221 0 0 0-.024.099v5.84a.221.221 0 0 0 .002.078.221.221 0 0 0 .253.19h5.855a.221.221 0 0 0 .099-.023L12 21.076l5.789 2.898a.221.221 0 0 0 .099.023h5.877a.221.221 0 0 0 .232-.257V17.89a.221.221 0 0 0-.023-.1l-2.895-5.792 2.895-5.786a.221.221 0 0 0 .023-.099V.267a.221.221 0 0 0-.005-.098.221.221 0 0 0-.208-.169zM2.022.445H6.06l4.038 2.017zm15.918 0h4.038l-8.075 2.017zM.528.528l11.039 2.76-8.28 8.275-.238-.953zM23.47.535l-2.76 11.031-8.277-8.279zm.084 1.487V6.06l-2.019 4.035zm-23.11.003L2.29 9.398l.175.7L.445 6.06zM12 3.48L20.52 12l-8.517 8.516-8.241-8.234L3.48 12zm8.712 8.952l.088.351 2.672 10.688-11.04-2.76zm-17.424 0l8.274 8.274L.531 23.46l.266-1.065zm18.247 1.466l2.02 4.042v4.027zm-19.07 0l-2.02 8.08v-4.038zm7.626 7.638l-4.032 2.018H2.02zm3.818 0l8.071 2.018h-4.04z",source:"https://haxe.org/foundation/branding.html",hex:"EA8220",guidelines:"https://haxe.org/foundation/branding.html"};var $4={title:"JavaScript",slug:"javascript",get svg(){return z1+"JavaScript"+b1+this.path+w1},path:"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",source:"https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg",hex:"F7DF1E",license:{type:"MIT",url:"https://spdx.org/licenses/MIT"}};var t5={title:"Julia",slug:"julia",get svg(){return z1+"Julia"+b1+this.path+w1},path:"M11.138 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zm6.431-11.138a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0zM24 17.569a5.569 5.569 0 1 1-11.138 0 5.569 5.569 0 1 1 11.138 0z",source:"https://github.com/JuliaLang/julia-logo-graphics/blob/b5551ca7946b4a25746c045c15fbb8806610f8d0/images/julia-dots.svg",hex:"9558B2"};var c5={title:"Kotlin",slug:"kotlin",get svg(){return z1+"Kotlin"+b1+this.path+w1},path:"M24 24H0V0h24L12 12Z",source:"https://www.jetbrains.com/company/brand/logos/",hex:"7F52FF",guidelines:"https://www.jetbrains.com/company/brand/"};var a5={title:"Lua",slug:"lua",get svg(){return z1+"Lua"+b1+this.path+w1},path:"M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",source:"https://www.lua.org/images/",hex:"000080",guidelines:"https://www.lua.org/images/"};var e5={title:"Nim",slug:"nim",get svg(){return z1+"Nim"+b1+this.path+w1},path:"M12.095 3.2s-.92.778-1.857 1.55c-.964-.032-2.856.199-3.88.598C5.412 4.708 4.582 4 4.582 4s-.709 1.305-1.154 2.07c-.662.377-1.325.8-1.917 1.36C.824 7.14.026 6.782 0 6.77c.911 1.967 1.524 3.936 3.19 5.12 2.654-4.483 14.983-4.07 17.691-.025 1.75-.977 2.43-3.078 3.119-5.018-.075.026-1.012.362-1.619.61-.363-.423-1.217-1.072-1.702-1.385a96.008 96.008 0 00-1.131-2.122s-.794.632-1.715 1.322c-1.243-.246-2.747-.544-4.012-.47A52.988 52.988 0 0112.095 3.2zM.942 10.95l2.189 5.67c3.801 5.367 13.508 5.74 17.74.105 1.001-2.415 2.352-5.808 2.352-5.808-1.086 1.72-2.852 2.909-3.94 3.549-.774.453-2.558.727-2.558.727l-4.684-2.597-4.71 2.545s-1.761-.303-2.558-.701c-1.608-.92-2.69-2.004-3.83-3.49z",source:"https://nim-lang.org",hex:"FFE953"};var s5={title:"OpenJDK",slug:"openjdk",get svg(){return z1+"OpenJDK"+b1+this.path+w1},path:"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z",source:"https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg",hex:"000000",license:{type:"BSD-3-Clause",url:"https://spdx.org/licenses/BSD-3-Clause"}};var l5={title:"PHP",slug:"php",get svg(){return z1+"PHP"+b1+this.path+w1},path:"M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",source:"https://php.net/download-logos.php",hex:"777BB4",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var h5={title:"Python",slug:"python",get svg(){return z1+"Python"+b1+this.path+w1},path:"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",source:"https://www.python.org/community/logos/",hex:"3776AB",guidelines:"https://www.python.org/community/logos/"};var i5={title:"Ruby",slug:"ruby",get svg(){return z1+"Ruby"+b1+this.path+w1},path:"M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z",source:"https://www.ruby-lang.org/en/about/logo/",hex:"CC342D",license:{type:"CC-BY-SA-2.5",url:"https://spdx.org/licenses/CC-BY-SA-2.5"}};var o5={title:"Rust",slug:"rust",get svg(){return z1+"Rust"+b1+this.path+w1},path:"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",source:"https://www.rust-lang.org",hex:"000000",guidelines:"https://www.rust-lang.org/policies/media-guide",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var r5={title:"Scala",slug:"scala",get svg(){return z1+"Scala"+b1+this.path+w1},path:"M4.589 24c4.537 0 13.81-1.516 14.821-3v-5.729c-.957 1.408-10.284 2.912-14.821 2.912V24zM4.589 16.365c4.537 0 13.81-1.516 14.821-3V7.636c-.957 1.408-10.284 2.912-14.821 2.912v5.817zM4.589 8.729c4.537 0 13.81-1.516 14.821-3V0C18.453 1.408 9.126 2.912 4.589 2.912v5.817z",source:"https://www.scala-lang.org",hex:"DC322F"};var n5={title:"Swift",slug:"swift",get svg(){return z1+"Swift"+b1+this.path+w1},path:"M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",source:"https://developer.apple.com/swift/resources/",hex:"F05138",guidelines:"https://developer.apple.com/swift/resources/"};var m5={title:"TypeScript",slug:"typescript",get svg(){return z1+"TypeScript"+b1+this.path+w1},path:"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",source:"https://www.typescriptlang.org/branding",hex:"3178C6",guidelines:"https://www.typescriptlang.org/branding"};var v5={title:"Zig",slug:"zig",get svg(){return z1+"Zig"+b1+this.path+w1},path:"m23.53 1.02-7.686 3.45h-7.06l-2.98 3.452h7.173L.47 22.98l7.681-3.607h7.065v-.002l2.978-3.45-7.148-.001 12.482-14.9zM0 4.47v14.901h1.883l2.98-3.45H3.451v-8h.942l2.824-3.45H0zm22.117 0-2.98 3.608h1.412v7.844h-.942l-2.98 3.45H24V4.47h-1.883z",source:"https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg",hex:"F7A41D",license:{type:"CC-BY-SA-4.0",url:"https://spdx.org/licenses/CC-BY-SA-4.0"}};var g5=`<!-- @license lucide-static v1.80.0 - ISC -->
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
`;var k6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>';var Z6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z"/><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z"/></svg>';var F6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/></svg>';var S6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/></svg>';var E6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"/></svg>';var B6='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"/></svg>';var et={"issue-open":k6,"issue-closed":Z6,"pull-open":F6,"pull-closed":S6,"pull-merged":E6,"pull-draft":B6,"book-open":A5,package:V5,blocks:y5,"circle-dot":k5,"git-pull-request":Z5,pencil:F5,settings:h6,"arrow-left":e6,"layout-grid":S5,library:E5,monitor:B5,sun:D5,moon:q5,palette:P5,user:T5,shield:_5,inbox:I5,wrench:R5,"chevron-right":G5,"message-square-plus":j5,play:N5,pause:O5,"rotate-ccw":W5,"arrow-right":a6,"arrow-up":Q5,"arrow-down":X5,history:$5,ellipsis:t6,"chevron-left":c6,tag:J5,house:U5,"chevrons-down":K5,"chevrons-up":Y5,code:F3,github:l6,"external-link":s6,"git-commit":i6,"heart-pulse":r6,sparkles:o6,"calendar-clock":n6,"thumbs-up":m6,"thumbs-down":v6,gauge:g6,"trending-up":u6,users:p6,activity:d6,"shield-check":z6,newspaper:b6,info:w6,"circle-plus":M6,layers:f6,image:C6,shuffle:x6,"chart-bar":L6,"arrow-up-right":H6,discord:K4.svg,"volume-2":A6,"badge-check":V6,zap:y6,search:g5,star:C5,calendar:L5,boxes:H5,"git-fork":x5,"sliders-horizontal":u5,"refresh-cw":p5,plus:d5,x:z5,check:b5,minus:w5,"alert-triangle":M5,"list-filter":f5},D6={c:j4,"c++":N4,"c#":G4,"f#":U4,crystal:O4,dart:W4,elixir:Y4,go:Q4,haxe:X4,java:s5,javascript:$4,julia:t5,kotlin:c5,lua:a5,nim:e5,php:l5,python:h5,ruby:i5,rust:o5,scala:r5,shell:J4,swift:n5,typescript:m5,zig:v5},st={java:"E76F00"};function S3(c){let e=c.toLowerCase(),l=st[e]??D6[e]?.hex;return l?`#${l}`:void 0}function m0(c=document){for(let e of c.querySelectorAll("[data-icon], [data-language-icon]")){let l=e.dataset.languageIcon,h=l&&D6[l.toLowerCase()];e.innerHTML=l?h?h.svg:F3:et[e.dataset.icon??""]??"",e.setAttribute("aria-hidden","true");let o=l&&S3(l);o&&e.closest(".language-pill, .info-language")?.style.setProperty("--language-color",o)}}function A0(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"}function H2(c,e,{response:l=.35,dampingRatio:h=1,precision:o=.1,onRest:m}={}){let r=(2*Math.PI/l)**2,n=4*Math.PI*h/l,u=c,d=0,H=c,E=0,F=0,y=()=>{u=H,d=0,E=0,e(u),m?.(u)},f=C=>{let w=Math.min((C-F)/1e3,.1);F=C;let M=Math.max(4,Math.ceil(w*240));for(let V=0;V<M;V++){let Q=w/M;d+=(-r*(u-H)-n*d)*Q,u+=d*Q}if(Math.abs(d)<o*10&&Math.abs(u-H)<o){y();return}e(u),E=requestAnimationFrame(f)};return{to(C,w){if(H=C,A0()){cancelAnimationFrame(E),y();return}w!==void 0&&(d=w),E||(F=performance.now(),E=requestAnimationFrame(f))},set(C){cancelAnimationFrame(E),E=0,u=H=C,d=0,e(u)},stop(){cancelAnimationFrame(E),E=0,d=0},get value(){return u},get target(){return H},get moving(){return E!==0}}}var _3=document.createElement("style");_3.dataset.liquidGlassNavbar="";_3.textContent=R4;document.head.append(_3);var E1=new Map,B3=()=>"startViewTransition"in document&&!A0();async function K6(c){let e=()=>{delete document.documentElement.dataset.navDirection};if(!B3()){c(),e();return}let l=document.startViewTransition(c);l.finished.finally(e),await l.updateCallbackDone.catch(()=>{})}function q6(c){let e=c.querySelector('[data-navbar-key] > [data-catalog-destination][aria-current="page"]'),l=e?.parentElement,h=l?.dataset.navbarKey;if(!l||!h||!e)return;let o=[...l.querySelectorAll(":scope > [data-catalog-destination]")];return[h,y2(o,h,m=>m.dataset.catalogDestination??"").indexOf(e)]}var P6=new WeakMap;function lt(c=document){for(let e of c.querySelectorAll("input.switch")){let l=P6.get(e);l?l.set(e.checked?1:0):(l=H2(e.checked?1:0,h=>e.style.setProperty("--thumb",h.toFixed(4)),{response:.32,dampingRatio:.85,precision:.001}),P6.set(e,l),l.set(e.checked?1:0),e.addEventListener("change",()=>l?.to(e.checked?1:0)))}}function ht(c=document){for(let e of c.querySelectorAll(".segmented")){if(e.dataset.sprung)continue;e.dataset.sprung="1";let l=document.createElement("span");l.className="segmented__thumb",l.setAttribute("aria-hidden","true"),e.prepend(l);let h=H2(0,n=>l.style.setProperty("--x",`${n}px`),{response:.36,dampingRatio:.9}),o=H2(0,n=>l.style.setProperty("--w",`${n}px`),{response:.36,dampingRatio:1}),m=!1,r=()=>{let n=e.querySelector("input:checked")?.closest("label");if(!n){l.hidden=!0;return}l.hidden=!1;let u=n.offsetLeft,d=n.offsetWidth;m?(h.to(u),o.to(d)):(h.set(u),o.set(d),m=!0)};e.addEventListener("change",r),new ResizeObserver(()=>{m=!1,r()}).observe(e),r()}}var Y6=matchMedia("(prefers-color-scheme: dark)"),U1=document.querySelector(".catalog-floating-navigation"),it=["device","light","dark"];function E2(c,e,l){try{let h=localStorage.getItem(c);return h&&e.includes(h)?h:l}catch{return l}}var U6=()=>E2("discord-libraries-mode",it,"device");try{for(let c of["discord-libraries-palette","catalog-font","catalog-corners","catalog-keep-position"])localStorage.removeItem(c)}catch{}function J6(){let c=U6(),e=document.documentElement;c==="device"?delete e.dataset.theme:e.dataset.theme=c,delete e.dataset.palette,delete e.dataset.corners,e.dataset.catalogFont="system",$6(),E1.forEach(Q6)}function Q6(c){c.setBackground(void 0),c.setColors({selected:"var(--c-glass-accent)",unselected:"var(--c-text)"})}var ot=["#5865f2","#3ba55d","#eb459e","#ed4245","#00a8fc","#9b84ff"];function X6(){try{let c=(localStorage.getItem("discord-libraries-accent")??"").toLowerCase();return ot.includes(c)?c:""}catch{return""}}function rt(c){let[e,l,h]=[1,3,5].map(m=>{let r=parseInt(c.slice(m,m+2),16)/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4}),o=.2126*e+.7152*l+.0722*h;return(o+.05)/.05>1.05/(o+.05)?"#060607":"#ffffff"}function nt(c){let e=document.documentElement.style;c?(e.setProperty("--accent",c),e.setProperty("--on-accent",rt(c))):(e.removeProperty("--accent"),e.removeProperty("--on-accent"))}function $6(){nt(X6()),E1.forEach(c=>c.refreshColors())}var mt=matchMedia("(min-width: 900px)"),vt=()=>mt.matches?"top":"bottom",I3=()=>E2("catalog-navbar-position",["top","bottom","left","right"],vt());function t7(c){c==="bottom"?delete document.documentElement.dataset.navbarPosition:document.documentElement.dataset.navbarPosition=c}function c2(){let c=X6();for(let h of document.querySelectorAll('input[name="catalog-accent"]'))h.checked=h.value.toLowerCase()===c;for(let h of document.querySelectorAll('input[name="catalog-mode"]'))h.checked=h.value===U6();let e=document.querySelector('input[name="catalog-navbar-sticky"]');e&&(e.checked=document.documentElement.dataset.navbarSticky!=="off");let l=I3();for(let h of document.querySelectorAll('input[name="catalog-navbar-position"]'))h.checked=h.value===l}var gt=new Intl.RelativeTimeFormat("en",{numeric:"auto"});function c7(c=document){let e=new Date,l=m=>`${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,"0")}-${String(m.getDate()).padStart(2,"0")}`,h=new Date(e.getTime()-864e5);for(let m of c.querySelectorAll("time[data-relative-day]"))m.dateTime===l(e)?m.textContent="Today":m.dateTime===l(h)&&(m.textContent="Yesterday");let o=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];for(let m of c.querySelectorAll("time[data-relative-time]")){let r=new Date(m.dateTime);if(Number.isNaN(r.getTime()))continue;let n=(r.getTime()-Date.now())/1e3,[u,d]=o.find(([,H])=>Math.abs(n)>=H)??["second",1];m.textContent=gt.format(Math.round(n/d),u),m.title=r.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}}function Z1(c,e,l){try{e===l?localStorage.removeItem(c):localStorage.setItem(c,e)}catch{}}Y6.addEventListener("change",J6);var ut=()=>!0,D3=()=>I3()==="bottom"?{threshold:24}:!1,T6=null;function _6(){let c=D3(),e=!!c;if(T6!==e){T6=e;for(let[l,h]of E1)l.hasAttribute("data-settings-nav")||h.setScrollCompact(c)}}var s0=()=>["left","right"].includes(document.documentElement.dataset.navbarPosition??""),t2=()=>E2("catalog-bars",["open","collapsed"],"open")==="collapsed";function R3(c){let e=U1?.querySelector("[data-filter-strip]");e&&(e.hidden=c)}var q3=!1;function G3(c=!1){let e=s0()||scrollY>=innerHeight*.5;for(let l of E1.keys()){let h=l.querySelector("[data-scroll-jump]");if(!h)continue;let o=t2(),m=h.querySelector("[data-navbar-icon]");m&&(m.dataset.icon=e?"arrow-up":o?"chevrons-down":"chevrons-up"),m0(h);let r=e?"Back to the top":o?"Show navigation":"Hide navigation";h.setAttribute("aria-label",r);let n=s0()?"Swipe up or down to jump to the page edge.":"Swipe up or down to jump. Swipe sideways to show or hide the extra row.";h.title=`${r}. ${n}`,h.setAttribute("aria-description",n);let u=h.querySelector("[data-scroll-jump-label]");u&&(u.textContent=e?"Top":o?"Show":"Hide")}}function P3(){let c=!t2();Z1("catalog-bars",c?"collapsed":"open","open");for(let[e,l]of E1)e.querySelector("[data-scroll-jump]")&&l.setCollapsed(c);R3(c),G3(!0)}function I6(c,e,{signal:l,selector:h}={}){let o=matchMedia("(max-width: 899px)"),m;c.addEventListener("pointerdown",r=>{r instanceof PointerEvent&&(!o.matches||r.pointerType!=="touch"||!r.isPrimary||h&&(!(r.target instanceof Element)||!r.target.closest(h))||(m={id:r.pointerId,x:r.clientX,y:r.clientY}))},{signal:l}),c.addEventListener("pointerup",r=>{if(!(r instanceof PointerEvent)||!m||m.id!==r.pointerId)return;let n=r.clientX-m.x,u=r.clientY-m.y;m=void 0,Math.abs(u)>=44&&Math.abs(u)>Math.abs(n)*1.5&&e(u<0?-1:1)},{signal:l}),c.addEventListener("pointercancel",r=>{r instanceof PointerEvent&&m?.id===r.pointerId&&(m=void 0)},{signal:l})}function A2(c){scrollTo({top:c?document.documentElement.scrollHeight:0,behavior:A0()?"auto":"smooth"})}var a7=-1/0;document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-jump]")||(c.preventDefault(),c.stopImmediatePropagation(),!(c.detail!==0&&performance.now()-a7<500)&&(s0()||scrollY>=innerHeight*.5?A2(!1):P3()))},{capture:!0});function V2(c=!1){G3(c);let e=scrollY>innerHeight*.9;if(!(e===q3&&!c)){q3=e;for(let[l,h]of E1){let o=l.querySelector("[data-scroll-top]");o&&h.setItemHidden(o,!e)}}}addEventListener("scroll",()=>requestAnimationFrame(()=>V2()),{passive:!0});document.addEventListener("click",c=>{!(c.target instanceof Element)||!c.target.closest("[data-scroll-top]")||(c.preventDefault(),c.stopImmediatePropagation(),scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))},{capture:!0});document.addEventListener("change",c=>{let e=c.target;if(!(e instanceof HTMLInputElement)||e.name!=="within")return;let l=document.querySelector("#catalog-search-input");l&&(l.placeholder=e.checked?l.dataset.tabPlaceholder??l.placeholder:"Search everything\u2026")});document.addEventListener("change",c=>{let e=c.target;if(e instanceof HTMLInputElement&&e.name==="catalog-accent"){Z1("discord-libraries-accent",e.value,""),$6(),c2();return}if(e instanceof HTMLInputElement&&e.name==="catalog-navbar-sticky"){Z1("catalog-navbar-sticky",e.checked?"on":"off","on"),e.checked?delete document.documentElement.dataset.navbarSticky:document.documentElement.dataset.navbarSticky="off",_6();return}if(!(!(e instanceof HTMLInputElement)||e.type!=="radio")){if(e.name==="catalog-navbar-position"){let l=e.value;Z1("catalog-navbar-position",l,""),t7(l),_6();for(let[h,o]of E1)a2(h),o.setOverflow(s0()?!1:{}),o.sync();G3(!0);return}e.name==="catalog-mode"&&(Z1("discord-libraries-mode",e.value,"device"),K6(J6))}});addEventListener("pageshow",()=>c2());document.addEventListener("click",c=>{if(!(c.target instanceof Element)||c.button!==0)return;if(c.target.closest("[data-navbar-back]")){history.state?.catalogVisit&&(c.preventDefault(),c.stopImmediatePropagation(),history.back());return}let l=c.target.closest("[data-navbar-action]")?.dataset.navbarAction;if(l){if(c.preventDefault(),c.stopImmediatePropagation(),l==="search"){let h=document.querySelector("#catalog-search-input");h?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}),h?.focus({preventScroll:!0})}else if(l==="filters"){let h=document.querySelector("#open-catalog-filters");h&&!h.hidden?h.click():document.querySelector("#catalog-filters")?.scrollIntoView({block:"start",behavior:"smooth"})}}},{capture:!0});var e7=matchMedia("(max-width: 899px)"),B2=new WeakMap;function y2(c,e,l){let h;try{h=JSON.parse(localStorage.getItem(`catalog-navbar-order-${e}`)??"null")}catch{return c}if(!Array.isArray(h))return c;let o=new Map(h.map((m,r)=>[m,r]));return c.sort((m,r)=>(o.get(l(m))??h.length)-(o.get(l(r))??h.length))}function k2(c,e){return E2(`catalog-navbar-placement-${c}-${e}`,["auto","bar","more","hidden"],"auto")}function j3(c){for(let e of c.querySelectorAll("[data-navbar-section][data-navbar-key]")){let l=[...e.querySelectorAll(":scope > [data-catalog-destination]")],h=y2([...l],e.dataset.navbarKey??"",m=>m.dataset.catalogDestination??"");h.some((m,r)=>m!==l[r])&&e.append(...h);for(let m of h)k2(e.dataset.navbarKey??"",m.dataset.catalogDestination??"")==="hidden"&&m.remove();if(!["preferences","library-bar"].includes(e.dataset.navbarKey??""))continue;let o=e.cloneNode(!1);o.dataset.navbarKey+="-more",o.removeAttribute("data-phone-cap"),o.dataset.navbarMaxVisible="0";for(let m of h){let r=k2(e.dataset.navbarKey??"",m.dataset.catalogDestination??"");r==="bar"&&(m.dataset.navbarOverflow="never"),r==="more"&&(m.dataset.navbarOverflow="auto",o.append(m))}o.childElementCount&&e.after(o)}}function pt(c){let e=document.querySelector('[data-detail-content="settings-navbar"]'),l=e?.querySelector("[data-navbar-edit]"),h=e?.querySelector("[data-navbar-save]"),o=e?.querySelector("[data-navbar-exit]");if(!e||!l||!h||!o)return;let m=!1,r=n=>{m=n,e.toggleAttribute("data-navbar-editing",n),l.hidden=n,h.hidden=o.hidden=!n;for(let u of e.querySelectorAll("[data-navbar-drag-label]"))u.draggable=n;(n?h:l).focus()};l.addEventListener("click",()=>r(!0),{signal:c}),h.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-save-draft")),r(!1)},{signal:c}),o.addEventListener("click",()=>{e.dispatchEvent(new Event("navbar-discard-draft")),r(!1)},{signal:c});for(let n of document.querySelectorAll("[data-navbar-order-settings]")){let u=n.dataset.navbarOrderSettings??"",d=n.querySelector("ol"),H=n.querySelector("[data-navbar-order-status]");if(!d||!H)continue;let E=[...d.querySelectorAll("[data-navbar-order-item]")],F=A=>A.dataset.navbarOrderItem??"",y=y2([...E],u,F),f=()=>{d.append(...y),y.forEach((A,W)=>{A.querySelector('[data-navbar-move="-1"]').disabled=W===0,A.querySelector('[data-navbar-move="1"]').disabled=W===y.length-1})},C=()=>{for(let[A,W]of E1){let K=B2.get(A);if(!K||!K.querySelector(`[data-navbar-key="${CSS.escape(u)}"]`))continue;let R=K.cloneNode(!0);j3(R),a2(R),W.update(R,{key:s7})}};e.addEventListener("navbar-save-draft",()=>{Z1(`catalog-navbar-order-${u}`,JSON.stringify(y.map(F)),JSON.stringify(E.map(F)));for(let A of E){let W=A.querySelector("[data-navbar-placement]");W&&Z1(`catalog-navbar-placement-${u}-${F(A)}`,W.value,"auto")}C()},{signal:c}),e.addEventListener("navbar-discard-draft",()=>{y=y2([...E],u,F);for(let A of E){let W=A.querySelector("[data-navbar-placement]");W&&(W.value=k2(u,F(A)))}f()},{signal:c});let w,M,V=(A,W)=>{M?.removeAttribute("data-navbar-drop-target");let K=A?.closest("[data-navbar-order-item], [data-navbar-drop]");if(M=K&&n.contains(K)?K:void 0,!M)return;let R=M.getBoundingClientRect();M.dataset.navbarDropTarget=M.hasAttribute("data-navbar-drop")?"zone":W<R.top+R.height/2?"before":"after"},Q=()=>{n.querySelector("[data-navbar-dragging]")?.removeAttribute("data-navbar-dragging"),V(null,0),w=void 0};c.addEventListener("abort",Q,{once:!0}),n.addEventListener("dragstart",A=>{!m||!(A.target instanceof HTMLElement)||(w=A.target.closest("[data-navbar-order-item]")??void 0,w&&(A.dataTransfer?.setData("text/plain",F(w)),w.dataset.navbarDragging="mouse"))},{signal:c}),n.addEventListener("dragend",Q,{signal:c}),n.addEventListener("dragover",A=>{w&&A.target instanceof Element&&A.target.closest("[data-navbar-order-item], [data-navbar-drop]")&&(A.preventDefault(),V(A.target,A.clientY))},{signal:c});let j=(A,W,K)=>{let R=W.closest("[data-navbar-drop]"),z=W.closest("[data-navbar-order-item]");if(R&&n.contains(R)){let _=A.querySelector("[data-navbar-placement]");return _?(_.value=R.dataset.navbarDrop??"auto",_.dispatchEvent(new Event("change")),!0):!1}if(!z||z===A||!y.includes(z))return!1;y.splice(y.indexOf(A),1);let k=z.getBoundingClientRect();return y.splice(y.indexOf(z)+ +(K>k.top+k.height/2),0,A),f(),!0};n.addEventListener("drop",A=>{!w||!(A.target instanceof Element)||(j(w,A.target,A.clientY)&&A.preventDefault(),Q())},{signal:c});for(let A of E){let W=A.querySelector("[data-navbar-placement]");W&&(W.value=k2(u,F(A)));let K;A.addEventListener("pointerdown",k=>{!m||k.pointerType!=="touch"||!k.isPrimary||!(k.target instanceof Element)||!k.target.closest('[draggable="true"]')||(K={id:k.pointerId,x:k.clientX,y:k.clientY},A.setPointerCapture(k.pointerId))},{signal:c});let R=A.querySelector("[data-navbar-drag-label]"),z=()=>{K=void 0,R?.style.removeProperty("translate"),Q()};A.addEventListener("pointermove",k=>{if(!K||K.id!==k.pointerId)return;let _=k.clientX-K.x,p=k.clientY-K.y;!A.hasAttribute("data-navbar-dragging")&&Math.hypot(_,p)<8||(A.dataset.navbarDragging="touch",R&&(R.style.translate=`${_}px ${p}px`),V(document.elementFromPoint(k.clientX,k.clientY),k.clientY))},{signal:c}),A.addEventListener("pointerup",k=>{if(!K||K.id!==k.pointerId)return;let _=k.clientX-K.x,p=k.clientY-K.y;if(z(),Math.abs(p)>=30&&Math.abs(p)>Math.abs(_)){let S=document.elementFromPoint(k.clientX,k.clientY);S&&j(A,S,k.clientY);return}!W?.querySelector('option[value="more"]')||Math.abs(_)<40||Math.abs(_)<1.5*Math.abs(p)||(W.value=_<0?"more":"bar",W.dispatchEvent(new Event("change")),H.textContent=_<0?"Moved to More.":"Moved to the bar.")},{signal:c}),A.addEventListener("pointercancel",z,{signal:c})}f(),n.addEventListener("click",A=>{if(!m||!(A.target instanceof Element))return;let W=A.target.closest("[data-navbar-move]"),K=W?.closest("[data-navbar-order-item]");if(W&&K){let R=y.indexOf(K),z=R+Number(W.dataset.navbarMove);if(R<0||z<0||z>=y.length)return;[y[R],y[z]]=[y[z],y[R]],H.textContent=`${K.querySelector("span")?.textContent} moved to position ${z+1}.`}else if(A.target.closest("[data-navbar-order-reset]")){y=[...E];for(let R of E){let z=R.querySelector("[data-navbar-placement]");z&&(z.value="auto")}H.textContent="Default order restored."}else return;f(),K&&(W?.disabled?K.querySelector("button:not(:disabled)"):W)?.focus()},{signal:c})}}function a2(c){let e=s0();for(let l of c.querySelectorAll("[data-phone-cap]"))e7.matches&&!e?l.dataset.navbarMaxVisible=l.dataset.phoneCap:delete l.dataset.navbarMaxVisible}e7.addEventListener("change",()=>{let c=I3();t7(c),c2();for(let[e,l]of E1)a2(e),l.sync()});var E3={magnify:!1,animations:{reflow:!0,popovers:!0,tap:!0,badges:!0},lens:{pressScale:[1.04,1.04],dragScale:[1.08,1.08]},contrast:{halo:!1,glow:!1},refractionSources:!1};function N3(c){for(let[e,l]of E1)e.isConnected||(l.destroy(),E1.delete(e));for(let e of c.querySelectorAll("[data-catalog-navbar]")){if(E1.has(e))continue;B2.set(e,e.cloneNode(!0)),j3(e);let l;if(e.hasAttribute("data-settings-nav"))l=L2(e,{layout:"row",...E3});else if(e.hasAttribute("data-filter-strip"))l=L2(e,{layout:"row",...E3,scrollCompact:D3(),overflow:{maxVisible:{0:4,900:9},moreLabel:!1}}),e.hidden=t2();else{let h=e.hasAttribute("data-navbar-rows"),o=e.hasAttribute("data-library-nav"),m=h&&t2();a2(e),l=L2(e,{layout:h?"rows":"row",...h?{maxRows:2}:{},...E3,scrollCompact:D3(),overflow:s0()?!1:{},itemSwipe:{indicator:!0},onItemSwipe:(r,n)=>{r.hasAttribute("data-scroll-jump")&&(a7=performance.now(),n==="up"||n==="down"?A2(n==="down"):s0()?A2(!1):P3())},onAction:r=>{r.hasAttribute("data-scroll-jump")&&(s0()||scrollY>=innerHeight*.5?A2(!1):P3())},...h&&e.hasAttribute("data-navbar-collapsible")?{collapsible:{rows:[1],initial:m?"collapsed":"open",toggle:!1,anchor:"[data-scroll-jump]"},onCollapse:r=>{Z1("catalog-bars",r?"collapsed":"open","open"),R3(r)}}:{}})}E1.set(e,l),Q6(l)}V2(!0)}if(U1){let c=0;new ResizeObserver(()=>{let e=U1.offsetHeight;if(e<=0)return;(!U1.querySelector(".lg-navbar--compact, .lg-navbar--compacting")||c===0)&&(c=e,document.documentElement.style.setProperty("--catalog-navigation-space",`${e+20}px`))}).observe(U1)}var R6=!1;function dt(c){let e=document.querySelector("[data-scroll-jump]");if(!e||R6||!matchMedia("(any-pointer: coarse)").matches)return;let l,h,o=()=>{window.clearTimeout(m),window.clearTimeout(h),l?.remove()},m=window.setTimeout(()=>{let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||document.hidden)return;R6=!0;let n=["Swipe up to jump to the top.","Swipe down to jump to the bottom."];s0()||n.push("Swipe sideways to show or hide the extra row."),l=document.createElement("p"),l.className="catalog-swipe-tip",l.setAttribute("role","tooltip"),l.textContent=n[Math.floor(Math.random()*n.length)],document.body.append(l);let u=l.offsetWidth,d=l.offsetHeight;l.style.left=`${Math.max(12,Math.min(r.right-u,innerWidth-u-12))}px`,l.style.top=`${r.top>d+12?r.top-d-8:r.bottom+8}px`,h=window.setTimeout(o,3200)},2e3+Math.random()*2500);e.addEventListener("pointerdown",o,{once:!0,signal:c}),c.addEventListener("abort",o,{once:!0})}var Z2,T3;function F2(){Z2?.();let c=new AbortController;Z2=()=>c.abort();let e=document.querySelector("[data-surprise-notice]");if(e){let w=new URL(location.href);w.searchParams.delete("surprise"),history.replaceState(history.state,"",w);let M=e.querySelector("[data-dismiss-surprise]"),V=!1,Q=()=>{if(V)return;if(V=!0,A0()){e.remove();return}e.animate([{transform:"translate(-50%, 0)",opacity:1},{transform:"translate(-50%, 1.4rem)",opacity:0}],{duration:200,easing:"ease-in",fill:"forwards"}).finished.then(()=>e.remove(),()=>e.remove())};M&&(M.hidden=!1,M.addEventListener("click",Q,{signal:c.signal}));let j=window.setTimeout(()=>{e.matches(":focus-within")||Q()},9e3);c.signal.addEventListener("abort",()=>window.clearTimeout(j),{once:!0})}m0(),N3(document),dt(c.signal),pt(c.signal),c2(),c7(),lt(),ht();let l=document.getElementById("catalog-filters"),h=document.getElementById("open-catalog-filters"),o=document.getElementById("close-catalog-filters"),m=document.querySelector("[data-catalog-controls]");if(l&&h instanceof HTMLButtonElement&&o instanceof HTMLButtonElement&&m){let w=()=>l.style.setProperty("--filters-top",`${Math.round(m.getBoundingClientRect().bottom)}px`),M=[h,...document.querySelectorAll("[data-open-filters]")],V=()=>{for(let S of M)S.setAttribute("aria-expanded",String(!l.hidden))},Q=[],j=h,A=document.documentElement,W=0,K=S=>{j=S;for(let D=l;D.parentElement&&D!==document.body;D=D.parentElement)for(let I of D.parentElement.children)!(I instanceof HTMLElement)||I===D||I.inert||I.matches(".filter-backdrop, script")||(I.inert=!0,Q.push(I));W=window.scrollY,A.style.setProperty("--catalog-filters-scroll-top",`-${W}px`),A.setAttribute("data-catalog-filters-open",""),w(),l.hidden=!1,V();let N=l.querySelector("#catalog-filter-title");N&&(N.tabIndex=-1,N.focus({preventScroll:!0}))},R=(S=!0)=>{if(!l.hidden){l.hidden=!0,A.removeAttribute("data-catalog-filters-open"),A.style.removeProperty("--catalog-filters-scroll-top"),window.scrollTo({top:W,behavior:"instant"}),V();for(let N of Q.splice(0))N.inert=!1;S&&j.focus({preventScroll:!0})}};T3=()=>R(!1),c.signal.addEventListener("abort",()=>{R(!1),T3=void 0},{once:!0});let z=S=>l.hidden?K(S):R();l.hidden=!0,V();let k=-1/0;I6(h,S=>{S!==-1||!l.hidden||(k=performance.now(),K(h))},{signal:c.signal});let _=l.querySelector("[data-filter-swipe-handle]");_&&I6(_,S=>{S===1&&R()},{signal:c.signal}),h.addEventListener("click",S=>{(S.detail===0||performance.now()-k>400)&&z(h)},{signal:c.signal});for(let S of M.slice(1))S.addEventListener("click",()=>z(S),{signal:c.signal});o.addEventListener("click",()=>R(),{signal:c.signal}),document.addEventListener("keydown",S=>{if(!l.hidden){if(S.key==="Escape")S.preventDefault(),R();else if(S.key==="Tab"){let N=[...l.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), summary')].filter(h1=>h1.getClientRects().length&&(!(h1 instanceof HTMLInputElement)||h1.type!=="radio"||h1.checked)),D=N[0],I=N.at(-1),t1=document.activeElement;D&&I&&(S.shiftKey&&(t1===D||!(t1 instanceof HTMLElement&&N.includes(t1)))||!S.shiftKey&&t1===I)&&(S.preventDefault(),(S.shiftKey?I:D).focus())}}},{signal:c.signal}),document.addEventListener("pointerdown",S=>{l.hidden||!(S.target instanceof Element)||S.target.closest("#catalog-filters, #open-catalog-filters, [data-open-filters]")||R()},{signal:c.signal});let p=()=>{l.hidden||requestAnimationFrame(w)};addEventListener("scroll",p,{passive:!0,signal:c.signal}),addEventListener("resize",p,{signal:c.signal}),new ResizeObserver(p).observe(m)}let r=document.querySelector("[data-catalog-controls]");if(r){let w=()=>{r.hasAttribute("data-compact")||(r.style.minHeight="",r.style.minHeight=`${Math.ceil(r.getBoundingClientRect().height)}px`)};w();let M=r.querySelector("[data-filter-count]"),V=r.querySelectorAll(".catalog-controls__chips > .glass--chip:not([data-open-filters])").length;M&&(M.textContent=String(V),M.hidden=V===0,document.getElementById("open-catalog-filters")?.setAttribute("aria-label",V?`Filters, ${V} active`:"Filters"));let Q=r.querySelector(".catalog-controls__chips"),j=new ResizeObserver(w);Q&&j.observe(Q),c.signal.addEventListener("abort",()=>j.disconnect());let A=()=>[...r.querySelectorAll(".catalog-controls__row, .catalog-search, #open-catalog-filters, .catalog-controls__chips")],W=(I,t1)=>{let h1=A0()?void 0:new Map(A().map(m1=>[m1,m1.getBoundingClientRect()]));if(I(),!h1)return;let y1={duration:380,easing:"cubic-bezier(.22, 1, .36, 1)"};for(let[m1,A1]of h1){let x=m1.getBoundingClientRect();if(m1.classList.contains("catalog-controls__chips")){x.width&&m1.animate([{opacity:0,transform:`translateY(${t1?-6:6}px)`},{opacity:1,transform:"none"}],y1);continue}A1.width&&x.width&&Math.abs(A1.width-x.width)>1&&m1.animate([{width:`${A1.width}px`,flexBasis:`${A1.width}px`,flexGrow:0,flexShrink:0,minWidth:0},{width:`${x.width}px`,flexBasis:`${x.width}px`,flexGrow:0,flexShrink:0,minWidth:0}],y1)}if(t1)for(let m1 of r.querySelectorAll(".catalog-search input, .catalog-search .glass--primary, .glass__label"))m1.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:"ease-out",fill:"backwards"})},K=I=>{I!==r.hasAttribute("data-compact")&&W(()=>{r.toggleAttribute("data-compact",I),I||r.removeAttribute("data-search-open")},!I)},R=I=>{I!==r.hasAttribute("data-search-open")&&W(()=>r.toggleAttribute("data-search-open",I),I)},z=r.querySelector(".catalog-search"),k=z?.querySelector('input[type="search"]'),_=!1,p=()=>{let I=getComputedStyle(r);if(I.position!=="sticky")return!1;let t1=parseFloat(I.top)||0;return r.getBoundingClientRect().top<=t1+1},S=()=>{if(k&&document.activeElement===k||document.documentElement.hasAttribute("data-catalog-filters-open"))return;let I=_&&p();I&&w(),K(I)},N=Z3({threshold:24},I=>{_=I,S()}),D=0;addEventListener("scroll",()=>{D||(D=requestAnimationFrame(()=>{D=0,r.hasAttribute("data-compact")!==(_&&p())&&S()}))},{passive:!0,signal:c.signal}),c.signal.addEventListener("abort",N),z?.addEventListener("click",()=>{!r.hasAttribute("data-compact")||r.hasAttribute("data-search-open")||(R(!0),k?.focus({preventScroll:!0}))},{signal:c.signal}),k?.addEventListener("blur",()=>{k.value||R(!1),requestAnimationFrame(S)},{signal:c.signal})}let n=document.querySelector("#catalog-search-input"),u=document.getElementById("catalog-suggestions");if(n&&u){let w=new URL(location.href);w.searchParams.set("autocomplete","1");let M,V,Q,j=[],A=-1;n.setAttribute("role","combobox"),n.setAttribute("aria-autocomplete","list"),n.setAttribute("aria-controls",u.id),n.setAttribute("aria-expanded","false");let W=()=>{u.hidden=!0,A=-1,n.setAttribute("aria-expanded","false"),n.removeAttribute("aria-activedescendant")},K=N=>{A=(N+j.length)%j.length,j.forEach((I,t1)=>I.parentElement?.setAttribute("aria-selected",String(t1===A)));let D=j[A].parentElement;D&&(n.setAttribute("aria-activedescendant",D.id),D.scrollIntoView({block:"nearest"}))},R=N=>{if(!N.length)return W();u.replaceChildren(),j=N.map((D,I)=>{let t1=document.createElement("li");t1.id=`catalog-option-${I}`,t1.setAttribute("role","option"),t1.setAttribute("aria-selected","false");let h1=document.createElement("a");h1.href=D.href,h1.className="button",h1.tabIndex=-1;let y1=document.createElement("span");y1.className="suggestion-avatar",y1.setAttribute("aria-hidden","true");let m1=document.createElement("span");if(m1.dataset.icon="github",y1.append(m1),D.avatar&&document.documentElement.dataset.cardAvatar!=="off"){let G=document.createElement("img");G.alt="",G.decoding="async",G.referrerPolicy="no-referrer",G.addEventListener("error",()=>G.remove(),{once:!0}),G.src=D.avatar,y1.append(G)}let A1=document.createElement("span");A1.className="suggestion-text";let x=document.createElement("span");x.className="suggestion-heading";let P=document.createElement("strong");if(P.textContent=D.name,x.append(P),D.lang){let G=document.createElement("span");G.className="language-pill suggestion-language",G.textContent=D.lang;let l1=S3(D.lang);l1&&G.style.setProperty("--language-color",l1),x.append(G)}for(let[G,l1]of[["fork","Fork"],["addon","Add-on"]]){if(!D[G])continue;let a1=document.createElement("span");a1.className=`kind-badge kind-badge--${G}`,a1.textContent=l1,x.append(a1)}let T=document.createElement("small");return T.textContent=D.repo,A1.append(x,T),h1.append(y1,A1),t1.append(h1),u.append(t1),h1}),A=-1,m0(u),u.hidden=!1,n.setAttribute("aria-expanded","true"),n.removeAttribute("aria-activedescendant")},z=()=>{clearTimeout(Q),Q=void 0,V?.abort(),V=void 0},k=async N=>{Q=void 0;let D=new AbortController;V=D,w.searchParams.set("q",N);try{let I=await fetch(w,{signal:D.signal});if(!I.ok)return;let t1=await I.json();if(D.signal.aborted)return;M={query:N,matches:t1},R(t1)}catch{}finally{V===D&&(V=void 0)}},_=(N=0)=>{z(),W();let D=n.value.trim();if(!(D.length<2)){if(M?.query===D){R(M.matches);return}N?Q=window.setTimeout(()=>{k(D)},N):k(D)}},p=()=>{z(),W()},S={signal:c.signal};c.signal.addEventListener("abort",z,{once:!0}),n.addEventListener("input",N=>{N instanceof InputEvent&&N.isComposing?p():_(90)},S),n.addEventListener("focus",()=>_(),S),n.addEventListener("blur",p,S),u.addEventListener("mousedown",N=>N.preventDefault(),S),n.addEventListener("keydown",N=>{if(N.key==="Escape"&&(!u.hidden||Q!==void 0||V))N.preventDefault(),p();else if(N.key==="ArrowDown"||N.key==="ArrowUp"){if(u.hidden&&Q===void 0&&!V&&_(),u.hidden||!j.length)return;N.preventDefault(),K(N.key==="ArrowDown"?A+1:A<0?j.length-1:A-1)}else N.key==="Enter"&&!u.hidden&&A>=0&&(N.preventDefault(),j[A].click(),W())},S),u.addEventListener("click",p,S)}for(let w of document.querySelectorAll("input[data-health-setting], input[data-card-setting]")){let M=w.dataset.healthSetting?`health-${w.dataset.healthSetting}`:`card-${w.dataset.cardSetting}`,V=`catalog-${M}`,Q=`data-${M}`,j=w.dataset.healthDefault??w.dataset.cardDefault??"on";try{w.checked=(localStorage.getItem(V)??j)==="on"}catch{}w.addEventListener("change",()=>{let A=w.checked?"on":"off";Z1(V,A,j),A===j?document.documentElement.removeAttribute(Q):document.documentElement.setAttribute(Q,A),M==="card-banner"&&C()},{signal:c.signal})}let d=document.documentElement,H=document.querySelector("[data-news-teaser-toggle]");if(H){let w=()=>{let M=d.dataset.newsTeaser==="collapsed";H.setAttribute("aria-expanded",String(!M));let V=M?"Expand recent releases":"Collapse recent releases";H.setAttribute("aria-label",V),H.title=V};w(),H.addEventListener("click",()=>{let V=d.dataset.newsTeaser==="collapsed"?"on":"collapsed";Z1("catalog-news-teaser",V,"on"),V==="collapsed"?d.dataset.newsTeaser="collapsed":delete d.dataset.newsTeaser,w()},{signal:c.signal})}let E=document.querySelector("[data-news-teaser-hide]");E&&E.addEventListener("click",()=>{Z1("catalog-news-teaser","off","on"),d.dataset.newsTeaser="off"},{signal:c.signal});let F=document.querySelector("#catalog-news-teaser-show");if(F){try{F.checked=localStorage.getItem("catalog-news-teaser")!=="off"}catch{}F.addEventListener("change",()=>{F.checked?(Z1("catalog-news-teaser","on","on"),delete d.dataset.newsTeaser):(Z1("catalog-news-teaser","off","on"),d.dataset.newsTeaser="off")},{signal:c.signal})}let y=document.querySelector("#catalog-health-score-style");y&&(y.value=d.dataset.healthScoreStyle==="minimal"?"minimal":"round",y.addEventListener("change",()=>{let w=y.value;Z1("catalog-health-score-style",w,"round"),w==="minimal"?d.dataset.healthScoreStyle=w:delete d.dataset.healthScoreStyle},{signal:c.signal}));let f=document.querySelector("#catalog-banner-size");f&&(f.value=d.dataset.bannerSize??"medium",f.addEventListener("change",()=>{let w=f.value;Z1("catalog-banner-size",w,"medium"),w==="medium"?delete d.dataset.bannerSize:d.dataset.bannerSize=w},{signal:c.signal}));let C=()=>{if(d.dataset.cardBanner!=="off")for(let w of document.querySelectorAll("template[data-card-banner]")){let M=w.content.querySelector("img")?.cloneNode();M instanceof HTMLImageElement&&(M.addEventListener("error",()=>M.remove(),{once:!0}),w.replaceWith(M))}};C();for(let w of document.querySelectorAll(".repo-avatar")){let M=()=>{w.hidden=!0,w.parentElement?.classList.remove("has-avatar")};w.addEventListener("error",M,{once:!0}),w.complete&&!w.naturalWidth&&M()}}var s7=c=>c.dataset.catalogDestination??c.getAttribute("aria-label")??void 0;function G6(c,e,l=!1){if(!U1)return;let h=U1.querySelector(c),o=e.querySelector(`.catalog-floating-navigation ${c}`),m=h?E1.get(h):void 0;if(h&&o&&m&&h.hasAttribute("data-navbar-rows")===o.hasAttribute("data-navbar-rows")&&h.hasAttribute("data-library-nav")===o.hasAttribute("data-library-nav")&&h.hasAttribute("data-navbar-collapsible")===o.hasAttribute("data-navbar-collapsible")){m0(o),B2.set(h,o.cloneNode(!0)),j3(o),a2(o),Y3(o);let n=o.querySelector("[data-scroll-top]");n&&(n.hidden=!q3),m.update(o,{key:s7});return}h&&(m?.destroy(),E1.delete(h),h.remove()),o&&(l?U1.prepend(o):U1.append(o),m0(o),N3(U1))}function j6(c){G6("[data-filter-strip]",c,!0),G6("[data-catalog-navbar]:not([data-filter-strip])",c),R3(t2())}var V0,N6,O6=new Map,$0=(document.body.dataset.catalogBase||"/discord/libraries").replace(/\/+$/,""),zt=c=>{let e=c.replace(/\/+$/,"")||"/";return e!==$0&&!e.startsWith(`${$0}/`)?!1:!e.startsWith(`${$0}/assets/`)&&e!==`${$0}/summary.json`};function l7(c){return new DOMParser().parseFromString(c,"text/html")}async function bt(c){let e=[...c.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')].map(r=>r.getAttribute("href")).filter(r=>!!r),l=new Set(e),h=[...document.head.querySelectorAll('link[rel="stylesheet"][data-page-style]')],o=new Set(h.map(r=>r.getAttribute("href")??"")),m=[];for(let r of e){if(o.has(r))continue;let n=document.createElement("link");n.rel="stylesheet",n.href=r,n.setAttribute("data-page-style",""),m.push(new Promise(u=>{n.addEventListener("load",()=>u(),{once:!0}),n.addEventListener("error",()=>u(),{once:!0})})),document.head.append(n)}return m.length&&await Promise.all(m),()=>{for(let r of h){let n=r.getAttribute("href")??"";l.has(n)||r.remove()}}}var wt=["overview","health","features","community","issues","packages","addons","forks","edit","manage"],W6=c=>{let e=(c.dataset.detailContent??"").split("-").pop()??"";return wt.indexOf(["pulls","commits","stars","changes"].includes(e)?"issues":e)};function Mt(c,e){let l=W6(c),h=W6(e);A0()||(e.style.setProperty("--tab-shift",l<0||h<0||l===h?"0px":h>l?"18px":"-18px"),e.classList.add("catalog-tab-in"),e.addEventListener("animationend",()=>e.classList.remove("catalog-tab-in"),{once:!0})),c.replaceWith(e),F2()}function h7(c){let e=c.querySelector("[data-detail-content]")?.dataset.detailContent?.split("-").pop(),l=["issues","pulls","commits","stars","changes"];try{let h="catalog-activity-tab";e&&l.includes(e)&&localStorage.setItem(h,e);let o=localStorage.getItem(h);if(!o||!l.includes(o))return;for(let m of c.querySelectorAll('[data-catalog-destination="issues-and-pulls"]')){let r=new URL(m.getAttribute("href")??"",location.href),n=r.pathname.match(/^(.*\/library\/\d+)(?:\/[^/]+)?$/);n?r.pathname=`${n[1]}/${o}`:r.searchParams.set("tab",o),m.setAttribute("href",r.pathname+r.search+r.hash)}}catch{}}function i7(c){let e=document.querySelector("main"),l=c.querySelector("main");if(!e||!l)return!1;h7(c);let h=e.querySelector("[data-detail-content]"),o=l.querySelector("[data-detail-content]"),m=!!(h&&o&&h.dataset.detailContent===o.dataset.detailContent),r=e.querySelector(".library-page[data-library]"),n=l.querySelector(".library-page[data-library]");if(!m&&h&&o&&r&&n&&r.dataset.library===n.dataset.library)return Mt(h,o),document.title=c.title,j6(c),V2(!0),!0;if(m&&h&&o){B3()||o.classList.add("catalog-swapped"),h.replaceWith(o),e.querySelector("[data-scan-status]")?.remove();let u=l.querySelector("[data-scan-status]");u&&o.before(u),m0(o),c7(o),N3(o),o.dataset.detailContent?.startsWith("settings")&&F2()}else Z2?.(),Z2=void 0,B3()||l.classList.add("catalog-swapped"),e.replaceWith(l),F2();return document.title=c.title,document.body.toggleAttribute("data-catalog-busy",c.body.hasAttribute("data-catalog-busy")),j6(c),c2(),V2(!0),m}function O3(){clearTimeout(N6),document.body.hasAttribute("data-catalog-busy")&&(N6=window.setTimeout(ft,2500))}async function ft(){let c=location.href;try{let e=await fetch(c,{cache:"no-store",headers:{"X-Catalog-Background":"scan-poll"}});if(e.ok&&location.href===c&&!V0){let l=l7(await e.text());!l.body.hasAttribute("data-catalog-busy")&&location.href===c&&!V0&&i7(l)}}catch{}finally{O3()}}function Ct(c){let e=c?document.getElementById(decodeURIComponent(c.slice(1))):null;if(!e)return!1;let l=e.closest("details");return l&&(l.open=!0),e.scrollIntoView(),!0}async function W3(c,e,l){T3?.(),V0?.abort();let h=new AbortController;V0=h;let o=document.querySelector("main");o?.setAttribute("aria-busy","true");try{let m=await fetch(c,{method:l?"POST":"GET",body:l,signal:h.signal,cache:"no-store"});if(!m.ok)throw new Error("Catalog request failed.");let r=l7(await m.text());if(h.signal.aborted)return;if(!r.querySelector("main")||!r.querySelector(".catalog-floating-navigation"))throw new Error("Catalog response was incomplete.");let n=await bt(r);if(h.signal.aborted)return;let u=y=>(new URL(y).pathname.replace(/\/+$/,"")||"/")===$0,d=ut()&&u(location.href)&&u(c.href)?scrollY:null;if(e==="push"){O6.set(location.href,scrollY);let y=new URL(m.url);y.hash=c.hash,y.href!==location.href&&history.pushState({catalogVisit:!0},"",y)}let H=()=>{let y=i7(r);if(n(),e==="pop")scrollTo(0,O6.get(location.href)??0);else if(!Ct(location.hash)&&!l)if(d!==null)scrollTo(0,d);else if(y){let f=document.querySelector("[data-detail-content]");f&&f.getBoundingClientRect().top<0&&f.scrollIntoView({block:"start"})}else{scrollTo(0,0);let f=document.querySelector("main h1");f?.setAttribute("tabindex","-1"),f?.focus({preventScroll:!0})}},E=document.querySelector(".library-page[data-library]")?.dataset.library,F=E!==void 0&&E===r.querySelector(".library-page[data-library]")?.dataset.library;if(delete document.documentElement.dataset.navDirection,F)H();else{let y=U1?.querySelector(".site-navbar"),f=y&&q6(B2.get(y)??y),C=r.querySelector(".catalog-floating-navigation .site-navbar"),w=C&&q6(C);f&&w&&f[0]===w[0]&&f[1]!==w[1]&&(document.documentElement.dataset.navDirection=w[1]>f[1]?"forward":"back"),await K6(H)}}catch{if(!h.signal.aborted)if(!l)location.assign(c);else{let m=document.createElement("p");m.className="status",m.setAttribute("role","alert"),m.textContent="Could not start the GitHub refresh. Try again in a moment.",o?.prepend(m)}}finally{V0===h&&(V0=void 0,o?.removeAttribute("aria-busy"),O3())}}document.addEventListener("click",c=>{let e=c.target instanceof Element?c.target:null;if(!e)return;let l=e.closest("[data-widget-embed]");if(l){let m=l.dataset.widgetEmbed,r=l.closest(".support-widget-box")?.querySelector("[data-widget-frame]");if(m&&r){let n=document.documentElement.dataset.theme==="dark"||!document.documentElement.dataset.theme&&Y6.matches,u=document.createElement("iframe");u.src=`https://discord.com/widget?id=${encodeURIComponent(m)}&theme=${n?"dark":"light"}`,u.title="Discord server widget",u.width="100%",u.height="420",u.setAttribute("allowtransparency","true"),u.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"),r.replaceChildren(u),r.hidden=!1,l.remove()}return}let h=e.closest("[data-dialog-open]");if(h){let m=h.dataset.dialogOpen,r=m?document.getElementById(m):null;r instanceof HTMLDialogElement&&r.showModal();return}let o=e.closest("[data-dialog-close]");if(o){let m=o.closest("dialog");m instanceof HTMLDialogElement&&m.close();return}e instanceof HTMLDialogElement&&e.classList.contains("feature-dialog")&&e.close()});document.addEventListener("click",c=>{if(c.defaultPrevented||c.button!==0||c.metaKey||c.ctrlKey||c.altKey||c.shiftKey)return;let e=c.target instanceof Element?c.target.closest("a[href]"):null;if(!e||e.target||e.hasAttribute("download"))return;let l=new URL(e.href);l.origin!==location.origin||!zt(l.pathname)||l.pathname===location.pathname&&l.search===location.search&&l.hash||(c.preventDefault(),l.href!==location.href&&W3(l,"push"))});document.addEventListener("submit",c=>{let e=c.target;if(!(e instanceof HTMLFormElement))return;let l=c.submitter instanceof HTMLButtonElement?c.submitter.value:"",h=e.method==="post"&&["discover","refresh-all","refresh"].includes(l);if(e.id!=="catalog-query"&&!h||(c.preventDefault(),h&&(V0||document.body.hasAttribute("data-catalog-busy"))))return;let o=new URLSearchParams;for(let[r,n]of new FormData(e,c.submitter))typeof n=="string"&&o.append(r,n);let m=new URL(e.getAttribute("action")||location.href,location.href);h||(m.search=o.toString()),W3(m,"push",h?o:void 0)});window.addEventListener("popstate",()=>{W3(new URL(location.href),"pop")});h7(document);F2();O3();function xt(c,e){let l=c.getBoundingClientRect(),h=e.offsetWidth,o=Math.min(Math.max(8,l.left+l.width/2-h/2),innerWidth-h-8),m=l.bottom+12+e.offsetHeight<=innerHeight;e.style.left=`${o}px`,e.style.top=`${m?l.bottom+12:Math.max(8,l.top-12-e.offsetHeight)}px`,e.style.setProperty("--peek-arrow-x",`${Math.min(Math.max(16,l.left+l.width/2-o),h-16)}px`),e.dataset.side=m?"below":"above"}function K3(c){for(let e of document.querySelectorAll(".health-peek:popover-open"))c instanceof Node&&(e.contains(c)||document.querySelector(`[popovertarget="${e.id}"]`)?.contains(c))||e.hidePopover()}document.addEventListener("pointerdown",c=>K3(c.target),!0);addEventListener("scroll",()=>K3(),{passive:!0,capture:!0});addEventListener("resize",()=>K3());document.addEventListener("toggle",c=>{let e=c.target;if(!(e instanceof HTMLElement)||!e.classList.contains("health-peek")||!e.matches(":popover-open"))return;let l=document.querySelector(`[popovertarget="${e.id}"]`);l&&xt(l,e)},!0);var o7=matchMedia("(hover: hover) and (pointer: fine)"),S2=0;document.addEventListener("pointerover",c=>{if(!o7.matches)return;let e=c.target.closest("[data-health-peek]");e&&(clearTimeout(S2),S2=window.setTimeout(()=>{let l=document.getElementById(e.getAttribute("popovertarget")??"");l&&!l.matches(":popover-open")&&l.showPopover()},250))});document.addEventListener("pointerout",c=>{if(!o7.matches)return;let e=c.target.closest("[data-health-peek], .health-peek"),l=c.relatedTarget?.closest("[data-health-peek], .health-peek");!e||l||(clearTimeout(S2),S2=window.setTimeout(()=>{for(let h of document.querySelectorAll(".health-peek:popover-open"))h.matches(":hover")||h.hidePopover()},200))});function Y3(c=document){let e=c.querySelector("[data-whats-new-tour]");if(!e||e.dataset.bound)return;e.dataset.bound="1";let l=e.dataset.latest??"",h=e.querySelector("[data-tour-slides]"),o=e.querySelector("[data-tour-count]"),m=e.querySelector('[data-tour-step="-1"]'),r=e.querySelector('[data-tour-step="1"]'),n=h.children.length,u=0,d=0,H=()=>Math.min(n-1,Math.max(0,Math.round(h.scrollLeft/Math.max(1,h.clientWidth)))),E=()=>{o.textContent=`${u+1} of ${n}`,m.disabled=u===0,r.textContent=u===n-1?r.dataset.doneLabel:r.dataset.nextLabel},F=()=>{Z1("catalog-whats-new-seen",l,""),e.hidden=!0,document.documentElement.removeAttribute("data-tour-showing")},y=M=>{let V=u+M;if(V>=n)return F();u=Math.max(0,V),E(),d=Date.now(),h.scrollTo({left:u*h.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},f=0;h.addEventListener("scroll",()=>{clearTimeout(f),f=window.setTimeout(()=>{Date.now()-d<700||(u=H(),e.querySelector("[data-tour-hint]")?.setAttribute("data-swiped",""),E())},120)},{passive:!0}),m.addEventListener("click",()=>y(-1)),r.addEventListener("click",()=>y(1));for(let M of e.querySelectorAll("[data-tour-close], [data-tour-done]"))M.addEventListener("click",F);e.addEventListener("keydown",M=>{M.key==="Escape"?F():M.key==="ArrowRight"?y(1):M.key==="ArrowLeft"&&y(-1)});let C=()=>{m0(e),e.hidden=!1,document.documentElement.setAttribute("data-tour-showing",""),u=0,h.scrollTo({left:0}),E(),r.focus({preventScroll:!0})};e.addEventListener("tour:open",C);let w=!1;try{w=localStorage.getItem("catalog-whats-new-seen")===l}catch{w=!0}e.hasAttribute("data-autoshow")&&!w&&C()}Y3();document.addEventListener("click",c=>{if(!c.target.closest("[data-tour-open]"))return;let e=document.querySelector("[data-whats-new-tour]");e&&(Y3(e.parentElement??document),e.dispatchEvent(new Event("tour:open")))});

function xo(a,o){let d=(typeof a.source=="function"?a.source:()=>a.source)()??window,c=Math.max(1,a.threshold??16),v=new AbortController,p=()=>{if(d instanceof HTMLElement)return Math.max(0,Math.min(d.scrollTop,d.scrollHeight-d.clientHeight));let x=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,x.scrollHeight-innerHeight))},g=!1,_=p(),w=0;return d.addEventListener("scroll",()=>{w||(w=requestAnimationFrame(()=>{w=0;let x=p();if(g){if(_=Math.max(_,x),_-x<c&&x>0)return;g=!1}else{if(_=Math.min(_,x),x-_<c)return;g=!0}_=x,o(g)}))},{passive:!0,signal:v.signal}),()=>{v.abort(),cancelAnimationFrame(w)}}var un=new WeakMap;function _o(){un=new WeakMap}function Mo(a){let o=un.get(a);if(o)return o;o=[];for(let l=a.parentElement;l&&l!==document.body;l=l.parentElement){let d=getComputedStyle(l);(d.overflowX!=="visible"||d.overflowY!=="visible")&&o.push(l)}return un.set(a,o),o}function ko(a,o){let l=a.getBoundingClientRect(),d=l.width*l.height,c=0,v=0,p=!1;if(!d)return{tone:"light",busy:!1};for(let g of o){if(a.contains(g))continue;let _=(g.getAttribute("data-navbar-backdrop")??"").split(/\s+/),w=g.getBoundingClientRect(),x=Math.max(w.left,l.left),q=Math.min(w.right,l.right),S=Math.max(w.top,l.top),T=Math.min(w.bottom,l.bottom);if(q<=x||T<=S)continue;for(let I of Mo(g)){if(I.contains(a))continue;let f=I.getBoundingClientRect();if(x=Math.max(x,f.left),q=Math.min(q,f.right),S=Math.max(S,f.top),T=Math.min(T,f.bottom),q<=x||T<=S)break}if(q<=x||T<=S)continue;let h=(q-x)*(T-S)/d;_.includes("dark")&&(c+=h),_.includes("light")&&(v+=h),_.includes("busy")&&h>.18&&(p=!0)}return{tone:c>=.5&&c>v?"dark":"light",busy:p}}function Ao(a,o,l){let d,c,v,p={tone:"light",busy:!1},g=null,_,w=0;function x(){let h=c?.adaptiveTint,I=typeof h=="object"?h.busy??34:34,f=h&&p.busy?Math.min(d??60,I):d;f!==g&&(g=f,a.classList.toggle("lg-navbar--custom-tint",f!==void 0),a.classList.toggle("lg-navbar--clear",f===100),l?.setTransparency(f),f===void 0?a.style.removeProperty("--lg-nav-tint"):a.style.setProperty("--lg-nav-tint",String(1-f/100)))}function q(){let h=c?.regions??"[data-navbar-backdrop]";return typeof h=="string"?document.querySelectorAll(h):h()}function S(){if(!c&&!v){a.hasAttribute("data-lg-navbar-backdrop")&&a.removeAttribute("data-lg-navbar-backdrop"),a.classList.remove("lg-navbar--busy"),p={tone:"light",busy:!1},x();return}let h=c?ko(a,q()):{tone:"light",busy:!1};p={tone:v?.tone??h.tone,busy:v?.busy??h.busy},a.getAttribute("data-lg-navbar-backdrop")!==p.tone&&a.setAttribute("data-lg-navbar-backdrop",p.tone),a.classList.toggle("lg-navbar--busy",p.busy),x()}function T(){w||(w=o.frame(()=>{w=0,S()}))}return{setTransparency(h){if(h!==void 0&&(!Number.isFinite(h)||h<0||h>100))throw new RangeError("Navbar transparency must be between 0 and 100.");d=h,x()},setContrast(h){if(c=h===!0?{}:h||void 0,a.classList.toggle("lg-navbar--no-halo",c?.halo===!1),a.classList.toggle("lg-navbar--no-glow",c?.glow===!1),_?.abort(),_=void 0,c){_=new AbortController;let I={passive:!0,capture:!0,signal:_.signal};addEventListener("scroll",T,I),addEventListener("resize",()=>{_o(),T()},I)}S()},setBackdrop(h){v=h&&(h.tone!==void 0||h.busy!==void 0)?{...h}:void 0,S()},update:S,destroy(){_?.abort()}}}var Eo=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,Gt=new Set,fr=!1;function Lo(a){Gt.add(a),!(fr||typeof document>"u")&&(fr=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let o of[...Gt])o()}))}function Ce(a,o,{response:l=.35,dampingRatio:d=1,precision:c=.1,onRest:v}={}){let p=(2*Math.PI/l)**2,g=4*Math.PI*d/l,_=a,w=0,x=a,q=0,S=0,T=()=>{cancelAnimationFrame(q),h()},h=()=>{Gt.delete(T),_=x,w=0,q=0,o(_),v?.(_)},I=f=>{let M=Math.min((f-S)/1e3,.1);S=f;let V=Math.max(4,Math.ceil(M*240));for(let Y=0;Y<V;Y++){let re=M/V;w+=(-p*(_-x)-g*w)*re,_+=w*re}if(Math.abs(w)<c*10&&Math.abs(_-x)<c){h();return}o(_),q=requestAnimationFrame(I)};return{to(f,M){if(x=f,Eo()){cancelAnimationFrame(q),h();return}M!==void 0&&(w=M),q||(S=performance.now(),q=requestAnimationFrame(I),Lo(T))},set(f){Gt.delete(T),cancelAnimationFrame(q),q=0,_=x=f,w=0,o(_)},stop(){Gt.delete(T),cancelAnimationFrame(q),q=0,w=0},get value(){return _},get target(){return x},get moving(){return q!==0}}}var So=.55;function ur(a,o,l=So){if(o<=0||a===0)return 0;let d=(1-1/(l*Math.abs(a)/o+1))*o;return a<0?-d:d}function pr(a,o,l,d){return a>l?l+ur(a-l,d):a<o?o-ur(o-a,d):a}var Co=0;function Po(a){let o=new Map;function l(c,v,p,g){if(!a()){g?.();return}let _=Ce(v,w=>{c.style.scale=String(Math.max(0,w))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{c.style.removeProperty("scale"),g?.()}});_.set(v),_.to(p)}function d(c,v){let p=o.get(c),g=v&&!("count"in v&&v.count<=0)?v:null;if(p&&(p.text.remove(),p.describedBy===null?c.removeAttribute("aria-describedby"):c.setAttribute("aria-describedby",p.describedBy),o.delete(c),!g)){let S=p.badge;l(S,1,0,()=>S.remove())}if(!g)return;let _=p?.badge??document.createElement("span"),w=_.textContent+(_.dataset.kind??"")+(_.dataset.tone??"");_.className="lg-navbar__badge",_.setAttribute("aria-hidden","true"),delete _.dataset.tone;let x=document.createElement("span");if(x.className="lg-navbar__sr",x.id=`lg-navbar-badge-${++Co}`,"count"in g){let S=g.max??99;_.dataset.kind="count",_.textContent=g.count>S?`${S}+`:String(g.count),x.textContent=g.label??`${g.count} new`}else"dot"in g?(_.dataset.kind="dot",_.textContent="",x.textContent=g.label??"New"):(_.dataset.kind="status",_.dataset.tone=g.status,_.textContent="",x.textContent=g.label);let q=c.getAttribute("aria-describedby");p||c.append(_),c.append(x),c.setAttribute("aria-describedby",[q,x.id].filter(Boolean).join(" ")),o.set(c,{badge:_,text:x,describedBy:q}),p?w!==_.textContent+(_.dataset.kind??"")+(_.dataset.tone??"")&&l(_,1.35,1):l(_,0,1)}return{entries:o,set:d,forget:c=>{o.delete(c)},destroy(){for(let[c,v]of o)v.badge.remove(),v.text.remove(),v.describedBy===null?c.removeAttribute("aria-describedby"):c.setAttribute("aria-describedby",v.describedBy);o.clear()}}}var yr=":scope > button, :scope > a[href]",pn="data-navbar-context",To="M5 12h.01M12 12h.01M19 12h.01",Ro="M12 5h.01M12 12h.01M12 19h.01",va=":scope > [data-navbar-section]",De=a=>[...a.querySelectorAll(yr)],sn=a=>a.hasAttribute("data-navbar-action"),ln=a=>!a.closest("[data-navbar-no-swipe]"),ge=a=>!a.hidden&&!(a instanceof HTMLButtonElement&&a.disabled)&&!a.closest("[inert]")&&a.getClientRects().length>0&&!(a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")),Ze=a=>{let o=Number(a.getAttribute("data-navbar-row"));return Number.isFinite(o)&&o>0?o:void 0},Be=a=>parseFloat(a)||0;function bn(a){let o="http://www.w3.org/2000/svg",l=document.createElementNS(o,"svg");for(let[c,v]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))l.setAttribute(c,v);l.setAttribute("data-navbar-icon","");let d=document.createElementNS(o,"path");return d.setAttribute("d",a),l.append(d),l}function br(a){if(a)return a===!0?{style:"menu"}:typeof a=="string"?{style:a}:a}function qo(a,o,l){let d;function c(p,g={}){d&&v(!1),l.closePopovers();let _=a.contains(document.activeElement),w=g.placement??"replace",x=w instanceof HTMLElement?w:void 0;if(x&&(!a.contains(x)||x===a))throw new Error("The placement must be a section or item of this navbar.");let q=x!==void 0&&!x.hasAttribute("data-navbar-section"),S=p.map(M=>({node:M,className:M.className,style:M.getAttribute("style")})),T;if(g.back){let M=g.back===!0?{}:g.back;T=document.createElement("button"),T.type="button",T.className="lg-navbar__back";for(let re of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])T.setAttribute(re,re==="data-navbar-overflow"?"never":"");let V=M.icon?M.icon.cloneNode(!0):bn("M15 5l-7 7 7 7");V.setAttribute("data-navbar-icon",""),V.setAttribute("aria-hidden","true");let Y=document.createElement("span");Y.setAttribute("data-navbar-label",""),Y.textContent=M.label??"Back",T.append(V,Y)}let h=[],I=T?[T,...p]:[...p];if(q)h.push(...I);else{let M;for(let V of I){if(V.hasAttribute("data-navbar-section")){M=void 0,h.push(V);continue}M||(M=document.createElement("div"),M.setAttribute("data-navbar-section",""),M.setAttribute("data-navbar-generated",""),h.push(M)),M.append(V)}}let f=g.look;for(let M of h)if(M.setAttribute(pn,""),g.className&&M.classList.add(...g.className.split(/\s+/).filter(Boolean)),!!f){for(let[V,Y]of Object.entries(o)){let re=f.colors?.[V];re&&M.style.setProperty(Y,re)}f.background!==void 0&&CSS.supports("background",f.background)&&M.style.setProperty("--lg-nav-background",f.background),f.transparency!==void 0&&M.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,f.transparency))/100))}if(d={inserted:h,restore:S,back:T,replace:w==="replace",hidden:x,onBack:g.onBack,current:l.items().find(M=>M.getAttribute("aria-current")==="page"),label:a.getAttribute("aria-label")},w==="replace")a.append(...h),a.classList.add("lg-navbar--context"),a.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),a.style.removeProperty("--_lg-rows-width");else if(w==="start"){let M=[...a.children].find(V=>V.matches("[data-navbar-section], button, a[href]"));for(let V of h)a.insertBefore(V,M??null)}else w==="end"?a.append(...h):x&&(x.after(...h),x.setAttribute("data-navbar-context-hidden",""));g.label&&a.setAttribute("aria-label",g.label),l.sync(),_&&(T??l.items().find(M=>h.some(V=>V.contains(M))&&ge(M)))?.focus({preventScroll:!0})}function v(p=!0){if(!d)return;let{inserted:g,restore:_,current:w,label:x,hidden:q,back:S}=d,T=g.some(h=>h.contains(document.activeElement));for(let h of g){for(let I of h.querySelectorAll('[aria-current="page"]'))I.removeAttribute("aria-current");h.getAttribute("aria-current")==="page"&&h.removeAttribute("aria-current"),h.remove()}S?.remove();for(let{node:h,className:I,style:f}of _)h.remove(),h.removeAttribute(pn),h.className=I,f===null?h.removeAttribute("style"):h.setAttribute("style",f);q?.removeAttribute("data-navbar-context-hidden"),d=void 0,a.classList.remove("lg-navbar--context"),x===null?a.removeAttribute("aria-label"):a.setAttribute("aria-label",x),w?.isConnected&&l.markCurrent(w),l.sync(),p&&T&&(w&&ge(w)?w:l.lastMore()??l.items().find(ge))?.focus({preventScroll:!0})}return{get state(){return d},show:c,hide:v}}var cn=new Map;function Bo(a,o,l,d,c,v){let p=o.group?cn.get(o.group)??new Set:void 0,g={itemAt:l,enabled:d,hooks:v};p&&o.group&&(o.swipe!==!1&&a.classList.add("lg-navbar--hover-group"),p.add(g),cn.set(o.group,p));function _(A,k){let D=l(A);if(D||!k||!p)return D;for(let E of p){if(E===g||!E.enabled())continue;let P=E.itemAt(A);if(P)return P}}let w=matchMedia("(prefers-reduced-motion: reduce)"),x,q,S,T,h,I,f=!1,M=0,V=0,Y;function re(A){let k=A&&p&&!l(A)?[...p].find(D=>D!==g&&D.enabled()&&D.itemAt(A)):void 0;Y&&Y!==k&&Y.hooks?.handoff(void 0),k&&k.hooks?.handoff(A),!!k!=!!Y&&v?.away(!!k),Y=k}function W(A){re(void 0),clearTimeout(h),T=void 0;let k=I;if(I=void 0,!!f&&(f=!1,A&&!o.keep)){for(let{scroller:D,x:E,y:P}of k??[])D.scrollTo({left:E,top:P,behavior:w.matches?"instant":"smooth"});o.onPreviewEnd?.()}}function le(A,k){if(o.onPreview){f=!0,o.onPreview(A);return}if(!(A instanceof HTMLAnchorElement))return;let D=new URL(A.href),E=new URL(location.href);if(!D.hash||D.origin!==E.origin||D.pathname!==E.pathname||D.search!==E.search)return;let P;try{P=decodeURIComponent(D.hash.slice(1))}catch{return}let oe=document.getElementById(P);if(oe){I??(I=[{scroller:window,x:scrollX,y:scrollY}]);for(let J=oe.parentElement;J&&J!==document.scrollingElement;J=J.parentElement)!I.some(({scroller:ee})=>ee===J)&&(J.scrollHeight>J.clientHeight||J.scrollWidth>J.clientWidth)&&I.push({scroller:J,x:J.scrollLeft,y:J.scrollTop});f=!0,oe.scrollIntoView({block:"start",behavior:k||w.matches?"instant":"smooth"})}}function he(A,k=!1){M=A.clientX,V=A.clientY;let D=d()?_(document.elementFromPoint(M,V),k):void 0;if(!D){W(!0);return}if(k&&re(D),T===D)return;clearTimeout(h),T=D;let E=Number.isFinite(o.delay)?Math.max(0,o.delay??0):0,P=()=>{d()&&_(document.elementFromPoint(M,V),k)===D&&le(D,k)};E?h=setTimeout(P,E):P()}let Q=A=>{A.pointerType!=="touch"&&!A.buttons&&he(A)};return a.addEventListener("pointerover",Q,{signal:c}),a.addEventListener("pointermove",Q,{signal:c}),a.addEventListener("pointerleave",()=>{!x&&!S&&W(!0)},{signal:c}),a.addEventListener("pointerdown",A=>{W(!1),o.swipe!==!1&&A.pointerType==="touch"&&A.isPrimary&&(q=A.pointerId),o.swipe!==!1&&A.pointerType!=="touch"&&A.isPrimary&&A.button===0&&A.target instanceof Element&&l(A.target)&&(x={id:A.pointerId,x:A.clientX,y:A.clientY})},{signal:c}),window.addEventListener("pointermove",A=>{x?.id===A.pointerId&&Math.hypot(x.x-A.clientX,x.y-A.clientY)>=8&&he(A,!0)},{signal:c,passive:!0}),window.addEventListener("pointerup",A=>{if(x?.id!==A.pointerId&&!(S&&q===A.pointerId))return;let k=document.elementFromPoint(A.clientX,A.clientY),D=l(k),E=d()?_(k,!0):void 0,P=x??S;x=void 0,E&&!D&&P&&Math.hypot(A.clientX-P.x,A.clientY-P.y)>=8?(S=void 0,A.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:A.pointerId})),E.click(),W(!1)):A.pointerType!=="touch"&&W(!D)},{capture:!0,signal:c}),window.addEventListener("pointercancel",A=>{x?.id===A.pointerId&&(x=void 0,W(!0))},{signal:c}),a.addEventListener("touchstart",A=>{if(o.swipe===!1||!d()||A.touches.length!==1||!(A.target instanceof Element)||!l(A.target))return;let k=A.touches[0];S={id:k.identifier,x:k.clientX,y:k.clientY}},{signal:c,passive:!0}),a.addEventListener("touchmove",A=>{let k=A.touches.length===1?A.touches[0]:void 0;S&&k?.identifier===S.id&&Math.hypot(k.clientX-S.x,k.clientY-S.y)>=8&&he(k,!0)},{signal:c,passive:!0}),a.addEventListener("touchend",A=>{if(!S)return;let k=[...A.changedTouches].find(J=>J.identifier===S?.id);if(!k)return;let D=S;S=void 0;let E=document.elementFromPoint(k.clientX,k.clientY),P=l(E),oe=d()?_(E,!0):void 0;oe&&!P&&Math.hypot(k.clientX-D.x,k.clientY-D.y)>=8?(q!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:q})),A.cancelable&&A.preventDefault(),oe.click(),W(!1)):W(!P),q=void 0},{signal:c}),a.addEventListener("touchcancel",()=>{S&&(S=void 0,W(!0))},{signal:c}),window.addEventListener("wheel",()=>W(!1),{signal:c,passive:!0}),a.addEventListener("click",()=>W(!1),{signal:c,capture:!0}),()=>{x=S=void 0,W(!1),p&&o.group&&(a.classList.remove("lg-navbar--hover-group"),p.delete(g),p.size||cn.delete(o.group))}}function Io(a,o,l,d,c){function v(w){let x=w.closest(".lg-popover");return[...(x??a).querySelectorAll("button, a[href]")].filter(S=>S.closest("[inert]")||S.hidden||!S.getClientRects().length||S instanceof HTMLButtonElement&&S.disabled?!1:!!x||!S.closest(".lg-popover"))}function p(w,x){let q=w.map(T=>({control:T,box:T.getBoundingClientRect()}));q.sort((T,h)=>T.box.top-h.box.top);let S=[];for(let T of q){let h=S.at(-1),I=T.box.top+T.box.height/2;h&&I<h[0].box.bottom?h.push(T):S.push([T])}return S.map(T=>T.sort((h,I)=>x?I.box.left-h.box.left:h.box.left-I.box.left).map(({control:h})=>h))}a.addEventListener("keydown",w=>{if(d.keyboardNavigation===!1||w.altKey||w.ctrlKey||w.metaKey||w.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(w.key))return;let x=w.target instanceof HTMLElement?w.target.closest("button, a[href]"):null;if(!x||!a.contains(x))return;let q=v(x);if(!q.includes(x))return;let S=getComputedStyle(a).direction==="rtl",h=!!x.closest(".lg-popover")||c.vertical(),I=h?[q]:p(q,S),f=I.flat(),M;if(w.key==="Home")M=f[0];else if(w.key==="End")M=f.at(-1);else if(h){let V=w.key==="ArrowDown"?1:w.key==="ArrowUp"?-1:0;if(!V)return;M=f[(f.indexOf(x)+V+f.length)%f.length]}else if(w.key==="ArrowLeft"||w.key==="ArrowRight"){let V=w.key==="ArrowRight"!==S;M=f[(f.indexOf(x)+(V?1:-1)+f.length)%f.length]}else{let V=I.findIndex(le=>le.includes(x)),Y=I[V+(w.key==="ArrowDown"?1:-1)];if(!Y)return;let re=x.getBoundingClientRect(),W=re.left+re.width/2;M=Y.reduce((le,he)=>{let Q=A=>{let k=A.getBoundingClientRect();return Math.abs(k.left+k.width/2-W)};return Q(he)<Q(le)?he:le})}!M||M===x||(w.preventDefault(),M.focus())},{signal:o});let g;function _(w){g||(g=document.createElement("span"),g.className="lg-navbar__sr",g.setAttribute("role","status"),g.setAttribute("aria-live","polite"),a.append(g),l.add(()=>g?.remove())),g.textContent="",l.frame(()=>{g&&(g.textContent=w)})}a.addEventListener("keydown",w=>{if(!d.reorderable||!w.altKey)return;let x=c.buttonAt(w);if(!x)return;let q=!c.vertical()&&getComputedStyle(a).direction==="rtl",S=w.key===(c.vertical()?"ArrowUp":"ArrowLeft")?-1:w.key===(c.vertical()?"ArrowDown":"ArrowRight")?1:0,T=q?-S:S,h=c.reorderPeers(x),I=h[h.indexOf(x)+T];if(!T||!I)return;w.preventDefault(),c.moveTo(x,I);let f=c.reorderPeers(x),M=f.indexOf(x)+1;_(d.reorderAnnouncement?.(x,M,f.length)??`Moved ${x.getAttribute("aria-label")||x.textContent?.trim()||"item"} to position ${M} of ${f.length}`)},{signal:o})}function No(a){let o=[],l=new Set,d=a.aborted,c=()=>{d=!0;for(let v of l)cancelAnimationFrame(v);l.clear();for(let v of o.splice(0).reverse())try{v()}catch(p){queueMicrotask(()=>{throw p})}};return d||a.addEventListener("abort",c,{once:!0}),{add(v){return d?v():o.push(v),v},frame(v){if(d)return 0;let p=requestAnimationFrame(g=>{l.delete(p),v(g)});return l.add(p),p},observe(v){return d?v.disconnect():o.push(()=>v.disconnect()),v},get disposed(){return d}}}function vn(a,o){let l=typeof a=="function"?a(o):typeof a=="object"?Object.entries(a).filter(([d])=>Number(d)<=o).sort(([d],[c])=>Number(c)-Number(d))[0]?.[1]:a;return l===void 0||Number.isNaN(l)?1/0:Math.max(0,Math.floor(l))}function $o(a,o){let l=a?.trim();if(!l)return 1/0;if(!l.includes(":"))return vn(Number(l),o);let d={};for(let c of l.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))d[Number(c[1])]=c[2]==="none"?1/0:Number(c[2]);return vn(d,o)}var Oo=0,zo=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,Fo='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function vr(a,o,l={}){let d=new AbortController,{signal:c}=d,v=l.container??a.closest(".lg-navbar")??document.body,p=v===document.body,g=document.createElement("div");g.className=`lg-popover${l.className?` ${l.className}`:""}`,g.id=`lg-popover-${++Oo}`,g.hidden=!0,g.setAttribute("role","group");let _=l.label??a.getAttribute("aria-label")??a.textContent?.trim();_&&g.setAttribute("aria-label",_),p&&(g.style.position="fixed");let w=document.createElement("div");if(w.className="lg-popover__body",g.append(w),l.pointer!==!1){let E=document.createElement("span");E.className="lg-popover__pointer",E.setAttribute("aria-hidden","true"),g.append(E)}v.append(g);let x={controls:a.getAttribute("aria-controls"),expanded:a.getAttribute("aria-expanded"),popup:a.getAttribute("aria-haspopup")};a.setAttribute("aria-controls",g.id),a.setAttribute("aria-expanded","false");let q=!1,S=0;function T(E){w.replaceChildren(...E instanceof Node?[E]:E),q&&I()}T(o);function h(){if(l.boundary)return l.boundary.getBoundingClientRect();let E=window.visualViewport,P=E?.offsetLeft??0,oe=E?.offsetTop??0,J=P+(E?.width??document.documentElement.clientWidth),ee=oe+(E?.height??innerHeight);for(let U=v.parentElement;U&&U!==document.body;U=U.parentElement){if(getComputedStyle(U).overflow==="visible")continue;let me=U.getBoundingClientRect();P=Math.max(P,me.left),oe=Math.max(oe,me.top),J=Math.min(J,me.right),ee=Math.min(ee,me.bottom)}return new DOMRect(P,oe,Math.max(0,J-P),Math.max(0,ee-oe))}function I(){if(!q)return;let E=h(),P=a.getBoundingClientRect(),J=((typeof l.anchor=="function"?l.anchor():l.anchor)??a).getBoundingClientRect(),ee=l.gap??10,U=8,me=J.top-E.top-U,Ee=E.bottom-J.bottom-U;w.style.maxHeight=`${Math.max(120,Math.max(me,Ee)-ee-10)}px`,g.style.setProperty("--_lg-popover-room",`${Math.max(120,E.width-2*U)}px`);let Ie=g.offsetWidth,Pe=g.offsetHeight,m=l.placement==="below"?"below":l.placement==="above"||P.top+P.height/2>E.top+E.height/2?"above":"below";m==="above"&&me<Pe+ee&&Ee>me?m="below":m==="below"&&Ee<Pe+ee&&me>Ee&&(m="above");let R=P.left+P.width/2,$=Math.max(E.left+U,Math.min(R-Ie/2,E.right-U-Ie)),F=m==="above"?J.top-ee-Pe:J.bottom+ee,te=0,K=0;if(!p){let ce=v.getBoundingClientRect();te=ce.left+v.clientLeft-v.scrollLeft,K=ce.top+v.clientTop-v.scrollTop}g.style.left=`${Math.round($-te)}px`,g.style.top=`${Math.round(F-K)}px`,g.dataset.side=m;let G=parseFloat(getComputedStyle(g).borderTopLeftRadius)||12,pe=Math.min(Ie/2,Math.max(10,Math.min(G,Pe/2)));g.style.setProperty("--lg-popover-pointer-x",`${Math.max(pe,Math.min(Ie-pe,R-$))}px`)}function f(){S||(S=requestAnimationFrame(()=>{S=0,I()}))}let M,V,Y=()=>typeof l.spring=="function"?l.spring():!!l.spring;function re(E){let P=Y();if(!M||V!==P){let oe=M?.value??0;M?.stop(),V=P,M=Ce(oe,J=>{let ee=g.dataset.side==="below"?-6:6;g.style.opacity=String(Math.max(0,Math.min(1,J))),g.style.transform=`translateY(${(ee*(1-J)).toFixed(2)}px) scale(${(.9+.1*J).toFixed(4)})`},{response:P?.34:.26,dampingRatio:P?.72:1,precision:.002,onRest:J=>{if(J<.5)return W();g.style.removeProperty("opacity"),g.style.removeProperty("transform")}})}g.hidden=!1,g.style.pointerEvents=E?"":"none",E?g.removeAttribute("inert"):g.setAttribute("inert",""),M.moving||M.set(M.value),M.to(E?1:0)}function W(){M?.stop();for(let E of["opacity","transform","pointer-events"])g.style.removeProperty(E);g.removeAttribute("inert"),g.hidden=!0}function le(E){if(zo()){W(),M=void 0,g.hidden=!E;return}re(E)}function he({focus:E=!1}={}){c.aborted||(q||(q=!0,a.setAttribute("aria-expanded","true"),g.hidden=!1,I(),le(!0),l.onOpen?.()),E&&g.querySelector(Fo)?.focus({preventScroll:!0}))}function Q({restoreFocus:E,reason:P="api"}={}){if(!q)return;let oe=g.contains(document.activeElement);q=!1,a.setAttribute("aria-expanded","false"),le(!1),(E??oe)&&a.focus({preventScroll:!0}),l.onClose?.(P)}function A(E){q?Q({reason:"trigger"}):he(E)}l.bindTrigger!==!1&&a.addEventListener("click",E=>A({focus:E.detail===0}),{signal:c});let k;document.addEventListener("pointerdown",E=>{!q||!(E.target instanceof Node)||g.contains(E.target)||a.contains(E.target)||(l.closeOnScroll||E.pointerType==="mouse"?Q({reason:"outside"}):k={id:E.pointerId,x:E.clientX,y:E.clientY})},{capture:!0,signal:c}),document.addEventListener("pointermove",E=>{k?.id===E.pointerId&&Math.hypot(E.clientX-k.x,E.clientY-k.y)>10&&(k=void 0)},{capture:!0,passive:!0,signal:c}),document.addEventListener("pointercancel",()=>{k=void 0},{capture:!0,signal:c}),document.addEventListener("pointerup",E=>{k?.id===E.pointerId&&(k=void 0,q&&Q({reason:"outside"}))},{capture:!0,signal:c}),addEventListener("scroll",E=>{k&&(k=void 0),l.closeOnScroll&&q&&!(E.target instanceof Node&&g.contains(E.target))&&Q({reason:"scroll"})},{passive:!0,capture:!0,signal:c}),document.addEventListener("keydown",E=>{if(!q||E.key!=="Escape")return;let P=g.contains(document.activeElement)||a===document.activeElement;Q({reason:"escape",restoreFocus:P})},{signal:c}),g.addEventListener("focusout",E=>{let P=E.relatedTarget;q&&P instanceof Node&&!g.contains(P)&&!a.contains(P)&&Q({reason:"outside",restoreFocus:!1})},{signal:c}),g.addEventListener("click",E=>{if(l.closeOnSelect===!1||!(E.target instanceof Element))return;let P=E.target.closest("button, a[href]");P&&g.contains(P)&&Q({reason:"selection",restoreFocus:E.detail===0})},{signal:c}),addEventListener("resize",f,{passive:!0,signal:c}),addEventListener("scroll",f,{passive:!0,capture:!0,signal:c});let D=new ResizeObserver(f);return D.observe(g),D.observe(a),{element:g,body:w,trigger:a,get open(){return q},show:he,hide:Q,toggle:A,position:I,setContent:T,destroy(){d.abort(),D.disconnect(),cancelAnimationFrame(S),M?.stop(),g.remove();for(let[E,P]of[["aria-controls",x.controls],["aria-expanded",x.expanded],["aria-haspopup",x.popup]])P===null?a.removeAttribute(E):a.setAttribute(E,P)}}}var Ho="http://www.w3.org/2000/svg",Wo=0;function Je(a,o){let l=document.createElementNS(Ho,a);for(let[d,c]of Object.entries(o))l.setAttribute(d,String(c));return l}var jo=1.5,hr=1,Vo=.5,Lt=128,dn=a=>(1-(1-a)**4)**.25;function Do(){let a=new Float64Array(Lt+1),o=1/Lt;for(let l=0;l<=Lt;l++){let d=Math.min(1,Math.max(o/4,l*o)),c=Math.max(0,d-o/4),v=Math.min(1,d+o/4),p=(dn(v)-dn(c))/(v-c)*hr,g=Math.atan(p),_=Math.asin(Math.sin(g)/jo);a[l]=Math.tan(g-_)*(dn(d)*hr+Vo)}return a[Lt]=0,a}var Xt;function wr(a){Xt??(Xt=Do());let o=Math.min(1,Math.max(0,a))*Lt,l=Math.min(Lt-1,Math.floor(o));return Xt[l]+(Xt[l+1]-Xt[l])*(o-l)}function xr(a,o){if(o==="clear"){let d=Math.max(6,Math.min(48,a*.95));return{rim:d,scale:Math.ceil(d*1.05),kind:o}}if(o==="fold")return{rim:Math.max(6,a*.7),scale:Math.round(a*3),kind:o};let l=Math.max(6,a*.8);return{rim:l,scale:Math.ceil(2*l*wr(0))+1,kind:o}}function Xo(a,o,l,d){let c=new Uint8ClampedArray(a*o*4),v=Math.max(4,Math.min(l,a/2,o/2)),{rim:p,scale:g}=xr(v,d),_=(T,h)=>Math.sign(T)*Math.max(0,Math.abs(T)-h),w=a/2-v,x=o/2-v,q=Math.max(0,Math.ceil(v-.5)),S=(T,h,I,f)=>{let M=(h*a+T)*4;c[M]=I,c[M+1]=f,c[M+2]=128,c[M+3]=255};for(let T=0;T<Math.ceil(o/2);T++){let h=T+.5-o/2,I=_(h,x),f=o-1-T;for(let M=0;M<Math.ceil(a/2);M++){if(M>q){let k=(T*a+q)*4,D=(f*a+q)*4;S(M,T,c[k],c[k+1]),S(a-1-M,T,c[k],c[k+1]),S(M,f,c[D],c[D+1]),S(a-1-M,f,c[D],c[D+1]);continue}let V=M+.5-a/2,Y=_(V,w),re=Math.hypot(Y,I),W;if(d==="clear"){let k=Math.min(p,Math.max(0,v-re));W=k-p*(k/p)**4}else if(d==="fold"){let k=Math.min(1,Math.max(0,(re-v+p)/p));W=-(1-Math.sqrt(1-k*k))*g/2}else W=-wr((v-re)/p)*p;let le=W*255/g/(re||1),he=Y*le,Q=I*le,A=k=>Math.min(255,Math.max(0,k));S(M,T,A(128+he),A(128+Q)),S(a-1-M,T,A(128-he),A(128+Q)),S(M,f,A(128+he),A(128-Q)),S(a-1-M,f,A(128-he),A(128-Q))}}return c}var mt=new Map,Go=24;function Yo(a,o,l,d){let c=`${a}x${o}r${l}${d}`,v=mt.get(c);if(v)return mt.delete(c),mt.set(c,v),v;let p=Uo(a,o,l,d);return p&&(mt.set(c,p),mt.size>Go&&mt.delete(mt.keys().next().value)),p}function Uo(a,o,l,d){let c=document.createElement("canvas");c.width=a,c.height=o;let v=c.getContext("2d");if(!v)return null;let p=v.createImageData(a,o);return p.data.set(Xo(a,o,l,d)),v.putImageData(p,0,0),c.toDataURL()}function Ko(a,o){let l=(c,v)=>Je("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:c,result:v});if(o)return[l(a,"bent")];let d=(c,v,p)=>Je("feColorMatrix",{in:v,type:"matrix",result:p,values:[0,1,2].map(g=>[0,1,2,3,4].map(_=>g===c&&_===g?1:0).join(" ")).concat("0 0 0 1 0").join(" ")});return[l(a*(1-mr),"red"),d(0,"red","r"),l(a,"green"),d(1,"green","g"),l(a*(1+mr),"blue"),d(2,"blue","b"),Je("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),Je("feBlend",{in:"rg",in2:"b",mode:"screen"})]}var mr=.06,gn="--lg-nav-refraction-filter",fn="--lg-nav-blur";function Zo(){return navigator.userAgentData?.brands?.some(({brand:o})=>o==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function Jo(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&Zo())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function Qo(a,o,l){let d=l??"[data-navbar-refract]",c=Je("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),v=new Map,p=matchMedia("(prefers-reduced-transparency: reduce)"),g=new AbortController,_,w=0;function x(m){let R=`lg-navbar-refraction-${++Wo}`,$=o==="copy"?"objectBoundingBox":"userSpaceOnUse",F=Je("filter",{id:R,filterUnits:$,primitiveUnits:$,"color-interpolation-filters":"sRGB"});c.append(F),Ie.observe(m);let te={filter:F,version:0,width:0,height:0,radius:0,clear:!1};if(o==="copy"){te.copy=document.createElement("span"),te.copy.className="lg-navbar__refraction-copy",te.copy.setAttribute("aria-hidden","true");let K=document.createElement("span");K.className="lg-navbar__refraction-lens";let G=document.createElement("span");G.className="lg-navbar__refraction-frame",K.append(G),te.copy.append(K),m.prepend(te.copy),Y(te.copy)}return te}let q=m=>!!m&&m!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(m);function S(m){for(let R=m;R;R=R.parentElement){let $=getComputedStyle(R).backgroundColor;if(q($))return $}return"canvas"}function T(m){for(let R=m;R;R=R.parentElement){let $=getComputedStyle(R).position;if($==="fixed")return!0;if($==="sticky")return!1}return!1}function h(){return[...typeof d=="string"?document.querySelectorAll(d):d()].filter(R=>!a.contains(R)&&(l!==void 0||R.getAttribute("data-navbar-refract")==="scroll"||T(R)))}let I=m=>m.firstElementChild,f=m=>I(m).firstElementChild;function M(m){if(!m.copy||!m.version)return;let R=m.flipped&&m.twin?m.twin:m.filter;I(m.copy).style.filter=`url(#${R.id})`}let V=new Map;function Y(m){let R=[];for(let $ of h()){let F=$.cloneNode(!0);F.removeAttribute("id");for(let te of F.querySelectorAll("[id]"))te.removeAttribute("id");F.inert=!0,q(getComputedStyle($).backgroundColor)||(F.style.backgroundColor=S($)),R.push([$,F])}f(m).replaceChildren(...R.map(([,$])=>$)),V.set(m,R)}function re(){W=0;for(let[m,R]of v){if(!R.copy)continue;let $=m.getBoundingClientRect();R.flipped=!R.flipped,M(R);for(let[F,te]of V.get(R.copy)??[]){let K=F.getBoundingClientRect(),G=te.style;G.setProperty("position","absolute","important"),G.setProperty("inset","auto","important"),G.setProperty("margin","0","important"),G.setProperty("box-sizing","border-box","important"),G.left="0",G.top="0",G.width=`${K.width}px`,G.height=`${K.height}px`;let pe=K.left-$.left,ce=K.top-$.top;G.translate=`${pe}px ${ce}px`;let we=F.firstElementChild,xe=te.firstElementChild;if(we&&xe){let be=we.getBoundingClientRect(),Xe=xe.getBoundingClientRect();pe+=be.left-Xe.left,ce+=be.top-Xe.top,(pe!==K.left-$.left||ce!==K.top-$.top)&&(G.translate=`${pe}px ${ce}px`)}}}}let W=0;function le(){W||(W=requestAnimationFrame(re))}function he(){w=0;let m=_===void 0?!p.matches:_>0,R=_===100;for(let[$,F]of v){if(!m||F.copy&&!V.get(F.copy)?.length){$.style.removeProperty(gn),$.style.removeProperty(fn),F.copy&&I(F.copy).style.removeProperty("filter");continue}let te=$.getBoundingClientRect(),K=Math.round(te.width),G=Math.round(te.height);if(K<8||G<8)continue;let pe=Math.round(Math.min(parseFloat(getComputedStyle($).borderTopLeftRadius)||1/0,K/2,G/2));if(K!==F.width||G!==F.height||pe!==F.radius||R!==F.clear){let ce=R?"clear":F.copy?"fold":"lens",we=Yo(K,G,pe,ce);if(!we)continue;F.width=K,F.height=G,F.radius=pe,F.clear=R;let xe=xr(pe,ce).scale;if(F.copy)Ee(F,we,K,G,xe);else{let be=Math.ceil(pe*1.7);for(let[Xe,ke]of Object.entries({x:-be,y:-be,width:K+2*be,height:G+2*be}))F.filter.setAttribute(Xe,String(ke));F.filter.replaceChildren(Je("feImage",{href:we,x:0,y:0,width:K,height:G,preserveAspectRatio:"none",result:"rim"}),...Ko(xe,R))}}F.copy?M(F):$.style.setProperty(gn,`url(#${F.filter.id})`),$.style.setProperty(fn,"0px")}}function Q(m){if(m instanceof HTMLImageElement||m instanceof HTMLVideoElement||m instanceof HTMLCanvasElement||m instanceof SVGSVGElement||m instanceof HTMLIFrameElement)return!0;for(let R of m.childNodes)if(R.nodeType===Node.TEXT_NODE&&R.textContent?.trim())return!0;return getComputedStyle(m).backgroundImage!=="none"}let A=new Map;function k(m){let R=A.get(m);if(R===void 0){let $=new Image;new URL(m,location.href).origin!==location.origin&&($.crossOrigin="anonymous"),$.src=m,A.set(m,$.decode().then(()=>{let F=document.createElement("canvas");F.width=F.height=8;let te=F.getContext("2d",{willReadFrequently:!0});if(!te)throw new Error("no canvas");te.drawImage($,0,0,8,8);let K=te.getImageData(0,0,8,8).data,G=0,pe=0,ce=0,we=0;for(let xe=0;xe<K.length;xe+=4){let be=K[xe+3]/255;G+=K[xe]*be,pe+=K[xe+1]*be,ce+=K[xe+2]*be,we+=be}A.set(m,we?[G/we,pe/we,ce/we]:null),ee()}).catch(()=>{A.set(m,null)}));return}return R instanceof Promise?void 0:R}function D(m){return m instanceof HTMLImageElement?m.currentSrc||m.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(m).backgroundImage)?.[1]}function E(m){let R=m.getBoundingClientRect();if(!R.width||!R.height)return{busy:!1};let $=!1,F=0,te=0,K=0,G=0;for(let pe of[.2,.5,.8])for(let ce=0;ce<7;ce++){let we=R.left+R.width*(ce+.5)/7,xe=R.top+R.height*pe;for(let be of document.elementsFromPoint(we,xe)){if(a.contains(be)||be===document.documentElement||be===document.body||!Q(be))continue;$=!0;let Xe=D(be),ke=Xe?k(Xe):void 0;ke&&(F+=ke[0],te+=ke[1],K+=ke[2],G++);break}}return G>=5?{busy:$,color:[F/G,te/G,K/G]}:{busy:$}}let P=(m,R,$)=>m.map(F=>Math.round(F+(R-F)*$)).join(" "),oe=0;function J(){oe=0;for(let m of v.keys()){let{busy:R,color:$}=E(m);if(m.classList.toggle("lg-navbar__glass--busy",R),$)m.style.setProperty("--lg-nav-rim",`rgb(${P($,255,.45)} / .8)`),m.style.setProperty("--lg-nav-highlight",`rgb(${P($,255,.7)} / .95)`),m.style.setProperty("--lg-nav-shadow",`rgb(${P($,0,.35)} / .38)`);else for(let F of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])m.style.removeProperty(F)}}function ee(){oe||(oe=requestAnimationFrame(J))}let U=!1;function me(){if(document.hidden){U=!0;return}w||(w=requestAnimationFrame(he)),le(),ee()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(w),cancelAnimationFrame(W),cancelAnimationFrame(oe),(w||W||oe)&&(U=!0),w=W=oe=0):U&&(U=!1,me())},{signal:g.signal});async function Ee(m,R,$,F,te){let K=new Image;K.src=R;try{await K.decode()}catch{return}if(m.width!==$||m.height!==F||!m.copy)return;let G=Math.min($,F),pe=G/$,ce=G/F;for(let[xe,be]of Object.entries({x:0,y:0,width:1,height:1}))m.filter.setAttribute(xe,String(be));m.filter.replaceChildren(Je("feImage",{href:R,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),Je("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${pe} 0 0 0 ${(1-pe)/2} 0 ${ce} 0 0 ${(1-ce)/2} 0 0 1 0 0 0 0 0 1 0`}),Je("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:te/G})),m.filter.id=`${m.filter.id.replace(/-v\d+$/,"")}-v${++m.version}`,m.twin?.remove(),m.twin=m.filter.cloneNode(!0),m.twin.id=`${m.filter.id}-b`,m.filter.after(m.twin);let we=()=>M(m);we(),setTimeout(we,60),setTimeout(we,250)}let Ie=new ResizeObserver(me);p.addEventListener("change",me,{signal:g.signal}),addEventListener("scroll",ee,{capture:!0,passive:!0,signal:g.signal}),o==="copy"&&(addEventListener("scroll",re,{capture:!0,passive:!0,signal:g.signal}),Ie.observe(document.documentElement),addEventListener("resize",le,{passive:!0,signal:g.signal})),a.after(c);function Pe(m,R){Ie.unobserve(m),R.filter.remove(),R.twin?.remove(),m.style.removeProperty(gn),m.style.removeProperty(fn),m.classList.remove("lg-navbar__glass--busy");for(let $ of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])m.style.removeProperty($);R.copy&&(V.delete(R.copy),R.copy.remove()),v.delete(m)}return{sync(m){for(let[R,$]of v)m.includes(R)||Pe(R,$);for(let R of m)v.has(R)||v.set(R,x(R));me()},refreshSources(){for(let m of v.values())m.copy&&Y(m.copy);me()},setTransparency(m){_=m,me()},destroy(){g.abort(),Ie.disconnect(),cancelAnimationFrame(w),cancelAnimationFrame(W),cancelAnimationFrame(oe);for(let[m,R]of v)Pe(m,R);c.remove()}}}function ei(){let a=new Map;return{sync(o){for(let[l,d]of a)o.includes(l)||(d.remove(),a.delete(l));for(let l of o){let d=a.get(l);d||(d=document.createElement("span"),d.className="lg-navbar__rim",d.setAttribute("aria-hidden","true"),a.set(l,d)),d.parentElement!==l&&l.prepend(d)}},destroy(){for(let o of a.values())o.remove();a.clear()}}}function ti(a){if(a.dataset.navbarKey!==void 0)return`key:${a.dataset.navbarKey}`;if(a.id)return`id:${a.id}`;let o=a.getAttribute("data-navbar-row");if(a.hasAttribute("data-navbar-section")&&o)return`row:${o}`;let l=a.getAttribute("href");if(l!==null)return`href:${l}`}function ai(a,o,l,d){let c=[...a].filter(p=>p.tagName===o.tagName),v=l(o);return c.find(p=>p===o)??(v===void 0?c.find(p=>l(p)===void 0&&d(p,o)):c.find(p=>l(p)===v))}function ni(a,o){if(!o||o==="none"||o==="auto"||o==="match-element"||!CSS.supports("view-transition-name",o))return;let l=["view-transition-name","view-transition-class"],d=l.map(v=>[a.style.getPropertyValue(v),a.style.getPropertyPriority(v)]);a.style.setProperty("view-transition-name",o),a.style.setProperty("view-transition-class","lg-navbar-live");let c=document.createElement("style");{let v=CSS.escape(o);c.textContent=`
      ::view-transition-group(${v}) { animation: none; }
      ::view-transition-image-pair(${v}) { isolation: auto; }
      ::view-transition-old(${v}) { display: none; }
      ::view-transition-new(${v}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(c)}return()=>{c.remove(),l.forEach((v,p)=>a.style.setProperty(v,...d[p]))}}var ri={distance:30,ratio:1.5,duration:0,delay:0},oi=["up","down","left","right"],ii=a=>a==="left"||a==="right"?"x":"y",si={up:0,right:90,down:180,left:-90};function hn(a,o){let l=new AbortController,{signal:d}=l,c=No(d),v=new WeakMap;for(let e of[a,...a.querySelectorAll("*")])v.set(e,{class:e.hasAttribute("class"),style:e.hasAttribute("style")});let p=document.createElement("span");p.className="lg-navbar__lens",p.setAttribute("aria-hidden","true"),a.classList.add("lg-navbar"),a.prepend(p);let g=ni(a,o.viewTransitionName);g&&c.add(g);let _=Jo(),w=_&&(_!=="copy"||o.refractionSources!==!1)?Qo(a,_,o.refractionSources||void 0):void 0,x=ei(),q=Ao(a,c,w),S=Po(()=>Mt("badges")),T=o.position,h=!1,I,f,M=!1,V=-1/0,Y=o.layout??"row",re=o.maxRows,W=br(o.overflow),le=!1,he=new Set,Q=new Map,A=o.enabled??(()=>!0),k=()=>T==="left"||T==="right",D=e=>!He.state?.replace||!!e.closest(`[${pn}]`),E=()=>[a,...a.querySelectorAll(va)].filter(e=>e===a||D(e)),P=()=>[...E().flatMap(De),...Ne().flatMap(e=>De(e.host))].filter(D),oe=()=>P().filter(e=>ge(e)&&!sn(e)),J=0,ee=matchMedia("(prefers-reduced-motion: reduce)"),U=Ce(0,e=>{p.style.translate=k()?`0 ${e}px`:`${e}px 0`,_e&&Yt(),m(e)},{response:.38,dampingRatio:.92,onRest:mn}),me=.12,Ee,Ie=0,Pe=Ce(0,e=>{if(Math.abs(e)<.001){p.style.removeProperty("transform");return}let t=1+e,n=1-e*.5;p.style.transform=k()?`scale(${n}, ${t})`:`scale(${t}, ${n})`},{response:.3,dampingRatio:.7,precision:.001});c.add(()=>{clearTimeout(Ie),Pe.set(0)});function m(e){if(!me||ee.matches||p.hidden)return;let t=performance.now();if(Ee&&t-Ee.time<8)return;if(Ee){let r=Math.abs(e-Ee.offset)/((t-Ee.time)/1e3),i=Math.min(me,r/1500*me);Pe.set(Pe.value+(i-Pe.value)*.4)}let n=Ee?t-Ee.time:0;Ee={offset:e,time:t},clearTimeout(Ie),Ie=window.setTimeout(()=>{Ee=void 0,Pe.to(0)},Math.max(80,n*1.5))}let R=()=>{let e=$.value,t=F.value;Math.abs(e-1)<.001&&Math.abs(t-1)<.001?p.style.removeProperty("scale"):p.style.scale=`${e.toFixed(4)} ${t.toFixed(4)}`},$=Ce(1,R,{response:.32,dampingRatio:.72,precision:.001}),F=Ce(1,R,{response:.32,dampingRatio:.72,precision:.001}),te=(e,t)=>{let n=getComputedStyle(p).getPropertyValue(e).trim().split(/\s+/).map(Number);return!n.length||n.some(r=>!Number.isFinite(r)||r<=0)?t:[n[0],n[1]??n[0]]},K="",G=()=>{let e=a.classList.contains("lg-navbar--dragging")?"drag":a.classList.contains("lg-navbar--pressed")?"press":"rest";if(e===K)return;K=e;let[t,n]=e==="drag"?te("--lg-nav-lens-drag-scale",[1.22,1.38]):e==="press"?te("--lg-nav-lens-press-scale",[1.08,1.05]):[1,1];if(ee.matches){$.set(1),F.set(1);return}$.to(t),F.to(n)},pe=new MutationObserver(G);pe.observe(a,{attributes:!0,attributeFilter:["class"]}),c.add(()=>{pe.disconnect(),$.set(1),F.set(1),p.style.removeProperty("scale")});let ce,we=0,xe=()=>a.getBoundingClientRect().top+a.clientTop,be=()=>we+(ce===void 0?0:xe()-ce),Xe=e=>{p.style.top=`${e-be()}px`},ke=Ce(0,e=>{Xe(e),_e&&Yt()},{response:.38,dampingRatio:.9,onRest:mn});function mn(){!f?.dragging&&!U.moving&&!ke.moving&&Ge()}let _e,yn="inset(0 100% 0 0)",wn=e=>e?getComputedStyle(e).color:"",ha=e=>({label:wn(e?.querySelector("[data-navbar-label]")),icon:wn(e?.querySelector("[data-navbar-icon]"))}),xn=e=>e.getAttribute("aria-current")!=="page"&&!e.classList.contains("lg-navbar__preview");function _n(){return P().filter(e=>ge(e)&&!ma(e))}function Mn(e,t){if(!t.getClientRects().length)return;let n=[t.style.translate,t.style.scale,e.style.scale];t.style.translate="none",t.style.scale="none",e.style.scale="none";let r=t.getBoundingClientRect(),i=e.getBoundingClientRect();[t.style.translate,t.style.scale,e.style.scale]=n;for(let u of[t,e])u.getAttribute("style")||u.removeAttribute("style");let s=e.offsetWidth&&Math.abs(i.width-e.offsetWidth)>1?i.width/e.offsetWidth:1;return{left:(r.left-i.left)/s-e.clientLeft,top:(r.top-i.top)/s-e.clientTop,width:r.width/s,height:r.height/s}}function kn(e,t,n,r){let i=e.map(u=>{let y=u===j?void 0:u.querySelector("[data-navbar-label]")??void 0,L=u.querySelector("[data-navbar-icon]")??void 0;return{item:u,label:y,icon:L,labelPlace:y&&Mn(u,y),iconPlace:L&&Mn(u,L)}}),s=(u,y,L,N)=>{if(!y)return;let b;return L&&(b=y.cloneNode(!0),b.removeAttribute("id"),b.querySelectorAll("[id]").forEach(H=>H.removeAttribute("id")),b.setAttribute("aria-hidden","true"),b.classList.add("lg-navbar__ink"),b.style.left=`${L.left}px`,b.style.top=`${L.top}px`,b.style.width=`${L.width}px`,b.style.height=`${L.height}px`,b.style.color=N,b.style.clipPath=yn,u.append(b)),{element:y,copy:b,painted:""}};return i.map(({item:u,label:y,icon:L,labelPlace:N,iconPlace:b})=>({item:u,label:s(u,y,N,t.label),icon:s(u,L,b,t.icon),base:r&&!xn(u)?n:ha(u)}))}function yt(){if(_e||p.hidden)return;let e=_n(),t=e.find(xn),n=ha(t),r=n;if(t){let i=t.hasAttribute("class");t.classList.add("lg-navbar__preview"),r=ha(t),t.classList.remove("lg-navbar__preview"),i||t.removeAttribute("class")}_e={tabs:kn(e,r,n,!!t),accent:r,unselected:n},a.classList.add("lg-navbar--inking")}function An(e,t,n){if((n?Math.min(e.right,t.right)-Math.max(e.left,t.left):Math.min(e.bottom,t.bottom)-Math.max(e.top,t.top))<=0)return;let i=n?t.top:t.left,s=n?t.height:t.width;if(!s)return;let u=((n?e.top:e.left)-i)/s,y=((n?e.bottom:e.right)-i)/s,L=Math.max(0,Math.min(1,u)),N=Math.max(0,Math.min(1,y));return N>L?[L,N]:void 0}function Yt(){if(!_e)return;if(p.hidden||a.classList.contains("lg-navbar--lens-away")){for(let r of _e.tabs)En(r,void 0,void 0);return}let e=p.getBoundingClientRect(),t=k(),n=_e.tabs.map(r=>({label:r.label?.element.getBoundingClientRect(),icon:r.icon?.element.getBoundingClientRect()}));_e.tabs.forEach((r,i)=>{let s=n[i];En(r,s.label&&An(e,s.label,t),s.icon&&An(e,s.icon,t))})}function En(e,t,n){Ln(e.label,e.base.label,t),Ln(e.icon,e.base.icon,n)}function Ln(e,t,n){if(!e||(e.element.style.color!==t&&e.element.style.setProperty("color",t),!e.copy))return;let[r,i]=n??[0,0],s=y=>`${(y*100).toFixed(2)}%`,u=i<=r?yn:k()?`inset(${s(r)} 0 ${s(1-i)} 0)`:`inset(0 ${s(1-i)} 0 ${s(r)})`;u!==e.painted&&(e.painted=u,e.copy.style.clipPath=u)}function Sr(e,...t){if(e instanceof HTMLElement||e instanceof SVGElement){for(let n of t)e.style.removeProperty(n);e.getAttribute("style")===""&&e.removeAttribute("style")}}function Sn(){if(!_e)return;let e=_n(),t=_e.tabs.filter(r=>e.includes(r.item));for(let r of _e.tabs)t.includes(r)||Cn(r);let n=e.filter(r=>!t.some(i=>i.item===r));_e.tabs=[...t,...kn(n,_e.accent,_e.unselected,!0)],Yt()}function Cn(e){for(let t of[e.label,e.icon])t&&(Sr(t.element,"color"),t.copy?.remove())}function Ge(){if(_e){for(let e of _e.tabs)Cn(e);_e=void 0,a.classList.remove("lg-navbar--inking")}}let Ct,wt=[];function Le(e){let t=a.getBoundingClientRect(),n=e.getBoundingClientRect(),r=tt.get(e),i=r?.spring.value??0;return{left:n.left-t.left-a.clientLeft+a.scrollLeft-(r?.dx??0)*i,top:n.top-t.top-a.clientTop+a.scrollTop-(r?.dy??0)*i,width:n.width,height:n.height}}function st(e){let t=Le(e);return k()?{start:t.top,size:t.height}:{start:t.left,size:t.width}}function xt(e,t,n=!1){let r=Le(e),i=k()?r.width:t??r.width,s=k()?t??r.height:r.height;p.style.width=`${i}px`,p.style.height=`${s}px`,p.style.left=k()?`${r.left}px`:"0";let u=(k()?0:r.top)+be();n&&!p.hidden?(Math.abs(ke.target-u)>.05&&ke.to(u),Xe(ke.value)):ke.set(u),J=k()?s:i,p.hidden=!1}function Cr(){for(let e of P()){if(e.hasAttribute("aria-label")||e.hasAttribute("aria-labelledby"))continue;let t=e.querySelector("[data-navbar-label]")?.textContent?.trim();t&&(e.setAttribute("aria-label",t),he.add(e))}}let lt=new Map,Ne=()=>[...lt.values()],Ae=e=>e&&Ne().find(t=>t.button===e||t.host.contains(e)),ma=e=>!!(Ae(e)?.host.matches(".lg-navbar__overflow--menu")&&Ae(e)?.host.contains(e)),Ye=e=>Ae(e)?.button===e,ya=()=>Ne().find(e=>e.popover.open),Ut=()=>Ne().forEach(e=>e.popover.hide()),Pt=e=>{let t=ct(e);return Ze(t===a?e:t)??1},ct=e=>Se.get(e)??e.parentElement??a,Se=new Map,wa=new Map,xa=new Map,Tt=new WeakMap,Kt=[];function Pr(e){let t=lt.get(e);if(t)return t;let n=W??{},r=n.style??"menu",i=document.createElement("button");i.type="button",i.className="lg-navbar__more",i.hidden=!0;for(let B of["data-navbar-action","data-navbar-generated"])i.setAttribute(B,"");i.setAttribute("data-navbar-overflow","never");let s=n.trigger==="dots",u=n.icon?n.icon.cloneNode(!0):bn(s?Ro:To);(s||n.moreLabel===!1)&&(i.setAttribute("data-navbar-hide-label",""),i.setAttribute("aria-label",n.label??"More")),u.setAttribute("data-navbar-icon",""),u.setAttribute("aria-hidden","true");let y=document.createElement("span");y.setAttribute("data-navbar-label",""),y.textContent=n.label??"More";let L=document.createElement("span");L.className="lg-navbar__badge",L.dataset.kind="dot",L.setAttribute("aria-hidden","true"),L.hidden=!0,i.append(u,y,L);let N=document.createElement("div");N.className=`lg-navbar__overflow lg-navbar__overflow--${r}`,r==="expand"&&N.classList.add(`lg-navbar__overflow--${n.surface??"shared"}`);let b=vr(i,N,{container:a,label:n.label??"More",className:`lg-navbar__popover lg-navbar__popover--${r}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>i.parentElement,gap:r==="expand"?12:10,...n.boundary?{boundary:n.boundary}:{},spring:()=>Mt("popovers"),get closeOnScroll(){return W?.closeOnScroll??!1},onOpen:()=>de(),onClose:()=>de()}),H={button:i,dot:L,host:N,popover:b};return lt.set(e,H),H}function _a(e){for(let[t,n]of lt)if(!(e!==void 0&&e!==t)){for(let r of De(n.host))Ma(r);lt.delete(t),n.popover.destroy(),rt(n.button),n.button.remove()}}function Zt(){let e=t=>{let n=new Set(De(t).filter(r=>!Ye(r)&&D(r)));return[...t.childNodes].flatMap(r=>{let i=xa.get(r);return i&&D(i)?[i]:n.has(r)?[r]:t===a&&r instanceof HTMLElement&&r.hasAttribute("data-navbar-section")?e(r):[]})};return e(a)}function Ma(e){let t=wa.get(e);t?.parentNode?t.replaceWith(e):(Se.get(e)??a).append(e),t&&xa.delete(t),wa.delete(e),Se.delete(e)}function Pn(){for(let e of Ne())for(let t of De(e.host))Ma(t)}function ka(e){let t=getComputedStyle(e),n=e.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,ve.value)):1,r=0;for(let s of e.children){if(s.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let u=s.getBoundingClientRect().width/n;r=Math.max(r,u,s instanceof HTMLElement?s.scrollWidth:0)}let i=r+Be(t.paddingLeft)+Be(t.paddingRight)+Be(t.borderLeftWidth)+Be(t.borderRightWidth);return Math.ceil(Math.max(Be(t.minWidth),i)*100)/100}let Aa=e=>[a.classList.contains("lg-navbar--no-labels"),e.hasAttribute("data-navbar-hide-icon"),e.hasAttribute("data-navbar-hide-label"),e.hidden,e.querySelector("[data-navbar-label]")?.textContent].join("|");function Tn(e){if(!Tr(e))return 0;let t=Tt.get(e),n=t&&t.key===Aa(e)?t.width:void 0;if(e.parentElement&&!Ae(e)?.host.contains(e)){if(le)return n??ka(e);let r=ka(e);return Tt.set(e,{key:Aa(e),width:r}),r}return n}function Tr(e){return e.hidden||!Se.has(e)&&e.closest("[hidden]")||Se.get(e)?.hidden||e.hasAttribute("data-navbar-hide-icon")&&e.hasAttribute("data-navbar-hide-label")?!1:Ae(e)?.host.contains(e)||e.getClientRects().length>0}function Rr(){if(T==="top"||T==="bottom"){let n=getComputedStyle(a),r=Be(n.getPropertyValue("--lg-nav-offset"))||12;return qr(n.position).clientWidth-2*r}let e=a.parentElement;if(!e)return 1/0;let t=getComputedStyle(e);return e.clientWidth-Be(t.paddingLeft)-Be(t.paddingRight)}function qr(e){if(e!=="fixed")return a.offsetParent??document.documentElement;for(let t=a.parentElement;t&&t!==document.body;t=t.parentElement){let n=getComputedStyle(t);if(n.transform!=="none"||n.filter!=="none"||n.backdropFilter!=="none"||/paint|layout|strict|content/.test(n.contain)||n.containerType!=="normal")return t}return document.documentElement}let Ea=e=>{let t=getComputedStyle(e);return{pad:Be(t.paddingLeft)+Be(t.paddingRight)+Be(t.borderLeftWidth)+Be(t.borderRightWidth),gap:Be(t.columnGap)}};function La(e,t,n,r,i,s=!1){if(i)return e.length?[e]:[];let u=[],y=[],L=r,N=e[0]?.row;for(let b of e){let H=(y.length?n:0)+b.width,B=y.length>0&&b.row!==void 0&&b.row!==N;y.length&&(B||!s&&L+H>t+.5)&&(u.push(y),y=[],L=r),b.row!==void 0&&(N=b.row),L+=(y.length?n:0)+b.width,y.push(b)}return y.length&&u.push(y),u}let Sa=(e,t,n)=>n+e.reduce((r,i)=>r+i.width,0)+t*Math.max(0,e.length-1),Rt=()=>!k()&&Y!=="row",Ca=()=>W?.style==="scroll"&&!Rt(),Br=()=>!k()&&W!==void 0&&W.style!=="scroll",Ir=()=>E().length>1,Jt=new Set,_t=[],$e=[];function Rn(){for(let e of Jt)e.style.removeProperty("order");Jt=new Set,_t.splice(0).forEach(e=>e.remove());for(let e of $e.filter(t=>t.parentElement===a))e.remove(),$e.splice($e.indexOf(e),1);a.style.removeProperty("--_lg-rows-width"),a.style.removeProperty("--_lg-equal-width")}let Pa=new Set;function qn(){for(let e of Pa)e.style.removeProperty("--_lg-section-equal-width");Pa.clear()}function Nr(){if(a.classList.toggle("lg-navbar--scroll-overflow",Ca()),He.state)return;let e=Rt(),t=e&&Y==="rows"&&Ot().some(O=>Ze(O)!==void 0),n=Ir(),r=t&&!n,i=Br(),s=i&&t,u=i&&e&&Y==="rows"&&W?.perRow===!0;a.classList.toggle("lg-navbar--multirow",e),a.classList.toggle("lg-navbar--wrap",e&&Y==="wrap"),a.classList.toggle("lg-navbar--split",r),uo(),qn();let y=[...nt.keys()].filter(O=>O.classList.contains("lg-navbar__collapse-hidden"));y.forEach(O=>O.classList.remove("lg-navbar__collapse-hidden"));let L=Zt(),N=L.map(Tn);N.some(O=>O===void 0)&&(Pn(),L=Zt(),N=L.map(Tn));let b=N.map(O=>O??0),H=a.classList.contains("lg-navbar--equal")||at,B=H?Math.max(0,...b):0;H&&e?(b=b.map(O=>O?B:0),a.style.setProperty("--_lg-equal-width",`${B}px`)):a.style.removeProperty("--_lg-equal-width");let C=new Map(L.map((O,ae)=>[O,b[ae]??0])),z=L.filter(O=>(C.get(O)??0)>0),Z=u?[...new Set(z.map(Pt))].sort((O,ae)=>O-ae):i?[0]:[];for(let O of lt.keys())Z.includes(O)||_a(O);let X=Rr(),ne=Ea(a),We=i?re??(e?1/0:1):1/0;function fe(O){return t?Pt(O):e?Ze(ct(O)===a?O:ct(O)):void 0}function et(O,ae,Te,ht=0,Wt=0){let je=[],it=new Map;for(let ue of O){let Me=ct(ue),Re=C.get(ue)??0;if(Me===a)je.push({element:ue,width:Re,row:fe(ue)});else{let qe=it.get(Me)??[];qe.push(Re),it.set(Me,qe)}}let pa=O.at(-1),ba=u?Wt:j?zt():pa&&fe(pa);ae&&Te===a?je.push({element:ae.button,width:ht,row:ba}):ae&&Te&&it.set(Te,[...it.get(Te)??[],ht]);let Ke=new Map;for(let ue of E().slice(1)){let Me=it.get(ue);if(!Me?.length)continue;let Re=Ea(ue),qe=Re.pad+Re.gap*(Me.length-1),Ve=ue.hasAttribute("data-navbar-equal")&&!k(),Fe=Ve?Math.max(...Me):0;Ve&&Ke.set(ue,{count:Me.length,overhead:qe,natural:Fe}),je.push({element:ue,width:qe+(Ve?Fe*Me.length:Me.reduce((se,ze)=>se+ze,0)),row:t?Ze(ue)??1:e?Ze(ue):void 0})}let jt=new Map;for(let ue of je){let Me=ue.row??1;jt.set(Me,[...jt.get(Me)??[],ue])}for(let ue of jt.values()){let Re=ne.pad+ne.gap*Math.max(0,ue.length-1),qe=0;for(let Fe of ue){let se=Ke.get(Fe.element);se?(Re+=se.overhead,qe+=se.natural*se.count):Re+=Fe.width}let Ve=qe?Math.min(1,Math.max(0,(X-Re)/qe)):1;for(let Fe of ue){let se=Ke.get(Fe.element);if(!se)continue;let ze=Math.max(1,se.natural*Ve);Fe.width=se.overhead+se.count*ze,Fe.equalItemWidth=ze}}return je.sort((ue,Me)=>(ue.row??1)-(Me.row??1))}let yo=O=>{let ae=La(O,X,ne.gap,ne.pad,!e,s);return ae.length<=We&&ae.every(Te=>Sa(Te,ne.gap,ne.pad)<=X+.5)},on=[],fa=[];i||fa.push(...et(z));for(let O of Z){let ae=Pr(O),Te=u?z.filter(se=>Pt(se)===O):z,ht=Te.at(-1)?ct(Te.at(-1)):a;ae.button.parentElement!==ht&&!ae.button.parentElement?.isConnected&&ht.append(ae.button),u&&ht===a?ae.button.dataset.navbarRow=String(O):delete ae.button.dataset.navbarRow;let Wt=Math.max(zr(ae),B),je=Te.filter(se=>se.getAttribute("data-navbar-overflow")!=="never"),it=ie&&t&&!u?[...je].sort((se,ze)=>Number(bt(se))-Number(bt(ze))):je,pa=$r(u?W?.rowLimits?.[O]??W?.maxVisible:W?.maxVisible),ba=new Map,Ke=new Set(it.filter(se=>{let ze=ct(se),Vt=ba.get(ze)??0;return Vt>=Or(ze)?!1:(ba.set(ze,Vt+1),!0)}).slice(0,pa)),jt=new Set(Te.filter(se=>!je.includes(se))),ue=()=>Te.filter(se=>jt.has(se)||Ke.has(se)),Me=j?.parentElement??void 0,Re=!u&&Me?Me:ht,qe,Ve;for(;Ve=Ke.size<je.length,qe=et(ue(),Ve?ae:void 0,Re,Wt,O),!yo(qe);){!Ve&&Ke.size&&(qe=et(ue(),ae,Re,Wt,O));let ze=La(qe,X,ne.gap,ne.pad,!e,s).find(Dt=>Sa(Dt,ne.gap,ne.pad)>X+.5)?.[0]?.row,Vt=it.findLast(Dt=>Ke.has(Dt)&&(ze===void 0||fe(Dt)===ze));if(!Vt)break;Ke.delete(Vt)}let Fe=je.filter(se=>!Ke.has(se));fa.push(...et(ue(),Ve?ae:void 0,Re,Wt,O)),on.push(Ve?{entry:ae,away:Fe,host:Re}:{entry:ae,away:Fe})}for(let[O]of Se)on.find(({away:Te})=>Te.includes(O))?.entry.host.contains(O)||Ma(O);y.forEach(O=>O.classList.add("lg-navbar__collapse-hidden"));for(let O of on)Fr(O.entry,O.away,O.host);let ua=L.filter(O=>Se.has(O));(ua.length!==Kt.length||ua.some((O,ae)=>Kt[ae]!==O))&&(Kt=ua,o.onOverflowChange?.([...ua]));for(let{element:O,equalItemWidth:ae}of fa)ae!==void 0&&(Pa.add(O),O.style.setProperty("--_lg-section-equal-width",`${ae}px`));let wo=fa.filter(({element:O,row:ae})=>!(ve.value===0&&Ue(O,ae)));e?Hr(La(wo,X,ne.gap,ne.pad,!1,s),ne,r):Rn(),pt()}function $r(e){return vn(e,window.innerWidth)}function Or(e){return e===a?1/0:$o(e.dataset.navbarMaxVisible,window.innerWidth)}function zr({button:e}){let t=e.hidden;e.hidden=!1;let n=Tt.get(e),r=Aa(e),i=le&&n?.key===r?n.width:ka(e);return le||Tt.set(e,{key:r,width:i}),e.hidden=t,i}function Fr(e,t,n){let r=document.activeElement,{button:i,host:s,popover:u}=e;for(let[y,L]of t.entries()){if(!s.contains(L)){kt(L);let N=document.createComment("navbar overflow");Se.set(L,ct(L)),L.before(N),wa.set(L,N),xa.set(N,L)}s.children[y]!==L&&s.insertBefore(L,s.children[y]??null)}i.hidden=!n,n&&(i.parentElement!==n||i.nextElementSibling)&&n.append(i),(!n||ye&&Ue(n))&&u.open&&u.hide(),r instanceof HTMLElement&&r!==document.activeElement&&r.isConnected&&s.contains(r)&&(u.open?r:i).focus({preventScroll:!0}),e.dot.hidden=!t.some(y=>S.entries.has(y))}function Hr(e,t,n){let r=Math.max(0,...e.map(s=>Sa(s,t.gap,t.pad)));a.style.setProperty("--_lg-rows-width",`${Math.ceil(r+1)}px`);let i=new Set;e.forEach((s,u)=>{for(let y of s)i.add(y.element),y.element.style.order!==String(u*2)&&(y.element.style.order=String(u*2))});for(let s of Jt)i.has(s)||s.style.removeProperty("order");for(Jt=i;_t.length<e.length-1;){let s=document.createElement("span");s.className="lg-navbar__break",s.setAttribute("aria-hidden","true"),a.append(s),_t.push(s)}_t.splice(Math.max(0,e.length-1)).forEach(s=>s.remove()),_t.forEach((s,u)=>{s.style.order=String(u*2+1)}),oa=e,pt(),Zn(n?e:[],t.pad/2)}function Ta(e,t,n){let r=$e.filter(i=>i.parentElement===t);for(;r.length<e.length;){let i=document.createElement("span");i.className="lg-navbar__surface",i.setAttribute("aria-hidden","true"),t.insertBefore(i,t===a?p.nextSibling:t.firstChild),$e.push(i),r.push(i)}for(let i of r.splice(e.length))i.remove(),$e.splice($e.indexOf(i),1);e.forEach((i,s)=>{let u=r[s];if(!u)return;let y=i.map(B=>t===a?Le(B):{left:B.offsetLeft,top:B.offsetTop,width:B.offsetWidth,height:B.offsetHeight}),L=Math.min(...y.map(B=>B.left))-n,N=Math.min(...y.map(B=>B.top))-n,b=Math.max(...y.map(B=>B.left+B.width))+n,H=Math.max(...y.map(B=>B.top+B.height))+n;Object.assign(u.style,{left:`${L}px`,top:`${N}px`,width:`${b-L}px`,height:`${H-N}px`})})}function Wr(e){let t=De(a).filter(ge),n=e&&t.length>0&&!a.classList.contains("lg-navbar--multirow");a.classList.toggle("lg-navbar--mixed",n);for(let r of De(a))r.removeAttribute("data-lg-navbar-run");if(!n){if(!a.classList.contains("lg-navbar--split"))for(let r of $e.filter(i=>i.parentElement===a))r.remove(),$e.splice($e.indexOf(r),1);return}t[0]?.setAttribute("data-lg-navbar-run",t.length===1?"only":"start"),t.length>1&&t[t.length-1]?.setAttribute("data-lg-navbar-run","end"),Ta([t],a,4)}function jr({focus:e=!1,row:t}={}){let n=t===void 0?Ne().findLast(({button:r})=>ge(r)):lt.get(t);n&&Ra(n,e)}function Ra(e,t=!1){if(ge(e.button)){for(let n of Ne())n!==e&&n.popover.hide();e.popover.show({focus:t})}}let qa={reflow:!1,popovers:!1,tap:!1,badges:!1},Bn=!1,Mt=e=>qa[e]&&!ee.matches;function In(e){let t=e===!0,n=typeof e=="object"?e:{};qa={reflow:t||!!n.reflow,popovers:t||!!n.popovers,tap:t||!!n.tap,badges:t||!!n.badges},a.classList.toggle("lg-navbar--anim-tap",qa.tap)}let tt=new Map,Vr=()=>Bn&&Mt("reflow")&&!f?.dragging&&!a.classList.contains("lg-navbar--compacting")&&A();function Ba(){let e=new Map;for(let t of P())!Ae(t)?.host.contains(t)&&ge(t)&&e.set(t,t.getBoundingClientRect());return e}function Ia(e){for(let t of P()){if(Ae(t)?.host.contains(t)||!ge(t))continue;let n=t.getBoundingClientRect(),r=tt.get(t),i=r?.spring.value??0,s=n.left-(r?r.dx*i:0),u=n.top-(r?r.dy*i:0),y=e.get(t),L=y?y.left-s:0,N=y?y.top-u:10;if(y&&Math.abs(L)<.5&&Math.abs(N)<.5)continue;let b=r??{dx:0,dy:0,entering:!y,translate:t.style.translate,opacity:t.style.opacity,spring:Ce(0,H=>{let B=tt.get(t);B&&(t.style.translate=`${(B.dx*H).toFixed(2)}px ${(B.dy*H).toFixed(2)}px`,B.entering&&(t.style.opacity=String(Math.min(1,Math.max(0,1-H)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>kt(t)})};b.dx=L,b.dy=N,tt.set(t,b),b.spring.set(1),b.spring.to(0)}}let qt=new Map;function Nn(e,t){if(!t||ee.matches||!A())return;Bt(e);let n=e.cloneNode(!0);for(let L of[n,...n.querySelectorAll("[id]")])L.removeAttribute("id");for(let{name:L}of[...n.attributes])(L.startsWith("data-")||L==="aria-current")&&n.removeAttribute(L);let{left:r,top:i}=a.getBoundingClientRect(),s=getComputedStyle(e);Object.assign(n.style,{position:"absolute",left:`${t.left-r-a.clientLeft}px`,top:`${t.top-i-a.clientTop}px`,width:`${t.width}px`,height:`${t.height}px`,boxSizing:"border-box",color:s.color,pointerEvents:"none",order:"",translate:"none",display:s.display,justifyItems:s.justifyItems,alignContent:s.alignContent,gap:s.gap,padding:s.padding,background:"transparent",border:"0",font:s.font}),n.inert=!0,n.setAttribute("aria-hidden","true"),n.setAttribute("data-navbar-generated","");let u=document.createElement("span");u.style.display="contents",u.append(n),a.append(u);let y=Ce(1,L=>{n.style.opacity=String(L),n.style.translate=`0 ${(1-L)*8}px`},{precision:.002,onRest:()=>Bt(e)});qt.set(e,{overlay:u,motion:y}),y.to(0)}function Bt(e){let t=qt.get(e);t&&(t.motion.stop(),t.overlay.remove(),qt.delete(e))}function kt(e){let t=tt.get(e);t&&(t.spring.stop(),e.style.translate=t.translate,e.style.opacity=t.opacity,e.getAttribute("style")===""&&e.removeAttribute("style"),tt.delete(e))}function Dr(e){if(!P().includes(e))throw new Error("The button does not belong to this navbar.")}let Na=new WeakSet;function Xr(e,t){if(Dr(e),Na.add(e),e.hidden===t)return;t||Bt(e);let n=!ee.matches&&A()&&!f?.dragging&&!ve.moving?Ba():void 0;t&&(Nn(e,n?.get(e)),e.contains(document.activeElement)&&P().find(i=>i!==e&&a.contains(i)&&ge(i))?.focus({preventScroll:!0}),Q.get(e)?.hide(),kt(e)),e.hidden=t,Qe(!1),n&&Ia(n)}let $a=!1;function Gr(e,t={}){let{key:n,animate:r=!0}=t;if(d.aborted||e===a||a.contains(e))return;He.hide(!1);let i=document.activeElement,s=r&&!ee.matches&&A()?Ba():void 0,u=i instanceof HTMLElement&&a.contains(i);Ut(),Pn(),Ge(),$a=!0;try{Yr(e,n,s),t.layout!==void 0&&(Y=t.layout),t.maxRows!==void 0&&(re=t.maxRows??void 0),t.collapsible!==void 0&&bo(t.collapsible)}finally{$a=!1}Qe(!s),s&&Ia(s),u&&i instanceof HTMLElement&&(i.isConnected&&!i.closest("[inert]")&&i.getClientRects().length?i:Za()??j??Ne().at(-1)?.button)?.focus({preventScroll:!0})}function Yr(e,t,n){let r=new Set(P().filter(C=>C!==j&&!Ye(C)));for(let C of r)kt(C);let i=E().slice(1),s=e.ownerDocument!==document||!e.isConnected,u=C=>t?.(C)??ti(C),y=(C,z)=>ai(C,z,u,H);function L(C,z,Z){if(C!==z){for(let{name:X}of[...C.attributes])!Z.has(X)&&!z.hasAttribute(X)&&C.removeAttribute(X);for(let{name:X,value:ne}of z.attributes)!Z.has(X)&&C.getAttribute(X)!==ne&&C.setAttribute(X,ne)}}let N=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],b="lg-navbar__glass--busy",H=(C,z)=>{let Z=C.cloneNode(!0);if(Z.style.removeProperty("order"),Z.removeAttribute("data-lg-navbar-run"),Z.getAttribute("style")===""&&Z.removeAttribute("style"),C instanceof HTMLButtonElement||C instanceof HTMLAnchorElement){he.has(C)&&Z.removeAttribute("aria-label");for(let X of Z.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))X.remove()}if(C.hasAttribute("data-navbar-section")){Z.classList.remove(b),!Z.className&&!z.hasAttribute("class")&&Z.removeAttribute("class");for(let X of N)z.style.getPropertyValue(X)||Z.style.removeProperty(X);return Z.getAttribute("style")||Z.removeAttribute("style"),Z.cloneNode(!1).isEqualNode(z.cloneNode(!1))}return Z.isEqualNode(z)};function B(C){let z=y(r,C);if(!z){let fe=s?C:C.cloneNode(!0);return fe.getAttribute("data-navbar-hidden")==="false"&&(fe.hidden=!1),fe}r.delete(z),rt(z),he.delete(z)&&z.removeAttribute("aria-label");let Z=S.entries.get(z),X=new Set(["data-lg-navbar-run"]);Z&&X.add("aria-describedby"),Q.has(z)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(fe=>X.add(fe));let ne=C.getAttribute("data-navbar-hidden");(C.hidden||ne==="false")&&Na.delete(z),Na.has(z)&&X.add("hidden"),L(z,C,X),ne==="false"&&(z.hidden=!1);let We=Array.from(z.childNodes).filter(fe=>fe!==Z?.badge&&fe!==Z?.text);if(We.length!==C.childNodes.length||We.some((fe,et)=>!fe.isEqualNode(C.childNodes[et]))){for(let fe of We)fe.parentNode?.removeChild(fe);z.prepend(...Array.from(C.childNodes,fe=>fe.cloneNode(!0)))}return Tt.delete(z),z}for(let C of e.querySelectorAll(`${va}, ${yr}`)){if(!C.hasAttribute("data-navbar-section")){a.append(B(C));continue}let z=y(i,C),Z=z??(s?C:C.cloneNode(!1));if(z){i.splice(i.indexOf(z),1),rt(z);let ne=z.classList.contains(b),We=N.map(fe=>[fe,z.style.getPropertyValue(fe)]);L(z,C,new Set),ne&&z.classList.add(b);for(let[fe,et]of We)et&&!z.style.getPropertyValue(fe)&&z.style.setProperty(fe,et)}let X=Z===C?null:Z.querySelector(":scope > [data-navbar-generated]");for(let ne of De(C)){let We=B(ne);Z!==C?Z.insertBefore(We,X):We!==ne&&ne.replaceWith(We)}a.append(Z)}for(let C of r){Nn(C,n?.get(C)),Q.get(C)?.destroy();let z=S.entries.get(C);z&&(z.badge.remove(),z.text.remove(),z.describedBy===null?C.removeAttribute("aria-describedby"):C.setAttribute("aria-describedby",z.describedBy),S.forget(C)),he.delete(C)&&C.removeAttribute("aria-label"),rt(C),C.remove(),Se.delete(C),gt.get(C)?.stop(),gt.delete(C),vt.get(C)?.stop(),vt.delete(C)}i.forEach(C=>{rt(C),C.remove()})}let Qt=!1;function de(e=!1){if($a||d.aborted||Qt)return;let t=Vr()&&!ve.moving?Ba():void 0;Qe(t?!1:e),t&&Ia(t)}function Qe(e){if(!(d.aborted||Qt)){Qt=!0;try{Ur(e)}finally{Qt=!1}}}function Ur(e){_e&&!U.moving&&!ke.moving&&!f?.dragging&&Ge();let t=A();a.classList.toggle("lg-navbar--enabled",t),Cr();let n=E().slice(1);a.classList.toggle("lg-navbar--sectioned",n.length>0),le&&a.classList.contains("lg-navbar--compacting")||Nr(),Wr(n.length>0);let r=a.classList.contains("lg-navbar--split"),i=n.length?n:r?$e.filter(N=>N.parentElement===a):[a],s=ya();if(s&&(s.host.classList.contains("lg-navbar__overflow--individual")&&Ta(De(s.host).map(N=>[N]),s.host,0),s.host.classList.contains("lg-navbar__overflow--shared")?i.push(s.host):s.host.classList.contains("lg-navbar__overflow--individual")&&i.push(...$e.filter(N=>N.parentElement===s.host))),w?.sync(t?i:[]),x.sync(t?i:[]),io(),a.classList.toggle("lg-navbar--free",$n()),q.update(),Kn())return;let u=Za();if(!u){p.hidden=!0,U.stop(),ke.stop(),Ge();return}xt(u,void 0,!e&&t);let{start:y}=st(u),L=Ct&&performance.now()-Ct.at<600?Ct.value:void 0;Ct=void 0,e||!t?(f?.dragging||Ge(),U.set(y)):((Math.abs(U.value-y)>.5||U.moving||ke.moving)&&yt(),(Math.abs(U.target-y)>.05||!U.moving&&Math.abs(U.value-y)>.05||L!==void 0)&&U.to(y,L))}function $n(){return k()||h?!1:a.classList.contains("lg-navbar--multirow")||Ne().some(({button:e})=>!e.hidden)||Q.size>0}function It(e){let t=e.target instanceof Element?e.target.closest("button, a[href]"):null;return t&&P().includes(t)&&ge(t)?t:null}function dt(e){let t=a.getBoundingClientRect();return{x:e.clientX-t.left-a.clientLeft,y:e.clientY-t.top-a.clientTop}}function On(e){let t=dt(e);return k()?t.y:t.x}function ea(e){return e.parentElement?De(e.parentElement):[]}function zn(e){if(e.length===0)return;let t=e[0].parentElement,n=ea(e[0]).filter(s=>!Ye(s));if(!t||e.length!==n.length||new Set(e).size!==e.length||e.some(s=>!n.includes(s)||!P().includes(s)))throw new Error("Pass every button in one navbar section exactly once.");let r=document.activeElement;n.map(s=>{let u=document.createComment("navbar reorder");return s.before(u),u}).forEach((s,u)=>s.replaceWith(e[u])),(r instanceof HTMLButtonElement||r instanceof HTMLAnchorElement)&&e.includes(r)&&r.focus({preventScroll:!0}),o.onReorder?.([...e],t),de(!0)}function Fn(e,t){if(e===t)return;let n=ea(e).filter(i=>!Ye(i)),r=n.indexOf(t);r<0||(n.splice(n.indexOf(e),1),n.splice(r,0,e),zn(n))}let gt=new Map;function Kr(e){let t=gt.get(e);return t||(t=Ce(0,n=>{Math.abs(n)<.001?e.style.removeProperty("--_lg-press"):e.style.setProperty("--_lg-press",n.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),gt.set(e,t)),t}function ta(){for(let e of gt.values())e.to(0)}let aa=new Map;function Zr(e){if(!Mt("tap"))return;let t=e.querySelector("[data-navbar-icon]");if(!t)return;let n=aa.get(t);n||(n=Ce(0,r=>{Math.abs(r)<.001?t.style.removeProperty("--_lg-bounce"):t.style.setProperty("--_lg-bounce",r.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),aa.set(t,n)),n.set(1),n.to(0)}function Oa(e){e.getAttribute("aria-current")!=="page"&&Zr(e);for(let t of a.querySelectorAll('[aria-current="page"]'))t.removeAttribute("aria-current");e.setAttribute("aria-current","page")}function Jr(e){o.autoSelect!==!1&&Oa(e),o.onSelect?.(e)}function Hn(e,{keyboard:t=!1,swipe:n=!1,keepOpen:r=!1}={}){if(e===j){Qn();return}let i=Ae(e);if(i?.button===e){!r&&i.popover.open?i.popover.hide({reason:"trigger"}):Ra(i,t);return}let s=He.state;if(s?.back&&e===s.back){let{onBack:L}=s;He.hide(t),L?.();return}let u=Q.get(e);if(u){r?u.show():u.toggle({focus:t});return}let y=i?.host.contains(e);sn(e)?o.onAction?.(e):n&&e instanceof HTMLAnchorElement?e.click():Jr(e),y&&i?.popover.hide({reason:"selection",restoreFocus:t})}let na=null;function za(){let e=typeof o.doubleTap=="object"?o.doubleTap.scroller:void 0;((typeof e=="function"?e():e)??window).scrollTo({top:0,behavior:ee.matches?"auto":"smooth"})}function Qr(e){if(o.doubleTap===!1||e===j||Ae(e)?.button===e||Q.has(e)||He.state?.back===e)return;let t=performance.now(),n=typeof o.doubleTap=="object"&&o.doubleTap.interval||350;if(na?.item===e&&t-na.time<=n){na=null;let i=e.dataset.navbarDoubleTap||typeof o.doubleTap=="object"&&o.doubleTap.action||"top";i==="top"?za():typeof i=="function"?i(e,za):i!=="none"&&o.onItemDoubleTap?.(e,za)}else na={item:e,time:t}}function Wn(e,t){let n=e.map(({start:r,size:i})=>r+i/2);if(t<=n[0])return e[0].size;for(let r=1;r<e.length;r++)if(t<=n[r]){let i=(t-n[r-1])/(n[r]-n[r-1]||1);return e[r-1].size+(e[r].size-e[r-1].size)*i}return e[e.length-1].size}function eo(e){if(e.length<2)return 0;let t=e[0],n=e[e.length-1],r=(n.time-t.time)/1e3;return r>0?(n.position-t.position)/r:0}function Nt(){return f?.draggedItem?ea(f.draggedItem).filter(e=>ge(e)&&!Ye(e)):P().filter(e=>ge(e)&&(ln(e)||e===j))}function jn(e,t){return e.reduce((n,r)=>{let{start:i,size:s}=st(r);if(!n)return r;let u=st(n);return Math.abs(i+s/2-t)<Math.abs(u.start+u.size/2-t)?r:n},void 0)}function Vn(e,t){let n,r=1/0;for(let i of e){let s=Le(i),u=Math.max(s.left-t.x,0,t.x-s.left-s.width),y=Math.max(s.top-t.y,0,t.y-s.top-s.height),L=u*u+y*y*1.4;L<r&&(n=i,r=L)}return n}let to=(e,t)=>{let n=Le(e);return k()?t.y>=n.top&&t.y<=n.top+n.height:t.x>=n.left&&t.x<=n.left+n.width},ft=(e,t,n)=>{let r=Le(e);return t.x>=r.left-n&&t.x<=r.left+r.width+n&&t.y>=r.top-n&&t.y<=r.top+r.height+n};function ao(e){let t=e.getAttribute("data-navbar-item-swipe");if(t===null)return[];let n=t.split(/\s+/).filter(Boolean);return n.length?oi.filter(r=>n.includes(r)):k()?["left","right"]:["up","down"]}function Fa(e,t,n){let{distance:r,ratio:i,duration:s,delay:u}={...ri,...o.itemSwipe},y=e.clientX-t.x,L=e.clientY-t.y,N=n.axis??(Math.abs(y)>Math.abs(L)?"x":"y"),[b,H]=N==="x"?[y,L]:[L,y],B=N==="x"?b<0?"left":"right":b<0?"up":"down",C=n.movedAt??n.pressedAt,z=C-n.pressedAt>=u&&(s<=0||performance.now()-C<=s)&&Math.abs(b)>=r&&Math.abs(b)>=Math.abs(H)*i&&n.directions.includes(B),Z=Math.abs(b);return{direction:B,distance:Z,progress:Math.min(1,Z/(r||1)),ready:z}}let Oe;function no(e,t){if(!o.itemSwipe?.indicator)return;if(!t){Oe?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}Oe||(Oe=document.createElement("span"),Oe.className="lg-navbar__swipe-hint",Oe.setAttribute("aria-hidden","true"),a.append(Oe));let n=Le(e),r=6,i={up:{x:n.left+n.width/2,y:n.top-r},down:{x:n.left+n.width/2,y:n.top+n.height+r},left:{x:n.left-r,y:n.top+n.height/2},right:{x:n.left+n.width+r,y:n.top+n.height/2}}[t.direction],s=10+22*t.progress;Oe.style.setProperty("--_lg-hint-x",`${i.x}px`),Oe.style.setProperty("--_lg-hint-y",`${i.y}px`),Oe.style.setProperty("--_lg-hint-length",`${s}px`),Oe.style.setProperty("--_lg-hint-angle",`${si[t.direction]}deg`),Oe.classList.add("lg-navbar__swipe-hint--on"),Oe.classList.toggle("lg-navbar__swipe-hint--ready",t.ready)}function Ha(e,t){no(e,t),o.onItemSwipeProgress?.(e,t)}function Wa(e,t=!1){if(!f||f.id!==e.pointerId)return;let{dragging:n,draggedItem:r,free:i,openedOverflow:s,collapseBeforePreview:u,swipe:y,origin:L}=f;if(y?.active){f=void 0,a.classList.remove("lg-navbar--pressed"),a.hasPointerCapture(e.pointerId)&&a.releasePointerCapture(e.pointerId),V=performance.now();let B=t?void 0:Fa(e,L,y);B?.ready&&o.onItemSwipe?.(y.item,B.direction),Ha(y.item,null);return}let N=dt(e),b=n&&!t?i?ja(Nt(),N):jn(Nt(),On(e)):void 0;b&&(Ye(b)||b===j)&&!ft(b,N,4)&&(b=void 0),b&&Ae(b)?.host.contains(b)&&!ft(b,N,4)&&(b=void 0),f=void 0,n&&(Ct={value:eo(wt),at:performance.now()}),wt=[],a.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),nn=!1,P().forEach(B=>B.classList.remove("lg-navbar__preview")),a.hasPointerCapture(e.pointerId)&&a.releasePointerCapture(e.pointerId),n&&(M=!0);let H=u!==void 0&&b!==void 0&&(b===j||u&&bt(b)&&ft(b,N,4));u!==void 0&&(H?po(ye):(sa(u),b&&bt(b)&&u&&(b=void 0))),b&&!(H&&b===j)&&(r?Fn(r,b):Hn(b,{swipe:!0,keepOpen:s?.button===b})),s&&b!==s.button&&!(b&&s.host.contains(b))&&s.popover.hide({reason:"selection"}),de(),I!==void 0&&Qa(I)}a.addEventListener("dragstart",e=>{A()&&It(e)&&e.preventDefault()},{signal:d}),a.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;M=!1,V=-1/0;let t=It(e);if(!t||!A())return;let n=h||ln(t)&&!Ca(),r=h?[]:ao(t);!n&&!r.length||(f={id:e.pointerId,start:k()?e.clientY:e.clientX,crossStart:k()?e.clientX:e.clientY,origin:{x:e.clientX,y:e.clientY},free:$n(),dragging:!1,draggedItem:h?t:null,lens:n,...r.length?{swipe:{item:t,directions:r,active:!1,pressedAt:performance.now()}}:{}},n&&a.classList.add("lg-navbar--pressed"))},{signal:d}),window.addEventListener("pointermove",e=>{if(!f||f.id!==e.pointerId)return;let{swipe:t}=f;if(t&&!f.dragging){if(t.active){Ha(t.item,Fa(e,f.origin,t));return}let H=Math.abs(e.clientX-f.origin.x),B=Math.abs(e.clientY-f.origin.y),C=H>B?"x":"y";if(Math.max(H,B)>=6&&t.directions.some(z=>ii(z)===C)){t.active=!0,t.axis=C,t.movedAt=performance.now();try{a.setPointerCapture(e.pointerId)}catch{}a.classList.remove("lg-navbar--pressed"),ta(),Ha(t.item,Fa(e,f.origin,t));return}}if(!f.lens)return;let n=Nt(),r=n.some(Ye);if(n.length<2&&!r)return;if(!f.dragging){if(f.free){if(Math.hypot(e.clientX-f.origin.x,e.clientY-f.origin.y)<6)return}else{let H=Math.abs((k()?e.clientY:e.clientX)-f.start),B=Math.abs((k()?e.clientX:e.clientY)-f.crossStart);if(H<6||H<B)return}f.dragging=!0;try{a.setPointerCapture(e.pointerId)}catch{}yt(),ta(),a.classList.add("lg-navbar--dragging")}if(nn)return;if(f.free)return oo(e,n);let i=On(e),s=jn(n,i);if(!s)return;wt=[...wt.filter(H=>e.timeStamp-H.time<100),{position:i,time:e.timeStamp}],n=n.filter(H=>!Ae(H)?.host.contains(H));let u=n.map(st).sort((H,B)=>H.start-B.start),y=Wn(u,i),L=i-y/2,N=u[0].start,b=u[u.length-1].start+u[u.length-1].size-y;xt(s,y),U.set(pr(L,N,b,y)),P().forEach(H=>H.classList.toggle("lg-navbar__preview",H===s))},{passive:!0,signal:d});function ja(e,t){let n=ya();if(n&&!ft(n.host,t,12)){let r=e.filter(i=>!n.host.contains(i));if(r.length)return Vn(r,t)}return Vn(e,t)}function ro(e){if(!j)return!1;let t=Le(j);return Ot().some(n=>{if(!Ue(n)||!n.getClientRects().length)return!1;let r=Le(n);return ft(n,e,12)?!0:r.top<t.top&&e.y>=r.top&&e.y<=t.top+t.height/3&&e.x>=Math.min(r.left,t.left)-12&&e.x<=Math.max(r.left+r.width,t.left+t.width)+12})}function oo(e,t){if(!f)return;let n=dt(e),r=ja(t,n);if(!r)return;let i=j&&r===j&&ft(j,n,4);if(i&&f.collapseBeforePreview===void 0)f.collapseBeforePreview=ye,sa(!ye),t=Nt(),n=dt(e);else if(!i&&f.collapseBeforePreview!==void 0&&!(f.collapseBeforePreview&&ro(n))){let ne=f.collapseBeforePreview;if(delete f.collapseBeforePreview,sa(ne),t=Nt(),n=dt(e),r=ja(t,n),!r)return}let s=Ae(r),u=s?.button===r&&to(r,n),y=f.openedOverflow,L=y?.host.contains(r)&&ft(y.host,n,12);u&&!s.popover.open?(Ra(s),s.popover.open&&(f.openedOverflow=s),Sn()):y?.popover.open&&!u&&!L&&(y.popover.hide({reason:"selection"}),Sn()),wt=[...wt.filter(X=>e.timeStamp-X.time<100),{position:n.x,time:e.timeStamp}],P().forEach(X=>X.classList.toggle("lg-navbar__preview",X===r));let N=ma(r);if(a.classList.toggle("lg-navbar--lens-away",N),N)return;let b=Le(r),B=t.filter(X=>Ae(X)?.host.contains(X)!==s?.host.contains(r)?!1:Math.abs(Le(X).top-b.top)<4).map(X=>({start:Le(X).left,size:Le(X).width})).sort((X,ne)=>X.start-ne.start),C=Wn(B,n.x),z=B[0].start,Z=B[B.length-1].start+B[B.length-1].size-C;xt(r,C),U.set(pr(n.x-C/2,z,Z,C))}a.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0||!Mt("tap"))return;let t=It(e);t&&Kr(t).to(1)},{signal:d}),window.addEventListener("pointerup",ta,{signal:d}),window.addEventListener("pointercancel",ta,{signal:d}),window.addEventListener("pointerup",e=>Wa(e),{signal:d}),window.addEventListener("pointercancel",e=>Wa(e,!0),{signal:d}),a.addEventListener("lostpointercapture",e=>{e.target===a&&Wa(e,!0)},{signal:d}),a.addEventListener("click",e=>{e.detail===0||performance.now()-V>1e3||(V=-1/0,e.preventDefault(),e.stopImmediatePropagation())},{capture:!0,signal:d}),a.addEventListener("click",e=>{if(M&&e.detail>0){M=!1,e.stopPropagation();return}let t=It(e);!t||h||(Hn(t,{keyboard:e.detail===0}),e.detail>0&&Qr(t),de())},{signal:d}),a.addEventListener("focusin",e=>{if(!Ca()||!(e.target instanceof HTMLElement))return;let t=e.target.getBoundingClientRect(),n=a.getBoundingClientRect();k()?a.scrollTop+=Math.min(0,t.top-n.top)+Math.max(0,t.bottom-n.bottom):a.scrollLeft+=Math.min(0,t.left-n.left)+Math.max(0,t.right-n.right)},{signal:d}),Io(a,d,c,o,{vertical:k,buttonAt:It,reorderPeers:e=>ea(e).filter(t=>ge(t)&&!Ye(t)),moveTo:Fn});function Dn(e){T=e,e?a.dataset.lgNavbarPosition=e:delete a.dataset.lgNavbarPosition,a.classList.toggle("lg-navbar--vertical",k()),de(!0)}let at=!1,At="natural";function io(){a.classList.toggle("lg-navbar--equal",at),a.classList.toggle("lg-navbar--equal-truncate",at&&At==="truncate"),a.classList.toggle("lg-navbar--equal-grow",at&&At==="grow"),at&&At==="natural"&&!a.classList.contains("lg-navbar--multirow")&&P().some(e=>ge(e)&&!Ae(e)?.host.contains(e)&&!so(e))&&a.classList.remove("lg-navbar--equal")}function so(e){let t=getComputedStyle(e),n=e.getBoundingClientRect().width-parseFloat(t.paddingLeft)-parseFloat(t.paddingRight);return[...e.children].every(r=>r.classList.contains("lg-navbar__badge")||r.classList.contains("lg-navbar__sr")||r.getBoundingClientRect().width<=n+1)}function lo(e,t=At){at=e,At=t,de(!0)}function co(e){a.classList.toggle("lg-navbar--no-labels",!e),de(!0)}function Xn(e){if(e!==void 0&&!CSS.supports("background",e))throw new Error("Invalid navbar background.");e===void 0?a.style.removeProperty("--lg-nav-background"):a.style.setProperty("--lg-nav-background",e)}function Gn({style:e,accent:t,background:n,radius:r,blur:i,pressScale:s,dragScale:u,stretch:y}={}){function L(H){if(H===void 0)return;let B=typeof H=="number"?[H]:H;if(B.some(C=>!Number.isFinite(C)||C<=0))throw new RangeError("Lens scales must be positive finite numbers.");return B.join(" ")}if(i!==void 0&&(!Number.isFinite(i)||i<0))throw new RangeError("Lens blur must be a non-negative finite number.");if(y!==void 0&&(!Number.isFinite(y)||y<0||y>.5))throw new RangeError("Lens stretch must be between 0 and 0.5.");me=y??.12,me||Pe.set(0);let N=L(s),b=L(u);e?p.dataset.navbarLens=e:delete p.dataset.navbarLens;for(let[H,B]of[["--lg-nav-lens-accent",t],["--lg-nav-lens-background",n],["--lg-nav-lens-radius",r],["--lg-nav-lens-blur",i===void 0?void 0:`${i}px`],["--lg-nav-lens-press-scale",N],["--lg-nav-lens-drag-scale",b]])B===void 0?p.style.removeProperty(H):p.style.setProperty(H,B)}let Va={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},He=qo(a,Va,{items:P,closePopovers:()=>{Ut();for(let e of Q.values())e.hide()},markCurrent:Oa,sync:()=>de(!0),lastMore:()=>Ne().at(-1)?.button}),go=new Map(Object.values(Va).map(e=>[e,{value:a.style.getPropertyValue(e),priority:a.style.getPropertyPriority(e)}]));function Da(e={}){for(let[t,n]of Object.entries(Va)){let r=e[t];if(r)a.style.setProperty(n,r);else{let i=go.get(n);i?.value?a.style.setProperty(n,i.value,i.priority):a.style.removeProperty(n)}}Yn()}function Yn(){_e&&(Ge(),yt(),Yt())}let ie=o.collapsible===!0?{}:o.collapsible||void 0,ye=ie?.initial==="collapsed",ut=ye,$t=!1,Xa=!1,ra,Ga=Ce(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{Xa=!1,de()}}),oa=[],j,Ya,nt=new Map,Un=0,Ua=!1,ve=Ce(ye?0:1,()=>{Ua||(pt(),a.classList.contains("lg-navbar--split")&&Zn(oa,Ea(a).pad/2),Kn()||nr(!0))},{response:.4,dampingRatio:1,...ie?.spring,precision:.001,onRest:ia});function ia(){if(we=be(),ce=void 0,ra&&f?.collapseBeforePreview===void 0){let{value:e}=ra;ra=void 0,ar(e)}else Qe(ee.matches);f?.collapseBeforePreview!==void 0||!$t||($t=!1,o.onCollapseEnd?.(ut))}let Ka=[];function fo(){let e=Zt().filter(t=>t.getAttribute("aria-current")==="page");return o.warnOnMultipleCurrent&&e.length>1&&(e.length!==Ka.length||e.some((t,n)=>t!==Ka[n]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',a),Ka=e,e.reduce((t,n)=>!t||Y==="rows"&&Pt(n)>Pt(t)?n:t,void 0)}function Za(){let e=fo(),t=Ae(e);for(let{button:s}of Ne())s.toggleAttribute("data-navbar-overflow-current",t?.button===s);let n=ya();if(n&&ge(n.button))return n.button;let r=j instanceof HTMLButtonElement||j instanceof HTMLAnchorElement?j:void 0;if(Xa&&r&&a.contains(r)&&ge(r))return r;if(e&&bt(e)&&(ye||!ge(t?.button??e))){let s=t?.button??e;return!ye&&ve.value>.35&&s.getClientRects().length&&!s.hidden?s:Zt().find(u=>u.hasAttribute("data-navbar-collapsed-current")&&!bt(u)&&ge(u)&&!Se.has(u))??(r&&a.contains(r)&&ge(r)?r:void 0)??(t&&ge(t.button)?t.button:void 0)??oe().find(u=>!bt(u)&&!Se.has(u))}let i=t?.button??e;return i&&ge(i)?i:void 0}function Kn(){if(!f?.dragging||f.collapseBeforePreview===void 0)return!1;let e=P().find(t=>t.classList.contains("lg-navbar__preview")&&ge(t));if(e&&!Ae(e)?.host.contains(e)&&(xt(e,J),e===j)){let{start:t,size:n}=st(e);U.set(t+(n-J)/2)}return!0}function Zn(e,t){if(Ta(e.map(i=>i.map(({element:s})=>s)),a,t),!ie)return;let n=$e.filter(i=>i.parentElement===a),r=zt();e.forEach((i,s)=>{let u=i.every(({element:y,row:L})=>Ue(y,L,r));n[s]?.style.setProperty("opacity",u?String(ve.value):"1")})}function Ot(){let e=[...Se.keys()].filter(t=>Se.get(t)===a);return[...a.querySelectorAll(va),...De(a),...e].filter(t=>t!==j&&!Ye(t))}function zt(){return Math.max(1,...Ot().map(e=>Ze(e)??1))}function Ue(e,t=Ze(e)??1,n=zt()){return!!(ie&&Rt()&&Y==="rows"&&e!==j&&(!Ye(e)||W?.perRow===!0)&&!e.contains(j??null)&&(ie.rows?.includes(t)??t<n))}function uo(){if(!ie||!j?.hasAttribute("data-navbar-generated"))return;let e=zt(),t=[...a.querySelectorAll(va)].reverse().find(r=>!r.hidden&&(Ze(r)??1)===e)??a,n=Ne().find(({button:r})=>r.parentElement===t)?.button??null;(j.parentElement!==t||t!==a&&j.nextElementSibling!==n)&&t.insertBefore(j,n),t===a?j.dataset.navbarRow=String(e):delete j.dataset.navbarRow,j.hidden=!Rt()||Y!=="rows"||!Ot().some(r=>Ue(r,Ze(r)??1,e))}function rt(e){let t=nt.get(e);t&&(e.inert=t.inert,e.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),e.style.removeProperty("--_lg-collapse-height"),e.style.removeProperty("--_lg-collapse-padding"),e.style.removeProperty("--_lg-collapse-x"),e.style.removeProperty("--_lg-collapse-y"),nt.delete(e))}function pt(e=!1){let t=Math.min(1,Math.max(0,ve.value)),n=t>0&&t<1,r=!!(ie&&Rt()&&Y==="rows"&&!He.state),i=zt(),s=r?[...Ot(),...Ne().filter(({button:b})=>b.parentElement===a&&!b.hidden).map(({button:b})=>b)].filter(b=>!Ae(b)?.host.contains(b)&&Ue(b,Ze(b)??1,i)):[];for(let b of nt.keys())(!s.includes(b)||!n&&!ye&&t===1)&&rt(b);if(!r){a.classList.remove("lg-navbar--collapsing");return}n&&!a.classList.contains("lg-navbar--collapsing")&&(Un=Be(getComputedStyle(a).rowGap)*2),a.classList.toggle("lg-navbar--collapsing",n),a.style.setProperty("--_lg-collapse-progress",String(t));let u=t>0&&s.some(b=>e||!b.style.getPropertyValue("--_lg-collapse-height")),y=ie?.anchor,L=typeof y=="string"?a.querySelector(y):y,N=u?(L??j)?.getBoundingClientRect():void 0;for(let b of s)if(!(!ye&&t===1)){if(nt.has(b)||nt.set(b,{inert:b.inert}),(e||!b.style.getPropertyValue("--_lg-collapse-height"))&&t>0){b.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let H=getComputedStyle(b),B=b.getBoundingClientRect();if(b.style.setProperty("--_lg-collapse-height",`${B.height}px`),b.style.removeProperty("--_lg-collapse-x"),b.style.removeProperty("--_lg-collapse-y"),N){b.style.setProperty("--_lg-collapse-x",`${N.left+(N.width-B.width)/2-B.left}px`);let C=Math.sign(N.top-B.top)*Math.min(20,Math.abs(N.top-B.top));b.style.setProperty("--_lg-collapse-y",`${C}px`)}b.style.setProperty("--_lg-collapse-padding",H.paddingTop)}b.inert=!0,b.classList.toggle("lg-navbar__collapse-hidden",t===0),b.classList.toggle("lg-navbar__collapse-unit",n)}_t.forEach((b,H)=>{let C=[oa[H],oa[H+1]].some(z=>z?.every(({element:Z,row:X})=>Ue(Z,X,i)));n?b.style.height=`${Un*(C?t:1)}px`:b.style.removeProperty("height")})}function bt(e){let t=Se.get(e)??e.closest("[data-navbar-section]");return Ue(t&&t!==a?t:e)}function Jn(e){if(!ie||d.aborted)return;f&&delete f.collapseBeforePreview;let t=ut!==e;t&&($t=!0),ut=e,sa(e),t&&o.onCollapse?.(e),ve.moving||ia()}function po(e){ut!==e&&($t=!0,ut=e,o.onCollapse?.(e)),ve.moving||ia()}function Qn(){!ee.matches&&A()&&(Xa=!0,Ga.set(0),Ga.to(1)),Jn(!ye),de()}function sa(e){if(!(!ie||e===ye||d.aborted)){if(e&&document.activeElement instanceof HTMLElement){let t=document.activeElement,n=P().find(i=>i===t||i.contains(t)),r=n&&(Se.get(n)??n.closest("[data-navbar-section]")??n);r&&Ue(r)&&(j??oe().find(i=>!Ue(i.closest("[data-navbar-section]")??i)))?.focus({preventScroll:!0})}if(ye=e,Ut(),la(),ee.matches||!A()||Y!=="rows"||k())ve.set(e?0:1),Qe(!0);else{if(ce??(ce=xe()),!e&&ve.value===0){for(let t of nt.keys())rt(t);Ua=!0,ve.set(1e-4),Ua=!1,Qe(!1),pt(!0)}else ve.moving||pt(!0);ve.to(e?0:1)}}}function la(){if(!j||!ie||(j.setAttribute("aria-expanded",String(!ye)),!j.classList.contains("lg-navbar__collapse-toggle")))return;let e=ye?ie.showLabel??"Show":ie.hideLabel??"Hide";j.setAttribute("aria-label",e);let t=j.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");t&&(t.textContent=e);let n=j.querySelector(".lg-navbar__collapse-sizing");n&&(n.dataset.label=ye?ie.hideLabel??"Hide":ie.showLabel??"Show")}function er(){if(!(!ie||ie.toggle===!1)){if(ie.toggle instanceof HTMLElement){j=ie.toggle;let e=j,t=new AbortController,n=["data-navbar-action","data-navbar-overflow","aria-expanded"],r=n.map(i=>e.getAttribute(i));Ya=()=>{t.abort(),n.forEach((i,s)=>{let u=r[s];u===null?e.removeAttribute(i):e.setAttribute(i,u)})},e.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),Qn()},{signal:t.signal})}else{let e=document.createElement("button");j=e,e.type="button",e.className="lg-navbar__collapse-toggle",e.setAttribute("data-navbar-generated",""),e.setAttribute("data-navbar-no-swipe","");let t=bn("M6 9l6 6 6-6");t.setAttribute("data-navbar-icon",""),t.setAttribute("aria-hidden","true");let n=document.createElement("span");n.setAttribute("data-navbar-label","");let r=n.cloneNode();r.className="lg-navbar__collapse-sizing",r.setAttribute("aria-hidden","true"),e.append(t,n,r)}j.setAttribute("data-navbar-action",""),j.setAttribute("data-navbar-overflow","never"),la()}}function tr(){j?.hasAttribute("data-navbar-generated")&&j.remove(),Ya?.(),Ya=void 0,j=void 0}function bo(e){let t=ie;ie=e===!0?{}:e||void 0,(!t||!ie||(t.toggle??"auto")!==(ie.toggle??"auto"))&&(tr(),er());let n=ie?t?ut:ie.initial==="collapsed":!1;(!ie||!t)&&(ye=ut=n,$t=!1,ve.set(n?0:1)),la(),pt(!0)}function ar(e){let t=br(e);(t?.style!==W?.style||t?.surface!==W?.surface||t?.trigger!==W?.trigger||t?.label!==W?.label||t?.icon!==W?.icon||t?.moreLabel!==W?.moreLabel||t?.boundary!==W?.boundary)&&_a(),W=t,de(!1)}let ca,da=new Set,Et=Ce(0,e=>{a.style.setProperty("--_lg-compact",e.toFixed(4)),nr()},{response:.34,dampingRatio:1,precision:.002,onRest:e=>Ja(e>.5)});function nr(e=!1){let t=Za();if(f?.dragging)return;if(!t?.getClientRects().length){p.hidden=!0;return}xt(t,void 0,e&&!ee.matches);let n=st(t).start;e&&!ee.matches?Math.abs(n-U.target)>.05&&(yt(),U.to(n)):(U.set(n),Ge())}function Ja(e){a.classList.toggle("lg-navbar--compact",e),a.classList.remove("lg-navbar--compacting"),a.style.removeProperty("--_lg-compact");for(let t of da)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");da.clear(),de(!0),ve.moving&&pt(!0)}function Qa(e){if(f?.dragging){I=e;return}if(I=void 0,e!==le){if(le=e,o.onCompactChange?.(e),ee.matches||!A()){Et.set(e?1:0),Ja(e);return}a.classList.contains("lg-navbar--compacting")||(Et.set(e?0:1),a.style.setProperty("--_lg-compact",e?"0":"1")),a.classList.add("lg-navbar--compacting"),a.classList.remove("lg-navbar--compact");for(let t of a.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))da.add(t),t.style.setProperty("--_lg-label-w",`${t.scrollWidth+1}px`),t.style.setProperty("--_lg-label-h",`${t.scrollHeight}px`);Et.to(e?1:0),e||de(!0)}}function rr(e){ca?.(),ca=void 0,a.classList.toggle("lg-navbar--compactable",!!e),e&&(ca=xo(e===!0?{}:e,Qa))}let ot,vt=new Map,or,Ft=0;function vo(e){let t=vt.get(e);return t||(t=Ce(0,n=>{n<.001?e.style.removeProperty("--_lg-magnify"):e.style.setProperty("--_lg-magnify",n.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),vt.set(e,t)),t}function ir(){if(Ft=0,!ot)return;let e=or,t=ot.range;for(let n of P()){let r=0,i=ma(n);if(e&&ge(n)&&!i){let u=Le(n),y=e.x-(u.left+u.width/2),L=e.y-(u.top+u.height/2),N=k()?Math.abs(L):Math.abs(y),b=Math.max(0,k()?Math.abs(y)-u.width/2:Math.abs(L)-u.height/2),H=Math.hypot(N,b*1.5),B=!!f?.dragging&&b>0;r=H<t&&!B?(1+Math.cos(Math.PI*H/t))/2:0}let s=vt.get(n);(r>0||s&&s.target!==0)&&vo(n).to(r)}}function Ht(e){if(!(!ot||ee.matches)){if(or=e,!e){ir();return}Ft||(Ft=c.frame(ir))}}function en(){cancelAnimationFrame(Ft),Ft=0;for(let[e,t]of vt)t.stop(),e.style.removeProperty("--_lg-magnify");vt.clear()}function sr(e){let t=e===!0?{}:e||void 0;ot=t?{scale:t.scale??1.4,lift:t.lift??10,range:t.range??110}:void 0,a.classList.toggle("lg-navbar--magnify",!!ot),ot?(a.style.setProperty("--_lg-magnify-scale",String(ot.scale)),a.style.setProperty("--_lg-magnify-lift",`${ot.lift}px`)):(a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),en())}a.addEventListener("pointermove",e=>{e.pointerType==="mouse"&&!f&&Ht(dt(e))},{signal:d,passive:!0}),a.addEventListener("pointerleave",e=>{e.pointerType==="mouse"&&!f&&Ht(void 0)},{signal:d}),window.addEventListener("pointermove",e=>{if(!f||f.id!==e.pointerId)return;let t=dt(e);if(f.dragging&&!p.hidden&&!a.classList.contains("lg-navbar--lens-away")){let n=Le(p);k()?t.x=n.left+n.width/2:t.y=n.top+n.height/2}Ht(t)},{signal:d,passive:!0}),window.addEventListener("pointerup",e=>{e.pointerType!=="mouse"&&Ht(void 0)},{signal:d}),window.addEventListener("pointercancel",()=>Ht(void 0),{signal:d}),ee.addEventListener("change",()=>{if(ee.matches){en(),ve.moving&&(ve.set(ye?0:1),ia()),Et.moving&&(Et.stop(),Ja(le)),(U.moving||ke.moving)&&Qe(!0);for(let e of tt.keys())kt(e);for(let e of qt.keys())Bt(e)}},{signal:d});let lr=!1,tn=0,ga,cr=c.observe(new ResizeObserver(()=>{d.aborted||tn||(tn=c.frame(()=>{tn=0,!f?.dragging&&!ve.moving&&!a.classList.contains("lg-navbar--compacting")&&(lr?de(!0):Qe(!0)),lr=!0;let{width:e,height:t}=a.getBoundingClientRect();(!ga||ga.width!==e||ga.height!==t)&&(ga={width:e,height:t},o.onResize?.({width:e,height:t}))}))}));cr.observe(a),a.parentElement&&cr.observe(a.parentElement);let an=0;addEventListener("resize",()=>{an||(an=c.frame(()=>{an=0,(at||W||Y!=="row")&&!f?.dragging&&de(!0)}))},{signal:d,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>de(!0),{signal:d}),at=o.equalWidth??!1,At=o.equalWidthOverflow??"natural",le=o.compact??!1,a.classList.toggle("lg-navbar--compact",le),a.classList.toggle("lg-navbar--no-labels",!(o.labels??!0)),Xn(o.background),q.setTransparency(o.transparency),Da(o.colors);let nn=!1,rn;function ho(e){e!==rn&&(rn?.classList.remove("lg-navbar__preview"),rn=e,e?(a.classList.add("lg-navbar--dragging"),yt(),xt(e),U.to(st(e).start),e.classList.add("lg-navbar__preview")):(a.classList.remove("lg-navbar--dragging"),Ge(),de()))}function mo(e){if(nn=e,a.classList.toggle("lg-navbar--lens-away",e),e){for(let t of P())t.classList.remove("lg-navbar__preview");Ge()}else f?.dragging&&yt()}let dr=o.hoverNavigation&&Bo(a,o.hoverNavigation===!0?{}:o.hoverNavigation,e=>{let t=e?.closest("button, a[href]");return t&&P().includes(t)&&ge(t)&&!sn(t)&&ln(t)&&!t.closest("[data-navbar-no-hover]")?t:void 0},()=>A()&&!h,d,{handoff:ho,away:mo});Gn(o.lens),q.setContrast(o.contrast),rr(o.scrollCompact),sr(o.magnify),In(o.animations);let gr=ye;return gr&&(ye=!1,ve.set(1)),er(),Dn(T),gr&&(ye=!0,la(),ve.set(0),Qe(!0)),Bn=!0,{sync:()=>de(),setPosition:Dn,setLabels:co,setEqualWidth:lo,setBackground:Xn,setTransparency:q.setTransparency,refreshRefraction:()=>w?.refreshSources(),setColors:Da,refreshColors:Yn,setLens:Gn,setCollapsed:Jn,get collapsed(){return f?.collapseBeforePreview??ye},setItemHidden:Xr,update:Gr,setItemVisibility(e,{icon:t,label:n}){if(!P().includes(e))throw new Error("The button does not belong to this navbar.");t!==void 0&&e.toggleAttribute("data-navbar-hide-icon",!t),n!==void 0&&e.toggleAttribute("data-navbar-hide-label",!n),de(!0)},setReorderMode(e){h=!!(o.reorderable&&e),a.classList.toggle("lg-navbar--reordering",h),de(!0)},reorder:zn,select(e){if(!P().includes(e))throw new Error("The button does not belong to this navbar.");Oa(e),de()},setLayout(e,t){Y=e,re=t,de(!0)},setOverflow(e){ve.moving?ra={value:e}:ar(e)},get overflowItems(){return[...Kt]},openOverflow:jr,closeOverflow(){Ut()},setBadge(e,t){if(!P().includes(e)&&!e.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");S.set(e,t),de(!0)},setCompact:Qa,setScrollCompact:rr,get compact(){return le},setContrast:q.setContrast,setBackdrop:q.setBackdrop,showContextActions:(e,t)=>He.show(e,t),hideContextActions:()=>He.hide(),get contextActive(){return He.state!==void 0},setMagnify:sr,setAnimations:In,createPopover(e,t,n={}){if(!P().includes(e))throw new Error("The button does not belong to this navbar.");Q.get(e)?.destroy();let r=vr(e,t,{container:a,anchor:e.parentElement??a,spring:()=>Mt("popovers"),...n,bindTrigger:!1,className:`lg-navbar__popover${n.className?` ${n.className}`:""}`}),i=r.destroy,s=Object.assign(Object.create(r),{destroy(){i(),Q.get(e)===s&&Q.delete(e),de(!0)}});return Q.set(e,s),de(!0),s},destroy(){dr&&dr(),He.hide(!1);for(let e of[...Q.values()])e.destroy();S.destroy(),Ge();for(let e of tt.keys())kt(e);for(let e of qt.keys())Bt(e);for(let[e,t]of gt)t.stop(),e.style.removeProperty("--_lg-press");gt.clear();for(let[e,t]of aa)t.stop(),e.style.removeProperty("--_lg-bounce");aa.clear(),l.abort(),ve.stop(),ke.stop(),U.stop();for(let e of nt.keys())rt(e);a.style.removeProperty("--_lg-collapse-progress"),Ga.stop(),tr(),q.destroy(),ca?.(),Et.stop();for(let e of da)e.style.removeProperty("--_lg-label-w"),e.style.removeProperty("--_lg-label-h");a.style.removeProperty("--_lg-compact"),en(),a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),_a(),Rn(),qn(),w?.destroy(),x.destroy(),U.stop(),f&&a.hasPointerCapture(f.id)&&a.releasePointerCapture(f.id),P().forEach(e=>e.classList.remove("lg-navbar__preview")),he.forEach(e=>e.removeAttribute("aria-label")),delete a.dataset.lgNavbarPosition,a.removeAttribute("data-lg-navbar-backdrop"),a.style.removeProperty("--lg-nav-background"),a.style.removeProperty("--lg-nav-tint"),Da();for(let e of[...a.classList])(e==="lg-navbar"||e.startsWith("lg-navbar--"))&&a.classList.remove(e);p.remove(),Oe?.remove();for(let e of[a,...a.querySelectorAll("*")]){let t=v.get(e);for(let n of["class","style"])!t?.[n]&&e.getAttribute(n)?.trim()===""&&e.removeAttribute(n)}}}}var _r=`/* Theme defaults, each behind its public variable. Pages that opt into dark mode (color-scheme) get dark glass. */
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
`;function kr(){if(!document.getElementById("glass-navbar-css")){let a=document.createElement("style");a.id="glass-navbar-css",a.textContent=_r,document.head.append(a)}}var Ar=()=>100-parseFloat(document.documentElement.style.getPropertyValue("--tint")||"45"),Er=a=>Math.floor(a/Math.max(64,Math.min(78,innerWidth*.16))),Lr={layout:"row",equalWidth:!0,equalWidthOverflow:"truncate",contrast:{glow:!1,halo:!1},colors:{selected:"var(--accent)",unselected:"var(--text)"}};function pi(a,o){kr();let l=()=>o(Er(a.clientWidth-12));l();let d=hn(a,{...Lr,transparency:Ar(),refractionSources:!1,overflow:{maxVisible:0}});return{sync(){l(),d.sync()},setTransparency:c=>d.setTransparency(c),destroy:()=>d.destroy()}}var St=a=>a.querySelector("[data-navbar-label]")?.firstChild?.textContent?.trim()??"";function Mr(a){let o=a.querySelector("[data-navbar-icon]"),l=a.getAttribute("aria-label"),d=a.querySelector("[data-navbar-label]")?.textContent?.trim();return[St(a),l===d?"":l,o?.dataset.icon,o?.querySelector("img")?.getAttribute("src")].join("|")}var ci=["href","data-catalog-destination","data-navbar-overflow","data-navbar-active","aria-current"];function bi(a){kr();let o=0,l=0;function d(g){g.classList.remove("shelf-nav"),g.classList.add("shelf-nav--ready");let _=g.querySelectorAll("a");for(let w of _)w.getAttribute("aria-current")==="location"&&w.setAttribute("aria-current","page");l=_.length,o=g.querySelectorAll('[data-navbar-overflow="never"]').length,g.replaceChildren(..._)}d(a);let c=g=>{let _=Er(g-20);return Math.max(1,_-o-+(l>_))},v=hn(a,{...Lr,transparency:Ar(),refractionSources:!1,overflow:{maxVisible:c}});function p(g){let _=new Map([...a.querySelectorAll("a")].map(h=>[St(h),h])),w=[...g.querySelectorAll("a")];if(_.size!==w.length||a.querySelector("[aria-expanded=true]")||w.some(h=>{let I=_.get(St(h));return!I||Mr(I)!==Mr(h)}))return!1;let x=c(innerWidth),q=w.filter(h=>h.dataset.navbarOverflow==="never"||x-- >0).map(St),S=[...a.querySelectorAll(":scope > a")].map(St);if(q.join("|")!==S.join("|"))return!1;let T=!1;for(let h of w){let I=_.get(St(h));for(let f of ci){let M=h.getAttribute(f);I.getAttribute(f)!==M&&(M===null?I.removeAttribute(f):I.setAttribute(f,M),T||(T=f==="aria-current"||f==="data-navbar-active"))}}return T&&v.sync(),!0}return{sync:()=>v.sync(),select(){},update(g){d(g),p(g)||v.update(g)},setTransparency:g=>v.setTransparency(g),destroy:()=>v.destroy()}}export{bi as mountGlassNavbar,pi as mountGlassTabs};

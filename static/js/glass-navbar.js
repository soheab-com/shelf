function yo(a,i){let d=(typeof a.source=="function"?a.source:()=>a.source)()??window,c=Math.max(1,a.threshold??16),b=new AbortController,p=()=>{if(d instanceof HTMLElement)return Math.max(0,Math.min(d.scrollTop,d.scrollHeight-d.clientHeight));let y=document.scrollingElement??document.documentElement;return Math.max(0,Math.min(scrollY,y.scrollHeight-innerHeight))},g=!1,E=p(),_=0;return d.addEventListener("scroll",()=>{_||(_=requestAnimationFrame(()=>{_=0;let y=p();if(g){if(E=Math.max(E,y),E-y<c&&y>0)return;g=!1}else{if(E=Math.min(E,y),y-E<c)return;g=!0}E=y,i(g)}))},{passive:!0,signal:b.signal}),()=>{b.abort(),cancelAnimationFrame(_)}}var fn=new WeakMap;function wo(){fn=new WeakMap}function xo(a){let i=fn.get(a);if(i)return i;i=[];for(let l=a.parentElement;l&&l!==document.body;l=l.parentElement){let d=getComputedStyle(l);(d.overflowX!=="visible"||d.overflowY!=="visible")&&i.push(l)}return fn.set(a,i),i}function _o(a,i){let l=a.getBoundingClientRect(),d=l.width*l.height,c=0,b=0,p=!1;if(!d)return{tone:"light",busy:!1};for(let g of i){if(a.contains(g))continue;let E=(g.getAttribute("data-navbar-backdrop")??"").split(/\s+/),_=g.getBoundingClientRect(),y=Math.max(_.left,l.left),B=Math.min(_.right,l.right),S=Math.max(_.top,l.top),R=Math.min(_.bottom,l.bottom);if(B<=y||R<=S)continue;for(let z of xo(g)){if(z.contains(a))continue;let u=z.getBoundingClientRect();if(y=Math.max(y,u.left),B=Math.min(B,u.right),S=Math.max(S,u.top),R=Math.min(R,u.bottom),B<=y||R<=S)break}if(B<=y||R<=S)continue;let w=(B-y)*(R-S)/d;E.includes("dark")&&(c+=w),E.includes("light")&&(b+=w),E.includes("busy")&&w>.18&&(p=!0)}return{tone:c>=.5&&c>b?"dark":"light",busy:p}}function Mo(a,i,l){let d,c,b,p={tone:"light",busy:!1},g=null,E,_=0;function y(){let w=c?.adaptiveTint,z=typeof w=="object"?w.busy??34:34,u=w&&p.busy?Math.min(d??60,z):d;u!==g&&(g=u,a.classList.toggle("lg-navbar--custom-tint",u!==void 0),a.classList.toggle("lg-navbar--clear",u===100),l?.setTransparency(u),u===void 0?a.style.removeProperty("--lg-nav-tint"):a.style.setProperty("--lg-nav-tint",String(1-u/100)))}function B(){let w=c?.regions??"[data-navbar-backdrop]";return typeof w=="string"?document.querySelectorAll(w):w()}function S(){if(!c&&!b){a.hasAttribute("data-lg-navbar-backdrop")&&a.removeAttribute("data-lg-navbar-backdrop"),a.classList.remove("lg-navbar--busy"),p={tone:"light",busy:!1},y();return}let w=c?_o(a,B()):{tone:"light",busy:!1};p={tone:b?.tone??w.tone,busy:b?.busy??w.busy},a.getAttribute("data-lg-navbar-backdrop")!==p.tone&&a.setAttribute("data-lg-navbar-backdrop",p.tone),a.classList.toggle("lg-navbar--busy",p.busy),y()}function R(){_||(_=i.frame(()=>{_=0,S()}))}return{setTransparency(w){if(w!==void 0&&(!Number.isFinite(w)||w<0||w>100))throw new RangeError("Navbar transparency must be between 0 and 100.");d=w,y()},setContrast(w){if(c=w===!0?{}:w||void 0,a.classList.toggle("lg-navbar--no-halo",c?.halo===!1),a.classList.toggle("lg-navbar--no-glow",c?.glow===!1),E?.abort(),E=void 0,c){E=new AbortController;let z={passive:!0,capture:!0,signal:E.signal};addEventListener("scroll",R,z),addEventListener("resize",()=>{wo(),R()},z)}S()},setBackdrop(w){b=w&&(w.tone!==void 0||w.busy!==void 0)?{...w}:void 0,S()},update:S,destroy(){E?.abort()}}}var ko=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,Xt=new Set,gr=!1;function Ao(a){Xt.add(a),!(gr||typeof document>"u")&&(gr=!0,document.addEventListener("visibilitychange",()=>{if(document.hidden)for(let i of[...Xt])i()}))}function Ce(a,i,{response:l=.35,dampingRatio:d=1,precision:c=.1,onRest:b}={}){let p=(2*Math.PI/l)**2,g=4*Math.PI*d/l,E=a,_=0,y=a,B=0,S=0,R=()=>{cancelAnimationFrame(B),w()},w=()=>{Xt.delete(R),E=y,_=0,B=0,i(E),b?.(E)},z=u=>{let A=Math.min((u-S)/1e3,.1);S=u;let V=Math.max(4,Math.ceil(A*240));for(let Y=0;Y<V;Y++){let re=A/V;_+=(-p*(E-y)-g*_)*re,E+=_*re}if(Math.abs(_)<c*10&&Math.abs(E-y)<c){w();return}i(E),B=requestAnimationFrame(z)};return{to(u,A){if(y=u,ko()){cancelAnimationFrame(B),w();return}A!==void 0&&(_=A),B||(S=performance.now(),B=requestAnimationFrame(z),Ao(R))},set(u){Xt.delete(R),cancelAnimationFrame(B),B=0,E=y=u,_=0,i(E)},stop(){Xt.delete(R),cancelAnimationFrame(B),B=0,_=0},get value(){return E},get target(){return y},get moving(){return B!==0}}}var Lo=.55;function fr(a,i,l=Lo){if(i<=0||a===0)return 0;let d=(1-1/(l*Math.abs(a)/i+1))*i;return a<0?-d:d}function ur(a,i,l,d){return a>l?l+fr(a-l,d):a<i?i-fr(i-a,d):a}var Eo=0;function So(a){let i=new Map;function l(c,b,p,g){if(!a()){g?.();return}let E=Ce(b,_=>{c.style.scale=String(Math.max(0,_))},{response:.38,dampingRatio:.5,precision:.002,onRest:()=>{c.style.removeProperty("scale"),g?.()}});E.set(b),E.to(p)}function d(c,b){let p=i.get(c),g=b&&!("count"in b&&b.count<=0)?b:null;if(p&&(p.text.remove(),p.describedBy===null?c.removeAttribute("aria-describedby"):c.setAttribute("aria-describedby",p.describedBy),i.delete(c),!g)){let S=p.badge;l(S,1,0,()=>S.remove())}if(!g)return;let E=p?.badge??document.createElement("span"),_=E.textContent+(E.dataset.kind??"")+(E.dataset.tone??"");E.className="lg-navbar__badge",E.setAttribute("aria-hidden","true"),delete E.dataset.tone;let y=document.createElement("span");if(y.className="lg-navbar__sr",y.id=`lg-navbar-badge-${++Eo}`,"count"in g){let S=g.max??99;E.dataset.kind="count",E.textContent=g.count>S?`${S}+`:String(g.count),y.textContent=g.label??`${g.count} new`}else"dot"in g?(E.dataset.kind="dot",E.textContent="",y.textContent=g.label??"New"):(E.dataset.kind="status",E.dataset.tone=g.status,E.textContent="",y.textContent=g.label);let B=c.getAttribute("aria-describedby");p||c.append(E),c.append(y),c.setAttribute("aria-describedby",[B,y.id].filter(Boolean).join(" ")),i.set(c,{badge:E,text:y,describedBy:B}),p?_!==E.textContent+(E.dataset.kind??"")+(E.dataset.tone??"")&&l(E,1.35,1):l(E,0,1)}return{entries:i,set:d,forget:c=>{i.delete(c)},destroy(){for(let[c,b]of i)b.badge.remove(),b.text.remove(),b.describedBy===null?c.removeAttribute("aria-describedby"):c.setAttribute("aria-describedby",b.describedBy);i.clear()}}}var mr=":scope > button, :scope > a[href]",un="data-navbar-context",Co="M5 12h.01M12 12h.01M19 12h.01",Po="M12 5h.01M12 12h.01M12 19h.01",ba=":scope > [data-navbar-section]",De=a=>[...a.querySelectorAll(mr)],on=a=>a.hasAttribute("data-navbar-action"),sn=a=>!a.closest("[data-navbar-no-swipe]"),ge=a=>!a.hidden&&!(a instanceof HTMLButtonElement&&a.disabled)&&!a.closest("[inert]")&&a.getClientRects().length>0&&!(a.hasAttribute("data-navbar-hide-icon")&&a.hasAttribute("data-navbar-hide-label")),Ze=a=>{let i=Number(a.getAttribute("data-navbar-row"));return Number.isFinite(i)&&i>0?i:void 0},Ie=a=>parseFloat(a)||0;function pn(a){let i="http://www.w3.org/2000/svg",l=document.createElementNS(i,"svg");for(let[c,b]of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2.6","stroke-linecap":"round","aria-hidden":"true"}))l.setAttribute(c,b);l.setAttribute("data-navbar-icon","");let d=document.createElementNS(i,"path");return d.setAttribute("d",a),l.append(d),l}function pr(a){if(a)return a===!0?{style:"menu"}:typeof a=="string"?{style:a}:a}function To(a,i,l){let d;function c(p,g={}){d&&b(!1),l.closePopovers();let E=a.contains(document.activeElement),_=g.placement??"replace",y=_ instanceof HTMLElement?_:void 0;if(y&&(!a.contains(y)||y===a))throw new Error("The placement must be a section or item of this navbar.");let B=y!==void 0&&!y.hasAttribute("data-navbar-section"),S=p.map(A=>({node:A,className:A.className,style:A.getAttribute("style")})),R;if(g.back){let A=g.back===!0?{}:g.back;R=document.createElement("button"),R.type="button",R.className="lg-navbar__back";for(let re of["data-navbar-action","data-navbar-generated","data-navbar-overflow"])R.setAttribute(re,re==="data-navbar-overflow"?"never":"");let V=A.icon?A.icon.cloneNode(!0):pn("M15 5l-7 7 7 7");V.setAttribute("data-navbar-icon",""),V.setAttribute("aria-hidden","true");let Y=document.createElement("span");Y.setAttribute("data-navbar-label",""),Y.textContent=A.label??"Back",R.append(V,Y)}let w=[],z=R?[R,...p]:[...p];if(B)w.push(...z);else{let A;for(let V of z){if(V.hasAttribute("data-navbar-section")){A=void 0,w.push(V);continue}A||(A=document.createElement("div"),A.setAttribute("data-navbar-section",""),A.setAttribute("data-navbar-generated",""),w.push(A)),A.append(V)}}let u=g.look;for(let A of w)if(A.setAttribute(un,""),g.className&&A.classList.add(...g.className.split(/\s+/).filter(Boolean)),!!u){for(let[V,Y]of Object.entries(i)){let re=u.colors?.[V];re&&A.style.setProperty(Y,re)}u.background!==void 0&&CSS.supports("background",u.background)&&A.style.setProperty("--lg-nav-background",u.background),u.transparency!==void 0&&A.style.setProperty("--lg-nav-tint",String(1-Math.min(100,Math.max(0,u.transparency))/100))}if(d={inserted:w,restore:S,back:R,replace:_==="replace",hidden:y,onBack:g.onBack,current:l.items().find(A=>A.getAttribute("aria-current")==="page"),label:a.getAttribute("aria-label")},_==="replace")a.append(...w),a.classList.add("lg-navbar--context"),a.classList.remove("lg-navbar--multirow","lg-navbar--wrap","lg-navbar--split"),a.style.removeProperty("--_lg-rows-width");else if(_==="start"){let A=[...a.children].find(V=>V.matches("[data-navbar-section], button, a[href]"));for(let V of w)a.insertBefore(V,A??null)}else _==="end"?a.append(...w):y&&(y.after(...w),y.setAttribute("data-navbar-context-hidden",""));g.label&&a.setAttribute("aria-label",g.label),l.sync(),E&&(R??l.items().find(A=>w.some(V=>V.contains(A))&&ge(A)))?.focus({preventScroll:!0})}function b(p=!0){if(!d)return;let{inserted:g,restore:E,current:_,label:y,hidden:B,back:S}=d,R=g.some(w=>w.contains(document.activeElement));for(let w of g){for(let z of w.querySelectorAll('[aria-current="page"]'))z.removeAttribute("aria-current");w.getAttribute("aria-current")==="page"&&w.removeAttribute("aria-current"),w.remove()}S?.remove();for(let{node:w,className:z,style:u}of E)w.remove(),w.removeAttribute(un),w.className=z,u===null?w.removeAttribute("style"):w.setAttribute("style",u);B?.removeAttribute("data-navbar-context-hidden"),d=void 0,a.classList.remove("lg-navbar--context"),y===null?a.removeAttribute("aria-label"):a.setAttribute("aria-label",y),_?.isConnected&&l.markCurrent(_),l.sync(),p&&R&&(_&&ge(_)?_:l.lastMore()??l.items().find(ge))?.focus({preventScroll:!0})}return{get state(){return d},show:c,hide:b}}var ln=new Map;function Ro(a,i,l,d,c,b){let p=i.group?ln.get(i.group)??new Set:void 0,g={itemAt:l,enabled:d,hooks:b};p&&i.group&&(i.swipe!==!1&&a.classList.add("lg-navbar--hover-group"),p.add(g),ln.set(i.group,p));function E(M,x){let D=l(M);if(D||!x||!p)return D;for(let k of p){if(k===g||!k.enabled())continue;let P=k.itemAt(M);if(P)return P}}let _=matchMedia("(prefers-reduced-motion: reduce)"),y,B,S,R,w,z,u=!1,A=0,V=0,Y;function re(M){let x=M&&p&&!l(M)?[...p].find(D=>D!==g&&D.enabled()&&D.itemAt(M)):void 0;Y&&Y!==x&&Y.hooks?.handoff(void 0),x&&x.hooks?.handoff(M),!!x!=!!Y&&b?.away(!!x),Y=x}function W(M){re(void 0),clearTimeout(w),R=void 0;let x=z;if(z=void 0,!!u&&(u=!1,M&&!i.keep)){for(let{scroller:D,x:k,y:P}of x??[])D.scrollTo({left:k,top:P,behavior:_.matches?"instant":"smooth"});i.onPreviewEnd?.()}}function le(M,x){if(i.onPreview){u=!0,i.onPreview(M);return}if(!(M instanceof HTMLAnchorElement))return;let D=new URL(M.href),k=new URL(location.href);if(!D.hash||D.origin!==k.origin||D.pathname!==k.pathname||D.search!==k.search)return;let P;try{P=decodeURIComponent(D.hash.slice(1))}catch{return}let oe=document.getElementById(P);if(oe){z??(z=[{scroller:window,x:scrollX,y:scrollY}]);for(let J=oe.parentElement;J&&J!==document.scrollingElement;J=J.parentElement)!z.some(({scroller:ee})=>ee===J)&&(J.scrollHeight>J.clientHeight||J.scrollWidth>J.clientWidth)&&z.push({scroller:J,x:J.scrollLeft,y:J.scrollTop});u=!0,oe.scrollIntoView({block:"start",behavior:x||_.matches?"instant":"smooth"})}}function he(M,x=!1){A=M.clientX,V=M.clientY;let D=d()?E(document.elementFromPoint(A,V),x):void 0;if(!D){W(!0);return}if(x&&re(D),R===D)return;clearTimeout(w),R=D;let k=Number.isFinite(i.delay)?Math.max(0,i.delay??0):0,P=()=>{d()&&E(document.elementFromPoint(A,V),x)===D&&le(D,x)};k?w=setTimeout(P,k):P()}let Q=M=>{M.pointerType!=="touch"&&!M.buttons&&he(M)};return a.addEventListener("pointerover",Q,{signal:c}),a.addEventListener("pointermove",Q,{signal:c}),a.addEventListener("pointerleave",()=>{!y&&!S&&W(!0)},{signal:c}),a.addEventListener("pointerdown",M=>{W(!1),i.swipe!==!1&&M.pointerType==="touch"&&M.isPrimary&&(B=M.pointerId),i.swipe!==!1&&M.pointerType!=="touch"&&M.isPrimary&&M.button===0&&M.target instanceof Element&&l(M.target)&&(y={id:M.pointerId,x:M.clientX,y:M.clientY})},{signal:c}),window.addEventListener("pointermove",M=>{y?.id===M.pointerId&&Math.hypot(y.x-M.clientX,y.y-M.clientY)>=8&&he(M,!0)},{signal:c,passive:!0}),window.addEventListener("pointerup",M=>{if(y?.id!==M.pointerId&&!(S&&B===M.pointerId))return;let x=document.elementFromPoint(M.clientX,M.clientY),D=l(x),k=d()?E(x,!0):void 0,P=y??S;y=void 0,k&&!D&&P&&Math.hypot(M.clientX-P.x,M.clientY-P.y)>=8?(S=void 0,M.stopImmediatePropagation(),window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:M.pointerId})),k.click(),W(!1)):M.pointerType!=="touch"&&W(!D)},{capture:!0,signal:c}),window.addEventListener("pointercancel",M=>{y?.id===M.pointerId&&(y=void 0,W(!0))},{signal:c}),a.addEventListener("touchstart",M=>{if(i.swipe===!1||!d()||M.touches.length!==1||!(M.target instanceof Element)||!l(M.target))return;let x=M.touches[0];S={id:x.identifier,x:x.clientX,y:x.clientY}},{signal:c,passive:!0}),a.addEventListener("touchmove",M=>{let x=M.touches.length===1?M.touches[0]:void 0;S&&x?.identifier===S.id&&Math.hypot(x.clientX-S.x,x.clientY-S.y)>=8&&he(x,!0)},{signal:c,passive:!0}),a.addEventListener("touchend",M=>{if(!S)return;let x=[...M.changedTouches].find(J=>J.identifier===S?.id);if(!x)return;let D=S;S=void 0;let k=document.elementFromPoint(x.clientX,x.clientY),P=l(k),oe=d()?E(k,!0):void 0;oe&&!P&&Math.hypot(x.clientX-D.x,x.clientY-D.y)>=8?(B!==void 0&&window.dispatchEvent(new PointerEvent("pointercancel",{pointerId:B})),M.cancelable&&M.preventDefault(),oe.click(),W(!1)):W(!P),B=void 0},{signal:c}),a.addEventListener("touchcancel",()=>{S&&(S=void 0,W(!0))},{signal:c}),window.addEventListener("wheel",()=>W(!1),{signal:c,passive:!0}),a.addEventListener("click",()=>W(!1),{signal:c,capture:!0}),()=>{y=S=void 0,W(!1),p&&i.group&&(a.classList.remove("lg-navbar--hover-group"),p.delete(g),p.size||ln.delete(i.group))}}function Bo(a,i,l,d,c){function b(_){let y=_.closest(".lg-popover");return[...(y??a).querySelectorAll("button, a[href]")].filter(S=>S.closest("[inert]")||S.hidden||!S.getClientRects().length||S instanceof HTMLButtonElement&&S.disabled?!1:!!y||!S.closest(".lg-popover"))}function p(_,y){let B=_.map(R=>({control:R,box:R.getBoundingClientRect()}));B.sort((R,w)=>R.box.top-w.box.top);let S=[];for(let R of B){let w=S.at(-1),z=R.box.top+R.box.height/2;w&&z<w[0].box.bottom?w.push(R):S.push([R])}return S.map(R=>R.sort((w,z)=>y?z.box.left-w.box.left:w.box.left-z.box.left).map(({control:w})=>w))}a.addEventListener("keydown",_=>{if(d.keyboardNavigation===!1||_.altKey||_.ctrlKey||_.metaKey||_.shiftKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(_.key))return;let y=_.target instanceof HTMLElement?_.target.closest("button, a[href]"):null;if(!y||!a.contains(y))return;let B=b(y);if(!B.includes(y))return;let S=getComputedStyle(a).direction==="rtl",w=!!y.closest(".lg-popover")||c.vertical(),z=w?[B]:p(B,S),u=z.flat(),A;if(_.key==="Home")A=u[0];else if(_.key==="End")A=u.at(-1);else if(w){let V=_.key==="ArrowDown"?1:_.key==="ArrowUp"?-1:0;if(!V)return;A=u[(u.indexOf(y)+V+u.length)%u.length]}else if(_.key==="ArrowLeft"||_.key==="ArrowRight"){let V=_.key==="ArrowRight"!==S;A=u[(u.indexOf(y)+(V?1:-1)+u.length)%u.length]}else{let V=z.findIndex(le=>le.includes(y)),Y=z[V+(_.key==="ArrowDown"?1:-1)];if(!Y)return;let re=y.getBoundingClientRect(),W=re.left+re.width/2;A=Y.reduce((le,he)=>{let Q=M=>{let x=M.getBoundingClientRect();return Math.abs(x.left+x.width/2-W)};return Q(he)<Q(le)?he:le})}!A||A===y||(_.preventDefault(),A.focus())},{signal:i});let g;function E(_){g||(g=document.createElement("span"),g.className="lg-navbar__sr",g.setAttribute("role","status"),g.setAttribute("aria-live","polite"),a.append(g),l.add(()=>g?.remove())),g.textContent="",l.frame(()=>{g&&(g.textContent=_)})}a.addEventListener("keydown",_=>{if(!d.reorderable||!_.altKey)return;let y=c.buttonAt(_);if(!y)return;let B=!c.vertical()&&getComputedStyle(a).direction==="rtl",S=_.key===(c.vertical()?"ArrowUp":"ArrowLeft")?-1:_.key===(c.vertical()?"ArrowDown":"ArrowRight")?1:0,R=B?-S:S,w=c.reorderPeers(y),z=w[w.indexOf(y)+R];if(!R||!z)return;_.preventDefault(),c.moveTo(y,z);let u=c.reorderPeers(y),A=u.indexOf(y)+1;E(d.reorderAnnouncement?.(y,A,u.length)??`Moved ${y.getAttribute("aria-label")||y.textContent?.trim()||"item"} to position ${A} of ${u.length}`)},{signal:i})}function Io(a){let i=[],l=new Set,d=a.aborted,c=()=>{d=!0;for(let b of l)cancelAnimationFrame(b);l.clear();for(let b of i.splice(0).reverse())try{b()}catch(p){queueMicrotask(()=>{throw p})}};return d||a.addEventListener("abort",c,{once:!0}),{add(b){return d?b():i.push(b),b},frame(b){if(d)return 0;let p=requestAnimationFrame(g=>{l.delete(p),b(g)});return l.add(p),p},observe(b){return d?b.disconnect():i.push(()=>b.disconnect()),b},get disposed(){return d}}}function bn(a,i){let l=typeof a=="function"?a(i):typeof a=="object"?Object.entries(a).filter(([d])=>Number(d)<=i).sort(([d],[c])=>Number(c)-Number(d))[0]?.[1]:a;return l===void 0||Number.isNaN(l)?1/0:Math.max(0,Math.floor(l))}function qo(a,i){let l=a?.trim();if(!l)return 1/0;if(!l.includes(":"))return bn(Number(l),i);let d={};for(let c of l.matchAll(/(?:^|\s)(\d+):(\d+|none)(?=\s|$)/g))d[Number(c[1])]=c[2]==="none"?1/0:Number(c[2]);return bn(d,i)}var No=0,$o=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,Oo='button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function br(a,i,l={}){let d=new AbortController,{signal:c}=d,b=l.container??a.closest(".lg-navbar")??document.body,p=b===document.body,g=document.createElement("div");g.className=`lg-popover${l.className?` ${l.className}`:""}`,g.id=`lg-popover-${++No}`,g.hidden=!0,g.setAttribute("role","group");let E=l.label??a.getAttribute("aria-label")??a.textContent?.trim();E&&g.setAttribute("aria-label",E),p&&(g.style.position="fixed");let _=document.createElement("div");if(_.className="lg-popover__body",g.append(_),l.pointer!==!1){let k=document.createElement("span");k.className="lg-popover__pointer",k.setAttribute("aria-hidden","true"),g.append(k)}b.append(g);let y={controls:a.getAttribute("aria-controls"),expanded:a.getAttribute("aria-expanded"),popup:a.getAttribute("aria-haspopup")};a.setAttribute("aria-controls",g.id),a.setAttribute("aria-expanded","false");let B=!1,S=0;function R(k){_.replaceChildren(...k instanceof Node?[k]:k),B&&z()}R(i);function w(){if(l.boundary)return l.boundary.getBoundingClientRect();let k=window.visualViewport,P=k?.offsetLeft??0,oe=k?.offsetTop??0,J=P+(k?.width??document.documentElement.clientWidth),ee=oe+(k?.height??innerHeight);for(let U=b.parentElement;U&&U!==document.body;U=U.parentElement){if(getComputedStyle(U).overflow==="visible")continue;let me=U.getBoundingClientRect();P=Math.max(P,me.left),oe=Math.max(oe,me.top),J=Math.min(J,me.right),ee=Math.min(ee,me.bottom)}return new DOMRect(P,oe,Math.max(0,J-P),Math.max(0,ee-oe))}function z(){if(!B)return;let k=w(),P=a.getBoundingClientRect(),J=((typeof l.anchor=="function"?l.anchor():l.anchor)??a).getBoundingClientRect(),ee=l.gap??10,U=8,me=J.top-k.top-U,Le=k.bottom-J.bottom-U;_.style.maxHeight=`${Math.max(120,Math.max(me,Le)-ee-10)}px`,g.style.setProperty("--_lg-popover-room",`${Math.max(120,k.width-2*U)}px`);let qe=g.offsetWidth,Pe=g.offsetHeight,h=l.placement==="below"?"below":l.placement==="above"||P.top+P.height/2>k.top+k.height/2?"above":"below";h==="above"&&me<Pe+ee&&Le>me?h="below":h==="below"&&Le<Pe+ee&&me>Le&&(h="above");let T=P.left+P.width/2,N=Math.max(k.left+U,Math.min(T-qe/2,k.right-U-qe)),F=h==="above"?J.top-ee-Pe:J.bottom+ee,te=0,K=0;if(!p){let ce=b.getBoundingClientRect();te=ce.left+b.clientLeft-b.scrollLeft,K=ce.top+b.clientTop-b.scrollTop}g.style.left=`${Math.round(N-te)}px`,g.style.top=`${Math.round(F-K)}px`,g.dataset.side=h;let G=parseFloat(getComputedStyle(g).borderTopLeftRadius)||12,pe=Math.min(qe/2,Math.max(10,Math.min(G,Pe/2)));g.style.setProperty("--lg-popover-pointer-x",`${Math.max(pe,Math.min(qe-pe,T-N))}px`)}function u(){S||(S=requestAnimationFrame(()=>{S=0,z()}))}let A,V,Y=()=>typeof l.spring=="function"?l.spring():!!l.spring;function re(k){let P=Y();if(!A||V!==P){let oe=A?.value??0;A?.stop(),V=P,A=Ce(oe,J=>{let ee=g.dataset.side==="below"?-6:6;g.style.opacity=String(Math.max(0,Math.min(1,J))),g.style.transform=`translateY(${(ee*(1-J)).toFixed(2)}px) scale(${(.9+.1*J).toFixed(4)})`},{response:P?.34:.26,dampingRatio:P?.72:1,precision:.002,onRest:J=>{if(J<.5)return W();g.style.removeProperty("opacity"),g.style.removeProperty("transform")}})}g.hidden=!1,g.style.pointerEvents=k?"":"none",k?g.removeAttribute("inert"):g.setAttribute("inert",""),A.moving||A.set(A.value),A.to(k?1:0)}function W(){A?.stop();for(let k of["opacity","transform","pointer-events"])g.style.removeProperty(k);g.removeAttribute("inert"),g.hidden=!0}function le(k){if($o()){W(),A=void 0,g.hidden=!k;return}re(k)}function he({focus:k=!1}={}){c.aborted||(B||(B=!0,a.setAttribute("aria-expanded","true"),g.hidden=!1,z(),le(!0),l.onOpen?.()),k&&g.querySelector(Oo)?.focus({preventScroll:!0}))}function Q({restoreFocus:k,reason:P="api"}={}){if(!B)return;let oe=g.contains(document.activeElement);B=!1,a.setAttribute("aria-expanded","false"),le(!1),(k??oe)&&a.focus({preventScroll:!0}),l.onClose?.(P)}function M(k){B?Q({reason:"trigger"}):he(k)}l.bindTrigger!==!1&&a.addEventListener("click",k=>M({focus:k.detail===0}),{signal:c});let x;document.addEventListener("pointerdown",k=>{!B||!(k.target instanceof Node)||g.contains(k.target)||a.contains(k.target)||(l.closeOnScroll||k.pointerType==="mouse"?Q({reason:"outside"}):x={id:k.pointerId,x:k.clientX,y:k.clientY})},{capture:!0,signal:c}),document.addEventListener("pointermove",k=>{x?.id===k.pointerId&&Math.hypot(k.clientX-x.x,k.clientY-x.y)>10&&(x=void 0)},{capture:!0,passive:!0,signal:c}),document.addEventListener("pointercancel",()=>{x=void 0},{capture:!0,signal:c}),document.addEventListener("pointerup",k=>{x?.id===k.pointerId&&(x=void 0,B&&Q({reason:"outside"}))},{capture:!0,signal:c}),addEventListener("scroll",k=>{x&&(x=void 0),l.closeOnScroll&&B&&!(k.target instanceof Node&&g.contains(k.target))&&Q({reason:"scroll"})},{passive:!0,capture:!0,signal:c}),document.addEventListener("keydown",k=>{if(!B||k.key!=="Escape")return;let P=g.contains(document.activeElement)||a===document.activeElement;Q({reason:"escape",restoreFocus:P})},{signal:c}),g.addEventListener("focusout",k=>{let P=k.relatedTarget;B&&P instanceof Node&&!g.contains(P)&&!a.contains(P)&&Q({reason:"outside",restoreFocus:!1})},{signal:c}),g.addEventListener("click",k=>{if(l.closeOnSelect===!1||!(k.target instanceof Element))return;let P=k.target.closest("button, a[href]");P&&g.contains(P)&&Q({reason:"selection",restoreFocus:k.detail===0})},{signal:c}),addEventListener("resize",u,{passive:!0,signal:c}),addEventListener("scroll",u,{passive:!0,capture:!0,signal:c});let D=new ResizeObserver(u);return D.observe(g),D.observe(a),{element:g,body:_,trigger:a,get open(){return B},show:he,hide:Q,toggle:M,position:z,setContent:R,destroy(){d.abort(),D.disconnect(),cancelAnimationFrame(S),A?.stop(),g.remove();for(let[k,P]of[["aria-controls",y.controls],["aria-expanded",y.expanded],["aria-haspopup",y.popup]])P===null?a.removeAttribute(k):a.setAttribute(k,P)}}}var zo="http://www.w3.org/2000/svg",Fo=0;function Je(a,i){let l=document.createElementNS(zo,a);for(let[d,c]of Object.entries(i))l.setAttribute(d,String(c));return l}var Ho=1.5,vr=1,Wo=.5,Et=128,cn=a=>(1-(1-a)**4)**.25;function jo(){let a=new Float64Array(Et+1),i=1/Et;for(let l=0;l<=Et;l++){let d=Math.min(1,Math.max(i/4,l*i)),c=Math.max(0,d-i/4),b=Math.min(1,d+i/4),p=(cn(b)-cn(c))/(b-c)*vr,g=Math.atan(p),E=Math.asin(Math.sin(g)/Ho);a[l]=Math.tan(g-E)*(cn(d)*vr+Wo)}return a[Et]=0,a}var Dt;function yr(a){Dt??(Dt=jo());let i=Math.min(1,Math.max(0,a))*Et,l=Math.min(Et-1,Math.floor(i));return Dt[l]+(Dt[l+1]-Dt[l])*(i-l)}function wr(a,i){if(i==="clear"){let d=Math.max(6,Math.min(48,a*.95));return{rim:d,scale:Math.ceil(d*1.05),kind:i}}if(i==="fold")return{rim:Math.max(6,a*.7),scale:Math.round(a*3),kind:i};let l=Math.max(6,a*.8);return{rim:l,scale:Math.ceil(2*l*yr(0))+1,kind:i}}function Vo(a,i,l,d){let c=new Uint8ClampedArray(a*i*4),b=Math.max(4,Math.min(l,a/2,i/2)),{rim:p,scale:g}=wr(b,d),E=(R,w)=>Math.sign(R)*Math.max(0,Math.abs(R)-w),_=a/2-b,y=i/2-b,B=Math.max(0,Math.ceil(b-.5)),S=(R,w,z,u)=>{let A=(w*a+R)*4;c[A]=z,c[A+1]=u,c[A+2]=128,c[A+3]=255};for(let R=0;R<Math.ceil(i/2);R++){let w=R+.5-i/2,z=E(w,y),u=i-1-R;for(let A=0;A<Math.ceil(a/2);A++){if(A>B){let x=(R*a+B)*4,D=(u*a+B)*4;S(A,R,c[x],c[x+1]),S(a-1-A,R,c[x],c[x+1]),S(A,u,c[D],c[D+1]),S(a-1-A,u,c[D],c[D+1]);continue}let V=A+.5-a/2,Y=E(V,_),re=Math.hypot(Y,z),W;if(d==="clear"){let x=Math.min(p,Math.max(0,b-re));W=x-p*(x/p)**4}else if(d==="fold"){let x=Math.min(1,Math.max(0,(re-b+p)/p));W=-(1-Math.sqrt(1-x*x))*g/2}else W=-yr((b-re)/p)*p;let le=W*255/g/(re||1),he=Y*le,Q=z*le,M=x=>Math.min(255,Math.max(0,x));S(A,R,M(128+he),M(128+Q)),S(a-1-A,R,M(128-he),M(128+Q)),S(A,u,M(128+he),M(128-Q)),S(a-1-A,u,M(128-he),M(128-Q))}}return c}var mt=new Map,Do=24;function Xo(a,i,l,d){let c=`${a}x${i}r${l}${d}`,b=mt.get(c);if(b)return mt.delete(c),mt.set(c,b),b;let p=Go(a,i,l,d);return p&&(mt.set(c,p),mt.size>Do&&mt.delete(mt.keys().next().value)),p}function Go(a,i,l,d){let c=document.createElement("canvas");c.width=a,c.height=i;let b=c.getContext("2d");if(!b)return null;let p=b.createImageData(a,i);return p.data.set(Vo(a,i,l,d)),b.putImageData(p,0,0),c.toDataURL()}function Yo(a,i){let l=(c,b)=>Je("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:c,result:b});if(i)return[l(a,"bent")];let d=(c,b,p)=>Je("feColorMatrix",{in:b,type:"matrix",result:p,values:[0,1,2].map(g=>[0,1,2,3,4].map(E=>g===c&&E===g?1:0).join(" ")).concat("0 0 0 1 0").join(" ")});return[l(a*(1-hr),"red"),d(0,"red","r"),l(a,"green"),d(1,"green","g"),l(a*(1+hr),"blue"),d(2,"blue","b"),Je("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}),Je("feBlend",{in:"rg",in2:"b",mode:"screen"})]}var hr=.06,dn="--lg-nav-refraction-filter",gn="--lg-nav-blur";function Uo(){return navigator.userAgentData?.brands?.some(({brand:i})=>i==="Chromium")?!0:/Chrome\//.test(navigator.userAgent)}function Ko(){if(CSS.supports("backdrop-filter","url(#lg-navbar-test)")&&Uo())return"backdrop";if(CSS.supports("filter","url(#lg-navbar-test)"))return"copy"}function Zo(a,i,l){let d=l??"[data-navbar-refract]",c=Je("svg",{"aria-hidden":"true",class:"lg-navbar__refraction-assets"}),b=new Map,p=matchMedia("(prefers-reduced-transparency: reduce)"),g=new AbortController,E,_=0;function y(h){let T=`lg-navbar-refraction-${++Fo}`,N=i==="copy"?"objectBoundingBox":"userSpaceOnUse",F=Je("filter",{id:T,filterUnits:N,primitiveUnits:N,"color-interpolation-filters":"sRGB"});c.append(F),qe.observe(h);let te={filter:F,version:0,width:0,height:0,radius:0,clear:!1};if(i==="copy"){te.copy=document.createElement("span"),te.copy.className="lg-navbar__refraction-copy",te.copy.setAttribute("aria-hidden","true");let K=document.createElement("span");K.className="lg-navbar__refraction-lens";let G=document.createElement("span");G.className="lg-navbar__refraction-frame",K.append(G),te.copy.append(K),h.prepend(te.copy),Y(te.copy)}return te}let B=h=>!!h&&h!=="transparent"&&!/^rgba\(.*,\s*0\)$/.test(h);function S(h){for(let T=h;T;T=T.parentElement){let N=getComputedStyle(T).backgroundColor;if(B(N))return N}return"canvas"}function R(h){for(let T=h;T;T=T.parentElement){let N=getComputedStyle(T).position;if(N==="fixed")return!0;if(N==="sticky")return!1}return!1}function w(){return[...typeof d=="string"?document.querySelectorAll(d):d()].filter(T=>!a.contains(T)&&(l!==void 0||T.getAttribute("data-navbar-refract")==="scroll"||R(T)))}let z=h=>h.firstElementChild,u=h=>z(h).firstElementChild;function A(h){if(!h.copy||!h.version)return;let T=h.flipped&&h.twin?h.twin:h.filter;z(h.copy).style.filter=`url(#${T.id})`}let V=new Map;function Y(h){let T=[];for(let N of w()){let F=N.cloneNode(!0);F.removeAttribute("id");for(let te of F.querySelectorAll("[id]"))te.removeAttribute("id");F.inert=!0,B(getComputedStyle(N).backgroundColor)||(F.style.backgroundColor=S(N)),T.push([N,F])}u(h).replaceChildren(...T.map(([,N])=>N)),V.set(h,T)}function re(){W=0;for(let[h,T]of b){if(!T.copy)continue;let N=h.getBoundingClientRect();T.flipped=!T.flipped,A(T);for(let[F,te]of V.get(T.copy)??[]){let K=F.getBoundingClientRect(),G=te.style;G.setProperty("position","absolute","important"),G.setProperty("inset","auto","important"),G.setProperty("margin","0","important"),G.setProperty("box-sizing","border-box","important"),G.left="0",G.top="0",G.width=`${K.width}px`,G.height=`${K.height}px`;let pe=K.left-N.left,ce=K.top-N.top;G.translate=`${pe}px ${ce}px`;let we=F.firstElementChild,xe=te.firstElementChild;if(we&&xe){let be=we.getBoundingClientRect(),Xe=xe.getBoundingClientRect();pe+=be.left-Xe.left,ce+=be.top-Xe.top,(pe!==K.left-N.left||ce!==K.top-N.top)&&(G.translate=`${pe}px ${ce}px`)}}}}let W=0;function le(){W||(W=requestAnimationFrame(re))}function he(){_=0;let h=E===void 0?!p.matches:E>0,T=E===100;for(let[N,F]of b){if(!h||F.copy&&!V.get(F.copy)?.length){N.style.removeProperty(dn),N.style.removeProperty(gn),F.copy&&z(F.copy).style.removeProperty("filter");continue}let te=N.getBoundingClientRect(),K=Math.round(te.width),G=Math.round(te.height);if(K<8||G<8)continue;let pe=Math.round(Math.min(parseFloat(getComputedStyle(N).borderTopLeftRadius)||1/0,K/2,G/2));if(K!==F.width||G!==F.height||pe!==F.radius||T!==F.clear){let ce=T?"clear":F.copy?"fold":"lens",we=Xo(K,G,pe,ce);if(!we)continue;F.width=K,F.height=G,F.radius=pe,F.clear=T;let xe=wr(pe,ce).scale;if(F.copy)Le(F,we,K,G,xe);else{let be=Math.ceil(pe*1.7);for(let[Xe,ke]of Object.entries({x:-be,y:-be,width:K+2*be,height:G+2*be}))F.filter.setAttribute(Xe,String(ke));F.filter.replaceChildren(Je("feImage",{href:we,x:0,y:0,width:K,height:G,preserveAspectRatio:"none",result:"rim"}),...Yo(xe,T))}}F.copy?A(F):N.style.setProperty(dn,`url(#${F.filter.id})`),N.style.setProperty(gn,"0px")}}function Q(h){if(h instanceof HTMLImageElement||h instanceof HTMLVideoElement||h instanceof HTMLCanvasElement||h instanceof SVGSVGElement||h instanceof HTMLIFrameElement)return!0;for(let T of h.childNodes)if(T.nodeType===Node.TEXT_NODE&&T.textContent?.trim())return!0;return getComputedStyle(h).backgroundImage!=="none"}let M=new Map;function x(h){let T=M.get(h);if(T===void 0){let N=new Image;new URL(h,location.href).origin!==location.origin&&(N.crossOrigin="anonymous"),N.src=h,M.set(h,N.decode().then(()=>{let F=document.createElement("canvas");F.width=F.height=8;let te=F.getContext("2d",{willReadFrequently:!0});if(!te)throw new Error("no canvas");te.drawImage(N,0,0,8,8);let K=te.getImageData(0,0,8,8).data,G=0,pe=0,ce=0,we=0;for(let xe=0;xe<K.length;xe+=4){let be=K[xe+3]/255;G+=K[xe]*be,pe+=K[xe+1]*be,ce+=K[xe+2]*be,we+=be}M.set(h,we?[G/we,pe/we,ce/we]:null),ee()}).catch(()=>{M.set(h,null)}));return}return T instanceof Promise?void 0:T}function D(h){return h instanceof HTMLImageElement?h.currentSrc||h.src||void 0:/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(h).backgroundImage)?.[1]}function k(h){let T=h.getBoundingClientRect();if(!T.width||!T.height)return{busy:!1};let N=!1,F=0,te=0,K=0,G=0;for(let pe of[.2,.5,.8])for(let ce=0;ce<7;ce++){let we=T.left+T.width*(ce+.5)/7,xe=T.top+T.height*pe;for(let be of document.elementsFromPoint(we,xe)){if(a.contains(be)||be===document.documentElement||be===document.body||!Q(be))continue;N=!0;let Xe=D(be),ke=Xe?x(Xe):void 0;ke&&(F+=ke[0],te+=ke[1],K+=ke[2],G++);break}}return G>=5?{busy:N,color:[F/G,te/G,K/G]}:{busy:N}}let P=(h,T,N)=>h.map(F=>Math.round(F+(T-F)*N)).join(" "),oe=0;function J(){oe=0;for(let h of b.keys()){let{busy:T,color:N}=k(h);if(h.classList.toggle("lg-navbar__glass--busy",T),N)h.style.setProperty("--lg-nav-rim",`rgb(${P(N,255,.45)} / .8)`),h.style.setProperty("--lg-nav-highlight",`rgb(${P(N,255,.7)} / .95)`),h.style.setProperty("--lg-nav-shadow",`rgb(${P(N,0,.35)} / .38)`);else for(let F of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])h.style.removeProperty(F)}}function ee(){oe||(oe=requestAnimationFrame(J))}let U=!1;function me(){if(document.hidden){U=!0;return}_||(_=requestAnimationFrame(he)),le(),ee()}document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(_),cancelAnimationFrame(W),cancelAnimationFrame(oe),(_||W||oe)&&(U=!0),_=W=oe=0):U&&(U=!1,me())},{signal:g.signal});async function Le(h,T,N,F,te){let K=new Image;K.src=T;try{await K.decode()}catch{return}if(h.width!==N||h.height!==F||!h.copy)return;let G=Math.min(N,F),pe=G/N,ce=G/F;for(let[xe,be]of Object.entries({x:0,y:0,width:1,height:1}))h.filter.setAttribute(xe,String(be));h.filter.replaceChildren(Je("feImage",{href:T,x:0,y:0,width:1,height:1,preserveAspectRatio:"none",result:"raw"}),Je("feColorMatrix",{in:"raw",type:"matrix",result:"rim",values:`${pe} 0 0 0 ${(1-pe)/2} 0 ${ce} 0 0 ${(1-ce)/2} 0 0 1 0 0 0 0 0 1 0`}),Je("feDisplacementMap",{in:"SourceGraphic",in2:"rim",xChannelSelector:"R",yChannelSelector:"G",scale:te/G})),h.filter.id=`${h.filter.id.replace(/-v\d+$/,"")}-v${++h.version}`,h.twin?.remove(),h.twin=h.filter.cloneNode(!0),h.twin.id=`${h.filter.id}-b`,h.filter.after(h.twin);let we=()=>A(h);we(),setTimeout(we,60),setTimeout(we,250)}let qe=new ResizeObserver(me);p.addEventListener("change",me,{signal:g.signal}),addEventListener("scroll",ee,{capture:!0,passive:!0,signal:g.signal}),i==="copy"&&(addEventListener("scroll",re,{capture:!0,passive:!0,signal:g.signal}),qe.observe(document.documentElement),addEventListener("resize",le,{passive:!0,signal:g.signal})),a.after(c);function Pe(h,T){qe.unobserve(h),T.filter.remove(),T.twin?.remove(),h.style.removeProperty(dn),h.style.removeProperty(gn),h.classList.remove("lg-navbar__glass--busy");for(let N of["--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"])h.style.removeProperty(N);T.copy&&(V.delete(T.copy),T.copy.remove()),b.delete(h)}return{sync(h){for(let[T,N]of b)h.includes(T)||Pe(T,N);for(let T of h)b.has(T)||b.set(T,y(T));me()},refreshSources(){for(let h of b.values())h.copy&&Y(h.copy);me()},setTransparency(h){E=h,me()},destroy(){g.abort(),qe.disconnect(),cancelAnimationFrame(_),cancelAnimationFrame(W),cancelAnimationFrame(oe);for(let[h,T]of b)Pe(h,T);c.remove()}}}function Jo(){let a=new Map;return{sync(i){for(let[l,d]of a)i.includes(l)||(d.remove(),a.delete(l));for(let l of i){let d=a.get(l);d||(d=document.createElement("span"),d.className="lg-navbar__rim",d.setAttribute("aria-hidden","true"),a.set(l,d)),d.parentElement!==l&&l.prepend(d)}},destroy(){for(let i of a.values())i.remove();a.clear()}}}function Qo(a){if(a.dataset.navbarKey!==void 0)return`key:${a.dataset.navbarKey}`;if(a.id)return`id:${a.id}`;let i=a.getAttribute("data-navbar-row");if(a.hasAttribute("data-navbar-section")&&i)return`row:${i}`;let l=a.getAttribute("href");if(l!==null)return`href:${l}`}function ei(a,i,l,d){let c=[...a].filter(p=>p.tagName===i.tagName),b=l(i);return c.find(p=>p===i)??(b===void 0?c.find(p=>l(p)===void 0&&d(p,i)):c.find(p=>l(p)===b))}function ti(a,i){if(!i||i==="none"||i==="auto"||i==="match-element"||!CSS.supports("view-transition-name",i))return;let l=["view-transition-name","view-transition-class"],d=l.map(b=>[a.style.getPropertyValue(b),a.style.getPropertyPriority(b)]);a.style.setProperty("view-transition-name",i),a.style.setProperty("view-transition-class","lg-navbar-live");let c=document.createElement("style");{let b=CSS.escape(i);c.textContent=`
      ::view-transition-group(${b}) { animation: none; }
      ::view-transition-image-pair(${b}) { isolation: auto; }
      ::view-transition-old(${b}) { display: none; }
      ::view-transition-new(${b}) { animation: none; mix-blend-mode: normal; opacity: 1; }
    `,document.head.append(c)}return()=>{c.remove(),l.forEach((b,p)=>a.style.setProperty(b,...d[p]))}}var ai={distance:30,ratio:1.5,duration:0,delay:0},ni=["up","down","left","right"],ri=a=>a==="left"||a==="right"?"x":"y",oi={up:0,right:90,down:180,left:-90};function vn(a,i){let l=new AbortController,{signal:d}=l,c=Io(d),b=new WeakMap;for(let e of[a,...a.querySelectorAll("*")])b.set(e,{class:e.hasAttribute("class"),style:e.hasAttribute("style")});let p=document.createElement("span");p.className="lg-navbar__lens",p.setAttribute("aria-hidden","true"),a.classList.add("lg-navbar"),a.prepend(p);let g=ti(a,i.viewTransitionName);g&&c.add(g);let E=Ko(),_=E&&(E!=="copy"||i.refractionSources!==!1)?Zo(a,E,i.refractionSources||void 0):void 0,y=Jo(),B=Mo(a,c,_),S=So(()=>Mt("badges")),R=i.position,w=!1,z,u,A=!1,V=-1/0,Y=i.layout??"row",re=i.maxRows,W=pr(i.overflow),le=!1,he=new Set,Q=new Map,M=i.enabled??(()=>!0),x=()=>R==="left"||R==="right",D=e=>!He.state?.replace||!!e.closest(`[${un}]`),k=()=>[a,...a.querySelectorAll(ba)].filter(e=>e===a||D(e)),P=()=>[...k().flatMap(De),...Ne().flatMap(e=>De(e.host))].filter(D),oe=()=>P().filter(e=>ge(e)&&!on(e)),J=0,ee=matchMedia("(prefers-reduced-motion: reduce)"),U=Ce(0,e=>{p.style.translate=x()?`0 ${e}px`:`${e}px 0`,_e&&Gt(),h(e)},{response:.38,dampingRatio:.92,onRest:hn}),me=.12,Le,qe=0,Pe=Ce(0,e=>{if(Math.abs(e)<.001){p.style.removeProperty("transform");return}let t=1+e,n=1-e*.5;p.style.transform=x()?`scale(${n}, ${t})`:`scale(${t}, ${n})`},{response:.3,dampingRatio:.7,precision:.001});c.add(()=>{clearTimeout(qe),Pe.set(0)});function h(e){if(!me||ee.matches||p.hidden)return;let t=performance.now();if(Le&&t-Le.time<8)return;if(Le){let r=Math.abs(e-Le.offset)/((t-Le.time)/1e3),o=Math.min(me,r/1500*me);Pe.set(Pe.value+(o-Pe.value)*.4)}let n=Le?t-Le.time:0;Le={offset:e,time:t},clearTimeout(qe),qe=window.setTimeout(()=>{Le=void 0,Pe.to(0)},Math.max(80,n*1.5))}let T=()=>{let e=N.value,t=F.value;Math.abs(e-1)<.001&&Math.abs(t-1)<.001?p.style.removeProperty("scale"):p.style.scale=`${e.toFixed(4)} ${t.toFixed(4)}`},N=Ce(1,T,{response:.32,dampingRatio:.72,precision:.001}),F=Ce(1,T,{response:.32,dampingRatio:.72,precision:.001}),te=(e,t)=>{let n=getComputedStyle(p).getPropertyValue(e).trim().split(/\s+/).map(Number);return!n.length||n.some(r=>!Number.isFinite(r)||r<=0)?t:[n[0],n[1]??n[0]]},K="",G=()=>{let e=a.classList.contains("lg-navbar--dragging")?"drag":a.classList.contains("lg-navbar--pressed")?"press":"rest";if(e===K)return;K=e;let[t,n]=e==="drag"?te("--lg-nav-lens-drag-scale",[1.22,1.38]):e==="press"?te("--lg-nav-lens-press-scale",[1.08,1.05]):[1,1];if(ee.matches){N.set(1),F.set(1);return}N.to(t),F.to(n)},pe=new MutationObserver(G);pe.observe(a,{attributes:!0,attributeFilter:["class"]}),c.add(()=>{pe.disconnect(),N.set(1),F.set(1),p.style.removeProperty("scale")});let ce,we=0,xe=()=>a.getBoundingClientRect().top+a.clientTop,be=()=>we+(ce===void 0?0:xe()-ce),Xe=e=>{p.style.top=`${e-be()}px`},ke=Ce(0,e=>{Xe(e),_e&&Gt()},{response:.38,dampingRatio:.9,onRest:hn});function hn(){!u?.dragging&&!U.moving&&!ke.moving&&Ge()}let _e,mn="inset(0 100% 0 0)",yn=e=>e?getComputedStyle(e).color:"",va=e=>({label:yn(e?.querySelector("[data-navbar-label]")),icon:yn(e?.querySelector("[data-navbar-icon]"))}),wn=e=>e.getAttribute("aria-current")!=="page"&&!e.classList.contains("lg-navbar__preview");function xn(){return P().filter(e=>ge(e)&&!ha(e))}function _n(e,t){if(!t.getClientRects().length)return;let n=[t.style.translate,t.style.scale,e.style.scale];t.style.translate="none",t.style.scale="none",e.style.scale="none";let r=t.getBoundingClientRect(),o=e.getBoundingClientRect();[t.style.translate,t.style.scale,e.style.scale]=n;for(let f of[t,e])f.getAttribute("style")||f.removeAttribute("style");let s=e.offsetWidth&&Math.abs(o.width-e.offsetWidth)>1?o.width/e.offsetWidth:1;return{left:(r.left-o.left)/s-e.clientLeft,top:(r.top-o.top)/s-e.clientTop,width:r.width/s,height:r.height/s}}function Mn(e,t,n,r){let o=e.map(f=>{let m=f===j?void 0:f.querySelector("[data-navbar-label]")??void 0,L=f.querySelector("[data-navbar-icon]")??void 0;return{item:f,label:m,icon:L,labelPlace:m&&_n(f,m),iconPlace:L&&_n(f,L)}}),s=(f,m,L,q)=>{if(!m)return;let v;return L&&(v=m.cloneNode(!0),v.removeAttribute("id"),v.querySelectorAll("[id]").forEach(H=>H.removeAttribute("id")),v.setAttribute("aria-hidden","true"),v.classList.add("lg-navbar__ink"),v.style.left=`${L.left}px`,v.style.top=`${L.top}px`,v.style.width=`${L.width}px`,v.style.height=`${L.height}px`,v.style.color=q,v.style.clipPath=mn,f.append(v)),{element:m,copy:v,painted:""}};return o.map(({item:f,label:m,icon:L,labelPlace:q,iconPlace:v})=>({item:f,label:s(f,m,q,t.label),icon:s(f,L,v,t.icon),base:r&&!wn(f)?n:va(f)}))}function yt(){if(_e||p.hidden)return;let e=xn(),t=e.find(wn),n=va(t),r=n;if(t){let o=t.hasAttribute("class");t.classList.add("lg-navbar__preview"),r=va(t),t.classList.remove("lg-navbar__preview"),o||t.removeAttribute("class")}_e={tabs:Mn(e,r,n,!!t),accent:r,unselected:n},a.classList.add("lg-navbar--inking")}function kn(e,t,n){if((n?Math.min(e.right,t.right)-Math.max(e.left,t.left):Math.min(e.bottom,t.bottom)-Math.max(e.top,t.top))<=0)return;let o=n?t.top:t.left,s=n?t.height:t.width;if(!s)return;let f=((n?e.top:e.left)-o)/s,m=((n?e.bottom:e.right)-o)/s,L=Math.max(0,Math.min(1,f)),q=Math.max(0,Math.min(1,m));return q>L?[L,q]:void 0}function Gt(){if(!_e)return;if(p.hidden||a.classList.contains("lg-navbar--lens-away")){for(let r of _e.tabs)An(r,void 0,void 0);return}let e=p.getBoundingClientRect(),t=x(),n=_e.tabs.map(r=>({label:r.label?.element.getBoundingClientRect(),icon:r.icon?.element.getBoundingClientRect()}));_e.tabs.forEach((r,o)=>{let s=n[o];An(r,s.label&&kn(e,s.label,t),s.icon&&kn(e,s.icon,t))})}function An(e,t,n){Ln(e.label,e.base.label,t),Ln(e.icon,e.base.icon,n)}function Ln(e,t,n){if(!e||(e.element.style.color!==t&&e.element.style.setProperty("color",t),!e.copy))return;let[r,o]=n??[0,0],s=m=>`${(m*100).toFixed(2)}%`,f=o<=r?mn:x()?`inset(${s(r)} 0 ${s(1-o)} 0)`:`inset(0 ${s(1-o)} 0 ${s(r)})`;f!==e.painted&&(e.painted=f,e.copy.style.clipPath=f)}function Lr(e,...t){if(e instanceof HTMLElement||e instanceof SVGElement){for(let n of t)e.style.removeProperty(n);e.getAttribute("style")===""&&e.removeAttribute("style")}}function En(){if(!_e)return;let e=xn(),t=_e.tabs.filter(r=>e.includes(r.item));for(let r of _e.tabs)t.includes(r)||Sn(r);let n=e.filter(r=>!t.some(o=>o.item===r));_e.tabs=[...t,...Mn(n,_e.accent,_e.unselected,!0)],Gt()}function Sn(e){for(let t of[e.label,e.icon])t&&(Lr(t.element,"color"),t.copy?.remove())}function Ge(){if(_e){for(let e of _e.tabs)Sn(e);_e=void 0,a.classList.remove("lg-navbar--inking")}}let St,wt=[];function Ee(e){let t=a.getBoundingClientRect(),n=e.getBoundingClientRect(),r=tt.get(e),o=r?.spring.value??0;return{left:n.left-t.left-a.clientLeft+a.scrollLeft-(r?.dx??0)*o,top:n.top-t.top-a.clientTop+a.scrollTop-(r?.dy??0)*o,width:n.width,height:n.height}}function st(e){let t=Ee(e);return x()?{start:t.top,size:t.height}:{start:t.left,size:t.width}}function xt(e,t,n=!1){let r=Ee(e),o=x()?r.width:t??r.width,s=x()?t??r.height:r.height;p.style.width=`${o}px`,p.style.height=`${s}px`,p.style.left=x()?`${r.left}px`:"0";let f=(x()?0:r.top)+be();n&&!p.hidden?(Math.abs(ke.target-f)>.05&&ke.to(f),Xe(ke.value)):ke.set(f),J=x()?s:o,p.hidden=!1}function Er(){for(let e of P()){if(e.hasAttribute("aria-label")||e.hasAttribute("aria-labelledby"))continue;let t=e.querySelector("[data-navbar-label]")?.textContent?.trim();t&&(e.setAttribute("aria-label",t),he.add(e))}}let lt=new Map,Ne=()=>[...lt.values()],Ae=e=>e&&Ne().find(t=>t.button===e||t.host.contains(e)),ha=e=>!!(Ae(e)?.host.matches(".lg-navbar__overflow--menu")&&Ae(e)?.host.contains(e)),Ye=e=>Ae(e)?.button===e,ma=()=>Ne().find(e=>e.popover.open),Yt=()=>Ne().forEach(e=>e.popover.hide()),Ct=e=>{let t=ct(e);return Ze(t===a?e:t)??1},ct=e=>Se.get(e)??e.parentElement??a,Se=new Map,ya=new Map,wa=new Map,Pt=new WeakMap,Ut=[];function Sr(e){let t=lt.get(e);if(t)return t;let n=W??{},r=n.style??"menu",o=document.createElement("button");o.type="button",o.className="lg-navbar__more",o.hidden=!0;for(let I of["data-navbar-action","data-navbar-generated"])o.setAttribute(I,"");o.setAttribute("data-navbar-overflow","never");let s=n.trigger==="dots",f=n.icon?n.icon.cloneNode(!0):pn(s?Po:Co);(s||n.moreLabel===!1)&&(o.setAttribute("data-navbar-hide-label",""),o.setAttribute("aria-label",n.label??"More")),f.setAttribute("data-navbar-icon",""),f.setAttribute("aria-hidden","true");let m=document.createElement("span");m.setAttribute("data-navbar-label",""),m.textContent=n.label??"More";let L=document.createElement("span");L.className="lg-navbar__badge",L.dataset.kind="dot",L.setAttribute("aria-hidden","true"),L.hidden=!0,o.append(f,m,L);let q=document.createElement("div");q.className=`lg-navbar__overflow lg-navbar__overflow--${r}`,r==="expand"&&q.classList.add(`lg-navbar__overflow--${n.surface??"shared"}`);let v=br(o,q,{container:a,label:n.label??"More",className:`lg-navbar__popover lg-navbar__popover--${r}`,bindTrigger:!1,closeOnSelect:!1,anchor:()=>o.parentElement,gap:r==="expand"?12:10,...n.boundary?{boundary:n.boundary}:{},spring:()=>Mt("popovers"),get closeOnScroll(){return W?.closeOnScroll??!1},onOpen:()=>de(),onClose:()=>de()}),H={button:o,dot:L,host:q,popover:v};return lt.set(e,H),H}function xa(e){for(let[t,n]of lt)if(!(e!==void 0&&e!==t)){for(let r of De(n.host))_a(r);lt.delete(t),n.popover.destroy(),rt(n.button),n.button.remove()}}function Kt(){let e=t=>{let n=new Set(De(t).filter(r=>!Ye(r)&&D(r)));return[...t.childNodes].flatMap(r=>{let o=wa.get(r);return o&&D(o)?[o]:n.has(r)?[r]:t===a&&r instanceof HTMLElement&&r.hasAttribute("data-navbar-section")?e(r):[]})};return e(a)}function _a(e){let t=ya.get(e);t?.parentNode?t.replaceWith(e):(Se.get(e)??a).append(e),t&&wa.delete(t),ya.delete(e),Se.delete(e)}function Cn(){for(let e of Ne())for(let t of De(e.host))_a(t)}function Ma(e){let t=getComputedStyle(e),n=e.closest(".lg-navbar__collapse-unit")?.25+.75*Math.min(1,Math.max(0,ve.value)):1,r=0;for(let s of e.children){if(s.matches(".lg-navbar__badge, .lg-navbar__sr, .lg-navbar__ink"))continue;let f=s.getBoundingClientRect().width/n;r=Math.max(r,f,s instanceof HTMLElement?s.scrollWidth:0)}let o=r+Ie(t.paddingLeft)+Ie(t.paddingRight)+Ie(t.borderLeftWidth)+Ie(t.borderRightWidth);return Math.ceil(Math.max(Ie(t.minWidth),o)*100)/100}let ka=e=>[a.classList.contains("lg-navbar--no-labels"),e.hasAttribute("data-navbar-hide-icon"),e.hasAttribute("data-navbar-hide-label"),e.hidden,e.querySelector("[data-navbar-label]")?.textContent].join("|");function Pn(e){if(!Cr(e))return 0;let t=Pt.get(e),n=t&&t.key===ka(e)?t.width:void 0;if(e.parentElement&&!Ae(e)?.host.contains(e)){if(le)return n??Ma(e);let r=Ma(e);return Pt.set(e,{key:ka(e),width:r}),r}return n}function Cr(e){return e.hidden||!Se.has(e)&&e.closest("[hidden]")||Se.get(e)?.hidden||e.hasAttribute("data-navbar-hide-icon")&&e.hasAttribute("data-navbar-hide-label")?!1:Ae(e)?.host.contains(e)||e.getClientRects().length>0}function Pr(){if(R==="top"||R==="bottom"){let n=getComputedStyle(a),r=Ie(n.getPropertyValue("--lg-nav-offset"))||12;return Tr(n.position).clientWidth-2*r}let e=a.parentElement;if(!e)return 1/0;let t=getComputedStyle(e);return e.clientWidth-Ie(t.paddingLeft)-Ie(t.paddingRight)}function Tr(e){if(e!=="fixed")return a.offsetParent??document.documentElement;for(let t=a.parentElement;t&&t!==document.body;t=t.parentElement){let n=getComputedStyle(t);if(n.transform!=="none"||n.filter!=="none"||n.backdropFilter!=="none"||/paint|layout|strict|content/.test(n.contain)||n.containerType!=="normal")return t}return document.documentElement}let Aa=e=>{let t=getComputedStyle(e);return{pad:Ie(t.paddingLeft)+Ie(t.paddingRight)+Ie(t.borderLeftWidth)+Ie(t.borderRightWidth),gap:Ie(t.columnGap)}};function La(e,t,n,r,o,s=!1){if(o)return e.length?[e]:[];let f=[],m=[],L=r,q=e[0]?.row;for(let v of e){let H=(m.length?n:0)+v.width,I=m.length>0&&v.row!==void 0&&v.row!==q;m.length&&(I||!s&&L+H>t+.5)&&(f.push(m),m=[],L=r),v.row!==void 0&&(q=v.row),L+=(m.length?n:0)+v.width,m.push(v)}return m.length&&f.push(m),f}let Ea=(e,t,n)=>n+e.reduce((r,o)=>r+o.width,0)+t*Math.max(0,e.length-1),Tt=()=>!x()&&Y!=="row",Sa=()=>W?.style==="scroll"&&!Tt(),Rr=()=>!x()&&W!==void 0&&W.style!=="scroll",Br=()=>k().length>1,Zt=new Set,_t=[],$e=[];function Tn(){for(let e of Zt)e.style.removeProperty("order");Zt=new Set,_t.splice(0).forEach(e=>e.remove());for(let e of $e.filter(t=>t.parentElement===a))e.remove(),$e.splice($e.indexOf(e),1);a.style.removeProperty("--_lg-rows-width"),a.style.removeProperty("--_lg-equal-width")}let Ca=new Set;function Rn(){for(let e of Ca)e.style.removeProperty("--_lg-section-equal-width");Ca.clear()}function Ir(){if(a.classList.toggle("lg-navbar--scroll-overflow",Sa()),He.state)return;let e=Tt(),t=e&&Y==="rows"&&$t().some($=>Ze($)!==void 0),n=Br(),r=t&&!n,o=Rr(),s=o&&t,f=o&&e&&Y==="rows"&&W?.perRow===!0;a.classList.toggle("lg-navbar--multirow",e),a.classList.toggle("lg-navbar--wrap",e&&Y==="wrap"),a.classList.toggle("lg-navbar--split",r),go(),Rn();let m=[...nt.keys()].filter($=>$.classList.contains("lg-navbar__collapse-hidden"));m.forEach($=>$.classList.remove("lg-navbar__collapse-hidden"));let L=Kt(),q=L.map(Pn);q.some($=>$===void 0)&&(Cn(),L=Kt(),q=L.map(Pn));let v=q.map($=>$??0),H=a.classList.contains("lg-navbar--equal")||at,I=H?Math.max(0,...v):0;H&&e?(v=v.map($=>$?I:0),a.style.setProperty("--_lg-equal-width",`${I}px`)):a.style.removeProperty("--_lg-equal-width");let C=new Map(L.map(($,ae)=>[$,v[ae]??0])),O=L.filter($=>(C.get($)??0)>0),Z=f?[...new Set(O.map(Ct))].sort(($,ae)=>$-ae):o?[0]:[];for(let $ of lt.keys())Z.includes($)||xa($);let X=Pr(),ne=Aa(a),We=o?re??(e?1/0:1):1/0;function fe($){return t?Ct($):e?Ze(ct($)===a?$:ct($)):void 0}function et($,ae,Te,ht=0,Ht=0){let je=[],it=new Map;for(let ue of $){let Me=ct(ue),Re=C.get(ue)??0;if(Me===a)je.push({element:ue,width:Re,row:fe(ue)});else{let Be=it.get(Me)??[];Be.push(Re),it.set(Me,Be)}}let ua=$.at(-1),pa=f?Ht:j?Ot():ua&&fe(ua);ae&&Te===a?je.push({element:ae.button,width:ht,row:pa}):ae&&Te&&it.set(Te,[...it.get(Te)??[],ht]);let Ke=new Map;for(let ue of k().slice(1)){let Me=it.get(ue);if(!Me?.length)continue;let Re=Aa(ue),Be=Re.pad+Re.gap*(Me.length-1),Ve=ue.hasAttribute("data-navbar-equal")&&!x(),Fe=Ve?Math.max(...Me):0;Ve&&Ke.set(ue,{count:Me.length,overhead:Be,natural:Fe}),je.push({element:ue,width:Be+(Ve?Fe*Me.length:Me.reduce((se,ze)=>se+ze,0)),row:t?Ze(ue)??1:e?Ze(ue):void 0})}let Wt=new Map;for(let ue of je){let Me=ue.row??1;Wt.set(Me,[...Wt.get(Me)??[],ue])}for(let ue of Wt.values()){let Re=ne.pad+ne.gap*Math.max(0,ue.length-1),Be=0;for(let Fe of ue){let se=Ke.get(Fe.element);se?(Re+=se.overhead,Be+=se.natural*se.count):Re+=Fe.width}let Ve=Be?Math.min(1,Math.max(0,(X-Re)/Be)):1;for(let Fe of ue){let se=Ke.get(Fe.element);if(!se)continue;let ze=Math.max(1,se.natural*Ve);Fe.width=se.overhead+se.count*ze,Fe.equalItemWidth=ze}}return je.sort((ue,Me)=>(ue.row??1)-(Me.row??1))}let ho=$=>{let ae=La($,X,ne.gap,ne.pad,!e,s);return ae.length<=We&&ae.every(Te=>Ea(Te,ne.gap,ne.pad)<=X+.5)},rn=[],ga=[];o||ga.push(...et(O));for(let $ of Z){let ae=Sr($),Te=f?O.filter(se=>Ct(se)===$):O,ht=Te.at(-1)?ct(Te.at(-1)):a;ae.button.parentElement!==ht&&!ae.button.parentElement?.isConnected&&ht.append(ae.button),f&&ht===a?ae.button.dataset.navbarRow=String($):delete ae.button.dataset.navbarRow;let Ht=Math.max($r(ae),I),je=Te.filter(se=>se.getAttribute("data-navbar-overflow")!=="never"),it=ie&&t&&!f?[...je].sort((se,ze)=>Number(bt(se))-Number(bt(ze))):je,ua=qr(f?W?.rowLimits?.[$]??W?.maxVisible:W?.maxVisible),pa=new Map,Ke=new Set(it.filter(se=>{let ze=ct(se),jt=pa.get(ze)??0;return jt>=Nr(ze)?!1:(pa.set(ze,jt+1),!0)}).slice(0,ua)),Wt=new Set(Te.filter(se=>!je.includes(se))),ue=()=>Te.filter(se=>Wt.has(se)||Ke.has(se)),Me=j?.parentElement??void 0,Re=!f&&Me?Me:ht,Be,Ve;for(;Ve=Ke.size<je.length,Be=et(ue(),Ve?ae:void 0,Re,Ht,$),!ho(Be);){!Ve&&Ke.size&&(Be=et(ue(),ae,Re,Ht,$));let ze=La(Be,X,ne.gap,ne.pad,!e,s).find(Vt=>Ea(Vt,ne.gap,ne.pad)>X+.5)?.[0]?.row,jt=it.findLast(Vt=>Ke.has(Vt)&&(ze===void 0||fe(Vt)===ze));if(!jt)break;Ke.delete(jt)}let Fe=je.filter(se=>!Ke.has(se));ga.push(...et(ue(),Ve?ae:void 0,Re,Ht,$)),rn.push(Ve?{entry:ae,away:Fe,host:Re}:{entry:ae,away:Fe})}for(let[$]of Se)rn.find(({away:Te})=>Te.includes($))?.entry.host.contains($)||_a($);m.forEach($=>$.classList.add("lg-navbar__collapse-hidden"));for(let $ of rn)Or($.entry,$.away,$.host);let fa=L.filter($=>Se.has($));(fa.length!==Ut.length||fa.some(($,ae)=>Ut[ae]!==$))&&(Ut=fa,i.onOverflowChange?.([...fa]));for(let{element:$,equalItemWidth:ae}of ga)ae!==void 0&&(Ca.add($),$.style.setProperty("--_lg-section-equal-width",`${ae}px`));let mo=ga.filter(({element:$,row:ae})=>!(ve.value===0&&Ue($,ae)));e?zr(La(mo,X,ne.gap,ne.pad,!1,s),ne,r):Tn(),pt()}function qr(e){return bn(e,window.innerWidth)}function Nr(e){return e===a?1/0:qo(e.dataset.navbarMaxVisible,window.innerWidth)}function $r({button:e}){let t=e.hidden;e.hidden=!1;let n=Pt.get(e),r=ka(e),o=le&&n?.key===r?n.width:Ma(e);return le||Pt.set(e,{key:r,width:o}),e.hidden=t,o}function Or(e,t,n){let r=document.activeElement,{button:o,host:s,popover:f}=e;for(let[m,L]of t.entries()){if(!s.contains(L)){kt(L);let q=document.createComment("navbar overflow");Se.set(L,ct(L)),L.before(q),ya.set(L,q),wa.set(q,L)}s.children[m]!==L&&s.insertBefore(L,s.children[m]??null)}o.hidden=!n,n&&(o.parentElement!==n||o.nextElementSibling)&&n.append(o),(!n||ye&&Ue(n))&&f.open&&f.hide(),r instanceof HTMLElement&&r!==document.activeElement&&r.isConnected&&s.contains(r)&&(f.open?r:o).focus({preventScroll:!0}),e.dot.hidden=!t.some(m=>S.entries.has(m))}function zr(e,t,n){let r=Math.max(0,...e.map(s=>Ea(s,t.gap,t.pad)));a.style.setProperty("--_lg-rows-width",`${Math.ceil(r+1)}px`);let o=new Set;e.forEach((s,f)=>{for(let m of s)o.add(m.element),m.element.style.order!==String(f*2)&&(m.element.style.order=String(f*2))});for(let s of Zt)o.has(s)||s.style.removeProperty("order");for(Zt=o;_t.length<e.length-1;){let s=document.createElement("span");s.className="lg-navbar__break",s.setAttribute("aria-hidden","true"),a.append(s),_t.push(s)}_t.splice(Math.max(0,e.length-1)).forEach(s=>s.remove()),_t.forEach((s,f)=>{s.style.order=String(f*2+1)}),ra=e,pt(),Kn(n?e:[],t.pad/2)}function Pa(e,t,n){let r=$e.filter(o=>o.parentElement===t);for(;r.length<e.length;){let o=document.createElement("span");o.className="lg-navbar__surface",o.setAttribute("aria-hidden","true"),t.insertBefore(o,t===a?p.nextSibling:t.firstChild),$e.push(o),r.push(o)}for(let o of r.splice(e.length))o.remove(),$e.splice($e.indexOf(o),1);e.forEach((o,s)=>{let f=r[s];if(!f)return;let m=o.map(I=>t===a?Ee(I):{left:I.offsetLeft,top:I.offsetTop,width:I.offsetWidth,height:I.offsetHeight}),L=Math.min(...m.map(I=>I.left))-n,q=Math.min(...m.map(I=>I.top))-n,v=Math.max(...m.map(I=>I.left+I.width))+n,H=Math.max(...m.map(I=>I.top+I.height))+n;Object.assign(f.style,{left:`${L}px`,top:`${q}px`,width:`${v-L}px`,height:`${H-q}px`})})}function Fr(e){let t=De(a).filter(ge),n=e&&t.length>0&&!a.classList.contains("lg-navbar--multirow");a.classList.toggle("lg-navbar--mixed",n);for(let r of De(a))r.removeAttribute("data-lg-navbar-run");if(!n){if(!a.classList.contains("lg-navbar--split"))for(let r of $e.filter(o=>o.parentElement===a))r.remove(),$e.splice($e.indexOf(r),1);return}t[0]?.setAttribute("data-lg-navbar-run",t.length===1?"only":"start"),t.length>1&&t[t.length-1]?.setAttribute("data-lg-navbar-run","end"),Pa([t],a,4)}function Hr({focus:e=!1,row:t}={}){let n=t===void 0?Ne().findLast(({button:r})=>ge(r)):lt.get(t);n&&Ta(n,e)}function Ta(e,t=!1){if(ge(e.button)){for(let n of Ne())n!==e&&n.popover.hide();e.popover.show({focus:t})}}let Ra={reflow:!1,popovers:!1,tap:!1,badges:!1},Bn=!1,Mt=e=>Ra[e]&&!ee.matches;function In(e){let t=e===!0,n=typeof e=="object"?e:{};Ra={reflow:t||!!n.reflow,popovers:t||!!n.popovers,tap:t||!!n.tap,badges:t||!!n.badges},a.classList.toggle("lg-navbar--anim-tap",Ra.tap)}let tt=new Map,Wr=()=>Bn&&Mt("reflow")&&!u?.dragging&&!a.classList.contains("lg-navbar--compacting")&&M();function Ba(){let e=new Map;for(let t of P())!Ae(t)?.host.contains(t)&&ge(t)&&e.set(t,t.getBoundingClientRect());return e}function Ia(e){for(let t of P()){if(Ae(t)?.host.contains(t)||!ge(t))continue;let n=t.getBoundingClientRect(),r=tt.get(t),o=r?.spring.value??0,s=n.left-(r?r.dx*o:0),f=n.top-(r?r.dy*o:0),m=e.get(t),L=m?m.left-s:0,q=m?m.top-f:10;if(m&&Math.abs(L)<.5&&Math.abs(q)<.5)continue;let v=r??{dx:0,dy:0,entering:!m,translate:t.style.translate,opacity:t.style.opacity,spring:Ce(0,H=>{let I=tt.get(t);I&&(t.style.translate=`${(I.dx*H).toFixed(2)}px ${(I.dy*H).toFixed(2)}px`,I.entering&&(t.style.opacity=String(Math.min(1,Math.max(0,1-H)))))},{response:.42,dampingRatio:.86,precision:.002,onRest:()=>kt(t)})};v.dx=L,v.dy=q,tt.set(t,v),v.spring.set(1),v.spring.to(0)}}let Rt=new Map;function qn(e,t){if(!t||ee.matches||!M())return;Bt(e);let n=e.cloneNode(!0);for(let L of[n,...n.querySelectorAll("[id]")])L.removeAttribute("id");for(let{name:L}of[...n.attributes])(L.startsWith("data-")||L==="aria-current")&&n.removeAttribute(L);let{left:r,top:o}=a.getBoundingClientRect(),s=getComputedStyle(e);Object.assign(n.style,{position:"absolute",left:`${t.left-r-a.clientLeft}px`,top:`${t.top-o-a.clientTop}px`,width:`${t.width}px`,height:`${t.height}px`,boxSizing:"border-box",color:s.color,pointerEvents:"none",order:"",translate:"none",display:s.display,justifyItems:s.justifyItems,alignContent:s.alignContent,gap:s.gap,padding:s.padding,background:"transparent",border:"0",font:s.font}),n.inert=!0,n.setAttribute("aria-hidden","true"),n.setAttribute("data-navbar-generated","");let f=document.createElement("span");f.style.display="contents",f.append(n),a.append(f);let m=Ce(1,L=>{n.style.opacity=String(L),n.style.translate=`0 ${(1-L)*8}px`},{precision:.002,onRest:()=>Bt(e)});Rt.set(e,{overlay:f,motion:m}),m.to(0)}function Bt(e){let t=Rt.get(e);t&&(t.motion.stop(),t.overlay.remove(),Rt.delete(e))}function kt(e){let t=tt.get(e);t&&(t.spring.stop(),e.style.translate=t.translate,e.style.opacity=t.opacity,e.getAttribute("style")===""&&e.removeAttribute("style"),tt.delete(e))}function jr(e){if(!P().includes(e))throw new Error("The button does not belong to this navbar.")}let qa=new WeakSet;function Vr(e,t){if(jr(e),qa.add(e),e.hidden===t)return;t||Bt(e);let n=!ee.matches&&M()&&!u?.dragging&&!ve.moving?Ba():void 0;t&&(qn(e,n?.get(e)),e.contains(document.activeElement)&&P().find(o=>o!==e&&a.contains(o)&&ge(o))?.focus({preventScroll:!0}),Q.get(e)?.hide(),kt(e)),e.hidden=t,Qe(!1),n&&Ia(n)}let Na=!1;function Dr(e,t={}){let{key:n,animate:r=!0}=t;if(d.aborted||e===a||a.contains(e))return;He.hide(!1);let o=document.activeElement,s=r&&!ee.matches&&M()?Ba():void 0,f=o instanceof HTMLElement&&a.contains(o);Yt(),Cn(),Ge(),Na=!0;try{Xr(e,n,s),t.layout!==void 0&&(Y=t.layout),t.maxRows!==void 0&&(re=t.maxRows??void 0),t.collapsible!==void 0&&uo(t.collapsible)}finally{Na=!1}Qe(!s),s&&Ia(s),f&&o instanceof HTMLElement&&(o.isConnected&&!o.closest("[inert]")&&o.getClientRects().length?o:Ka()??j??Ne().at(-1)?.button)?.focus({preventScroll:!0})}function Xr(e,t,n){let r=new Set(P().filter(C=>C!==j&&!Ye(C)));for(let C of r)kt(C);let o=k().slice(1),s=e.ownerDocument!==document||!e.isConnected,f=C=>t?.(C)??Qo(C),m=(C,O)=>ei(C,O,f,H);function L(C,O,Z){if(C!==O){for(let{name:X}of[...C.attributes])!Z.has(X)&&!O.hasAttribute(X)&&C.removeAttribute(X);for(let{name:X,value:ne}of O.attributes)!Z.has(X)&&C.getAttribute(X)!==ne&&C.setAttribute(X,ne)}}let q=["--lg-nav-refraction-filter","--lg-nav-blur","--lg-nav-rim","--lg-nav-highlight","--lg-nav-shadow"],v="lg-navbar__glass--busy",H=(C,O)=>{let Z=C.cloneNode(!0);if(Z.style.removeProperty("order"),Z.removeAttribute("data-lg-navbar-run"),Z.getAttribute("style")===""&&Z.removeAttribute("style"),C instanceof HTMLButtonElement||C instanceof HTMLAnchorElement){he.has(C)&&Z.removeAttribute("aria-label");for(let X of Z.querySelectorAll(".lg-navbar__badge, .lg-navbar__sr"))X.remove()}if(C.hasAttribute("data-navbar-section")){Z.classList.remove(v),!Z.className&&!O.hasAttribute("class")&&Z.removeAttribute("class");for(let X of q)O.style.getPropertyValue(X)||Z.style.removeProperty(X);return Z.getAttribute("style")||Z.removeAttribute("style"),Z.cloneNode(!1).isEqualNode(O.cloneNode(!1))}return Z.isEqualNode(O)};function I(C){let O=m(r,C);if(!O){let fe=s?C:C.cloneNode(!0);return fe.getAttribute("data-navbar-hidden")==="false"&&(fe.hidden=!1),fe}r.delete(O),rt(O),he.delete(O)&&O.removeAttribute("aria-label");let Z=S.entries.get(O),X=new Set(["data-lg-navbar-run"]);Z&&X.add("aria-describedby"),Q.has(O)&&["aria-controls","aria-expanded","aria-haspopup"].forEach(fe=>X.add(fe));let ne=C.getAttribute("data-navbar-hidden");(C.hidden||ne==="false")&&qa.delete(O),qa.has(O)&&X.add("hidden"),L(O,C,X),ne==="false"&&(O.hidden=!1);let We=Array.from(O.childNodes).filter(fe=>fe!==Z?.badge&&fe!==Z?.text);if(We.length!==C.childNodes.length||We.some((fe,et)=>!fe.isEqualNode(C.childNodes[et]))){for(let fe of We)fe.parentNode?.removeChild(fe);O.prepend(...Array.from(C.childNodes,fe=>fe.cloneNode(!0)))}return Pt.delete(O),O}for(let C of e.querySelectorAll(`${ba}, ${mr}`)){if(!C.hasAttribute("data-navbar-section")){a.append(I(C));continue}let O=m(o,C),Z=O??(s?C:C.cloneNode(!1));if(O){o.splice(o.indexOf(O),1),rt(O);let ne=O.classList.contains(v),We=q.map(fe=>[fe,O.style.getPropertyValue(fe)]);L(O,C,new Set),ne&&O.classList.add(v);for(let[fe,et]of We)et&&!O.style.getPropertyValue(fe)&&O.style.setProperty(fe,et)}let X=Z===C?null:Z.querySelector(":scope > [data-navbar-generated]");for(let ne of De(C)){let We=I(ne);Z!==C?Z.insertBefore(We,X):We!==ne&&ne.replaceWith(We)}a.append(Z)}for(let C of r){qn(C,n?.get(C)),Q.get(C)?.destroy();let O=S.entries.get(C);O&&(O.badge.remove(),O.text.remove(),O.describedBy===null?C.removeAttribute("aria-describedby"):C.setAttribute("aria-describedby",O.describedBy),S.forget(C)),he.delete(C)&&C.removeAttribute("aria-label"),rt(C),C.remove(),Se.delete(C),gt.get(C)?.stop(),gt.delete(C),vt.get(C)?.stop(),vt.delete(C)}o.forEach(C=>{rt(C),C.remove()})}let Jt=!1;function de(e=!1){if(Na||d.aborted||Jt)return;let t=Wr()&&!ve.moving?Ba():void 0;Qe(t?!1:e),t&&Ia(t)}function Qe(e){if(!(d.aborted||Jt)){Jt=!0;try{Gr(e)}finally{Jt=!1}}}function Gr(e){_e&&!U.moving&&!ke.moving&&!u?.dragging&&Ge();let t=M();a.classList.toggle("lg-navbar--enabled",t),Er();let n=k().slice(1);a.classList.toggle("lg-navbar--sectioned",n.length>0),le&&a.classList.contains("lg-navbar--compacting")||Ir(),Fr(n.length>0);let r=a.classList.contains("lg-navbar--split"),o=n.length?n:r?$e.filter(q=>q.parentElement===a):[a],s=ma();if(s&&(s.host.classList.contains("lg-navbar__overflow--individual")&&Pa(De(s.host).map(q=>[q]),s.host,0),s.host.classList.contains("lg-navbar__overflow--shared")?o.push(s.host):s.host.classList.contains("lg-navbar__overflow--individual")&&o.push(...$e.filter(q=>q.parentElement===s.host))),_?.sync(t?o:[]),y.sync(t?o:[]),ro(),a.classList.toggle("lg-navbar--free",Nn()),B.update(),Un())return;let f=Ka();if(!f){p.hidden=!0,U.stop(),ke.stop(),Ge();return}xt(f,void 0,!e&&t);let{start:m}=st(f),L=St&&performance.now()-St.at<600?St.value:void 0;St=void 0,e||!t?(u?.dragging||Ge(),U.set(m)):((Math.abs(U.value-m)>.5||U.moving||ke.moving)&&yt(),(Math.abs(U.target-m)>.05||!U.moving&&Math.abs(U.value-m)>.05||L!==void 0)&&U.to(m,L))}function Nn(){return x()||w?!1:a.classList.contains("lg-navbar--multirow")||Ne().some(({button:e})=>!e.hidden)||Q.size>0}function It(e){let t=e.target instanceof Element?e.target.closest("button, a[href]"):null;return t&&P().includes(t)&&ge(t)?t:null}function dt(e){let t=a.getBoundingClientRect();return{x:e.clientX-t.left-a.clientLeft,y:e.clientY-t.top-a.clientTop}}function $n(e){let t=dt(e);return x()?t.y:t.x}function Qt(e){return e.parentElement?De(e.parentElement):[]}function On(e){if(e.length===0)return;let t=e[0].parentElement,n=Qt(e[0]).filter(s=>!Ye(s));if(!t||e.length!==n.length||new Set(e).size!==e.length||e.some(s=>!n.includes(s)||!P().includes(s)))throw new Error("Pass every button in one navbar section exactly once.");let r=document.activeElement;n.map(s=>{let f=document.createComment("navbar reorder");return s.before(f),f}).forEach((s,f)=>s.replaceWith(e[f])),(r instanceof HTMLButtonElement||r instanceof HTMLAnchorElement)&&e.includes(r)&&r.focus({preventScroll:!0}),i.onReorder?.([...e],t),de(!0)}function zn(e,t){if(e===t)return;let n=Qt(e).filter(o=>!Ye(o)),r=n.indexOf(t);r<0||(n.splice(n.indexOf(e),1),n.splice(r,0,e),On(n))}let gt=new Map;function Yr(e){let t=gt.get(e);return t||(t=Ce(0,n=>{Math.abs(n)<.001?e.style.removeProperty("--_lg-press"):e.style.setProperty("--_lg-press",n.toFixed(4))},{response:.28,dampingRatio:.55,precision:.002}),gt.set(e,t)),t}function ea(){for(let e of gt.values())e.to(0)}let ta=new Map;function Ur(e){if(!Mt("tap"))return;let t=e.querySelector("[data-navbar-icon]");if(!t)return;let n=ta.get(t);n||(n=Ce(0,r=>{Math.abs(r)<.001?t.style.removeProperty("--_lg-bounce"):t.style.setProperty("--_lg-bounce",r.toFixed(4))},{response:.5,dampingRatio:.42,precision:.002}),ta.set(t,n)),n.set(1),n.to(0)}function $a(e){e.getAttribute("aria-current")!=="page"&&Ur(e);for(let t of a.querySelectorAll('[aria-current="page"]'))t.removeAttribute("aria-current");e.setAttribute("aria-current","page")}function Kr(e){i.autoSelect!==!1&&$a(e),i.onSelect?.(e)}function Fn(e,{keyboard:t=!1,swipe:n=!1,keepOpen:r=!1}={}){if(e===j){Jn();return}let o=Ae(e);if(o?.button===e){!r&&o.popover.open?o.popover.hide({reason:"trigger"}):Ta(o,t);return}let s=He.state;if(s?.back&&e===s.back){let{onBack:L}=s;He.hide(t),L?.();return}let f=Q.get(e);if(f){r?f.show():f.toggle({focus:t});return}let m=o?.host.contains(e);on(e)?i.onAction?.(e):n&&e instanceof HTMLAnchorElement?e.click():Kr(e),m&&o?.popover.hide({reason:"selection",restoreFocus:t})}let aa=null;function Oa(){let e=typeof i.doubleTap=="object"?i.doubleTap.scroller:void 0;((typeof e=="function"?e():e)??window).scrollTo({top:0,behavior:ee.matches?"auto":"smooth"})}function Zr(e){if(i.doubleTap===!1||e===j||Ae(e)?.button===e||Q.has(e)||He.state?.back===e)return;let t=performance.now(),n=typeof i.doubleTap=="object"&&i.doubleTap.interval||350;if(aa?.item===e&&t-aa.time<=n){aa=null;let o=e.dataset.navbarDoubleTap||typeof i.doubleTap=="object"&&i.doubleTap.action||"top";o==="top"?Oa():typeof o=="function"?o(e,Oa):o!=="none"&&i.onItemDoubleTap?.(e,Oa)}else aa={item:e,time:t}}function Hn(e,t){let n=e.map(({start:r,size:o})=>r+o/2);if(t<=n[0])return e[0].size;for(let r=1;r<e.length;r++)if(t<=n[r]){let o=(t-n[r-1])/(n[r]-n[r-1]||1);return e[r-1].size+(e[r].size-e[r-1].size)*o}return e[e.length-1].size}function Jr(e){if(e.length<2)return 0;let t=e[0],n=e[e.length-1],r=(n.time-t.time)/1e3;return r>0?(n.position-t.position)/r:0}function qt(){return u?.draggedItem?Qt(u.draggedItem).filter(e=>ge(e)&&!Ye(e)):P().filter(e=>ge(e)&&(sn(e)||e===j))}function Wn(e,t){return e.reduce((n,r)=>{let{start:o,size:s}=st(r);if(!n)return r;let f=st(n);return Math.abs(o+s/2-t)<Math.abs(f.start+f.size/2-t)?r:n},void 0)}function jn(e,t){let n,r=1/0;for(let o of e){let s=Ee(o),f=Math.max(s.left-t.x,0,t.x-s.left-s.width),m=Math.max(s.top-t.y,0,t.y-s.top-s.height),L=f*f+m*m*1.4;L<r&&(n=o,r=L)}return n}let Qr=(e,t)=>{let n=Ee(e);return x()?t.y>=n.top&&t.y<=n.top+n.height:t.x>=n.left&&t.x<=n.left+n.width},ft=(e,t,n)=>{let r=Ee(e);return t.x>=r.left-n&&t.x<=r.left+r.width+n&&t.y>=r.top-n&&t.y<=r.top+r.height+n};function eo(e){let t=e.getAttribute("data-navbar-item-swipe");if(t===null)return[];let n=t.split(/\s+/).filter(Boolean);return n.length?ni.filter(r=>n.includes(r)):x()?["left","right"]:["up","down"]}function za(e,t,n){let{distance:r,ratio:o,duration:s,delay:f}={...ai,...i.itemSwipe},m=e.clientX-t.x,L=e.clientY-t.y,q=n.axis??(Math.abs(m)>Math.abs(L)?"x":"y"),[v,H]=q==="x"?[m,L]:[L,m],I=q==="x"?v<0?"left":"right":v<0?"up":"down",C=n.movedAt??n.pressedAt,O=C-n.pressedAt>=f&&(s<=0||performance.now()-C<=s)&&Math.abs(v)>=r&&Math.abs(v)>=Math.abs(H)*o&&n.directions.includes(I),Z=Math.abs(v);return{direction:I,distance:Z,progress:Math.min(1,Z/(r||1)),ready:O}}let Oe;function to(e,t){if(!i.itemSwipe?.indicator)return;if(!t){Oe?.classList.remove("lg-navbar__swipe-hint--on","lg-navbar__swipe-hint--ready");return}Oe||(Oe=document.createElement("span"),Oe.className="lg-navbar__swipe-hint",Oe.setAttribute("aria-hidden","true"),a.append(Oe));let n=Ee(e),r=6,o={up:{x:n.left+n.width/2,y:n.top-r},down:{x:n.left+n.width/2,y:n.top+n.height+r},left:{x:n.left-r,y:n.top+n.height/2},right:{x:n.left+n.width+r,y:n.top+n.height/2}}[t.direction],s=10+22*t.progress;Oe.style.setProperty("--_lg-hint-x",`${o.x}px`),Oe.style.setProperty("--_lg-hint-y",`${o.y}px`),Oe.style.setProperty("--_lg-hint-length",`${s}px`),Oe.style.setProperty("--_lg-hint-angle",`${oi[t.direction]}deg`),Oe.classList.add("lg-navbar__swipe-hint--on"),Oe.classList.toggle("lg-navbar__swipe-hint--ready",t.ready)}function Fa(e,t){to(e,t),i.onItemSwipeProgress?.(e,t)}function Ha(e,t=!1){if(!u||u.id!==e.pointerId)return;let{dragging:n,draggedItem:r,free:o,openedOverflow:s,collapseBeforePreview:f,swipe:m,origin:L}=u;if(m?.active){u=void 0,a.classList.remove("lg-navbar--pressed"),a.hasPointerCapture(e.pointerId)&&a.releasePointerCapture(e.pointerId),V=performance.now();let I=t?void 0:za(e,L,m);I?.ready&&i.onItemSwipe?.(m.item,I.direction),Fa(m.item,null);return}let q=dt(e),v=n&&!t?o?Wa(qt(),q):Wn(qt(),$n(e)):void 0;v&&(Ye(v)||v===j)&&!ft(v,q,4)&&(v=void 0),v&&Ae(v)?.host.contains(v)&&!ft(v,q,4)&&(v=void 0),u=void 0,n&&(St={value:Jr(wt),at:performance.now()}),wt=[],a.classList.remove("lg-navbar--pressed","lg-navbar--dragging","lg-navbar--lens-away"),an=!1,P().forEach(I=>I.classList.remove("lg-navbar__preview")),a.hasPointerCapture(e.pointerId)&&a.releasePointerCapture(e.pointerId),n&&(A=!0);let H=f!==void 0&&v!==void 0&&(v===j||f&&bt(v)&&ft(v,q,4));f!==void 0&&(H?fo(ye):(ia(f),v&&bt(v)&&f&&(v=void 0))),v&&!(H&&v===j)&&(r?zn(r,v):Fn(v,{swipe:!0,keepOpen:s?.button===v})),s&&v!==s.button&&!(v&&s.host.contains(v))&&s.popover.hide({reason:"selection"}),de(),z!==void 0&&Ja(z)}a.addEventListener("dragstart",e=>{M()&&It(e)&&e.preventDefault()},{signal:d}),a.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;A=!1,V=-1/0;let t=It(e);if(!t||!M())return;let n=w||sn(t)&&!Sa(),r=w?[]:eo(t);!n&&!r.length||(u={id:e.pointerId,start:x()?e.clientY:e.clientX,crossStart:x()?e.clientX:e.clientY,origin:{x:e.clientX,y:e.clientY},free:Nn(),dragging:!1,draggedItem:w?t:null,lens:n,...r.length?{swipe:{item:t,directions:r,active:!1,pressedAt:performance.now()}}:{}},n&&a.classList.add("lg-navbar--pressed"))},{signal:d}),window.addEventListener("pointermove",e=>{if(!u||u.id!==e.pointerId)return;let{swipe:t}=u;if(t&&!u.dragging){if(t.active){Fa(t.item,za(e,u.origin,t));return}let H=Math.abs(e.clientX-u.origin.x),I=Math.abs(e.clientY-u.origin.y),C=H>I?"x":"y";if(Math.max(H,I)>=6&&t.directions.some(O=>ri(O)===C)){t.active=!0,t.axis=C,t.movedAt=performance.now();try{a.setPointerCapture(e.pointerId)}catch{}a.classList.remove("lg-navbar--pressed"),ea(),Fa(t.item,za(e,u.origin,t));return}}if(!u.lens)return;let n=qt(),r=n.some(Ye);if(n.length<2&&!r)return;if(!u.dragging){if(u.free){if(Math.hypot(e.clientX-u.origin.x,e.clientY-u.origin.y)<6)return}else{let H=Math.abs((x()?e.clientY:e.clientX)-u.start),I=Math.abs((x()?e.clientX:e.clientY)-u.crossStart);if(H<6||H<I)return}u.dragging=!0;try{a.setPointerCapture(e.pointerId)}catch{}yt(),ea(),a.classList.add("lg-navbar--dragging")}if(an)return;if(u.free)return no(e,n);let o=$n(e),s=Wn(n,o);if(!s)return;wt=[...wt.filter(H=>e.timeStamp-H.time<100),{position:o,time:e.timeStamp}],n=n.filter(H=>!Ae(H)?.host.contains(H));let f=n.map(st).sort((H,I)=>H.start-I.start),m=Hn(f,o),L=o-m/2,q=f[0].start,v=f[f.length-1].start+f[f.length-1].size-m;xt(s,m),U.set(ur(L,q,v,m)),P().forEach(H=>H.classList.toggle("lg-navbar__preview",H===s))},{passive:!0,signal:d});function Wa(e,t){let n=ma();if(n&&!ft(n.host,t,12)){let r=e.filter(o=>!n.host.contains(o));if(r.length)return jn(r,t)}return jn(e,t)}function ao(e){if(!j)return!1;let t=Ee(j);return $t().some(n=>{if(!Ue(n)||!n.getClientRects().length)return!1;let r=Ee(n);return ft(n,e,12)?!0:r.top<t.top&&e.y>=r.top&&e.y<=t.top+t.height/3&&e.x>=Math.min(r.left,t.left)-12&&e.x<=Math.max(r.left+r.width,t.left+t.width)+12})}function no(e,t){if(!u)return;let n=dt(e),r=Wa(t,n);if(!r)return;let o=j&&r===j&&ft(j,n,4);if(o&&u.collapseBeforePreview===void 0)u.collapseBeforePreview=ye,ia(!ye),t=qt(),n=dt(e);else if(!o&&u.collapseBeforePreview!==void 0&&!(u.collapseBeforePreview&&ao(n))){let ne=u.collapseBeforePreview;if(delete u.collapseBeforePreview,ia(ne),t=qt(),n=dt(e),r=Wa(t,n),!r)return}let s=Ae(r),f=s?.button===r&&Qr(r,n),m=u.openedOverflow,L=m?.host.contains(r)&&ft(m.host,n,12);f&&!s.popover.open?(Ta(s),s.popover.open&&(u.openedOverflow=s),En()):m?.popover.open&&!f&&!L&&(m.popover.hide({reason:"selection"}),En()),wt=[...wt.filter(X=>e.timeStamp-X.time<100),{position:n.x,time:e.timeStamp}],P().forEach(X=>X.classList.toggle("lg-navbar__preview",X===r));let q=ha(r);if(a.classList.toggle("lg-navbar--lens-away",q),q)return;let v=Ee(r),I=t.filter(X=>Ae(X)?.host.contains(X)!==s?.host.contains(r)?!1:Math.abs(Ee(X).top-v.top)<4).map(X=>({start:Ee(X).left,size:Ee(X).width})).sort((X,ne)=>X.start-ne.start),C=Hn(I,n.x),O=I[0].start,Z=I[I.length-1].start+I[I.length-1].size-C;xt(r,C),U.set(ur(n.x-C/2,O,Z,C))}a.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0||!Mt("tap"))return;let t=It(e);t&&Yr(t).to(1)},{signal:d}),window.addEventListener("pointerup",ea,{signal:d}),window.addEventListener("pointercancel",ea,{signal:d}),window.addEventListener("pointerup",e=>Ha(e),{signal:d}),window.addEventListener("pointercancel",e=>Ha(e,!0),{signal:d}),a.addEventListener("lostpointercapture",e=>{e.target===a&&Ha(e,!0)},{signal:d}),a.addEventListener("click",e=>{e.detail===0||performance.now()-V>1e3||(V=-1/0,e.preventDefault(),e.stopImmediatePropagation())},{capture:!0,signal:d}),a.addEventListener("click",e=>{if(A&&e.detail>0){A=!1,e.stopPropagation();return}let t=It(e);!t||w||(Fn(t,{keyboard:e.detail===0}),e.detail>0&&Zr(t),de())},{signal:d}),a.addEventListener("focusin",e=>{if(!Sa()||!(e.target instanceof HTMLElement))return;let t=e.target.getBoundingClientRect(),n=a.getBoundingClientRect();x()?a.scrollTop+=Math.min(0,t.top-n.top)+Math.max(0,t.bottom-n.bottom):a.scrollLeft+=Math.min(0,t.left-n.left)+Math.max(0,t.right-n.right)},{signal:d}),Bo(a,d,c,i,{vertical:x,buttonAt:It,reorderPeers:e=>Qt(e).filter(t=>ge(t)&&!Ye(t)),moveTo:zn});function Vn(e){R=e,e?a.dataset.lgNavbarPosition=e:delete a.dataset.lgNavbarPosition,a.classList.toggle("lg-navbar--vertical",x()),de(!0)}let at=!1,At="natural";function ro(){a.classList.toggle("lg-navbar--equal",at),a.classList.toggle("lg-navbar--equal-truncate",at&&At==="truncate"),a.classList.toggle("lg-navbar--equal-grow",at&&At==="grow"),at&&At==="natural"&&!a.classList.contains("lg-navbar--multirow")&&P().some(e=>ge(e)&&!Ae(e)?.host.contains(e)&&!oo(e))&&a.classList.remove("lg-navbar--equal")}function oo(e){let t=getComputedStyle(e),n=e.getBoundingClientRect().width-parseFloat(t.paddingLeft)-parseFloat(t.paddingRight);return[...e.children].every(r=>r.classList.contains("lg-navbar__badge")||r.classList.contains("lg-navbar__sr")||r.getBoundingClientRect().width<=n+1)}function io(e,t=At){at=e,At=t,de(!0)}function so(e){a.classList.toggle("lg-navbar--no-labels",!e),de(!0)}function Dn(e){if(e!==void 0&&!CSS.supports("background",e))throw new Error("Invalid navbar background.");e===void 0?a.style.removeProperty("--lg-nav-background"):a.style.setProperty("--lg-nav-background",e)}function Xn({style:e,accent:t,background:n,radius:r,blur:o,pressScale:s,dragScale:f,stretch:m}={}){function L(H){if(H===void 0)return;let I=typeof H=="number"?[H]:H;if(I.some(C=>!Number.isFinite(C)||C<=0))throw new RangeError("Lens scales must be positive finite numbers.");return I.join(" ")}if(o!==void 0&&(!Number.isFinite(o)||o<0))throw new RangeError("Lens blur must be a non-negative finite number.");if(m!==void 0&&(!Number.isFinite(m)||m<0||m>.5))throw new RangeError("Lens stretch must be between 0 and 0.5.");me=m??.12,me||Pe.set(0);let q=L(s),v=L(f);e?p.dataset.navbarLens=e:delete p.dataset.navbarLens;for(let[H,I]of[["--lg-nav-lens-accent",t],["--lg-nav-lens-background",n],["--lg-nav-lens-radius",r],["--lg-nav-lens-blur",o===void 0?void 0:`${o}px`],["--lg-nav-lens-press-scale",q],["--lg-nav-lens-drag-scale",v]])I===void 0?p.style.removeProperty(H):p.style.setProperty(H,I)}let ja={selected:"--lg-nav-accent",unselected:"--lg-nav-muted",selectedIcon:"--lg-nav-icon-accent",selectedLabel:"--lg-nav-label-accent",unselectedIcon:"--lg-nav-icon-color",unselectedLabel:"--lg-nav-label-color"},He=To(a,ja,{items:P,closePopovers:()=>{Yt();for(let e of Q.values())e.hide()},markCurrent:$a,sync:()=>de(!0),lastMore:()=>Ne().at(-1)?.button}),lo=new Map(Object.values(ja).map(e=>[e,{value:a.style.getPropertyValue(e),priority:a.style.getPropertyPriority(e)}]));function Va(e={}){for(let[t,n]of Object.entries(ja)){let r=e[t];if(r)a.style.setProperty(n,r);else{let o=lo.get(n);o?.value?a.style.setProperty(n,o.value,o.priority):a.style.removeProperty(n)}}Gn()}function Gn(){_e&&(Ge(),yt(),Gt())}let ie=i.collapsible===!0?{}:i.collapsible||void 0,ye=ie?.initial==="collapsed",ut=ye,Nt=!1,Da=!1,na,Xa=Ce(0,()=>{},{response:.48,dampingRatio:1,precision:.003,onRest:()=>{Da=!1,de()}}),ra=[],j,Ga,nt=new Map,Yn=0,Ya=!1,ve=Ce(ye?0:1,()=>{Ya||(pt(),a.classList.contains("lg-navbar--split")&&Kn(ra,Aa(a).pad/2),Un()||ar(!0))},{response:.4,dampingRatio:1,...ie?.spring,precision:.001,onRest:oa});function oa(){if(we=be(),ce=void 0,na&&u?.collapseBeforePreview===void 0){let{value:e}=na;na=void 0,tr(e)}else Qe(ee.matches);u?.collapseBeforePreview!==void 0||!Nt||(Nt=!1,i.onCollapseEnd?.(ut))}let Ua=[];function co(){let e=Kt().filter(t=>t.getAttribute("aria-current")==="page");return i.warnOnMultipleCurrent&&e.length>1&&(e.length!==Ua.length||e.some((t,n)=>t!==Ua[n]))&&console.warn('Liquid Glass Navbar: multiple items have aria-current="page". The highest row wins, then markup order.',a),Ua=e,e.reduce((t,n)=>!t||Y==="rows"&&Ct(n)>Ct(t)?n:t,void 0)}function Ka(){let e=co(),t=Ae(e);for(let{button:s}of Ne())s.toggleAttribute("data-navbar-overflow-current",t?.button===s);let n=ma();if(n&&ge(n.button))return n.button;let r=j instanceof HTMLButtonElement||j instanceof HTMLAnchorElement?j:void 0;if(Da&&r&&a.contains(r)&&ge(r))return r;if(e&&bt(e)&&(ye||!ge(t?.button??e))){let s=t?.button??e;return!ye&&ve.value>.35&&s.getClientRects().length&&!s.hidden?s:Kt().find(f=>f.hasAttribute("data-navbar-collapsed-current")&&!bt(f)&&ge(f)&&!Se.has(f))??(r&&a.contains(r)&&ge(r)?r:void 0)??(t&&ge(t.button)?t.button:void 0)??oe().find(f=>!bt(f)&&!Se.has(f))}let o=t?.button??e;return o&&ge(o)?o:void 0}function Un(){if(!u?.dragging||u.collapseBeforePreview===void 0)return!1;let e=P().find(t=>t.classList.contains("lg-navbar__preview")&&ge(t));if(e&&!Ae(e)?.host.contains(e)&&(xt(e,J),e===j)){let{start:t,size:n}=st(e);U.set(t+(n-J)/2)}return!0}function Kn(e,t){if(Pa(e.map(o=>o.map(({element:s})=>s)),a,t),!ie)return;let n=$e.filter(o=>o.parentElement===a),r=Ot();e.forEach((o,s)=>{let f=o.every(({element:m,row:L})=>Ue(m,L,r));n[s]?.style.setProperty("opacity",f?String(ve.value):"1")})}function $t(){let e=[...Se.keys()].filter(t=>Se.get(t)===a);return[...a.querySelectorAll(ba),...De(a),...e].filter(t=>t!==j&&!Ye(t))}function Ot(){return Math.max(1,...$t().map(e=>Ze(e)??1))}function Ue(e,t=Ze(e)??1,n=Ot()){return!!(ie&&Tt()&&Y==="rows"&&e!==j&&(!Ye(e)||W?.perRow===!0)&&!e.contains(j??null)&&(ie.rows?.includes(t)??t<n))}function go(){if(!ie||!j?.hasAttribute("data-navbar-generated"))return;let e=Ot(),t=[...a.querySelectorAll(ba)].reverse().find(r=>!r.hidden&&(Ze(r)??1)===e)??a,n=Ne().find(({button:r})=>r.parentElement===t)?.button??null;(j.parentElement!==t||t!==a&&j.nextElementSibling!==n)&&t.insertBefore(j,n),t===a?j.dataset.navbarRow=String(e):delete j.dataset.navbarRow,j.hidden=!Tt()||Y!=="rows"||!$t().some(r=>Ue(r,Ze(r)??1,e))}function rt(e){let t=nt.get(e);t&&(e.inert=t.inert,e.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden"),e.style.removeProperty("--_lg-collapse-height"),e.style.removeProperty("--_lg-collapse-padding"),e.style.removeProperty("--_lg-collapse-x"),e.style.removeProperty("--_lg-collapse-y"),nt.delete(e))}function pt(e=!1){let t=Math.min(1,Math.max(0,ve.value)),n=t>0&&t<1,r=!!(ie&&Tt()&&Y==="rows"&&!He.state),o=Ot(),s=r?[...$t(),...Ne().filter(({button:v})=>v.parentElement===a&&!v.hidden).map(({button:v})=>v)].filter(v=>!Ae(v)?.host.contains(v)&&Ue(v,Ze(v)??1,o)):[];for(let v of nt.keys())(!s.includes(v)||!n&&!ye&&t===1)&&rt(v);if(!r){a.classList.remove("lg-navbar--collapsing");return}n&&!a.classList.contains("lg-navbar--collapsing")&&(Yn=Ie(getComputedStyle(a).rowGap)*2),a.classList.toggle("lg-navbar--collapsing",n),a.style.setProperty("--_lg-collapse-progress",String(t));let f=t>0&&s.some(v=>e||!v.style.getPropertyValue("--_lg-collapse-height")),m=ie?.anchor,L=typeof m=="string"?a.querySelector(m):m,q=f?(L??j)?.getBoundingClientRect():void 0;for(let v of s)if(!(!ye&&t===1)){if(nt.has(v)||nt.set(v,{inert:v.inert}),(e||!v.style.getPropertyValue("--_lg-collapse-height"))&&t>0){v.classList.remove("lg-navbar__collapse-unit","lg-navbar__collapse-hidden");let H=getComputedStyle(v),I=v.getBoundingClientRect();if(v.style.setProperty("--_lg-collapse-height",`${I.height}px`),v.style.removeProperty("--_lg-collapse-x"),v.style.removeProperty("--_lg-collapse-y"),q){v.style.setProperty("--_lg-collapse-x",`${q.left+(q.width-I.width)/2-I.left}px`);let C=Math.sign(q.top-I.top)*Math.min(20,Math.abs(q.top-I.top));v.style.setProperty("--_lg-collapse-y",`${C}px`)}v.style.setProperty("--_lg-collapse-padding",H.paddingTop)}v.inert=!0,v.classList.toggle("lg-navbar__collapse-hidden",t===0),v.classList.toggle("lg-navbar__collapse-unit",n)}_t.forEach((v,H)=>{let C=[ra[H],ra[H+1]].some(O=>O?.every(({element:Z,row:X})=>Ue(Z,X,o)));n?v.style.height=`${Yn*(C?t:1)}px`:v.style.removeProperty("height")})}function bt(e){let t=Se.get(e)??e.closest("[data-navbar-section]");return Ue(t&&t!==a?t:e)}function Zn(e){if(!ie||d.aborted)return;u&&delete u.collapseBeforePreview;let t=ut!==e;t&&(Nt=!0),ut=e,ia(e),t&&i.onCollapse?.(e),ve.moving||oa()}function fo(e){ut!==e&&(Nt=!0,ut=e,i.onCollapse?.(e)),ve.moving||oa()}function Jn(){!ee.matches&&M()&&(Da=!0,Xa.set(0),Xa.to(1)),Zn(!ye),de()}function ia(e){if(!(!ie||e===ye||d.aborted)){if(e&&document.activeElement instanceof HTMLElement){let t=document.activeElement,n=P().find(o=>o===t||o.contains(t)),r=n&&(Se.get(n)??n.closest("[data-navbar-section]")??n);r&&Ue(r)&&(j??oe().find(o=>!Ue(o.closest("[data-navbar-section]")??o)))?.focus({preventScroll:!0})}if(ye=e,Yt(),sa(),ee.matches||!M()||Y!=="rows"||x())ve.set(e?0:1),Qe(!0);else{if(ce??(ce=xe()),!e&&ve.value===0){for(let t of nt.keys())rt(t);Ya=!0,ve.set(1e-4),Ya=!1,Qe(!1),pt(!0)}else ve.moving||pt(!0);ve.to(e?0:1)}}}function sa(){if(!j||!ie||(j.setAttribute("aria-expanded",String(!ye)),!j.classList.contains("lg-navbar__collapse-toggle")))return;let e=ye?ie.showLabel??"Show":ie.hideLabel??"Hide";j.setAttribute("aria-label",e);let t=j.querySelector("[data-navbar-label]:not(.lg-navbar__collapse-sizing)");t&&(t.textContent=e);let n=j.querySelector(".lg-navbar__collapse-sizing");n&&(n.dataset.label=ye?ie.hideLabel??"Hide":ie.showLabel??"Show")}function Qn(){if(!(!ie||ie.toggle===!1)){if(ie.toggle instanceof HTMLElement){j=ie.toggle;let e=j,t=new AbortController,n=["data-navbar-action","data-navbar-overflow","aria-expanded"],r=n.map(o=>e.getAttribute(o));Ga=()=>{t.abort(),n.forEach((o,s)=>{let f=r[s];f===null?e.removeAttribute(o):e.setAttribute(o,f)})},e.addEventListener("click",o=>{o.preventDefault(),o.stopPropagation(),Jn()},{signal:t.signal})}else{let e=document.createElement("button");j=e,e.type="button",e.className="lg-navbar__collapse-toggle",e.setAttribute("data-navbar-generated",""),e.setAttribute("data-navbar-no-swipe","");let t=pn("M6 9l6 6 6-6");t.setAttribute("data-navbar-icon",""),t.setAttribute("aria-hidden","true");let n=document.createElement("span");n.setAttribute("data-navbar-label","");let r=n.cloneNode();r.className="lg-navbar__collapse-sizing",r.setAttribute("aria-hidden","true"),e.append(t,n,r)}j.setAttribute("data-navbar-action",""),j.setAttribute("data-navbar-overflow","never"),sa()}}function er(){j?.hasAttribute("data-navbar-generated")&&j.remove(),Ga?.(),Ga=void 0,j=void 0}function uo(e){let t=ie;ie=e===!0?{}:e||void 0,(!t||!ie||(t.toggle??"auto")!==(ie.toggle??"auto"))&&(er(),Qn());let n=ie?t?ut:ie.initial==="collapsed":!1;(!ie||!t)&&(ye=ut=n,Nt=!1,ve.set(n?0:1)),sa(),pt(!0)}function tr(e){let t=pr(e);(t?.style!==W?.style||t?.surface!==W?.surface||t?.trigger!==W?.trigger||t?.label!==W?.label||t?.icon!==W?.icon||t?.moreLabel!==W?.moreLabel||t?.boundary!==W?.boundary)&&xa(),W=t,de(!1)}let la,ca=new Set,Lt=Ce(0,e=>{a.style.setProperty("--_lg-compact",e.toFixed(4)),ar()},{response:.34,dampingRatio:1,precision:.002,onRest:e=>Za(e>.5)});function ar(e=!1){let t=Ka();if(u?.dragging)return;if(!t?.getClientRects().length){p.hidden=!0;return}xt(t,void 0,e&&!ee.matches);let n=st(t).start;e&&!ee.matches?Math.abs(n-U.target)>.05&&(yt(),U.to(n)):(U.set(n),Ge())}function Za(e){a.classList.toggle("lg-navbar--compact",e),a.classList.remove("lg-navbar--compacting"),a.style.removeProperty("--_lg-compact");for(let t of ca)t.style.removeProperty("--_lg-label-w"),t.style.removeProperty("--_lg-label-h");ca.clear(),de(!0),ve.moving&&pt(!0)}function Ja(e){if(u?.dragging){z=e;return}if(z=void 0,e!==le){if(le=e,i.onCompactChange?.(e),ee.matches||!M()){Lt.set(e?1:0),Za(e);return}a.classList.contains("lg-navbar--compacting")||(Lt.set(e?0:1),a.style.setProperty("--_lg-compact",e?"0":"1")),a.classList.add("lg-navbar--compacting"),a.classList.remove("lg-navbar--compact");for(let t of a.querySelectorAll("[data-navbar-label]:not(.lg-navbar__ink)"))ca.add(t),t.style.setProperty("--_lg-label-w",`${t.scrollWidth+1}px`),t.style.setProperty("--_lg-label-h",`${t.scrollHeight}px`);Lt.to(e?1:0),e||de(!0)}}function nr(e){la?.(),la=void 0,a.classList.toggle("lg-navbar--compactable",!!e),e&&(la=yo(e===!0?{}:e,Ja))}let ot,vt=new Map,rr,zt=0;function po(e){let t=vt.get(e);return t||(t=Ce(0,n=>{n<.001?e.style.removeProperty("--_lg-magnify"):e.style.setProperty("--_lg-magnify",n.toFixed(4))},{response:.28,dampingRatio:1,precision:.001}),vt.set(e,t)),t}function or(){if(zt=0,!ot)return;let e=rr,t=ot.range;for(let n of P()){let r=0,o=ha(n);if(e&&ge(n)&&!o){let f=Ee(n),m=e.x-(f.left+f.width/2),L=e.y-(f.top+f.height/2),q=x()?Math.abs(L):Math.abs(m),v=Math.max(0,x()?Math.abs(m)-f.width/2:Math.abs(L)-f.height/2),H=Math.hypot(q,v*1.5),I=!!u?.dragging&&v>0;r=H<t&&!I?(1+Math.cos(Math.PI*H/t))/2:0}let s=vt.get(n);(r>0||s&&s.target!==0)&&po(n).to(r)}}function Ft(e){if(!(!ot||ee.matches)){if(rr=e,!e){or();return}zt||(zt=c.frame(or))}}function Qa(){cancelAnimationFrame(zt),zt=0;for(let[e,t]of vt)t.stop(),e.style.removeProperty("--_lg-magnify");vt.clear()}function ir(e){let t=e===!0?{}:e||void 0;ot=t?{scale:t.scale??1.4,lift:t.lift??10,range:t.range??110}:void 0,a.classList.toggle("lg-navbar--magnify",!!ot),ot?(a.style.setProperty("--_lg-magnify-scale",String(ot.scale)),a.style.setProperty("--_lg-magnify-lift",`${ot.lift}px`)):(a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),Qa())}a.addEventListener("pointermove",e=>{e.pointerType==="mouse"&&!u&&Ft(dt(e))},{signal:d,passive:!0}),a.addEventListener("pointerleave",e=>{e.pointerType==="mouse"&&!u&&Ft(void 0)},{signal:d}),window.addEventListener("pointermove",e=>{if(!u||u.id!==e.pointerId)return;let t=dt(e);if(u.dragging&&!p.hidden&&!a.classList.contains("lg-navbar--lens-away")){let n=Ee(p);x()?t.x=n.left+n.width/2:t.y=n.top+n.height/2}Ft(t)},{signal:d,passive:!0}),window.addEventListener("pointerup",e=>{e.pointerType!=="mouse"&&Ft(void 0)},{signal:d}),window.addEventListener("pointercancel",()=>Ft(void 0),{signal:d}),ee.addEventListener("change",()=>{if(ee.matches){Qa(),ve.moving&&(ve.set(ye?0:1),oa()),Lt.moving&&(Lt.stop(),Za(le)),(U.moving||ke.moving)&&Qe(!0);for(let e of tt.keys())kt(e);for(let e of Rt.keys())Bt(e)}},{signal:d});let sr=!1,en=0,da,lr=c.observe(new ResizeObserver(()=>{d.aborted||en||(en=c.frame(()=>{en=0,!u?.dragging&&!ve.moving&&!a.classList.contains("lg-navbar--compacting")&&(sr?de(!0):Qe(!0)),sr=!0;let{width:e,height:t}=a.getBoundingClientRect();(!da||da.width!==e||da.height!==t)&&(da={width:e,height:t},i.onResize?.({width:e,height:t}))}))}));lr.observe(a),a.parentElement&&lr.observe(a.parentElement);let tn=0;addEventListener("resize",()=>{tn||(tn=c.frame(()=>{tn=0,(at||W||Y!=="row")&&!u?.dragging&&de(!0)}))},{signal:d,passive:!0}),document.fonts?.addEventListener?.("loadingdone",()=>de(!0),{signal:d}),at=i.equalWidth??!1,At=i.equalWidthOverflow??"natural",le=i.compact??!1,a.classList.toggle("lg-navbar--compact",le),a.classList.toggle("lg-navbar--no-labels",!(i.labels??!0)),Dn(i.background),B.setTransparency(i.transparency),Va(i.colors);let an=!1,nn;function bo(e){e!==nn&&(nn?.classList.remove("lg-navbar__preview"),nn=e,e?(a.classList.add("lg-navbar--dragging"),yt(),xt(e),U.to(st(e).start),e.classList.add("lg-navbar__preview")):(a.classList.remove("lg-navbar--dragging"),Ge(),de()))}function vo(e){if(an=e,a.classList.toggle("lg-navbar--lens-away",e),e){for(let t of P())t.classList.remove("lg-navbar__preview");Ge()}else u?.dragging&&yt()}let cr=i.hoverNavigation&&Ro(a,i.hoverNavigation===!0?{}:i.hoverNavigation,e=>{let t=e?.closest("button, a[href]");return t&&P().includes(t)&&ge(t)&&!on(t)&&sn(t)&&!t.closest("[data-navbar-no-hover]")?t:void 0},()=>M()&&!w,d,{handoff:bo,away:vo});Xn(i.lens),B.setContrast(i.contrast),nr(i.scrollCompact),ir(i.magnify),In(i.animations);let dr=ye;return dr&&(ye=!1,ve.set(1)),Qn(),Vn(R),dr&&(ye=!0,sa(),ve.set(0),Qe(!0)),Bn=!0,{sync:()=>de(),setPosition:Vn,setLabels:so,setEqualWidth:io,setBackground:Dn,setTransparency:B.setTransparency,refreshRefraction:()=>_?.refreshSources(),setColors:Va,refreshColors:Gn,setLens:Xn,setCollapsed:Zn,get collapsed(){return u?.collapseBeforePreview??ye},setItemHidden:Vr,update:Dr,setItemVisibility(e,{icon:t,label:n}){if(!P().includes(e))throw new Error("The button does not belong to this navbar.");t!==void 0&&e.toggleAttribute("data-navbar-hide-icon",!t),n!==void 0&&e.toggleAttribute("data-navbar-hide-label",!n),de(!0)},setReorderMode(e){w=!!(i.reorderable&&e),a.classList.toggle("lg-navbar--reordering",w),de(!0)},reorder:On,select(e){if(!P().includes(e))throw new Error("The button does not belong to this navbar.");$a(e),de()},setLayout(e,t){Y=e,re=t,de(!0)},setOverflow(e){ve.moving?na={value:e}:tr(e)},get overflowItems(){return[...Ut]},openOverflow:Hr,closeOverflow(){Yt()},setBadge(e,t){if(!P().includes(e)&&!e.closest(".lg-navbar__overflow"))throw new Error("The button does not belong to this navbar.");S.set(e,t),de(!0)},setCompact:Ja,setScrollCompact:nr,get compact(){return le},setContrast:B.setContrast,setBackdrop:B.setBackdrop,showContextActions:(e,t)=>He.show(e,t),hideContextActions:()=>He.hide(),get contextActive(){return He.state!==void 0},setMagnify:ir,setAnimations:In,createPopover(e,t,n={}){if(!P().includes(e))throw new Error("The button does not belong to this navbar.");Q.get(e)?.destroy();let r=br(e,t,{container:a,anchor:e.parentElement??a,spring:()=>Mt("popovers"),...n,bindTrigger:!1,className:`lg-navbar__popover${n.className?` ${n.className}`:""}`}),o=r.destroy,s=Object.assign(Object.create(r),{destroy(){o(),Q.get(e)===s&&Q.delete(e),de(!0)}});return Q.set(e,s),de(!0),s},destroy(){cr&&cr(),He.hide(!1);for(let e of[...Q.values()])e.destroy();S.destroy(),Ge();for(let e of tt.keys())kt(e);for(let e of Rt.keys())Bt(e);for(let[e,t]of gt)t.stop(),e.style.removeProperty("--_lg-press");gt.clear();for(let[e,t]of ta)t.stop(),e.style.removeProperty("--_lg-bounce");ta.clear(),l.abort(),ve.stop(),ke.stop(),U.stop();for(let e of nt.keys())rt(e);a.style.removeProperty("--_lg-collapse-progress"),Xa.stop(),er(),B.destroy(),la?.(),Lt.stop();for(let e of ca)e.style.removeProperty("--_lg-label-w"),e.style.removeProperty("--_lg-label-h");a.style.removeProperty("--_lg-compact"),Qa(),a.style.removeProperty("--_lg-magnify-scale"),a.style.removeProperty("--_lg-magnify-lift"),xa(),Tn(),Rn(),_?.destroy(),y.destroy(),U.stop(),u&&a.hasPointerCapture(u.id)&&a.releasePointerCapture(u.id),P().forEach(e=>e.classList.remove("lg-navbar__preview")),he.forEach(e=>e.removeAttribute("aria-label")),delete a.dataset.lgNavbarPosition,a.removeAttribute("data-lg-navbar-backdrop"),a.style.removeProperty("--lg-nav-background"),a.style.removeProperty("--lg-nav-tint"),Va();for(let e of[...a.classList])(e==="lg-navbar"||e.startsWith("lg-navbar--"))&&a.classList.remove(e);p.remove(),Oe?.remove();for(let e of[a,...a.querySelectorAll("*")]){let t=b.get(e);for(let n of["class","style"])!t?.[n]&&e.getAttribute(n)?.trim()===""&&e.removeAttribute(n)}}}}var xr=`/* Theme defaults, each behind its public variable. Pages that opt into dark mode (color-scheme) get dark glass. */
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
`;function _r(){if(!document.getElementById("glass-navbar-css")){let a=document.createElement("style");a.id="glass-navbar-css",a.textContent=xr,document.head.append(a)}}var Mr=()=>100-parseFloat(document.documentElement.style.getPropertyValue("--tint")||"45"),kr=a=>Math.floor(a/Math.max(64,Math.min(78,innerWidth*.16))),Ar={layout:"row",equalWidth:!0,equalWidthOverflow:"truncate",contrast:{glow:!1,halo:!1},colors:{selected:"var(--accent)",unselected:"var(--text)"}};function gi(a,i){_r();let l=()=>i(kr(a.clientWidth-12));l();let d=vn(a,{...Ar,transparency:Mr(),refractionSources:!1,overflow:{maxVisible:0}});return{sync(){l(),d.sync()},setTransparency:c=>d.setTransparency(c),destroy:()=>d.destroy()}}function fi(a){_r();let i=0,l=0;function d(b){b.classList.remove("shelf-nav"),b.classList.add("shelf-nav--ready");let p=b.querySelectorAll("a");for(let g of p)g.getAttribute("aria-current")==="location"&&g.setAttribute("aria-current","page");l=p.length,i=b.querySelectorAll('[data-navbar-overflow="never"]').length,b.replaceChildren(...p)}d(a);let c=vn(a,{...Ar,transparency:Mr(),overflow:{maxVisible:b=>{let p=kr(b-20);return Math.max(1,p-i-+(l>p))}}});return{sync:()=>c.sync(),select(){},update(b){d(b),c.update(b)},setTransparency:b=>c.setTransparency(b),destroy:()=>c.destroy()}}export{fi as mountGlassNavbar,gi as mountGlassTabs};

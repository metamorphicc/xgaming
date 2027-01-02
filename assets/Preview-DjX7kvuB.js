import{Ct as e,Dt as t,Ot as n,P as r,St as i,h as a,ot as o,wt as s,xt as d}from"./index-CqLogBp3.js";import{_ as l,bundle as u,c,f,g,l as b,m,n as _,p,t as v}from"./bundle-UpCh_eya.js";import{n as y}from"./gameLink-DDuc3-0m.js";import{h,i as x,l as S,m as C}from"./project-DdCmD2uG.js";var w={name:`expand`,size:24,node:[[`path`,{d:`m15 15 6 6`,key:`1s409w`}],[`path`,{d:`m15 9 6-6`,key:`ko1vev`}],[`path`,{d:`M21 16v5h-5`,key:`1ck2sf`}],[`path`,{d:`M21 8V3h-5`,key:`1qoq8a`}],[`path`,{d:`M3 16v5h5`,key:`1t08am`}],[`path`,{d:`m3 21 6-6`,key:`wwnumi`}],[`path`,{d:`M3 8V3h5`,key:`1ln10m`}],[`path`,{d:`M9 9 3 3`,key:`v551iv`}]]};w.node;var T=i(w),E={name:`shrink`,size:24,node:[[`path`,{d:`m15 15 6 6m-6-6v4.8m0-4.8h4.8`,key:`17vawe`}],[`path`,{d:`M9 19.8V15m0 0H4.2M9 15l-6 6`,key:`chjx8e`}],[`path`,{d:`M15 4.2V9m0 0h4.8M15 9l6-6`,key:`lav6yq`}],[`path`,{d:`M9 4.2V9m0 0H4.2M9 9 3 3`,key:`1pxi2q`}]]};E.node;var D=i(E),O={name:`square`,size:24,node:[[`rect`,{width:`18`,height:`18`,x:`3`,y:`3`,rx:`2`,key:`afitv7`}]]};O.node;var k=i(O),A=n(e(),1),j=`// XGaming browser runtime. All coordinates are in world pixels, times in seconds.
;(() => {
  if (window.XGame) return
  const bridge = window.__xGameHost
  delete window.__xGameHost
  const key = 'xgaming-v1:' + location.pathname
  let memory = null
  if (!bridge) {
    try {
      memory = localStorage.getItem(key)
    } catch {}
  }
  function write(raw, label) {
    if (bridge) return bridge.write(raw, label)
    memory = raw
    try {
      if (raw === null) localStorage.removeItem(key)
      else localStorage.setItem(key, raw)
      return true
    } catch {
      return false
    }
  }
  function save(data, label = 'Checkpoint') {
    try {
      const raw = JSON.stringify(data)
      if (!raw || !data || typeof data !== 'object' || new TextEncoder().encode(raw).length > 65536)
        return false
      return write(raw, String(label).slice(0, 60))
    } catch {
      return false
    }
  }
  function load() {
    try {
      return JSON.parse(bridge ? bridge.read() : memory)
    } catch {
      return null
    }
  }
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
  function camera(width, height) {
    return {
      x: 0,
      y: 0,
      width,
      height,
      follow(x, y, worldWidth, worldHeight, dt = 1, speed = 9) {
        const t = 1 - Math.exp(-speed * Math.max(dt, 0))
        this.x += (clamp(x - this.width / 2, 0, Math.max(0, worldWidth - this.width)) - this.x) * t
        this.y +=
          (clamp(y - this.height / 2, 0, Math.max(0, worldHeight - this.height)) - this.y) * t
      },
      draw(ctx, paint, factor = 1) {
        ctx.save()
        try {
          ctx.translate(-this.x * factor, -this.y * factor)
          paint(ctx)
        } finally {
          ctx.restore()
        }
      },
      toWorld(x, y) {
        return { x: x + this.x, y: y + this.y }
      },
    }
  }
  // Return a disposable emitter. Effects never change simulation or game state.
  function particles(limit = 240) {
    const pool = []
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const max = clamp(Math.trunc(limit) || 1, 1, 1000)
    return {
      burst(x, y, color = '#ffe579', count = 12, speed = 100) {
        if (reduced.matches) return
        const n = Math.min(count, max - pool.length)
        for (let i = 0; i < n; i++) {
          const a = 2 * Math.PI * Math.random(),
            v = (0.3 + Math.random() * 0.7) * speed
          pool.push({
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            color,
            life: 0.32 + Math.random() * 0.38,
            age: 0,
            size: 1.5 + Math.random() * 2.5,
          })
        }
      },
      update(dt, gravity = 160) {
        for (let i = pool.length - 1; i >= 0; i--) {
          const p = pool[i]
          p.age += dt
          if (reduced.matches || p.age >= p.life) {
            pool.splice(i, 1)
            continue
          }
          p.x += p.vx * dt
          p.y += p.vy * dt + (gravity * dt * dt) / 2
          p.vy += gravity * dt
        }
      },
      draw(ctx) {
        ctx.save()
        const alpha = ctx.globalAlpha
        for (const p of pool) {
          const scale = 1 - p.age / p.life
          ctx.globalAlpha = alpha * scale
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, scale * p.size, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      },
      get count() {
        return pool.length
      },
    }
  }
  function frame(ctx, image, index, cols, rows, x, y, w, h, flip = false) {
    if (!image.width || !image.height || cols < 1 || rows < 1) return
    const sw = (image.naturalWidth || image.width) / cols,
      sh = (image.naturalHeight || image.height) / rows
    const i = Math.max(0, Math.floor(index)) % (cols * rows)
    ctx.save()
    try {
      if (flip) {
        ctx.translate(x + w, y)
        ctx.scale(-1, 1)
        x = 0
        y = 0
      }
      ctx.drawImage(image, (i % cols) * sw, Math.floor(i / cols) * sh, sw, sh, x, y, w, h)
    } finally {
      ctx.restore()
    }
  }
  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  }
  Object.defineProperty(window, 'XGame', {
    value: Object.freeze({
      save,
      load,
      clear: () => write(null, ''),
      camera,
      particles,
      frame,
      overlaps,
    }),
  })
})()
`;function M(e){let t=l(e.files);if(!t||!/\bXGame\b/.test(u(e.files).html)||e.files.some(e=>e.path===`xgaming-kit.js`))return e;let n=t.replace(/<script\b/i,`<script src="xgaming-kit.js"><\/script>
<script`);return n===t?e:{...e,files:[...e.files.map(e=>e.path===`index.html`?{path:e.path,data:n}:e),{path:`xgaming-kit.js`,data:j}]}}function N(e){if(typeof e!=`string`||e.length>65536||new TextEncoder().encode(e).length>65536)return!1;try{let t=JSON.parse(e);return!!t&&typeof t==`object`}catch{return!1}}async function P(e,t){let n=await crypto.subtle.digest(`SHA-256`,new TextEncoder().encode(e+`
`+t));return`xgaming:save:1:`+Array.from(new Uint8Array(n),e=>e.toString(16).padStart(2,`0`)).join(``)}function F(e){let t=localStorage.getItem(e);if(!t)return;let n=JSON.parse(t);if(N(n?.raw)&&typeof n.label==`string`&&Number.isFinite(n.time))return n}var I=r();async function L(e,t){let n=document.createElement(`canvas`);n.width=n.height=1024;let r=n.getContext(`2d`),i=r.createRadialGradient(330,260,20,512,512,750);i.addColorStop(0,`#42654b`),i.addColorStop(1,`#0c1916`),r.fillStyle=i,r.fillRect(0,0,1024,1024),r.translate(512,512);for(let e=0;e<80;e++)r.rotate(Math.PI/40),r.fillStyle=e%5?`#b8f58f55`:`#bcfa93`,r.fillRect(-3,411,6,e%5?19:36);if(e){b(e.data);let t=new Image;t.src=_(e.data),await t.decode();let n=690/Math.max(t.naturalWidth,t.naturalHeight,1),i=t.naturalWidth*n,a=t.naturalHeight*n;r.drawImage(t,-i/2,-a/2,i,a)}else r.fillStyle=`#bcfa93`,r.font=`900 374px Arial, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(t||`X`,0,22,670);return n}function R({files:e,token:t,set:n,link:r}){let i=e.filter(e=>v.test(e.path)&&!e.path.endsWith(`.strip.svg`)&&typeof e.data==`string`&&e.data.length<=32e3),a=i.find(e=>e.path===t.icon),o=t.symbol.slice(0,2),s=A.useRef(null),[d,l]=A.useState(``),[u,c]=A.useState();A.useEffect(()=>{let e=!0;if(c(void 0),l(``),s.current?.getContext(`2d`)?.clearRect(0,0,160,160),t.icon&&!a)l(`Select an available asset.`);else return L(a,o).then(t=>{e&&(s.current?.getContext(`2d`)?.drawImage(t,0,0,160,160),c(t))}).catch(()=>{e&&l(`Could not render this asset. Choose another icon.`)}),()=>{e=!1}},[a,t.icon,o]);async function f(){if(!u)return;let e=await new Promise((e,t)=>u.toBlob(n=>n?e(n):t(),`image/png`)),n={name:t.name.trim(),symbol:t.symbol,description:t.description.trim(),image:`icon.png`,external_url:r||void 0},i=h({"icon.png":new Uint8Array(await e.arrayBuffer()),"metadata.json":C(JSON.stringify(n,null,2))}),a=document.createElement(`a`);a.href=URL.createObjectURL(new Blob([new Uint8Array(i)],{type:`application/zip`})),a.download=t.symbol+`-draft.zip`,a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}return I.jsxs(I.Fragment,{children:[I.jsxs(`div`,{className:`token-art`,children:[I.jsx(`canvas`,{width:`160`,height:`160`,ref:s,"aria-label":`Token icon preview`}),I.jsxs(`div`,{children:[I.jsxs(`strong`,{children:[t.name,` · $`,t.symbol]}),I.jsxs(`label`,{children:[`Token icon`,I.jsxs(`select`,{value:t.icon??``,onChange:e=>n({...t,icon:e.target.value||void 0}),children:[I.jsx(`option`,{value:``,children:`Initials`}),i.map(e=>I.jsx(`option`,{value:e.path,children:e.path},e.path))]})]})]})]}),I.jsxs(`p`,{children:[`The draft ZIP includes a 1024 × 1024 PNG and metadata.json.`,` `,r?r.includes(`#/play/build/`)?`The game link includes the full playable source.`:`The link points to the published version.`:`Publish a game to include its link.`]}),d&&I.jsx(`p`,{role:`alert`,children:d}),I.jsx(`button`,{type:`button`,className:`wb-cta`,disabled:!u||!t.name.trim()||!t.symbol,onClick:()=>{n(t),f().catch(()=>l(`Could not export the draft.`))},children:`Download draft ZIP`})]})}var z=t({GameFrame:()=>B,Release:()=>U,default:()=>H});function B(e){return I.jsx(V,{...e},e.scope+`|`+e.html)}function V({scope:e,html:t,autoplay:n=!1,children:r,fix:i}){let[a,d]=A.useState(),[l,f]=A.useState(),b=A.useRef(void 0),[m,_]=A.useState(!1),[p,v]=A.useState(``);A.useEffect(()=>{let n=!0;return P(e,t).then(e=>{if(n){try{b.current=F(e),f(b.current)}catch{v(`Browser storage is unavailable. Progress may be lost.`)}d(e)}}).catch(()=>{n&&(d(``),v(`Browser storage is unavailable.`))}),()=>{n=!1}},[e,t]);function y(){if(b.current&&!m)_(!0);else{if(a)try{localStorage.removeItem(a)}catch{v(`Could not delete the saved game.`);return}b.current=void 0,f(void 0),_(!1),S(e=>e+1)}}let h=A.useRef(null),[x,S]=A.useState(+!!n),[C,w]=A.useState(!1),[E,O]=A.useState(``);return A.useEffect(()=>{let e=h.current;if(O(``),!e||!x||a===void 0)return;let n;try{let e=u(c(t));if(e.error)throw Error(e.error);n=e.html}catch(e){O(e.message);return}let r=crypto.randomUUID(),i=!1,o=new MessageChannel,d=0,l=!1,g;function m(){if(window.clearTimeout(g),l&&a){l=!1,d=Date.now();try{let e=b.current;e?localStorage.setItem(a,JSON.stringify(e)):localStorage.removeItem(a),f(e),v(``)}catch{v(`Could not save progress. Check browser storage.`)}}}function _(){m()}window.addEventListener(`pagehide`,_),o.port1.onmessage=({data:e})=>{if(e?.kind!==`progress`||e.raw!==null&&!N(e.raw))return;b.current=e.raw===null?void 0:{raw:e.raw,label:typeof e.label==`string`?e.label.slice(0,60):``,time:Date.now()},l=!0;let t=400-(Date.now()-d);t<=0||e.raw===null?m():(window.clearTimeout(g),g=window.setTimeout(m,t))};let p=setTimeout(()=>O(`The game failed to load. Try restarting it.`),15e3);function y(t){e&&t.source===e.contentWindow&&t.origin===`null`&&t.data?.ticket===r&&(t.data.kind===`ready`&&!i?(i=!0,e.contentWindow?.postMessage({ticket:r,html:n,kit:j,saved:b.current?.raw},`*`,[o.port2])):i&&t.data.kind===`loaded`?clearTimeout(p):i&&t.data.kind===`error`&&typeof t.data.message==`string`&&O(e=>e||t.data.message.slice(0,320)))}return window.addEventListener(`message`,y),e.src=s(`game-frame.html`)+`#`+r,()=>{clearTimeout(p),window.removeEventListener(`pagehide`,_),o.port1.close(),o.port2.close(),b.current?m():window.clearTimeout(g),window.removeEventListener(`message`,y)}},[t,x,a]),I.jsxs(`section`,{className:`build-stage`+(C?` build-wide`:``),children:[I.jsxs(`div`,{className:`build-tools`,children:[x>0&&I.jsxs(I.Fragment,{children:[I.jsx(`button`,{title:`Restart game`,onClick:y,children:I.jsx(o,{})}),I.jsx(`button`,{title:`Stop game`,onClick:()=>{_(!1),S(0)},children:I.jsx(k,{})})]}),I.jsx(`button`,{title:C?`Exit expanded view`:`Expand game`,onClick:()=>w(!C),children:C?I.jsx(D,{}):I.jsx(T,{})}),l&&x>0&&!p&&I.jsx(`small`,{className:`progress-saved`,role:`status`,title:l.label,children:`Saved on device`}),I.jsx(`span`,{}),r]}),m&&I.jsxs(`div`,{className:`build-error`,role:`alert`,children:[`Replace your saved progress?`,I.jsx(`button`,{onClick:()=>_(!1),children:`Cancel`}),I.jsx(`button`,{onClick:y,children:`Start over`})]}),p&&I.jsx(`div`,{className:`build-error`,role:`status`,children:p}),E&&I.jsxs(`div`,{role:`alert`,className:`build-error`,children:[E,i&&I.jsx(`button`,{onClick:()=>i(E),children:`Fix in chat`})]}),a===void 0?I.jsx(`p`,{role:`status`,children:`Loading game…`}):x?I.jsx(`iframe`,{title:`Game preview`,sandbox:`allow-scripts`,referrerPolicy:`no-referrer`,ref:h},x):I.jsxs(`div`,{className:`build-start`,children:[I.jsx(`h2`,{children:g(t)}),I.jsx(`p`,{children:`Community code runs in an isolated frame. Never enter private information.`}),l&&I.jsxs(`div`,{className:`progress-summary`,children:[I.jsx(`b`,{children:l.label||`Checkpoint`}),I.jsxs(`small`,{children:[`Saved on this device · `,new Date(l.time).toLocaleString(`en-US`)]})]}),I.jsx(`button`,{className:`primary pill`,onClick:()=>{_(!1),S(1)},children:l?`Continue`:`Play game`}),l&&I.jsx(`button`,{className:`progress-reset`,onClick:()=>_(!0),children:`New game`})]})]})}function H({path:e,go:t}){let[n,r]=A.useState(``),i=A.useMemo(()=>{try{return p(e.slice(f.length))}catch{return``}},[e,n]),[a,o]=A.useState(``);return A.useEffect(()=>{},[e]),I.jsxs(`div`,{className:`shared-build`,children:[a&&I.jsx(`p`,{role:`alert`,children:a}),i?I.jsx(B,{scope:`portable`,html:i,children:I.jsx(`button`,{onClick:async function(){try{let e=x(g(i));e.files=c(i),await S(e),t(`/create/project/`+e.id)}catch{o(`Could not save this game in your browser.`)}},children:`Open in Studio`})}):I.jsx(`p`,{role:`alert`,children:`This game link is incomplete or invalid.`})]})}function U({p:e,html:t,patch:n,sell:r,back:i}){let o=e.token??{name:g(t).slice(0,32),symbol:g(t).toUpperCase().replace(/[^A-Z0-9]/g,``).slice(0,6),description:``},[s,l]=A.useState(``),u=`studio/`+e.id+`/release`,[c,b]=A.useState(),[_,p]=A.useState(!1);A.useEffect(()=>{},[u]);async function v(e){p(!0);try{let n=await a(u,e,e===`PUT`?{html:t}:{});b(n),l(n.id?`Playable link updated.`:`Server link removed.`)}catch(e){l(e.message)}finally{p(!1)}}let h=A.useMemo(()=>{try{return y+`#`+f+m(t)}catch{return``}},[t]),x=c?.id?location.origin+f+c.id:h,S=A.useRef(null);return I.jsx(`div`,{className:`build-release`,children:I.jsxs(`div`,{children:[I.jsxs(`button`,{onClick:i,children:[I.jsx(d,{}),` Back to game`]}),I.jsx(`h1`,{children:g(t)}),I.jsx(`h2`,{children:`Share a playable copy`}),c?.signed?I.jsxs(I.Fragment,{children:[I.jsx(`p`,{children:`Publishing uploads the game code and linked assets to this server. Anyone with the link can read and remix the code. Remove secrets first.`}),I.jsxs(`div`,{className:`build-tools`,children:[I.jsx(`button`,{className:`wb-cta`,disabled:_,onClick:()=>v(`PUT`),children:c.id?`Update live game`:`Publish game`}),c.id&&I.jsx(`button`,{disabled:_,onClick:()=>v(`DELETE`),children:`Unpublish`})]})]}):c?I.jsx(`p`,{children:`Sign in on the site to publish a short link.`}):null,x?I.jsxs(I.Fragment,{children:[I.jsx(`p`,{children:c?.id?`Live version · `+new Date(c.updated).toLocaleString(`en-US`)+`. Update the live game to share new changes.`:`This portable link contains the game code and linked assets. Anyone can play, read and remix it. Check for secrets. Long links may be truncated by messaging apps.`}),I.jsxs(`div`,{className:`build-tools`,children:[I.jsx(`input`,{"aria-label":`Playable link`,ref:S,readOnly:!0,value:x,onFocus:e=>e.target.select()}),I.jsx(`button`,{className:`wb-cta`,onClick:async function(){try{await navigator.clipboard.writeText(x),l(`Link copied.`)}catch{S.current?.select(),l(`Copy the selected link manually.`)}},children:`Copy link`})]})]}):I.jsx(`p`,{children:`This game exceeds the link limit. Export the project as a ZIP.`}),s&&I.jsx(`p`,{role:`status`,children:s}),I.jsx(`hr`,{}),I.jsx(`h2`,{children:`Marketplace`}),I.jsx(`p`,{children:`Save a private listing draft in this browser.`}),I.jsx(`button`,{className:`wb-cta`,onClick:()=>r().catch(()=>l(`Could not save this project.`)),children:`Prepare listing`}),I.jsx(`hr`,{}),I.jsx(`h2`,{children:`Token draft`}),I.jsx(`p`,{children:`Prepare metadata for this version. Drafts stay on this device. Minting and trading are disabled.`}),I.jsxs(`form`,{onSubmit:e=>{e.preventDefault(),function(){n({token:o});let e=document.createElement(`a`);e.href=URL.createObjectURL(new Blob([JSON.stringify({name:o.name,symbol:o.symbol,description:o.description,game:x||void 0},null,2)],{type:`application/json`})),e.download=o.symbol+`.json`,e.click(),setTimeout(()=>URL.revokeObjectURL(e.href),1e3)}()},children:[I.jsxs(`label`,{children:[`Name`,I.jsx(`input`,{required:!0,maxLength:32,value:o.name,onChange:e=>n({token:{...o,name:e.target.value}})})]}),I.jsxs(`label`,{children:[`Ticker`,I.jsx(`input`,{required:!0,pattern:`[A-Z0-9]+`,maxLength:10,value:o.symbol,onChange:e=>n({token:{...o,symbol:e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,``)}})})]}),I.jsxs(`label`,{children:[`Description`,I.jsx(`textarea`,{maxLength:600,value:o.description,onChange:e=>n({token:{...o,description:e.target.value}})})]}),I.jsx(R,{token:o,set:e=>n({token:e}),files:e.files,link:x}),I.jsx(`button`,{type:`submit`,children:`Export metadata`})]})]})})}export{B as GameFrame,U as Release,k as a,H as default,j as i,N as n,M as r,z as t};
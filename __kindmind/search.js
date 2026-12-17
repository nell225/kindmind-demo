(() => {
  'use strict';
  const {base,catalog,shortcuts,toolbar} = {"base":"/kindmind-demo","catalog":[{"id":"1003","title":"Enchanted Princess · 54 Pieces","tags":["Sensory Blox","princess","Ages 3+"],"handle":"enchanted-princess-54","price":29.99,"url":"/kindmind-demo/products/enchanted-princess-54/","image":"/kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp"},{"id":"1001","title":"Safari Adventure · 61 Pieces","tags":["Sensory Blox","safari","Ages 3+"],"handle":"safari-adventure-61","price":29.99,"url":"/kindmind-demo/products/safari-adventure-61/","image":"/kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp"}],"shortcuts":[{"title":"Shop","url":"/kindmind-demo/collections/all/","aliases":["Shop","all","shop all","all products","all play sets","shop by line","for little hands","all toys"]},{"title":"Sensory Blox","url":"/kindmind-demo/collections/soft-sensory-blocks/","aliases":["Sensory Blox","soft-sensory-blocks","soft sensory blocks","sensory blocks","blox"]},{"title":"Kids Squish","url":"/kindmind-demo/collections/kids-squish/","aliases":["Kids Squish","kids-squish","squish","squeeze pals","squeeze toys","squishy toys"]},{"title":"Gift List","url":"/kindmind-demo/collections/all/#gift-list","aliases":["Gift List","#gift-list","gift registry","wishlist","wish list"]},{"title":"Safety & Materials","url":"/kindmind-demo/pages/safety-materials/","aliases":["Safety & Materials","safety-materials","safety","materials","safety materials","safety and materials","care"]},{"title":"Our Story","url":"/kindmind-demo/pages/our-story/","aliases":["Our Story","our-story"]},{"title":"AI Magic Builder","url":"/kindmind-demo/pages/ai-builder/","aliases":["AI Magic Builder","ai-builder","ai","ai magic","photo demo"]},{"title":"Block Pop","url":"/kindmind-demo/pages/game/","aliases":["Block Pop","game","games","block pop game"]},{"title":"Gift Finder","url":"/kindmind-demo/pages/bundles/","aliases":["Gift Finder","bundles","giftfinder","gift","gifts","bundle","bundles","gift set","gift sets"]},{"title":"Frequently Asked Questions","url":"/kindmind-demo/pages/faq/","aliases":["Frequently Asked Questions","faq"]},{"title":"Contact","url":"/kindmind-demo/pages/contact/","aliases":["Contact","contact"]},{"title":"Ideas","url":"/kindmind-demo/pages/family-gallery/","aliases":["Ideas","family-gallery","idea","gallery"]},{"title":"Creator Studio","url":"/kindmind-demo/pages/creator-studio/","aliases":["Creator Studio","creator-studio"]}],"toolbar":"<form class=\"km-shelf-tools\" ref=\"facetsForm\" action=\"/kindmind-demo/search/\" method=\"get\" aria-label=\"Filters\">\n      <div class=\"km-shelf-tools__filters\">\n        \n          <details class=\"km-shelf-tools__menu km-shelf-tools__menu--world\" name=\"shelf-options-template--0__main\">\n            <summary class=\"km-soft-button\">\n              <img class=\"km-shelf-tools__icon\" src=\"/kindmind-demo/sop/assets/km-squishy-block.svg\" width=\"24\" height=\"20\" alt=\"\">\n              <span>Play world</span>\n              <span class=\"km-shelf-tools__badge\" hidden>0</span>\n              <span class=\"km-shelf-tools__caret\" aria-hidden=\"true\"></span>\n            </summary>\n            <div class=\"km-shelf-tools__panel\">\n              \n                <label class=\"km-shelf-tools__option\">\n                  <input type=\"checkbox\" name=\"filter.p.tag\" value=\"safari\" >\n                  <span>Safari</span>\n                </label>\n              \n                <label class=\"km-shelf-tools__option\">\n                  <input type=\"checkbox\" name=\"filter.p.tag\" value=\"princess\" >\n                  <span>Princess</span>\n                </label>\n              \n              \n                <button class=\"km-shelf-tools__apply km-soft-button\" type=\"submit\" data-manual-apply>Apply</button>\n              \n            </div>\n          </details>\n        \n      </div>\n      <div class=\"km-shelf-tools__sorting\">\n        <span class=\"km-shelf-tools__count\" data-testid=\"products-count\" role=\"status\">2 items</span>\n        \n          <details class=\"km-shelf-tools__menu km-shelf-tools__menu--sort\" name=\"shelf-options-template--0__main\">\n            <summary class=\"km-soft-button\">\n              <svg class=\"km-shelf-tools__icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6.5 19V3m-4 4 4-4 4 4m7-2v16m-4-4 4 4 4-4\"/></svg>\n              <span>Sort</span><span class=\"km-shelf-tools__current\">Default</span><span class=\"km-shelf-tools__caret\" aria-hidden=\"true\"></span>\n            </summary>\n            <fieldset class=\"km-shelf-tools__panel\">\n              <legend class=\"visually-hidden\">Sort</legend>\n              <label class=\"km-shelf-tools__option\">\n      <input type=\"radio\" name=\"sort_by\" value=\"manual\" checked>\n      <span>Default</span>\n    </label><label class=\"km-shelf-tools__option\">\n      <input type=\"radio\" name=\"sort_by\" value=\"best-selling\" >\n      <span>Best selling</span>\n    </label><label class=\"km-shelf-tools__option\">\n      <input type=\"radio\" name=\"sort_by\" value=\"price-ascending\" >\n      <span>Price, low to high</span>\n    </label><label class=\"km-shelf-tools__option\">\n      <input type=\"radio\" name=\"sort_by\" value=\"price-descending\" >\n      <span>Price, high to low</span>\n    </label><label class=\"km-shelf-tools__option\">\n      <input type=\"radio\" name=\"sort_by\" value=\"created-descending\" >\n      <span>Newest</span>\n    </label>\n            </fieldset>\n          </details>\n        \n      </div>\n      \n        <a hidden class=\"km-shelf-tools__clear\" href=\"/kindmind-demo/search/\">Clear all</a>\n      \n    </form>"};
  const normalize = s => (s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const matches = (text,q) => q.split(' ').every(word=>normalize(text).includes(word));
  function find(query) {
    const q=normalize(query);
    const products=catalog.filter(p=>!query.trim() || (q && matches([p.title,...p.tags,'KindMind soft sensory blocks toys play set'].join(' '),q)));
    const destinations=q ? shortcuts.filter(d=>d.aliases.some(a=>normalize(a).startsWith(q))) : [];
    return {products,destinations};
  }
  window.kmSearchFetch=(url)=>{
    const u=new URL(url,location.href);
    if(u.origin!==location.origin || ![base+'/search/suggest.json','/search/suggest.json'].includes(u.pathname)) return null;
    const {products,destinations}=find(u.searchParams.get('q')||'');
    const pages=destinations.filter(d=>d.url.includes('/pages/')).map(({title,url})=>({title,url}));
    const collections=destinations.filter(d=>d.url.includes('/collections/')).map(({title,url})=>({title,url}));
    return Response.json({resources:{results:{products:products.map(p=>({...p,featured_image:{url:p.image,alt:p.title}})),pages,collections,articles:[],queries:[]}}});
  };
  const css=document.createElement('style');
  css.textContent=`
    .km-demo-suggestions{position:absolute;z-index:50;right:0;top:calc(100% + 10px);width:min(284px, 80vw);padding:8px;border:2px solid #f2e8d4;border-radius:20px;background:white;box-shadow:0 6px 18px #14265a25;max-height:55dvh;overflow-y:auto}
    .km-demo-suggestions[hidden],.km-shop-shelf li[hidden],.km-demo-message[hidden]{display:none!important}
    .km-demo-suggestions>a,.km-demo-match{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;color:#14265a;font:600 16px/1.3 var(--km-display,sans-serif);text-decoration:none}
    .km-demo-suggestions>a:is(:focus-visible,:hover),.km-demo-match:hover{background:#eefdfb;color:#04605f}
    .km-demo-suggestions>a img{display:block;object-fit:contain;width:46px;height:40px;flex:none}
    .km-demo-match{display:inline-flex;background:#fff;margin:0 10px 20px 0;padding:12px 16px}
    .km-demo-message{font:600 19px/1.3 var(--km-display,sans-serif);padding:28px 0 0;color:#14265a}
    .km-demo-search km-shelf-toolbar{margin-bottom:28px}
  `;
  document.head.append(css);
  function link(item,cls) {
    const a=document.createElement('a');
    a.href=item.url;
    a.className=cls;
    if(item.image) {
      const img=document.createElement('img');
      img.src=item.image;
      img.alt='';
      a.append(img);
    }
    a.append(item.title+(item.image?'':' →'));
    return a;
  }
  for(const form of document.querySelectorAll('form[role="search"]')) form.action=base+'/search/';
  for(const details of document.querySelectorAll('details.km-search')) {
    const input=details.querySelector('input[name=q]');
    if(!input) continue;
    const list=document.createElement('nav');
    list.className='km-demo-suggestions';
    list.setAttribute('aria-label','Search suggestions');
    list.hidden=true;
    details.append(list);
    function suggest() {
      const q=input.value.trim();
      const {products,destinations}=find(q);
      const items=q?[...products,...destinations].slice(0,5):[];
      list.replaceChildren(...items.map(i=>link(i,'')));
      list.hidden=!items.length;
    }
    input.addEventListener('input',suggest);
    input.addEventListener('focus',suggest);
    details.addEventListener('keydown',e=>{
      if(e.key==='Escape') list.hidden=true;
      if(list.hidden || !['ArrowDown','ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      if(e.target===input) (e.key==='ArrowDown'?list.firstElementChild:list.lastElementChild)?.focus();
      else if(list.contains(e.target)) (e.key==='ArrowDown'?e.target.nextElementSibling||input:e.target.previousElementSibling||input).focus();
    });
    details.addEventListener('focusout',e=>{if(e.relatedTarget && !details.contains(e.relatedTarget)) list.hidden=true});
    document.addEventListener('pointerdown',e=>{if(!details.contains(e.target)) list.hidden=true});
  }
  const field=document.querySelector('main .search-page-input[name=q]');
  const wrapper=document.querySelector('main .km-shop-shelf .collection-wrapper');
  const results=wrapper?.querySelector('#ResultsList');
  let links;
  if(field && results) {
    const style=document.createElement('link');
    style.rel='stylesheet';
    style.href=base+'/sop/assets/km-shelf-toolbar.css';
    document.head.append(style);
    const clear=field.form.querySelector('.search__reset-button');
    if(clear) clear.href=base+'/search/';
    wrapper.classList.add('km-demo-search');
    for(const child of [...wrapper.children]) {
      if(child===results || child.contains(results) || child.matches('style,link,script')) continue;
      child.remove();
    }
    links=document.createElement('div');
    const tool=document.createElement('km-shelf-toolbar');
    tool.innerHTML=toolbar;
    wrapper.prepend(links,tool);
  }
  class StaticShelf extends HTMLElement {
    connectedCallback() {
      this.events?.abort();
      this.events=new AbortController();
      const options={signal:this.events.signal};
      this.dataset.enhanced='';
      const form=this.querySelector('.km-shelf-tools');
      if(!form||!results)return;
      const cards=[...results.querySelectorAll('li.product-grid__item[data-product-id]')].map(li=>({
        li, product:catalog.find(p=>p.id===li.dataset.productId),
        world:li.querySelector('[data-shop-world]')?.dataset.shopWorld
      }));
      const boxes=[...form.querySelectorAll('input[type=checkbox]')];
      const radios=[...form.querySelectorAll('input[name=sort_by]')];
      const reset=form.querySelector('.km-shelf-tools__clear');
      const empty=document.createElement('p');
      empty.className='km-demo-message';
      empty.setAttribute('role','status');
      results.before(empty);
      function render() {
        const params=new URLSearchParams(location.search);
        const query=(params.get('q')||'').trim();
        const {products,destinations}=find(field?query:'');
        if(field) {
          field.value=query;
          document.title=(query?'Search results for “'+query+'”':'Search')+' · KindMind';
          links.replaceChildren(...destinations.map(d=>link(d,'km-demo-match')));
        }
        const worlds=params.getAll('filter.p.tag').concat(params.getAll('play_world'));
        for(const b of boxes) b.checked=worlds.includes('all')||worlds.includes(b.value);
        const selected=boxes.filter(b=>b.checked).map(b=>b.value);
        const radio=radios.find(r=>r.value===params.get('sort_by'))||radios[0];
        if(radio) {
          radio.checked=true;
          form.querySelector('.km-shelf-tools__current').textContent=radio.closest('label').textContent.trim();
        }
        const badge=form.querySelector('.km-shelf-tools__badge');
        if(badge) {badge.textContent=String(selected.length);badge.hidden=!selected.length}
        if(reset) reset.hidden=!selected.length;
        let count=0;
        const direction=radio?.value==='price-ascending'?1:radio?.value==='price-descending'?-1:0;
        const ordered=[...cards].sort((a,b)=>direction*((a.product?.price||0)-(b.product?.price||0)));
        ordered.forEach(({li,product,world},index)=>{
          li.hidden=(!!field && !products.includes(product)) || (!!selected.length && !selected.includes(world));
          li.style.order=String(index);
          if(!li.hidden)count++;
        });
        form.querySelector('.km-shelf-tools__count').textContent=count+(count===1?' item':' items');
        empty.hidden=!!count || !!(field&&destinations.length&&!selected.length);
        empty.textContent=count?'':selected.length?'No matching toys. Try clearing your filters.':'No matching toys. Try “Safari” or “Princess”.';
      }
      function apply() {
        const url=new URL(location.href);
        ['filter.p.tag','play_world','sort_by','page','filter.v.price.gte','filter.v.price.lte'].forEach(key=>url.searchParams.delete(key));
        for(const b of boxes) if(b.checked) url.searchParams.append('filter.p.tag',b.value);
        const sort=radios.find(r=>r.checked)?.value;
        if(sort && sort!=='manual')url.searchParams.set('sort_by',sort);
        if(url.href!==location.href) history.pushState({},'',url);
        render();
      }
      render();
          const closeMenu = (menu, focus) => {
      if (!menu?.open) return;
      if (focus) menu.querySelector('summary').focus({ preventScroll: true });
      menu.open = false;
    };
    document.addEventListener('keydown', event => {
      if (!this.contains(event.target) && event.target !== document.body) return;
      const menu = this.querySelector('details[open]');
      this.arrowSelecting = event.key.startsWith('Arrow');
      if (menu && (event.key === 'Escape' || (event.key === 'Enter' && event.target.type === 'radio'))) {
        event.preventDefault();
        closeMenu(menu, true);
      }
    }, options);
    document.addEventListener('pointerdown', event => {
      this.arrowSelecting = false;
      const menu = this.querySelector('details[open]');
      if (menu && !menu.contains(event.target)) closeMenu(menu, false);
    }, options);
    this.addEventListener('focusout', event => {
      const menu = event.target.closest('details[open]');
      if (menu && event.relatedTarget && !menu.contains(event.relatedTarget)) closeMenu(menu, false);
    }, options);
    // The shelf can start near the bottom of the screen below the campaign photo.
    this.addEventListener('toggle', event => {
      const menu = event.target;
      if (!menu.matches('.km-shelf-tools__menu--sort[open]')) return;
      const panel = menu.querySelector('fieldset');
      const { top, bottom } = menu.getBoundingClientRect();
      const header = document.querySelector('.km-header')?.getBoundingClientRect().bottom || 0;
      const above = top - header - 18;
      const below = window.innerHeight - bottom - 18;
      const up = panel.scrollHeight > below && above > below;
      menu.toggleAttribute('data-open-up', up);
      panel.style.maxHeight = `${Math.max(100, up ? above : below)}px`;
    }, { ...options, capture: true });
    // A click on the current order doesn't fire change, but should still dismiss the menu.
    this.addEventListener('click', event => {
      if (event.target.matches('input[name="sort_by"]') && !this.arrowSelecting) {
        closeMenu(event.target.closest('details'), true);
      }
    }, options);
    this.addEventListener('change', event => {
      if (!event.target.matches('input[type="checkbox"],input[type="radio"]')) return;
      if (event.target.name === 'sort_by') {
        this.querySelector('.km-shelf-tools__current').textContent = event.target.closest('label').textContent.trim();
      }
      event.target.form.requestSubmit();
    }, options);

      form.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();apply()},options);
      reset?.addEventListener('click',e=>{e.preventDefault();for(const b of boxes)b.checked=false;apply()},options);
      window.addEventListener('popstate',()=>{closeMenu(this.querySelector('details[open]'),false);render()},options);
      window.addEventListener('pageshow',render,options);
    }
    disconnectedCallback(){this.events?.abort()}
  }
  if(!customElements.get('km-shelf-toolbar')) customElements.define('km-shelf-toolbar',StaticShelf);
})();

(() => { const BASE = "/kindmind-demo", storageKey = "/kindmind-demo:demo-nell:rewards:v1"; (() => {
  const user = Object.freeze({id:'demo-nell',name:'Nell'});
  const current = () => user;
  const rates = Object.freeze({purchase: 10, publish: 100, like: 10});
  const thresholds = Object.freeze([0, 500, 1200, 2200, 3600, 5500, 8000, 11000, 15000]);
  window.KmCreator = Object.freeze({current, rates, thresholds});
  function refreshHeader() {
    for (const link of document.querySelectorAll('[data-creator-account]')) {
      link.href = BASE + '/pages/creator-studio/';
      link.title = 'Creator profile · Nell';
      link.setAttribute('aria-label', link.title);
      link.setAttribute('data-signed-in','');
    }
  }
  refreshHeader();
  window.addEventListener('pageshow', refreshHeader);
  window.kmCreatorFetch = (url,options) => {
    const u = new URL(url, location.href);
    if (u.origin !== location.origin) return null;
    const p = u.pathname.startsWith(BASE + '/') ? u.pathname.slice(BASE.length) : u.pathname;
    if (!['/apps/kindmind-ideas/creator','/apps/kindmind-game'].includes(p)) return null;
    if ((options?.method || 'GET').toUpperCase() !== 'GET') return new Response(null,{status:405});
    let totalPoints = 0;
    try {
      const total = JSON.parse(localStorage.getItem(storageKey) || '{}').totalPoints;
      if (Number.isSafeInteger(total) && total > 0) totalPoints = total;
    } catch {}
    return new Response(JSON.stringify(p.endsWith('/creator') ? {posts:[]} : {totalPoints}), {headers:{'Content-Type':'application/json'}});
  };
})(); })();

;
(() => {
'use strict';
const base="/kindmind-demo";
const catalog=[{"id":"2003","title":"Enchanted Princess · 54 Pieces","handle":"enchanted-princess-54","unit":2999,"image":{"file":"km-pack-enchanted-princess-54.webp"},"max":5},{"id":"2001","title":"Safari Adventure · 61 Pieces","handle":"safari-adventure-61","unit":2999,"image":{"file":"km-pack-safari-adventure-61.webp"},"max":5}];
const wallets=new Map([["shop-pay","Shop Pay"],["paypal","PayPal"],["google-pay","G Pay"]]);
const drawerMarkup="<div class=\"km-bag cart-drawer__inner\" data-hydration-key=\"cart-drawer-inner\" ><div class=\"theme-drawer__header\"><h2 class=\"theme-drawer__title h4\" id=\"cart-drawer-heading\" > Cart <span class=\"theme-drawer__badge\" aria-hidden=\"true\" data-maintain-ratio >2</span><span class=\"visually-hidden\"> Total items in cart: 2 </span></h2><button class=\"theme-drawer__close-button\" on:click=\"#cart-drawer/close\" type=\"button\" aria-label=\"Close\" ><span class=\"svg-wrapper\"><svg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M11.1765 12.025C11.4108 12.2594 11.7907 12.2594 12.025 12.025C12.2594 11.7907 12.2594 11.4108 12.025 11.1765L8.84931 8.00078L12.025 4.82505C12.2594 4.59073 12.2594 4.21083 12.025 3.97652C11.7907 3.7422 11.4108 3.7422 11.1765 3.97652L8.00078 7.15225L4.82505 3.97652C4.59073 3.7422 4.21083 3.7422 3.97652 3.97652C3.7422 4.21083 3.7422 4.59073 3.97652 4.82505L7.15225 8.00078L3.97652 11.1765C3.7422 11.4108 3.7422 11.7907 3.97652 12.025C4.21083 12.2594 4.59073 12.2594 4.82505 12.025L8.00078 8.84931L11.1765 12.025Z\" fill=\"currentColor\"/></svg></span></button></div><cart-items-component class=\"cart-items-component\" data-drawer view-event-trigger=\"dialog\" data-section-id=\"cart-drawer-section\" view-event-payload=\"{&quot;context&quot;:null,&quot;cart&quot;:null}\"\n><scroll-hint class=\"cart-drawer__content\" aria-label=\"Cart\" ><scroll-hint class=\"cart-drawer__items\"><div class=\"cart-items__wrapper\" style=\"\"\n><span class=\"visually-hidden\" ref=\"cartItemCount\" aria-hidden=\"true\" >2</span><form action=\"/cart\" class=\"cart-form\" id=\"cart-form\" method=\"post\" on:submit=\"/holdCheckoutForQuantitySave\" ><div class=\"cart-items spacing-style\" style=\" --cart-items-gap:px;\" ><table class=\"cart-items__table\" role=\"table\" ><caption class=\"visually-hidden\" role=\"caption\" > Cart total <span ><bdi>$59.98 USD</bdi></span ></caption><thead class=\"visually-hidden\" role=\"rowgroup\" ><tr role=\"row\" class=\"cart-items__table-row\" ><th id=\"productImage\" scope=\"col\" role=\"columnheader\" > Product image </th><th id=\"productInformation\" scope=\"col\" role=\"columnheader\" > Product information </th><th id=\"quantity\" scope=\"col\" role=\"columnheader\" > Quantity </th><th id=\"productTotal\" scope=\"col\" role=\"columnheader\" > Product total </th></tr></thead><tbody role=\"rowgroup\"><tr id=\"CartItem-2003\" role=\"row\" class=\"cart-items__table-row cart-items__table-row--full-width-variants\" ref=\"cartItemRows[]\" data-parent-key=\"\" data-key=\"2003\" ><td class=\"cart-items__media\" role=\"cell\" headers=\"productImage\" ><a href=\"/kindmind-demo/products/enchanted-princess-54/?variant=2003\" class=\"cart-items__media-container\" aria-label=\"Enchanted Princess · 54 Pieces\"><img src=\"/kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=1050\" alt=\"KindMind Enchanted Princess · 54 Pieces color box\" width=\"1050\" height=\"850\" srcset=\"/kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=104 104w, /kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=160 160w, /kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=208 208w, /kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=320 320w, /kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=480 480w, /kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=640 640w, /kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=800 800w, /kindmind-demo/sop/assets/km-pack-enchanted-princess-54.webp?width=960 960w\" sizes=\"auto, 104px\" class=\"cart-items__media-image\" loading=\"lazy\"></a></td><td class=\"cart-items__details cart-primary-typography\" role=\"cell\" headers=\"productInformation\" ><div class=\"cart-items__product-info\"><div class=\"cart-items__title-row\"><a href=\"/kindmind-demo/products/enchanted-princess-54/?variant=2003\" class=\"cart-items__title\" >Enchanted Princess · 54 Pieces</a></div><ul class=\"cart-items__bundle list-unstyled\"></ul></div><div class=\"cart-items__variants-wrapper\"></div><div class=\"cart-items__unit-price-wrapper\" hidden ><div><span class=\"visually-hidden\">Price</span><span ><bdi>$29.99</bdi></span ></div></div></td><td class=\"cart-items__quantity\" role=\"cell\" headers=\"quantity\" ><div class=\"cart-items__quantity-controls\"><anchored-popover-component data-hover-triggered=\"true\" class=\"volume-pricing-info\" id=\"volume-pricing-anchor-VolumePricingInfo-2003-0\" ><button type=\"button\" class=\"volume-pricing-info__button button-unstyled\" aria-label=\"View pricing information\" ref=\"trigger\" popovertarget=\"VolumePricingInfo-2003-0\" style=\"anchor-name: --volume-pricing-trigger-2003-0;\" ><span class=\"svg-wrapper\"><svg aria-hidden=\"true\" class=\"icon icon-info\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"10\" cy=\"10\" r=\"6.5\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\"/><path d=\"M10 9.5V13\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/><circle cx=\"10\" cy=\"7.25\" r=\"0.75\" fill=\"currentColor\"/></svg></span></button><div id=\"VolumePricingInfo-2003-0\" class=\"volume-pricing-info__popover\" ref=\"popover\" popover=\"auto\" style=\"position-anchor: --volume-pricing-trigger-2003-0;\" ><volume-pricing-info><div class=\"volume-pricing-info__rules\"><span>Minimum of 1 • Maximum of 5</span></div></volume-pricing-info></div></anchored-popover-component><div class=\"quantity-selector-wrapper\" ref=\"quantitySelectorWrapper\"\n><cart-quantity-selector-component class=\"quantity-selector cart-primary-typography\" data-variant-id=\"2003\" ref=\"quantitySelectors[]\" ><button class=\"button quantity-minus button-unstyled\" type=\"button\" name=\"minus\" on:click=\"/decreaseQuantity\" ref=\"minusButton\" ><span class=\"visually-hidden\">Decrease quantity</span ><span class=\"svg-wrapper icon-plus\"><svg aria-hidden=\"true\" width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M2.75 7H11.25\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/></svg></span></button><input type=\"number\" name=\"updates[]\" value=\"1\" data-cart-quantity=\"1\" min=\"1\" data-min=\"1\" on:blur=\"/setQuantity\" on:focus=\"/selectInputValue\" ref=\"quantityInput\" aria-live=\"polite\" aria-label=\"Quantity\" data-cart-line=\"1\" max=\"5\" step=\"1\" ><button class=\"button quantity-plus button-unstyled\" type=\"button\" name=\"plus\" on:click=\"/increaseQuantity\" ref=\"plusButton\" ><span class=\"visually-hidden\">Increase quantity</span ><span class=\"svg-wrapper icon-plus\"><svg aria-hidden=\"true\" width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path class=\"vertical\" d=\"M2.75 7H11.25\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/><path class=\"horizontal\" d=\"M7 2.75L7 11.25\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/></svg></span></button></cart-quantity-selector-component></div><button class=\"cart-items__remove km-gel-icon\" type=\"button\" aria-label=\"Remove Enchanted Princess · 54 Pieces\" on:click=\"/onLineItemRemove/1\" ><svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path class=\"remove-icon-bottom\" d=\"M11.5 9v4.25M8.5 9v4.25M5.75 12.2V6h8.5c0 2.421 0 3.779 0 6.2 0 .853 0 1.447-.038 1.91-.037.453-.106.714-.207.911a2.498 2.498 0 0 1-.983 1.017c-.197.1-.458.17-.911.207-.463.037-1.057.038-1.91.038h-.4c-.853 0-1.447 0-1.91-.038-.453-.037-.714-.106-.911-.207a2.498 2.498 0 0 1-.984-1.017c-.1-.197-.17-.458-.207-.911C5.75 13.647 5.75 13.053 5.75 12.2z\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/><path class=\"remove-icon-top\" d=\"M4.25 6h11.5M8 5.25a2 2 0 1 1 4 0\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg><span class=\"visually-hidden\">Remove</span></button></div></td><td class=\"cart-items__error hidden\" role=\"cell\" ref=\"cartItemErrorContainer-1\" headers=\"quantity\" ><div class=\"cart-item__error\" role=\"alert\" ><span class=\"svg-wrapper\"><svg aria-hidden=\"true\" class=\"icon icon-error\" viewBox=\"0 0 13 13\"><circle cx=\"6.5\" cy=\"6.5\" r=\"5.5\" stroke=\"#fff\" stroke-width=\"var(--icon-stroke-width)\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"5.5\" fill=\"#EB001B\" stroke=\"#EB001B\" stroke-width=\".7\"/><path fill=\"#fff\" d=\"m5.874 3.528.1 4.044h1.053l.1-4.044zm.627 6.133c.38 0 .68-.288.68-.656s-.3-.656-.68-.656-.681.288-.681.656.3.656.68.656\"/><path fill=\"#fff\" stroke=\"#EB001B\" stroke-width=\".7\" d=\"M5.874 3.178h-.359l.01.359.1 4.044.008.341h1.736l.008-.341.1-4.044.01-.359H5.873Zm.627 6.833c.56 0 1.03-.432 1.03-1.006s-.47-1.006-1.03-1.006-1.031.432-1.031 1.006.47 1.006 1.03 1.006Z\"/></svg></span><small class=\"cart-item__error-text cart-primary-typography\" ref=\"cartItemError-1\" ></small></div></td><td class=\"cart-items__price cart-secondary-typography\" role=\"cell\" headers=\"productTotal\" ><text-component value=\"$29.99 USD\" ><bdi>$29.99 USD</bdi></text-component ></td></tr><tr id=\"CartItem-2001\" role=\"row\" class=\"cart-items__table-row cart-items__table-row--full-width-variants\" ref=\"cartItemRows[]\" data-parent-key=\"\" data-key=\"2001\" ><td class=\"cart-items__media\" role=\"cell\" headers=\"productImage\" ><a href=\"/kindmind-demo/products/safari-adventure-61/?variant=2001\" class=\"cart-items__media-container\" aria-label=\"Safari Adventure · 61 Pieces\"><img src=\"/kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=1050\" alt=\"KindMind Safari Adventure · 61 Pieces color box\" width=\"1050\" height=\"850\" srcset=\"/kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=104 104w, /kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=160 160w, /kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=208 208w, /kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=320 320w, /kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=480 480w, /kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=640 640w, /kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=800 800w, /kindmind-demo/sop/assets/km-pack-safari-adventure-61.webp?width=960 960w\" sizes=\"auto, 104px\" class=\"cart-items__media-image\" loading=\"lazy\"></a></td><td class=\"cart-items__details cart-primary-typography\" role=\"cell\" headers=\"productInformation\" ><div class=\"cart-items__product-info\"><div class=\"cart-items__title-row\"><a href=\"/kindmind-demo/products/safari-adventure-61/?variant=2001\" class=\"cart-items__title\" >Safari Adventure · 61 Pieces</a></div><ul class=\"cart-items__bundle list-unstyled\"></ul></div><div class=\"cart-items__variants-wrapper\"></div><div class=\"cart-items__unit-price-wrapper\" hidden ><div><span class=\"visually-hidden\">Price</span><span ><bdi>$29.99</bdi></span ></div></div></td><td class=\"cart-items__quantity\" role=\"cell\" headers=\"quantity\" ><div class=\"cart-items__quantity-controls\"><anchored-popover-component data-hover-triggered=\"true\" class=\"volume-pricing-info\" id=\"volume-pricing-anchor-VolumePricingInfo-2001-1\" ><button type=\"button\" class=\"volume-pricing-info__button button-unstyled\" aria-label=\"View pricing information\" ref=\"trigger\" popovertarget=\"VolumePricingInfo-2001-1\" style=\"anchor-name: --volume-pricing-trigger-2001-1;\" ><span class=\"svg-wrapper\"><svg aria-hidden=\"true\" class=\"icon icon-info\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"10\" cy=\"10\" r=\"6.5\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\"/><path d=\"M10 9.5V13\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/><circle cx=\"10\" cy=\"7.25\" r=\"0.75\" fill=\"currentColor\"/></svg></span></button><div id=\"VolumePricingInfo-2001-1\" class=\"volume-pricing-info__popover\" ref=\"popover\" popover=\"auto\" style=\"position-anchor: --volume-pricing-trigger-2001-1;\" ><volume-pricing-info><div class=\"volume-pricing-info__rules\"><span>Minimum of 1 • Maximum of 5</span></div></volume-pricing-info></div></anchored-popover-component><div class=\"quantity-selector-wrapper\" ref=\"quantitySelectorWrapper\"\n><cart-quantity-selector-component class=\"quantity-selector cart-primary-typography\" data-variant-id=\"2001\" ref=\"quantitySelectors[]\" ><button class=\"button quantity-minus button-unstyled\" type=\"button\" name=\"minus\" on:click=\"/decreaseQuantity\" ref=\"minusButton\" ><span class=\"visually-hidden\">Decrease quantity</span ><span class=\"svg-wrapper icon-plus\"><svg aria-hidden=\"true\" width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M2.75 7H11.25\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/></svg></span></button><input type=\"number\" name=\"updates[]\" value=\"1\" data-cart-quantity=\"1\" min=\"1\" data-min=\"1\" on:blur=\"/setQuantity\" on:focus=\"/selectInputValue\" ref=\"quantityInput\" aria-live=\"polite\" aria-label=\"Quantity\" data-cart-line=\"2\" max=\"5\" step=\"1\" ><button class=\"button quantity-plus button-unstyled\" type=\"button\" name=\"plus\" on:click=\"/increaseQuantity\" ref=\"plusButton\" ><span class=\"visually-hidden\">Increase quantity</span ><span class=\"svg-wrapper icon-plus\"><svg aria-hidden=\"true\" width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path class=\"vertical\" d=\"M2.75 7H11.25\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/><path class=\"horizontal\" d=\"M7 2.75L7 11.25\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/></svg></span></button></cart-quantity-selector-component></div><button class=\"cart-items__remove km-gel-icon\" type=\"button\" aria-label=\"Remove Safari Adventure · 61 Pieces\" on:click=\"/onLineItemRemove/2\" ><svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path class=\"remove-icon-bottom\" d=\"M11.5 9v4.25M8.5 9v4.25M5.75 12.2V6h8.5c0 2.421 0 3.779 0 6.2 0 .853 0 1.447-.038 1.91-.037.453-.106.714-.207.911a2.498 2.498 0 0 1-.983 1.017c-.197.1-.458.17-.911.207-.463.037-1.057.038-1.91.038h-.4c-.853 0-1.447 0-1.91-.038-.453-.037-.714-.106-.911-.207a2.498 2.498 0 0 1-.984-1.017c-.1-.197-.17-.458-.207-.911C5.75 13.647 5.75 13.053 5.75 12.2z\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\"/><path class=\"remove-icon-top\" d=\"M4.25 6h11.5M8 5.25a2 2 0 1 1 4 0\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg><span class=\"visually-hidden\">Remove</span></button></div></td><td class=\"cart-items__error hidden\" role=\"cell\" ref=\"cartItemErrorContainer-2\" headers=\"quantity\" ><div class=\"cart-item__error\" role=\"alert\" ><span class=\"svg-wrapper\"><svg aria-hidden=\"true\" class=\"icon icon-error\" viewBox=\"0 0 13 13\"><circle cx=\"6.5\" cy=\"6.5\" r=\"5.5\" stroke=\"#fff\" stroke-width=\"var(--icon-stroke-width)\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"5.5\" fill=\"#EB001B\" stroke=\"#EB001B\" stroke-width=\".7\"/><path fill=\"#fff\" d=\"m5.874 3.528.1 4.044h1.053l.1-4.044zm.627 6.133c.38 0 .68-.288.68-.656s-.3-.656-.68-.656-.681.288-.681.656.3.656.68.656\"/><path fill=\"#fff\" stroke=\"#EB001B\" stroke-width=\".7\" d=\"M5.874 3.178h-.359l.01.359.1 4.044.008.341h1.736l.008-.341.1-4.044.01-.359H5.873Zm.627 6.833c.56 0 1.03-.432 1.03-1.006s-.47-1.006-1.03-1.006-1.031.432-1.031 1.006.47 1.006 1.03 1.006Z\"/></svg></span><small class=\"cart-item__error-text cart-primary-typography\" ref=\"cartItemError-2\" ></small></div></td><td class=\"cart-items__price cart-secondary-typography\" role=\"cell\" headers=\"productTotal\" ><text-component value=\"$29.99 USD\" ><bdi>$29.99 USD</bdi></text-component ></td></tr></tbody></table></div></form></div></scroll-hint><div class=\"cart-drawer__summary\"><div class=\"cart-totals\"><h2 class=\"km-cart-summary-title\">Bag total</h2><div class=\"cart-actions\"><div class=\"cart-discount\"><label class=\"km-cart-field-label\" for=\"cart-discount-cart-drawer-section\"><span class=\"km-gel-icon\" aria-hidden=\"true\"><svg aria-hidden=\"true\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M13.25 4.25H11.2759C10.4606 4.25 9.68048 4.58181 9.11496 5.16908L4.86136 9.58629C4.10538 10.3713 4.11713 11.6171 4.88778 12.3878L7.78569 15.2857C8.46001 15.96 9.55008 15.9703 10.237 15.3088L14.9841 10.7375C15.4735 10.2663 15.75 9.61613 15.75 8.93673V6.75C15.75 5.36929 14.6307 4.25 13.25 4.25Z\" stroke=\"currentColor\" stroke-width=\"var(--icon-stroke-width)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"13\" cy=\"7\" r=\"1\" fill=\"currentColor\"/></svg></span> Discount code </label><cart-discount-component data-section-id=\"cart-drawer-section\" ><div class=\"cart-discount__content\"><form on:submit=\"/applyDiscount\" onsubmit=\"return false;\" class=\"cart-discount__form\" ><input id=\"cart-discount-cart-drawer-section\" class=\"cart-discount__input\" type=\"text\" name=\"discount\" size=\"8\" placeholder=\"Enter code\" required data-skip-node-update ><button type=\"submit\" class=\"cart-discount__button km-soft-button\" > Apply </button></form></div><div class=\"cart-discount__error hidden\" role=\"alert\" ref=\"cartDiscountError\" ><span class=\"svg-wrapper\"><svg aria-hidden=\"true\" class=\"icon icon-error\" viewBox=\"0 0 13 13\"><circle cx=\"6.5\" cy=\"6.5\" r=\"5.5\" stroke=\"#fff\" stroke-width=\"var(--icon-stroke-width)\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"5.5\" fill=\"#EB001B\" stroke=\"#EB001B\" stroke-width=\".7\"/><path fill=\"#fff\" d=\"m5.874 3.528.1 4.044h1.053l.1-4.044zm.627 6.133c.38 0 .68-.288.68-.656s-.3-.656-.68-.656-.681.288-.681.656.3.656.68.656\"/><path fill=\"#fff\" stroke=\"#EB001B\" stroke-width=\".7\" d=\"M5.874 3.178h-.359l.01.359.1 4.044.008.341h1.736l.008-.341.1-4.044.01-.359H5.873Zm.627 6.833c.56 0 1.03-.432 1.03-1.006s-.47-1.006-1.03-1.006-1.031.432-1.031 1.006.47 1.006 1.03 1.006Z\"/></svg></span><small class=\"cart-discount__error-text cart-primary-typography hidden\" ref=\"cartDiscountErrorDiscountCode\" > Discount code cannot be applied to your cart </small><small class=\"cart-discount__error-text cart-primary-typography hidden\" ref=\"cartDiscountErrorShipping\" > Shipping discounts are shown at checkout after adding an address </small></div><ul class=\"cart-discount__codes\"></ul></cart-discount-component></div><cart-note class=\"km-cart-note\"><details open><summary class=\"km-cart-field-label\"><span class=\"km-gel-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\"><rect x=\"2.7\" y=\"2.7\" width=\"14.6\" height=\"14.6\" rx=\"2.2\"/><path d=\"M6 7h8M6 10h8M6 13h5\"/></svg></span> Instructions for seller </summary><label for=\"cart-note-cart-drawer-section\" class=\"visually-hidden\">Instructions for seller</label><textarea form=\"cart-form\" on:input=\"/updateCartNote\" name=\"note\" id=\"cart-note-cart-drawer-section\" class=\"cart-note__instructions\" rows=\"2\" placeholder=\"Add a note for the seller\" data-skip-node-update></textarea></details></cart-note></div><div class=\"cart-totals__original-container cart-primary-typography\"><span class=\"cart-totals__item cart-totals__original\"><span class=\"cart-totals__original-label\">Subtotal</span><span class=\"cart-totals__original-value cart-secondary-typography\" data-testid=\"cart-subtotal-value\" ><bdi>$59.98</bdi></span></span></div><div class=\"cart-totals__container cart-totals__container--has-installments\"><span class=\"cart-totals__item cart-totals__total\" role=\"status\" ><span class=\"cart-totals__total-label cart-primary-typography\">Total</span><text-component ref=\"cartTotal\" value=\"$59.98 USD\" class=\"cart-totals__total-value cart-secondary-typography\" data-testid=\"cart-total-value\" data-cart-subtotal ><bdi>$59.98 USD</bdi></text-component></span><span class=\"cart-totals__item cart-totals__installments\"><form method=\"post\" action=\"/cart\" id=\"cart_form\" accept-charset=\"UTF-8\" class=\"shopify-cart-form\" enctype=\"multipart/form-data\"><input type=\"hidden\" name=\"form_type\" value=\"cart\" /><input type=\"hidden\" name=\"utf8\" value=\"✓\" /></form></span><div class=\"cart-totals__item cart-totals__tax-note cart-primary-typography\"><small></small></div></div></div><div class=\"cart__ctas\"><button type=\"submit\" id=\"checkout\" class=\"cart__checkout-button km-soft-button km-cart-checkout\" name=\"checkout\" form=\"cart-form\" ><span class=\"button-text\"> Checkout <svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 20 20\" fill=\"none\"><path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--icon-stroke-width)\" vector-effect=\"non-scaling-stroke\" d=\"M4.25 10h11.5m0 0-4-4m4 4-4 4\"/></svg></span></button><div class=\"additional-checkout-buttons\" data-km-wallets></div></div></div></scroll-hint></cart-items-component></div> ";
const drawerCSS="\n  .cart-disclosure-tooltip {\n    position: relative;\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    width: var(--minimum-touch-target);\n    height: var(--minimum-touch-target);\n    flex-shrink: 0;\n  }\n\n  .cart-disclosure-tooltip__button {\n    display: inline-flex;\n    align-items: center;\n    justify-content: flex-start;\n    width: 100%;\n    height: 100%;\n    color: var(--color-foreground-secondary);\n    line-height: 1;\n    transition: color var(--animation-speed) var(--animation-easing);\n    cursor: pointer;\n  }\n\n  .cart-items__title-row .cart-disclosure-tooltip {\n    position: static;\n    width: 1em;\n    height: 1em;\n    margin-inline-start: var(--gap-xs);\n    vertical-align: baseline;\n  }\n\n  .cart-items__title-row .cart-disclosure-tooltip__button {\n    position: relative;\n    justify-content: center;\n    width: 1em;\n    height: 1em;\n  }\n\n  .cart-items__title-row .cart-disclosure-tooltip__button::before {\n    content: '';\n    position: absolute;\n    inset-block: calc((1em - var(--minimum-touch-target)) / 2);\n    inset-inline-start: 0;\n    inset-inline-end: calc(1em - var(--minimum-touch-target));\n  }\n\n  .cart-disclosure-tooltip__button:hover {\n    color: var(--color-foreground);\n  }\n\n  .cart-disclosure-tooltip__button .svg-wrapper {\n    width: 1em;\n    height: 1em;\n  }\n\n  .cart-disclosure-tooltip__popover {\n    --cart-disclosure-tooltip-popover-max-width: 280px;\n    --cart-disclosure-tooltip-popover-spacing: 8px;\n    --cart-disclosure-tooltip-popover-offset-block: -4px;\n    --cart-disclosure-tooltip-popover-viewport-margin: 16px;\n    --cart-disclosure-tooltip-symbol-inset-inline: var(--padding-md);\n    --cart-disclosure-tooltip-popover-native-fallback-top: calc(\n      anchor(bottom) + var(--cart-disclosure-tooltip-popover-spacing) +\n        var(--cart-disclosure-tooltip-popover-offset-block)\n    );\n    --cart-disclosure-tooltip-popover-fixed-fallback-top: calc(\n      (var(--anchor-top) + var(--anchor-height)) * 1px + var(--cart-disclosure-tooltip-popover-spacing) +\n        var(--cart-disclosure-tooltip-popover-offset-block)\n    );\n\n    inset: unset;\n    top: var(--cart-disclosure-tooltip-popover-top, var(--cart-disclosure-tooltip-popover-native-fallback-top));\n    inset-inline-start: max(\n      var(--cart-disclosure-tooltip-popover-viewport-margin),\n      min(\n        calc(anchor(start) - var(--cart-disclosure-tooltip-symbol-inset-inline)),\n        calc(\n          100vw - var(--cart-disclosure-tooltip-popover-max-width) -\n            var(--cart-disclosure-tooltip-popover-viewport-margin)\n        )\n      )\n    );\n    min-inline-size: 240px;\n    max-inline-size: var(--cart-disclosure-tooltip-popover-max-width);\n    padding: 0;\n    margin: 0;\n    color: var(--color-foreground);\n    background: var(--color-background);\n    border: var(--style-border-popover);\n    border-radius: var(--style-border-radius-popover, 0);\n    box-shadow: var(--shadow-popover);\n    opacity: 0;\n    transition-property: display, opacity, translate;\n    transition-duration: 0.3s;\n    transition-timing-function: var(--ease-out-quad);\n    transition-behavior: allow-discrete;\n    translate: 0 20px;\n    overflow: hidden;\n  }\n\n  @supports not (position-anchor: --cart-disclosure-trigger) {\n    .cart-disclosure-tooltip__popover {\n      position: fixed;\n      top: var(--cart-disclosure-tooltip-popover-fixed-fallback-top);\n      inset-inline-start: max(\n        var(--cart-disclosure-tooltip-popover-viewport-margin),\n        min(\n          calc((var(--anchor-inline-start) * 1px) - var(--cart-disclosure-tooltip-symbol-inset-inline)),\n          calc(\n            100vw - var(--cart-disclosure-tooltip-popover-max-width) -\n              var(--cart-disclosure-tooltip-popover-viewport-margin)\n          )\n        )\n      );\n    }\n  }\n\n  .cart-disclosure-tooltip__popover:popover-open {\n    opacity: 1;\n    translate: 0 0;\n  }\n\n  .cart-disclosure-tooltip__list {\n    display: flex;\n    flex-direction: column;\n  }\n\n  .cart-disclosure-tooltip__row {\n    display: flex;\n    align-items: flex-start;\n    gap: var(--gap-xs);\n    padding-block: var(--padding-xs);\n    padding-inline: var(--cart-disclosure-tooltip-symbol-inset-inline, var(--padding-md)) var(--padding-md);\n    font-size: var(--font-size--sm);\n    color: var(--color-foreground);\n    background: var(--color-background);\n    overflow-wrap: break-word;\n  }\n\n  .cart-disclosure-tooltip__row:has(> .cart-disclosure-tooltip__symbol) {\n    --cart-disclosure-tooltip-symbol-width: var(--icon-size-sm);\n\n    display: grid;\n    grid-template-columns: var(--cart-disclosure-tooltip-symbol-width) minmax(0, 1fr);\n    min-inline-size: 0;\n  }\n\n  .cart-disclosure-tooltip__symbol {\n    justify-self: center;\n    width: 100%;\n    max-inline-size: 100%;\n    height: auto;\n    margin: 0;\n    object-fit: contain;\n  }\n\n  .cart-disclosure-tooltip__symbol:not(.cart-disclosure-tooltip__symbol--fallback) {\n    min-block-size: var(--cart-disclosure-tooltip-symbol-width);\n    max-block-size: var(--cart-disclosure-tooltip-symbol-width);\n  }\n\n  .cart-disclosure-tooltip__symbol--fallback {\n    aspect-ratio: 1;\n  }\n\n  .cart-disclosure-tooltip__symbol--fallback > svg {\n    display: block;\n    width: 100%;\n    height: 100%;\n    transform: scale(1.38);\n    transform-origin: center;\n  }\n\n  .cart-disclosure-tooltip__title {\n    align-content: center;\n    min-width: 0;\n    min-block-size: var(--cart-disclosure-tooltip-symbol-width);\n    margin: 0;\n    line-height: var(--line-height--body-tight);\n  }\n\n  .cart-disclosure-tooltip__dialog {\n    display: contents;\n  }\n\n  .cart-disclosure-modal {\n    --cart-disclosure-modal-width: 28rem;\n    --cart-disclosure-modal-max-height: 72dvh;\n    --cart-disclosure-modal-border-radius: min(var(--style-border-radius-popover), 8px);\n\n    position: fixed;\n    top: 50%;\n    left: 50%;\n    width: min(var(--cart-disclosure-modal-width), calc(100vw - (var(--padding-2xl) * 2)));\n    max-height: min(var(--cart-disclosure-modal-max-height), calc(100dvh - (var(--padding-2xl) * 2)));\n    padding: 0;\n    margin: 0;\n    color: var(--color-foreground);\n    background: var(--color-background);\n    border: var(--style-border-popover);\n    border-radius: var(--cart-disclosure-modal-border-radius);\n    box-shadow: var(--shadow-popover);\n    overflow: hidden;\n    isolation: isolate;\n    translate: -50% -50%;\n  }\n\n  .cart-disclosure-modal.dialog-modal[open] {\n    animation: modalSlideInTop var(--animation-speed) var(--animation-easing) forwards;\n  }\n\n  .cart-disclosure-modal.dialog-modal.dialog-closing {\n    animation: modalSlideOutTop var(--animation-speed) var(--animation-easing);\n  }\n\n  .cart-disclosure-modal::backdrop {\n    backdrop-filter: brightness(0.65) blur(2px);\n    background: rgb(var(--color-foreground-rgb) / var(--opacity-60));\n  }\n\n  .cart-disclosure-modal__content {\n    display: flex;\n    flex-direction: column;\n    gap: var(--gap-xl);\n    max-height: inherit;\n    padding: var(--padding-2xl);\n    overflow-y: auto;\n    overscroll-behavior: contain;\n  }\n\n  .cart-disclosure-modal .cart-disclosure-modal__heading {\n    margin: 0;\n    padding-inline-end: var(--minimum-touch-target);\n    font-size: var(--font-size--2xl);\n    font-weight: 700;\n    line-height: 1.15;\n    overflow-wrap: break-word;\n  }\n\n  .cart-disclosure-modal__list {\n    display: flex;\n    flex-direction: column;\n    gap: var(--gap-xl);\n  }\n\n  .cart-disclosure-modal__item {\n    --cart-disclosure-modal-symbol-size: var(--icon-size-lg);\n    --cart-disclosure-modal-heading-offset: calc((var(--cart-disclosure-modal-symbol-size) - 1em) / 2);\n\n    display: grid;\n    grid-template-columns: var(--cart-disclosure-modal-symbol-size) minmax(0, 1fr);\n    align-items: flex-start;\n    column-gap: var(--gap-xs);\n    row-gap: var(--gap-xs);\n    min-width: 0;\n    font-size: var(--font-size--md);\n    overflow-wrap: break-word;\n  }\n\n  .cart-disclosure-modal__item:not(:has(> .cart-disclosure-modal__symbol)) {\n    grid-template-columns: minmax(0, 1fr);\n  }\n\n  .cart-disclosure-modal__symbol {\n    justify-self: center;\n    width: var(--cart-disclosure-modal-symbol-size);\n    max-inline-size: 100%;\n    height: var(--cart-disclosure-modal-symbol-size);\n    margin: 0;\n    object-fit: contain;\n  }\n\n  .cart-disclosure-modal__symbol--fallback > svg {\n    display: block;\n    width: 100%;\n    height: 100%;\n    transform: scale(1.2);\n    transform-origin: center;\n  }\n\n  /* The warning path ends at y=12.0932 in a 14-unit viewBox; include its stroke when aligning the painted bottom. */\n  .cart-disclosure-tooltip__button .svg-wrapper > svg {\n    --cart-disclosure-tooltip-icon-bottom-inset: calc(1.9068px - var(--icon-stroke-width) / 2);\n\n    width: 1em;\n    height: 1em;\n  }\n\n  .cart-disclosure-tooltip__button .svg-wrapper > svg > :is(circle, path) {\n    transform: translateY(var(--cart-disclosure-tooltip-icon-bottom-inset));\n  }\n\n  .cart-disclosure-modal__item-content {\n    display: contents;\n  }\n\n  .cart-disclosure-modal__item-heading {\n    margin: 0;\n    font-size: inherit;\n    font-weight: 700;\n    line-height: 1;\n    overflow-wrap: break-word;\n  }\n\n  .cart-disclosure-modal__item:has(> .cart-disclosure-modal__symbol) .cart-disclosure-modal__item-heading {\n    grid-column: 2;\n    padding-block-start: var(--cart-disclosure-modal-heading-offset);\n  }\n\n  .cart-disclosure-modal__body {\n    grid-column: 1 / -1;\n    margin: 0;\n    font-size: var(--font-size--sm);\n    line-height: 1.35;\n    overflow-wrap: break-word;\n  }\n\n  .cart-disclosure-modal__body > * {\n    margin-block: 0;\n  }\n\n  .cart-disclosure-modal__close {\n    position: absolute;\n    inset-block-start: var(--padding-sm);\n    inset-inline-end: var(--padding-sm);\n    z-index: var(--layer-raised);\n    overflow: visible;\n  }\n\n  /* Match the specificity of the base [dir='rtl'] .close-button safe-area rule so\n     the absolutely positioned modal button keeps its own corner inset in RTL */\n  [dir='rtl'] .cart-disclosure-modal__close {\n    inset-inline-end: var(--padding-sm);\n  }\n\n  @media screen and (min-width: 750px) {\n    .cart-disclosure-modal__content {\n      padding-block: var(--padding-2xl);\n      padding-inline: var(--padding-2xl);\n    }\n  }\n\n  @media screen and (max-width: 749px) {\n    .cart-disclosure-modal {\n      position: fixed;\n      top: auto;\n      left: 0;\n      inset-block-start: auto;\n      inset-block-end: 0;\n      inset-inline: 0;\n      width: 100%;\n      height: fit-content;\n      max-width: 100%;\n      max-height: calc(100dvh - max(var(--padding-2xl), var(--safe-area-inset-top)));\n      margin: auto 0 0;\n      border-start-start-radius: var(--cart-disclosure-modal-border-radius);\n      border-start-end-radius: var(--cart-disclosure-modal-border-radius);\n      border-end-start-radius: 0;\n      border-end-end-radius: 0;\n      overflow: clip;\n      translate: 0 0;\n    }\n\n    .cart-disclosure-modal__content {\n      padding-block-end: calc(var(--padding-2xl) + var(--safe-area-inset-bottom));\n    }\n  }\n\n\n  cart-drawer-component {\n    --cart-drawer-padding: var(--theme-drawer-padding);\n    --font-paragraph--line-height: 1;\n    display: contents;\n  }\n\n  .cart-drawer__inner {\n    display: flex;\n    flex-direction: column;\n    height: 100%;\n    overflow: hidden;\n  }\n\n  .cart-drawer__inner > .cart-items-component {\n    flex: 1;\n    min-height: 0;\n    height: auto;\n  }\n\n  .cart-drawer__content {\n    display: flex;\n    flex-direction: column;\n    padding: 0;\n    background-color: var(--color-background);\n    flex-grow: 1;\n    overflow-y: auto;\n  }\n\n  .cart-drawer__items {\n    display: flex;\n    flex-direction: column;\n    padding-inline: var(--cart-drawer-padding);\n    overflow-y: auto;\n  }\n\n  .cart-drawer__items .cart-items__table-row {\n    padding-bottom: var(--gap-xl);\n    border-bottom: var(--style-border-width) solid rgb(var(--color-foreground-rgb) / var(--opacity-10-25));\n    margin-bottom: var(--gap-xl);\n  }\n\n  .cart-drawer__items .cart-items__table-row:has(+ .cart-items__nested-line) {\n    border-bottom: none;\n    margin-bottom: 0;\n  }\n\n  .cart-drawer__items .cart-items__table-row:last-child {\n    border-bottom: none;\n    padding-block-end: 0;\n    margin-block-end: 0;\n  }\n\n  .cart-drawer__close-button--empty {\n    margin-inline-start: auto;\n  }\n\n  .cart-drawer__summary {\n    --cart-drawer-summary-padding: var(--padding-lg);\n\n    position: sticky;\n    bottom: 0;\n    z-index: 1;\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    gap: var(--gap-xl);\n    padding: var(--cart-drawer-summary-padding);\n    margin-top: auto;\n    background-color: var(--color-background);\n    /* stylelint-disable-next-line color-named */\n    mask-image: linear-gradient(to bottom, transparent, black var(--cart-drawer-summary-padding));\n\n    @media screen and (min-width: 750px) {\n      --cart-drawer-summary-padding: var(--padding-2xl);\n    }\n  }\n\n  .theme-drawer__dialog[cart-summary-sticky='false'] .cart-drawer__summary {\n    position: static;\n    mask-image: none;\n  }\n\n  .theme-drawer__dialog[cart-summary-sticky='false'] .cart-drawer__items {\n    overflow: unset;\n  }\n\n  .cart-actions summary {\n    padding-inline: 0;\n    padding-block: var(--padding-sm);\n    line-height: 1.2;\n    min-height: var(--minimum-touch-target);\n  }\n\n  .cart-drawer__summary .cart__summary-totals:not(:has(.cart__subtotal-container:empty)) {\n    border-block-start: var(--style-border-width) solid rgb(var(--color-foreground-rgb) / var(--opacity-10-25));\n    padding-block-start: var(--padding-2xl);\n  }\n\n  .cart-drawer__summary .cart-note {\n    @media screen and (min-width: 750px) {\n      margin-block-start: var(--margin-3xs);\n    }\n  }\n\n  .cart-drawer--empty .cart-drawer__content {\n    text-align: center;\n    align-items: center;\n    justify-content: center;\n    min-height: auto;\n  }\n\n  .cart-drawer--empty .cart-drawer__items {\n    padding-inline: 0;\n  }\n\n  cart-drawer-component:not(:has(.cart-form)) .cart-drawer__content {\n    text-align: center;\n    align-items: center;\n    justify-content: center;\n  }\n\n  cart-drawer-component:not(:has(.cart-form)) .cart-drawer__items {\n    padding-inline: 0;\n  }\n\n  @media screen and (prefers-reduced-motion: no-preference) {\n    html:active-view-transition-type(empty-cart-drawer) {\n      .theme-drawer__close-button {\n        view-transition-name: cart-drawer-close-button;\n      }\n    }\n  }\n\n  :active-view-transition {\n    .cart-drawer__header,\n    .cart-drawer__content {\n      background: transparent;\n    }\n  }\n\n\n  .cart-items-component {\n    width: 100%;\n    height: 100%;\n    display: flex;\n    flex-direction: column;\n  }\n\n  @media screen and (prefers-reduced-motion: no-preference) {\n    html:active-view-transition-type(empty-cart-drawer),\n    html:active-view-transition-type(fill-cart-drawer) {\n      .cart-items-component {\n        view-transition-name: cart-drawer-content;\n      }\n    }\n\n    html:active-view-transition-type(empty-cart-page) {\n      .cart-items-component {\n        view-transition-name: cart-page-content;\n      }\n    }\n  }\n\n  ::view-transition-old(cart-page-content) {\n    animation: cart-page-content-old var(--animation-speed-fast) var(--animation-easing) forwards;\n  }\n\n  @keyframes cart-page-content-old {\n    from {\n      opacity: 1;\n    }\n    to {\n      opacity: 0;\n      filter: blur(4px);\n    }\n  }\n\n  ::view-transition-old(cart-drawer-content) {\n    transform-origin: 50% 33%;\n    animation: cart-contents-old var(--spring-d280-b0-duration) var(--spring-d280-b0-easing) forwards;\n  }\n\n  ::view-transition-new(cart-drawer-content) {\n    transform-origin: top center;\n    animation: cart-contents-new var(--spring-d280-b0-duration) var(--spring-d280-b0-easing) forwards;\n  }\n\n  @keyframes cart-contents-old {\n    to {\n      scale: 0.92;\n      opacity: 0;\n    }\n  }\n\n  @keyframes cart-contents-new {\n    from {\n      scale: 1.05;\n      translate: 0 128px;\n      filter: blur(1px);\n      opacity: 0;\n    }\n  }\n\n\n  .cart-items {\n    --cart-item-media-width-min: 2.5rem;\n    --cart-item-media-width-max: 7.5rem;\n\n    container-name: cart-items;\n    container-type: inline-size;\n    width: 100%;\n  }\n\n  .cart-items-disabled {\n    pointer-events: none;\n  }\n\n  .cart-items__wrapper {\n    display: flex;\n    flex-direction: column;\n  }\n\n  .cart-page--empty .cart-items__wrapper {\n    align-items: center;\n    margin-block-start: 0;\n    text-align: center;\n  }\n\n  .cart-items__wrapper--drawer-empty {\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    text-align: center;\n  }\n\n  .cart-items__table {\n    width: 100%;\n    border-spacing: 0;\n  }\n\n  .cart-items__table * {\n    margin: 0;\n  }\n\n  .cart-items__table-row {\n    --cart-item-price-width: 6rem;\n\n    display: grid;\n    grid-template-columns: clamp(2.5rem, 15cqi, 7.5rem) minmax(0, 1fr) minmax(var(--cart-item-price-width), auto);\n    grid-template-areas:\n      'media details price'\n      'media quantity price'\n      'media error error';\n    column-gap: var(--gap-md);\n    align-items: start;\n    padding-bottom: var(--cart-items-gap);\n    margin-bottom: var(--margin-lg);\n  }\n\n  .cart-items__details {\n    grid-area: details;\n    min-width: 0;\n    color: rgb(var(--color-foreground-rgb) / var(--opacity-70));\n  }\n\n  .cart-items__product-info {\n    min-width: 0;\n  }\n\n  /* Cart drawer: separate grid areas for variants and unit price */\n  .cart-items__table-row--full-width-variants {\n    grid-template-columns: clamp(2.5rem, 15cqi, 7.5rem) minmax(0, 1fr) auto;\n    grid-template-rows: repeat(4, min-content) 1fr;\n    grid-template-areas:\n      'media details price'\n      'media variants variants'\n      'media unit_price unit_price'\n      'media quantity quantity'\n      'media error error';\n\n    .cart-items__details {\n      display: contents;\n    }\n\n    .cart-items__product-info {\n      grid-area: details;\n    }\n\n    .cart-items__variants-wrapper {\n      grid-area: variants;\n\n      &:empty {\n        display: none;\n      }\n\n      p {\n        margin: 0;\n      }\n    }\n\n    .cart-items__unit-price-wrapper {\n      grid-area: unit_price;\n      font-size: var(--font-size--sm);\n    }\n\n    .cart-items__price {\n      min-width: auto;\n      width: max-content;\n    }\n  }\n\n  .cart-items__table-row.cart-items__nested-line td:first-child {\n    width: 60%;\n    justify-self: right;\n  }\n\n  html:active-view-transition-type(page-navigation) .cart-items__table-row {\n    /* stylelint-disable-next-line declaration-no-important */\n    view-transition-name: none !important;\n  }\n\n  .cart-items__table-row.removing {\n    overflow: hidden;\n    animation: removeRow calc(var(--animation-speed) * 2) var(--animation-easing) forwards;\n    animation-delay: var(--animation-speed);\n  }\n\n  @keyframes removeRow {\n    0% {\n      height: var(--row-height);\n    }\n\n    100% {\n      opacity: 0;\n      height: 0;\n      padding-bottom: 0;\n      margin-bottom: 0;\n      border-color: transparent;\n    }\n  }\n\n  .cart-items__table-row.adding {\n    interpolate-size: allow-keywords;\n    overflow: hidden;\n    animation: addRow calc(var(--animation-speed) * 2) var(--animation-easing) forwards;\n  }\n\n  @keyframes addRow {\n    0% {\n      opacity: 0;\n      height: 0;\n      padding-bottom: 0;\n      margin-bottom: 0;\n      border-color: transparent;\n    }\n\n    100% {\n      opacity: 1;\n      height: auto;\n    }\n  }\n\n  .cart-items__table-row:last-child {\n    padding-bottom: 0;\n  }\n\n  .cart-items--dividers .cart-items__table-row {\n    border-bottom: 1px solid rgb(var(--color-foreground-rgb) / var(--opacity-10-25));\n    margin-bottom: var(--cart-items-gap);\n  }\n\n  .cart-items--dividers .cart-items__table-row:has(+ .cart-items__nested-line) {\n    border-bottom: none;\n    margin-bottom: 0;\n  }\n\n  .cart-items--dividers .cart-items__table-row:last-of-type {\n    border-block-end: none;\n    padding-block-end: 0;\n    margin-bottom: 0;\n  }\n\n  .cart-items__details > * + *,\n  .cart-items__bundle li {\n    margin-block-start: var(--margin-3xs);\n  }\n\n  .cart-items__details * {\n    font-size: var(--font-size--sm);\n  }\n\n  .cart-items__details a {\n    text-decoration: none;\n  }\n\n  .cart-items__title-row {\n    display: block;\n    max-width: 100%;\n    min-width: 0;\n    font-size: var(--font-size--md);\n  }\n\n  .cart-items__title {\n    font-size: var(--font-size--md);\n    color: var(--color-foreground);\n    text-transform: var(--product-title-case);\n    display: inline;\n    margin-block-start: 0;\n    min-width: 0;\n    overflow-wrap: break-word;\n  }\n\n  .cart-items__variants {\n    display: block;\n  }\n\n  .cart-items__variant {\n    display: inline;\n  }\n\n  .cart-items__variant dt,\n  .cart-items__variant dd {\n    display: inline;\n    margin: 0;\n  }\n\n  .cart-items__quantity {\n    grid-area: quantity;\n    margin-block-start: var(--margin-xs);\n    display: flex;\n    align-items: center;\n    justify-content: flex-start;\n    gap: var(--gap-xs);\n    width: fit-content;\n  }\n\n  .cart-items__quantity-controls {\n    display: flex;\n    align-items: center;\n    justify-content: flex-start;\n    gap: var(--gap-xs);\n    width: fit-content;\n  }\n\n  .cart-items__quantity-controls > .volume-pricing-info {\n    margin-inline-start: calc(-1 * var(--minimum-touch-target) - var(--gap-xs));\n  }\n\n  .cart-items__quantity .quantity-selector {\n    display: inline-flex;\n    font-size: var(--font-size--sm);\n    height: auto;\n  }\n\n  .cart-items__remove {\n    background-color: transparent;\n    color: var(--color-foreground);\n    width: var(--minimum-touch-target);\n    height: var(--minimum-touch-target);\n    justify-content: center;\n    box-shadow: none;\n    padding: 0;\n  }\n\n  .cart-items__media {\n    grid-area: media;\n    padding: 0;\n  }\n\n  .cart-items__price {\n    grid-area: price;\n    min-height: unset;\n    min-width: var(--cart-item-price-width);\n    text-align: end;\n    display: block;\n    font-size: var(--font-size--sm);\n    line-height: var(--line-height);\n  }\n\n  .cart-items__price-unit {\n    font-size: var(--font-size--xs);\n    padding-block-start: var(--padding-2xs);\n  }\n\n  .cart-items__media-container {\n    display: flex;\n    aspect-ratio: var(--ratio);\n    position: relative;\n    width: 100%;\n    overflow: hidden;\n  }\n\n  .cart-items__media-image {\n    aspect-ratio: inherit;\n    object-fit: cover;\n    object-position: center center;\n    width: 100%;\n    height: auto;\n  }\n\n  .cart-items__empty-button {\n    margin-top: var(--margin-md);\n    margin-inline: auto;\n    padding-inline: var(--padding-4xl);\n    padding-block: var(--padding-lg);\n  }\n\n  /* Error message */\n  .cart-items__error {\n    display: flex;\n    align-items: flex-start;\n    width: 100%;\n    grid-area: error;\n    margin-block-start: var(--margin-xs);\n    opacity: 1;\n    overflow: hidden;\n    transform: translateY(0);\n    transition: opacity var(--drawer-animation-speed) var(--animation-easing),\n      transform var(--drawer-animation-speed) var(--animation-easing);\n\n    @starting-style {\n      opacity: 0;\n      transform: translateY(-0.5rem);\n    }\n  }\n\n  .cart-item__error {\n    display: flex;\n    align-items: flex-start;\n    width: 100%;\n    font-size: var(--font-size--sm);\n    padding-block: var(--padding-2xs);\n  }\n\n  .cart-item__error .svg-wrapper {\n    flex-shrink: 0;\n    width: var(--icon-size-xs);\n    height: var(--icon-size-xs);\n    margin-inline: var(--margin-3xs) var(--margin-xs);\n    margin-block-start: var(--margin-3xs);\n  }\n\n  @container cart-items (min-width: 720px) {\n    /* Cart page: original layout */\n    .cart-items__table-row {\n      --cart-item-price-width: 6rem;\n\n      grid-template-columns: 7.5rem 1fr 1fr minmax(var(--cart-item-price-width), auto);\n      grid-template-rows: min-content 1fr;\n      grid-template-areas:\n        'media details quantity price'\n        'media details error error';\n    }\n\n    .cart-items__quantity,\n    .cart-items__price {\n      grid-area: initial;\n    }\n\n    .cart-items__quantity {\n      margin-top: 0;\n    }\n\n    .cart-items__price {\n      min-height: var(--minimum-touch-target);\n      display: flex;\n      flex-direction: column;\n      align-items: flex-end;\n    }\n\n    /* Cart drawer: separate areas for variants and unit price */\n    .cart-items__table-row--full-width-variants {\n      grid-template-rows: min-content min-content min-content 1fr;\n      grid-template-areas:\n        'media details quantity price'\n        'media variants variants variants'\n        'media unit_price unit_price unit_price'\n        'media error error error';\n\n      .cart-items__quantity,\n      .cart-items__price {\n        grid-area: initial;\n      }\n    }\n  }\n\n  .cart__subtotal-container,\n  .cart__total-container {\n    display: flex;\n    flex-direction: column;\n  }\n\n  .cart__total-container {\n    row-gap: var(--gap-2xs);\n\n    &.cart__total-container--has-installments {\n      row-gap: var(--gap-xs);\n    }\n  }\n\n  .cart__subtotal-container:empty {\n    display: none;\n  }\n\n  .cart__summary-totals {\n    display: flex;\n    flex-direction: column;\n    gap: var(--gap-xl);\n    width: 100%;\n    border-block-start: none;\n\n    &:has(> :first-child:not(.cart__subtotal-container, .cart__total-container)) {\n      padding-block-start: 0;\n      border-block-start: none;\n    }\n\n    @media screen and (min-width: 750px) {\n      padding-block-start: 0;\n    }\n  }\n\n  .cart__subtotal-container,\n  .cart__subtotal-container * {\n    font-size: var(--font-size--sm);\n  }\n\n  .cart__total {\n    font-weight: var(--font-weight-bold);\n  }\n\n  .cart__total-label {\n    font-size: var(--font-size--sm);\n  }\n\n  .cart__total-value {\n    font-size: var(--font-size--xl);\n\n    @media screen and (max-width: 749px) {\n      font-size: var(--font-size--lg);\n    }\n  }\n\n  .cart__ctas {\n    width: 100%;\n    display: grid;\n    gap: var(--checkout-button-gap);\n    grid-auto-flow: row;\n    grid-template-columns: 1fr;\n  }\n\n  .cart__additional-checkout-buttons {\n    width: 100%;\n  }\n\n  shopify-accelerated-checkout-cart {\n    --shopify-accelerated-checkout-inline-alignment: center;\n    --shopify-accelerated-checkout-button-border-radius: var(--style-border-radius-buttons-primary);\n    --shopify-accelerated-checkout-button-block-size: var(--height-buy-buttons);\n    --shopify-accelerated-checkout-row-gap: var(--checkout-button-gap, 10px);\n  }\n\n  /* Remove animation */\n  .remove-icon-bottom,\n  .remove-icon-top {\n    transition: transform var(--animation-speed) var(--animation-easing);\n  }\n\n  .cart-items__remove:hover .remove-icon-top {\n    transform: translate(calc(-1 * var(--icon-stroke-width)), var(--icon-stroke-width)) rotate(-15deg);\n  }\n\n  .cart-items__remove:is(:hover, :active) .remove-icon-bottom {\n    transform: translateY(var(--icon-stroke-width));\n  }\n\n  .cart-items__table-row.removing .remove-icon-bottom {\n    transform: translateY(0);\n  }\n\n  .cart-items__table-row.removing .remove-icon-top {\n    animation: removeButtonClickedIconTop var(--animation-speed) var(--animation-easing) forwards;\n  }\n\n  @keyframes removeButtonClickedIconTop {\n    50% {\n      transform: translate(0, calc(-1 * var(--icon-stroke-width)));\n    }\n\n    100% {\n      transform: translate(0, 0);\n    }\n  }\n\n  .cart-items__properties {\n    display: block;\n    margin-block-start: var(--margin-2xs);\n  }\n\n  .cart-items__property {\n    display: block;\n  }\n\n  .cart-items__properties dt,\n  .cart-items__properties dd {\n    display: inline;\n    margin: 0;\n    overflow-wrap: break-word;\n  }\n\n  @media screen and (min-width: 750px) {\n    .cart-items .quantity-selector {\n      --quantity-selector-width: 105px;\n      height: var(--button-size-md);\n      width: var(--quantity-selector-width);\n    }\n\n    .cart-items .quantity-selector button {\n      width: var(--button-size-md);\n      height: var(--button-size-md);\n    }\n\n    .cart-items .quantity-selector input[type='number'] {\n      width: calc(var(--quantity-selector-width) - var(--button-size-md) * 2);\n    }\n  }\n\n  @media screen and (prefers-reduced-motion: no-preference) {\n    html:active-view-transition-type(empty-cart-drawer) {\n      .cart-items__empty-button,\n      .cart__checkout-button {\n        view-transition-name: cart-drawer-primary-action;\n\n        & > .button-text {\n          view-transition-name: cart-drawer-primary-action-text;\n        }\n      }\n    }\n  }\n\n  ::view-transition-old(cart-drawer-primary-action-text),\n  ::view-transition-new(cart-drawer-primary-action-text) {\n    height: 100%;\n    object-fit: none;\n    overflow: clip;\n    overflow-clip-margin: 1em;\n  }\n\n  ::view-transition-old(cart-drawer-primary-action-text) {\n    animation: cart-drawer-primary-action-text var(--animation-speed) var(--animation-easing) reverse forwards;\n  }\n  ::view-transition-new(cart-drawer-primary-action-text) {\n    animation: cart-drawer-primary-action-text var(--animation-speed) var(--animation-easing) forwards;\n  }\n\n  ::view-transition-old(cart-drawer-primary-action),\n  ::view-transition-new(cart-drawer-primary-action) {\n    height: 100%;\n  }\n\n  ::view-transition-group(cart-drawer-primary-action-text),\n  ::view-transition-group(cart-drawer-primary-action) {\n    animation-duration: var(--spring-d300-b0-duration);\n    animation-timing-function: var(--spring-d300-b0-easing);\n  }\n\n  @keyframes cart-drawer-primary-action-text {\n    from {\n      filter: blur(3px);\n      opacity: 0;\n    }\n    to {\n      filter: none;\n      opacity: 1;\n    }\n  }\n\n\n  .cart-actions {\n    display: flex;\n    flex-direction: column;\n    gap: 0;\n    border-block: 1px solid rgb(var(--color-foreground-rgb) / var(--opacity-10-25));\n    padding-block: 0;\n    margin-block-start: var(--margin-3xs);\n  }\n\n  .cart-actions__divider {\n    border-block-start: 1px solid rgb(var(--color-foreground-rgb) / var(--opacity-10-25));\n  }\n\n  .cart-totals:not(:has(.cart-actions)) {\n    margin-block-start: var(--margin-3xs);\n    border-block-start: 1px solid rgb(var(--color-foreground-rgb) / var(--opacity-10-25));\n    padding-block-start: var(--margin-xl);\n  }\n\n  .cart-totals__item {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n  }\n\n  .cart-totals__tax-note {\n    color: var(--color-foreground-subdued);\n  }\n\n  .cart-totals__tax-note a {\n    color: var(--color-foreground-subdued);\n    text-decoration-line: underline;\n    text-decoration-color: currentColor;\n\n    &:hover {\n      text-decoration-color: transparent;\n    }\n  }\n\n  .cart-totals__tax-note small {\n    font-size: var(--font-size--2xs);\n  }\n\n  .cart-discounts {\n    list-style: none;\n    padding: 0;\n    margin: 0;\n  }\n\n  .cart-discounts__item {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n  }\n\n  .cart-discounts__label {\n    display: flex;\n    align-items: center;\n    gap: var(--gap-2xs);\n  }\n\n  .cart-discounts__label svg {\n    width: var(--icon-size-sm);\n    height: var(--icon-size-sm);\n    display: inline-block;\n  }\n\n  .cart-totals__original-container,\n  .cart-totals__container {\n    display: flex;\n    flex-direction: column;\n  }\n\n  .cart-totals__container {\n    row-gap: var(--gap-2xs);\n\n    &.cart-totals__container--has-installments {\n      row-gap: var(--gap-xs);\n    }\n  }\n\n  .cart-totals__original-container:empty {\n    display: none;\n  }\n\n  .cart-totals {\n    display: flex;\n    flex-direction: column;\n    gap: var(--gap-xl);\n    width: 100%;\n    border-block-start: none;\n\n    &:has(> :first-child:not(.cart-totals__original-container, .cart-totals__container)) {\n      padding-block-start: 0;\n      border-block-start: none;\n    }\n\n    @media screen and (min-width: 750px) {\n      padding-block-start: 0;\n    }\n  }\n\n  .cart-totals__original-container,\n  .cart-totals__original-container * {\n    font-size: var(--cart-font-size--sm);\n  }\n\n  .cart-totals__total {\n    align-items: baseline;\n    font-weight: var(--font-weight-bold);\n  }\n\n  .cart-totals__total-label {\n    font-size: var(--cart-font-size--sm);\n  }\n\n  .cart-totals__total-value {\n    font-size: var(--cart-font-size--xl);\n\n    @media screen and (max-width: 749px) {\n      font-size: var(--font-size--lg);\n    }\n  }\n\n  .cart-totals__installments {\n    color: var(--color-foreground);\n    font-size: var(--font-size--2xs);\n  }\n\n  .cart-note {\n    width: 100%;\n  }\n\n  @starting-style {\n    .cart-note[open-by-default-on-desktop][open-by-default-on-mobile] .details-content {\n      block-size: auto;\n      opacity: 1;\n      overflow-y: visible;\n    }\n  }\n\n  .cart-note__inner {\n    padding-block: var(--padding-2xs) var(--padding-sm);\n  }\n\n  .cart-note__summary {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n  }\n\n  .cart-note__summary:hover {\n    color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-subdued-text));\n  }\n\n  .cart-note__label {\n    display: flex;\n    align-items: flex-start;\n    gap: var(--gap-2xs);\n    font-size: var(--font-size--2xs);\n    font-weight: 500;\n  }\n\n  .cart-note__instructions {\n    color: var(--color-input-text);\n    background-color: var(--color-input-background);\n    border-width: var(--style-border-width-inputs);\n    border-color: var(--color-input-border);\n    transition: box-shadow var(--animation-speed) ease;\n    box-shadow: var(--input-box-shadow);\n    min-height: 5.5rem;\n    min-width: 100%;\n    max-width: 100%;\n    font-size: var(--font-size--sm);\n    padding: max(4px, calc(var(--style-border-radius-inputs) * (1 - cos(45deg))));\n  }\n\n  .cart-totals__icon {\n    height: var(--icon-size-xs);\n    width: var(--icon-size-xs);\n    margin: 0;\n  }\n\n  .cart__ctas {\n    width: 100%;\n    display: grid;\n    gap: var(--checkout-button-gap);\n    grid-auto-flow: row;\n    grid-template-columns: 1fr;\n  }\n\n  .cart__ctas .cart__checkout-button {\n    width: 100%;\n    height: clamp(25px, var(--height-buy-buttons), 55px);\n    padding-inline: var(--padding-4xl);\n  }\n\n  .cart-drawer__summary .cart-totals:not(:has(.cart-totals__original-container:empty)) {\n    border-block-start: var(--style-border-width) solid rgb(var(--color-foreground-rgb) / var(--opacity-10-25));\n    padding-block-start: var(--padding-2xl);\n  }\n\n  .cart-drawer__summary .cart-note {\n    @media screen and (min-width: 750px) {\n      margin-block-start: var(--margin-3xs);\n    }\n  }\n\n  .cart-discount__input {\n    background-color: var(--color-input-background);\n    color: var(--color-input-text);\n    border-width: var(--style-border-width-inputs);\n    border-color: var(--color-input-border);\n    border-style: solid;\n    border-radius: var(--style-border-radius-inputs);\n    padding: var(--padding-sm) var(--padding-md);\n    height: 100%;\n    flex-grow: 1;\n    min-width: 0;\n    font-size: var(--font-size--sm);\n  }\n\n  .cart-discount__input::placeholder {\n    color: rgb(var(--color-input-text-rgb) / var(--opacity-subdued-text));\n  }\n\n  .cart-discount__pill-code {\n    overflow: hidden;\n    max-width: 100px;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n    margin: 0;\n  }\n\n  .cart-discount {\n    width: 100%;\n  }\n\n  .cart-discount__codes {\n    display: none;\n    gap: var(--padding-xs);\n    flex-wrap: wrap;\n    list-style: none;\n    padding-inline: 0;\n    margin: 0;\n  }\n\n  .cart-discount__codes:has(.cart-discount__pill) {\n    display: flex;\n  }\n\n  .cart-discount__button {\n    height: 100%;\n  }\n\n  .cart-discount__content {\n    height: calc(var(--button-size) + var(--padding-2xs) + var(--padding-sm));\n  }\n\n  .cart-discount__pill {\n    display: flex;\n    color: var(--color-foreground);\n    gap: var(--padding-xs);\n    align-items: center;\n    padding: var(--padding-xs) var(--padding-sm);\n    border-radius: var(--style-border-radius-pills);\n    background-color: var(--color-input-background);\n    text-transform: uppercase;\n  }\n\n  .cart-discount__form {\n    display: flex;\n    gap: var(--padding-md);\n    align-items: center;\n    height: 100%;\n    padding-block: var(--padding-2xs) var(--padding-sm);\n  }\n\n  :is(.cart-discount__pill-remove, .cart-discount__pill-remove:hover) {\n    --close-icon-opacity: 0.4;\n\n    color: var(--color-foreground);\n    background-color: transparent;\n    pointer-events: all;\n    cursor: pointer;\n    height: 100%;\n  }\n\n  .cart-discount__error {\n    display: flex;\n    align-items: center;\n    width: 100%;\n    padding-block: var(--padding-2xs) var(--padding-sm);\n  }\n\n  .cart-discount__error .svg-wrapper {\n    flex-shrink: 0;\n    width: var(--icon-size-xs);\n    height: var(--icon-size-xs);\n    margin-inline: var(--margin-3xs) var(--margin-xs);\n  }\n\n  .cart-discount__error-text {\n    margin-block-start: var(--margin-3xs);\n  }\n\n  .cart-discount__summary {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n  }\n\n  .cart-discount__summary:hover {\n    color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-subdued-text));\n  }\n\n  .cart-discount__label {\n    display: flex;\n    align-items: flex-start;\n    gap: var(--gap-2xs);\n    font-size: var(--font-size--2xs);\n    font-weight: 500;\n  }\n\n  @media screen and (min-width: 750px) {\n    .cart-summary--extend {\n      height: 100%;\n    }\n  }\n\n\n  .cart-primary-typography {\n    font-family: var(--cart-primary-font-family);\n    font-style: var(--cart-primary-font-style);\n    font-weight: var(--cart-primary-font-weight);\n  }\n\n  .cart-secondary-typography {\n    font-family: var(--cart-secondary-font-family);\n    font-style: var(--cart-secondary-font-style);\n    font-weight: var(--cart-secondary-font-weight);\n  }\n\n\n  .dialog-modal {\n    border: none;\n    box-shadow: var(--shadow-popover);\n\n    @media screen and (min-width: 750px) {\n      border-radius: var(--style-border-radius-popover);\n      max-width: var(--normal-content-width);\n    }\n\n    @media screen and (max-width: 749px) {\n      max-width: 100%;\n      max-height: 100%;\n      height: 100dvh;\n      width: 100dvw;\n\n      /* Fullscreen dialog spans the physical viewport (viewport-fit=cover); keep its\n         content clear of the status bar, notch, and home indicator */\n      padding: max(var(--padding-md), var(--safe-area-inset-top)) max(var(--padding-md), var(--safe-area-inset-right))\n        max(var(--padding-md), var(--safe-area-inset-bottom)) max(var(--padding-md), var(--safe-area-inset-left));\n    }\n  }\n\n  .dialog-modal::backdrop {\n    transition: backdrop-filter var(--animation-speed) var(--animation-easing);\n    backdrop-filter: brightness(1);\n    background: rgb(var(--backdrop-color-rgb) / var(--backdrop-opacity));\n  }\n\n  :where(.dialog-modal)[open] {\n    animation: elementSlideInTop var(--animation-speed) var(--animation-easing) forwards;\n\n    &::backdrop {\n      animation: backdropFilter var(--animation-speed) var(--animation-easing) forwards;\n      transition: opacity var(--animation-speed) var(--animation-easing);\n    }\n  }\n\n  :where(.dialog-modal).dialog-closing {\n    animation: elementSlideOutTop var(--animation-speed) var(--animation-easing) forwards;\n\n    &::backdrop {\n      opacity: 0;\n    }\n  }\n\n  /* stylelint-disable value-keyword-case */\n  .dialog-drawer {\n    --dialog-drawer-opening-animation: move-and-fade;\n    --dialog-drawer-closing-animation: move-and-fade;\n  }\n  /* stylelint-enable value-keyword-case */\n\n  .dialog-drawer[open] {\n    --start-x: var(--custom-transform-from, 100%);\n    --end-x: var(--custom-transform-to, 0px);\n    --start-opacity: 1;\n\n    animation: var(--dialog-drawer-opening-animation) var(--animation-speed) var(--animation-easing) forwards;\n  }\n\n  .dialog-drawer[open].dialog-closing {\n    --start-x: 0px;\n    --end-x: 100%;\n    --start-opacity: 1;\n    --end-opacity: 1;\n\n    animation: var(--dialog-drawer-closing-animation) var(--animation-speed) var(--animation-easing);\n  }\n\n\n  .price,\n  .compare-at-price,\n  .unit-price {\n    white-space: nowrap;\n  }\n\n  .unit-price {\n    display: block;\n    font-size: min(0.85em, var(--font-paragraph--size));\n    color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-subdued-text));\n  }\n\n  .tax-note.tax-note.tax-note {\n    font-size: min(0.85em, var(--font-paragraph--size));\n    font-weight: var(--font-paragraph--weight);\n    color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-subdued-text));\n  }\n\n  .tax-note:empty {\n    display: none;\n  }\n\n  product-price.text-block:is(.h1, .h2, .h3, .h4, .h5, .h6) > *:not(.tax-note) {\n    margin-block: 0;\n  }\n\n  /* Volume pricing note should match unit-price styling (small, grey text) */\n  product-price .volume-pricing-note,\n  product-price.text-block:is(.h1, .h2, .h3, .h4, .h5, .h6) .volume-pricing-note {\n    display: block;\n    font-family: var(--font-body--family);\n    font-weight: normal;\n    font-size: var(--font-size--xs);\n    line-height: normal;\n    letter-spacing: normal;\n    text-transform: none;\n    color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-subdued-text));\n  }\n\n  .compare-at-price {\n    color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-subdued-text));\n    text-decoration-line: line-through;\n    text-decoration-thickness: 1.5px;\n    text-decoration-color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-30));\n  }\n\n  .price-item__group {\n    display: inline-block;\n  }\n\n\n  /* Quantity selector */\n  .quantity-selector {\n    --quantity-selector-width: 124px;\n\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    color: var(--color-input-text);\n    background-color: var(--color-input-background);\n    border: var(--style-border-width-inputs) solid var(--color-input-border);\n    border-radius: var(--style-border-radius-inputs);\n    flex: 1 1 var(--quantity-selector-width);\n    align-self: stretch;\n  }\n\n  .product-form-buttons:has(.add-to-cart-button.button-secondary) .quantity-selector {\n    border-radius: var(--style-border-radius-buttons-secondary);\n  }\n\n  .quantity-selector :is(.quantity-minus, .quantity-plus) {\n    /* Unset button styles */\n    padding: 0;\n    background: transparent;\n    box-shadow: none;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    cursor: pointer;\n    width: var(--minimum-touch-target);\n    height: var(--minimum-touch-target);\n    flex-shrink: 0;\n    color: var(--color-input-text);\n  }\n\n  .quantity-selector .quantity-minus {\n    border-start-start-radius: var(--style-border-radius-inputs);\n    border-end-start-radius: var(--style-border-radius-inputs);\n  }\n\n  .quantity-selector .quantity-plus {\n    border-start-end-radius: var(--style-border-radius-inputs);\n    border-end-end-radius: var(--style-border-radius-inputs);\n  }\n\n  .product-details .quantity-selector,\n  .quick-add-modal .quantity-selector {\n    border-radius: var(--style-border-radius-buttons-primary);\n  }\n\n  .product-details .quantity-selector .quantity-minus,\n  .quick-add-modal .quantity-selector .quantity-minus {\n    border-start-start-radius: var(--style-border-radius-buttons-primary);\n    border-end-start-radius: var(--style-border-radius-buttons-primary);\n  }\n\n  .product-details .quantity-selector .quantity-plus,\n  .quick-add-modal .quantity-selector .quantity-plus {\n    border-start-end-radius: var(--style-border-radius-buttons-primary);\n    border-end-end-radius: var(--style-border-radius-buttons-primary);\n  }\n\n  .quantity-selector .svg-wrapper {\n    transition: transform var(--animation-speed) var(--animation-easing);\n  }\n\n  .quantity-selector svg {\n    width: var(--icon-size-xs);\n    height: var(--icon-size-xs);\n  }\n\n  :is(.quantity-minus, .quantity-plus):active .svg-wrapper {\n    transform: scale(0.9);\n  }\n\n  .quantity-selector input[type='number'] {\n    margin: 0;\n    width: calc(var(--quantity-selector-width) - var(--minimum-touch-target) * 2);\n    min-width: 3ch;\n    padding-inline: 0;\n    text-align: center;\n    border: none;\n    appearance: none;\n    border-radius: var(--style-border-radius-buttons);\n    color: var(--color-input-text);\n    background-color: transparent;\n  }\n\n  /* Chrome, Safari, Edge, Opera */\n  .quantity-selector input[type='number']::-webkit-inner-spin-button,\n  .quantity-selector input[type='number']::-webkit-outer-spin-button {\n    appearance: none;\n  }\n\n  /* Firefox */\n  .quantity-selector input[type='number'] {\n    appearance: textfield;\n  }\n\n\n  .quantity-selector-wrapper {\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: calc(var(--gap-sm) / 2);\n\n    @media screen and (min-width: 750px) {\n      gap: var(--gap-sm);\n    }\n  }\n\n  .price-per-item {\n    display: block;\n    color: var(--color-foreground);\n    font-size: var(--font-size--sm);\n    font-weight: normal;\n  }\n\n\n  text-component {\n    --shimmer-text-color: rgb(var(--color-foreground-rgb) / var(--opacity-50));\n    --shimmer-color-light: rgb(var(--color-foreground-rgb) / var(--opacity-10));\n    --shimmer-speed: 1.25s;\n\n    display: inline-block;\n    position: relative;\n    transition: color var(--animation-speed-slow) ease;\n    line-height: 1;\n\n    &::after {\n      /* Empty alt text: the pseudo-element is a visual shimmer overlay, not announceable content.\n        Without this, VoiceOver reads attr(value) in addition to the inner text node, doubling the announcement. */\n      content: attr(value) / '';\n      unicode-bidi: plaintext;\n      position: absolute;\n      inset: 0;\n      color: transparent;\n      opacity: 0;\n      transition: opacity var(--animation-speed-slow) var(--animation-easing);\n      pointer-events: none;\n      background-image: linear-gradient(\n        -85deg,\n        var(--shimmer-text-color) 10%,\n        var(--shimmer-color-light) 50%,\n        var(--shimmer-text-color) 90%\n      );\n      background-clip: text;\n      background-size: 200% 100%;\n      background-position: 100% 0;\n      place-content: center;\n    }\n\n    &[shimmer] {\n      color: transparent;\n\n      &::after {\n        opacity: 1;\n        animation: text-shimmer var(--shimmer-speed) infinite linear;\n      }\n    }\n  }\n\n  @keyframes text-shimmer {\n    0% {\n      background-position: 100% 0;\n    }\n\n    100% {\n      background-position: -100% 0;\n    }\n  }\n\n\n  .volume-pricing-info {\n    display: inline-flex;\n  }\n\n  .volume-pricing-info__button {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    width: var(--minimum-touch-target);\n    height: var(--minimum-touch-target);\n    color: var(--color-foreground-secondary);\n    cursor: pointer;\n    transition: color var(--animation-speed) var(--animation-easing);\n    flex-shrink: 0;\n  }\n\n  .volume-pricing-info__button:hover {\n    color: var(--color-foreground);\n  }\n\n  .volume-pricing-info__button .svg-wrapper {\n    width: var(--icon-size-sm);\n    height: var(--icon-size-sm);\n  }\n\n  .volume-pricing-info__button--with-label {\n    width: auto;\n    gap: var(--gap-sm);\n  }\n\n  .volume-pricing-info__popover {\n    --volume-pricing-popover-max-width: 320px;\n    --volume-pricing-popover-spacing: 8px;\n    --volume-pricing-popover-viewport-margin: 16px;\n\n    min-inline-size: 280px;\n    max-inline-size: var(--volume-pricing-popover-max-width);\n    background: var(--color-background);\n    border: var(--style-border-popover);\n    border-radius: var(--style-border-radius-popover, 0);\n    box-shadow: var(--shadow-popover);\n    overflow: hidden;\n    padding: 0;\n    margin: 0;\n    transition-property: display, opacity, translate;\n    transition-duration: 0.3s;\n    transition-timing-function: var(--ease-out-quad);\n    transition-behavior: allow-discrete;\n    translate: 0 20px;\n    opacity: 0;\n  }\n\n  /* Native anchor positioning for supported browsers */\n  .volume-pricing-info__popover {\n    inset: unset;\n    top: calc(anchor(bottom) + var(--volume-pricing-popover-spacing));\n    inset-inline-start: anchor(start);\n  }\n\n  @supports (position-try-fallbacks: --top-left) {\n    .volume-pricing-info__popover {\n      position-try-fallbacks: --top-left;\n    }\n\n    @position-try --top-left {\n      top: calc(anchor(top) - var(--volume-pricing-popover-spacing));\n      bottom: auto;\n      transform: translateY(-100%);\n    }\n  }\n\n  /* Fallback positioning using custom properties */\n  @supports not (position-anchor: --volume-pricing-trigger) {\n    .volume-pricing-info__popover {\n      position: fixed;\n      top: calc(var(--anchor-bottom) * 1px + var(--volume-pricing-popover-spacing));\n      inset-inline-start: max(\n        var(--volume-pricing-popover-viewport-margin),\n        min(\n          var(--anchor-inline-start) * 1px,\n          100vw - var(--volume-pricing-popover-max-width) - var(--volume-pricing-popover-viewport-margin)\n        )\n      );\n    }\n  }\n\n  .volume-pricing-info__popover:popover-open {\n    translate: 0 0;\n    opacity: 1;\n  }\n\n  @starting-style {\n    .volume-pricing-info__popover:popover-open {\n      translate: 0 20px;\n      opacity: 0;\n    }\n  }\n\n  .volume-pricing-info__rules {\n    display: flex;\n    flex-direction: column;\n    gap: var(--gap-2xs);\n    padding: var(--padding-md);\n    font-size: var(--font-size--xs);\n  }\n\n  .volume-pricing-info__rules,\n  .volume-pricing-info__rules > span {\n    color: rgb(var(--color-rgb, var(--color-foreground-rgb)) / var(--opacity-subdued-text));\n  }\n\n  .volume-pricing-info__table {\n    display: flex;\n    flex-direction: column;\n  }\n\n  .volume-pricing-info__row {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    padding: var(--padding-sm) var(--padding-md);\n    font-size: var(--font-size--sm);\n    background: var(--color-background);\n    border-inline-start: 3px solid transparent;\n    transition: border-color var(--animation-speed) var(--animation-easing);\n  }\n\n  .volume-pricing-info__row:nth-child(odd) {\n    background: rgb(var(--color-foreground-rgb) / var(--opacity-5));\n  }\n\n  .volume-pricing-info__row--active {\n    border-inline-start-color: var(--color-foreground);\n    font-weight: var(--font-weight-medium);\n  }\n\n  .volume-pricing-info__quantity {\n    color: var(--color-foreground);\n  }\n\n  .volume-pricing-info__price {\n    display: flex;\n    align-items: center;\n    color: var(--color-foreground);\n  }\n\n  .volume-pricing-info__checkmark {\n    display: none;\n    width: var(--icon-size-sm);\n    height: var(--icon-size-sm);\n    color: var(--color-foreground);\n  }\n\n  .volume-pricing-info__row--active .volume-pricing-info__checkmark {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n  }\n";
function orderSummary(items, {firstOrder = false, delivery = 'standard'} = {}) {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const savings = firstOrder ? Math.round(subtotal / 10) : 0;
  const merchandiseCents = subtotal - savings;
  const rates = {standard: !quantity || merchandiseCents >= 2000 || quantity >= 3 ? 0 : 499, express:quantity ? 1500 : 0};
  if (!Object.hasOwn(rates, delivery)) throw new RangeError('Unknown delivery option');
  const shippingCents = rates[delivery];
  return { quantity, subtotal, savings, merchandiseCents, rates, delivery, shippingCents, cents:merchandiseCents + shippingCents };
}
function checkoutView(items, { summary, revision, changed, note, wallet, action }) {
  const list = items.map(item => `<li class="demo-line">
    <img src="/sop/assets/${encodeURIComponent(item.image.file)}" alt="" width="72" height="72">
    <div><strong>${esc(item.title)}</strong><small>Qty ${item.quantity} × ${money(item.unit)}</small></div>
    <b>${money(item.amount)}</b>
  </li>`).join('');
  return `<div class="demo-order"><a class="demo-back" href="/cart">← Back to cart</a>
    <div class="demo-heading"><h1>${wallet ? esc(wallet) + ' demo checkout' : 'Preview checkout'}</h1><p>This local demo places a test order without collecting payment.</p></div>
    ${changed ? '<p class="demo-update" role="status">Your cart has changed. Please review these items.</p>' : ''}
    <div class="demo-panel"><h2>Your order <span>(${summary.quantity} ${summary.quantity === 1 ? 'item' : 'items'})</span></h2>
      <ul class="demo-lines">${list}</ul>
      ${note ? '<div class="demo-order-note"><strong>Order note</strong><p>' + esc(note) + '</p></div>' : ''}
      <form method="post" action="${esc(action)}" data-demo-place-order><input name="revision" type="hidden" value="${esc(revision)}">
        <input type="hidden" name="owner" value="">
        <div class="demo-breakdown"><span>Merchandise subtotal</span><b>${money(summary.subtotal)}</b>
          ${summary.savings ? '<span>First order · 10% off</span><b>−' + money(summary.savings) + '</b>' : ''}
        </div>
        <fieldset class="demo-delivery">
          <legend>U.S. delivery</legend>
          <label><input type="radio" name="delivery" value="standard" data-total="${summary.merchandiseCents + summary.rates.standard}" checked>
            <span>Standard <small>3–5 business days</small></span><b>${summary.rates.standard ? money(summary.rates.standard) : 'Free'}</b></label>
          <label><input type="radio" name="delivery" value="express" data-total="${summary.merchandiseCents + summary.rates.express}">
            <span>Express <small>1–2 business days</small></span><b>${money(summary.rates.express)}</b></label>
        </fieldset>
        <div class="demo-subtotal"><span>Order total</span><strong data-demo-total aria-live="polite">${money(summary.cents)} USD</strong></div>
        <button class="demo-cta km-jelly-brick km-jelly-brick--yellow" type="submit">Place demo order</button>
      </form>
    </div></div>`;
}
function confirmationView(quantity, cents, owner = '', merchandiseCents = cents) {
  const points = purchasePoints(merchandiseCents);
  return `<div class="demo-order demo-confirmed"><div class="demo-panel">
    <img class="demo-characters" src="/sop/assets/km-play-characters.webp" alt="" width="680" height="460">
    <h1>Demo order complete!</h1>
    <p>Your local preview order includes ${quantity} ${quantity === 1 ? 'item' : 'items'}.</p>
    <div class="demo-subtotal"><span>Order total</span><strong>${money(cents)} USD</strong></div>
    ${owner ? `<div hidden data-demo-order-owner="${esc(owner)}" class="demo-order-reward">
      <span data-demo-points-earned>+${points} creator ${points === 1 ? 'point' : 'points'}</span><a href="/pages/creator-studio">View my studio →</a>
    </div>` : ''}
    <a class="demo-cta km-jelly-brick" href="/collections/all">Back to play sets</a>
  </div></div>`;
}
function purchasePoints(cents) {
  return Number.isSafeInteger(cents) && cents > 0 ? Math.round(cents / 10) : 0;
}
// Local adapter for actions that normally run on Shopify's servers.
window.Shopify ||= { shop:'kindmind-demo', locale:'en', currency:{active:'USD',rate:'1.0'}, routes:{root:'/'} };

function message(container, text) {
  if (!container) return;
  let status = container.querySelector('[data-preview-status]');
  if (!status) {
    status = document.createElement('p');
    status.setAttribute('role','status');
    status.setAttribute('data-preview-status','');
    container.append(status);
  }
  status.textContent = text;
}

const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const key = base + ':cart:v1';
const checkoutPath=base+'/__kindmind/checkout/';
const money = cents => dollars.format(cents / 100);
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const owner = () => String(window.KmCreator?.current()?.id || '');
const read = () => {
  try {
    const value=JSON.parse(localStorage.getItem(key));
    if (value && value.bag && value.direct && Array.isArray(value.orders)) return value;
  } catch {}
  return {bag:{},direct:{},note:'',orders:[]};
};
const save = data => localStorage.setItem(key,JSON.stringify(data));
const list = bag => catalog.flatMap(item => {
  const quantity=Number(bag[item.id]);
  return Number.isInteger(quantity) && quantity > 0 && quantity<=item.max ? [{...item,quantity,amount:quantity*item.unit}] : [];
});
const discount = data => !!owner() && !data.orders.some(order => order.owner===owner());
const state = data => ({...orderSummary(list(data.bag),{firstOrder:discount(data)}),wallets:Object.fromEntries(wallets)});
let cartState=state(read());
let emptyDrawer;
function makeDrawer(data) {
  const summary=state(data);
  if (!summary.quantity) return emptyDrawer.cloneNode(true);
  const copy = new DOMParser().parseFromString(drawerMarkup,'text/html');
  const fresh = copy.querySelector('.cart-drawer__inner');
  const items=list(data.bag);
  for (const row of fresh.querySelectorAll('tr[data-key]')) {
    const index=items.findIndex(item=>item.id===row.dataset.key);
    if(index===-1){ row.remove(); continue; }
    const item=items[index];
    const input=row.querySelector('input[type=number]');
    input.setAttribute('value',item.quantity);
    input.dataset.cartQuantity=item.quantity;
    input.dataset.cartLine=index+1;
    row.querySelector('[name="plus"]').disabled=item.quantity>=item.max;
    row.querySelector('[name="minus"]').disabled=item.quantity<=1;
    const total=row.querySelector('td.cart-items__price text-component');
    total.setAttribute('value',money(item.amount)+' USD');
    total.querySelector('bdi').textContent=money(item.amount)+' USD';
  }
  const badge=fresh.querySelector('.theme-drawer__badge');
  badge.textContent=summary.quantity;
  badge.nextElementSibling.textContent='Total items in cart: '+summary.quantity;
  fresh.querySelector('[ref=cartItemCount]').textContent=summary.quantity;
  fresh.querySelector('caption bdi').textContent=money(summary.merchandiseCents)+' USD';
  fresh.querySelector('[data-testid=cart-subtotal-value] bdi').textContent=money(summary.subtotal);
  fresh.querySelector('[data-testid=cart-total-value] bdi').textContent=money(summary.merchandiseCents)+' USD';
  fresh.querySelector('[data-testid=cart-total-value]').setAttribute('value',money(summary.merchandiseCents)+' USD');
  const note=fresh.querySelector('textarea[name=note]');
  if(note){ note.textContent=String(data.note||''); note.maxLength=500; }
  return fresh;
}
function renderBag(drawer=document.querySelector('#cart-drawer')) {
  const data=read();
  cartState=state(data);
  const current=drawer?.querySelector('.cart-drawer__inner');
  if(!current) return;
  emptyDrawer ||= current.cloneNode(true);
  if(cartState.quantity && !document.querySelector('[data-demo-drawer-css]')){
    const style=document.createElement('style');
    style.dataset.demoDrawerCss='';
    style.textContent=drawerCSS;
    document.head.prepend(style);
  }
  current.replaceWith(document.importNode(makeDrawer(data),true));
  adaptCheckout(drawer);
}
function renderCount(){
  document.querySelectorAll('[data-km-cart-count]').forEach(badge=>{
    const icon=badge.closest('cart-icon');
    if(icon?.updateCount) icon.updateCount(cartState.quantity);
    else badge.textContent=cartState.quantity;
  });
}
function cartDetails(data) {
  const summary=state(data);
  return { item_count:summary.quantity,itemCount:summary.quantity,total_price:summary.merchandiseCents,original_total_price:summary.subtotal,
    currency:'USD',note:data.note,
    items:list(data.bag).map(item=>({id:Number(item.id),variant_id:Number(item.id),key:item.id,quantity:item.quantity,
      price:item.unit,final_price:item.unit,final_line_price:item.amount,line_price:item.amount,title:item.title,handle:item.handle,
      image:base+'/sop/assets/'+item.image.file,url:base+'/products/'+item.handle+'/'})) };
}
window.kmCartFetch = (source, options={}) => {
  const url=new URL(source.url || source, location.href);
  if(url.origin!==location.origin) return null;
  const path=(url.pathname.startsWith(base+'/') ? url.pathname.slice(base.length) : url.pathname).replace(/\/$/,'');
  if(!['/cart.js','/cart.json','/cart/add.js','/cart/change.js','/__kindmind/cart','/__kindmind/cart-options','/__kindmind/cart-drawer','/__kindmind/creator-orders'].includes(path)) return null;
  return (async ()=>{
    const fail=description=>Response.json({description,status:422,message:description},{status:422});
    try {
      const data=read();
      if(path==='/__kindmind/creator-orders') return Response.json({orders:data.orders.filter(order=>order.owner && order.owner===url.searchParams.get('owner'))});
      if(path==='/cart.js'||path==='/cart.json') return Response.json(cartDetails(data));
      if(path==='/__kindmind/cart-drawer') {
        emptyDrawer ||= document.querySelector('#cart-drawer .cart-drawer__inner').cloneNode(true);
        return new Response('<div id="cart-drawer">'+makeDrawer(data).outerHTML+'</div><script type="application/json" data-demo-cart-state>'+JSON.stringify(state(data))+'</script>',{headers:{'Content-Type':'text/html'}});
      }
      let body=options.body;
      if(typeof body==='string') body=body.trim().startsWith('{')?JSON.parse(body):new URLSearchParams(body);
      if(body instanceof URLSearchParams || body instanceof FormData) body=Object.fromEntries(body);
      if(path==='/__kindmind/cart-options'){
        if(typeof body?.note!=='string'||body.note.length>500)return fail('Please use 500 characters or fewer.');
        data.note=body.note; save(data);return Response.json({ok:true});
      }
      const mode=path==='/cart/add.js'?'add':path==='/cart/change.js'?'set':body?.op;
      if(!['add','set','direct'].includes(mode))return fail('Please check the selected items.');
      const bag=mode==='direct'?{}:data.bag;
      const updated=[];
      for(const line of body.items||[body]){
        const item=catalog.find(item=>item.id===String(line.id || list(bag)[Number(line.line)-1]?.id));
        const n=Number(line.quantity??1);
        if(!item||!Number.isInteger(n)||n<0||(!n&&mode!=='set'))return fail('Please check the quantity.');
        const q=mode==='add'?n+Number(bag[item.id]||0):n;
        if(q>item.max)return fail('You can add up to '+item.max+' of this set.');
        if(q)bag[item.id]=q; else delete bag[item.id];
        updated.push(item.id);
      }
      if(mode==='direct')data.direct=bag;
      if(!list(data.bag).length)data.note='';
      save(data);
      const result=cartDetails(data);
      if(path.startsWith('/cart/')){
        cartChanged=true;
        renderBag();renderCount();
        if(path==='/cart/add.js'){
          const items=result.items.filter(item=>updated.includes(item.key));
          return Response.json(body.items ? {...result,items} : {...items[0],item_count:result.item_count});
        }
      }
      return Response.json(result);
    } catch { return fail('Please enable browser storage to use the preview cart.'); }
  })();
};

function showTotals(container) {
  for (const totals of container.querySelectorAll('.cart-totals')) {
    const total = totals.querySelector('[data-testid="cart-total-value"]');
    if (total) {
      const amount = dollars.format(cartState.merchandiseCents / 100) + (/USD/.test(total.textContent) ? ' USD' : '');
      total.setAttribute('value',amount);
      (total.querySelector('bdi') || total).textContent = amount;
    }
    totals.querySelector('[data-demo-savings]')?.remove();
    if (!cartState.savings) continue;
    const row = document.createElement('div');
    row.className = 'cart-discounts__item';
    row.setAttribute('data-demo-savings','');
    const label = document.createElement('span');
    label.textContent = 'First order · 10% off';
    const value = document.createElement('bdi');
    value.textContent = '−' + dollars.format(cartState.savings / 100);
    row.append(label,value);
    totals.querySelector('.cart-totals__original-container')?.append(row);
  }
}
function adaptCheckout(container) {
  if (!cartState) return;
  showTotals(container);
  for (const panel of container.querySelectorAll('[data-km-wallets]')) {
    if (panel.childElementCount) continue;
    const label = document.createElement('small');
    label.className = 'demo-wallet-label';
    label.textContent = 'Express checkout demo';
    panel.append(label);
    for (const [key,name] of Object.entries(cartState.wallets)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.demoWallet = key;
      button.setAttribute('aria-label',name + ' demo checkout');
      button.textContent = name;
      panel.append(button);
    }
  }
}
let cartChanged = false;
async function saveOption(key, value) {
  const response = await window.kmCartFetch('/__kindmind/cart-options',{method:'POST',body:new URLSearchParams({[key]:value}),keepalive:true});
  const result = await response.json();
  if (!response.ok) throw Error(result.description || 'Could not update the cart. Please try again.');
  cartChanged = true;
  return result;
}

let noteTimer, pendingNote;
let noteRequest = Promise.resolve(true);
function persistNote() {
  clearTimeout(noteTimer);
  if (!pendingNote) return noteRequest;
  const change = pendingNote;
  pendingNote = null;
  noteRequest = noteRequest.then(async () => {
    try {
      await saveOption('note',change.value);
      if (change.field.value === change.value) message(change.field.parentElement,'Note saved.');
      return true;
    } catch (error) {
      if (!pendingNote && change.field.value === change.value) pendingNote = change;
      message(change.field.parentElement,error.message);
      return false;
    }
  });
  return noteRequest;
}
let goingToCheckout = false;
// A shopper can change the cart in place over the order review. Rebuild its totals
// and checkout revision when the drawer closes. Buy now has its own separate order.
document.addEventListener('theme-drawer:close', async event => {
  if (event.target.id !== 'cart-drawer' || location.pathname !== checkoutPath
    || new URLSearchParams(location.search).get('direct') === '1' || goingToCheckout) return;
  await cartQueue;
  if (!await persistNote() || !cartChanged || goingToCheckout) return;
  if (cartState.quantity) location.reload();
  else location.replace(base+'/collections/all/');
});

async function openCheckout(control) {
  await cartQueue;
  if (!await persistNote() || goingToCheckout || !cartState.quantity) return;
  goingToCheckout = true;
  const path = checkoutPath + (control.dataset.demoWallet ? '?wallet=' + encodeURIComponent(control.dataset.demoWallet) : '');
  const drawer = control.closest('theme-drawer');
  if (typeof drawer?.close === 'function') await drawer.close();
  location.assign(path);
}

// Replace the drawer contents with the same Savor Liquid used on a fresh page.
// Keep the live dialog so its animation, modal state and focus trap survive a quantity change.
async function refreshDrawer(drawer, focusKey, autoOpen) {
  renderBag(drawer);
  if (autoOpen && !drawer.hasAttribute('open')) drawer.open();
  if (focusKey) {
    const item = Array.from(drawer.querySelectorAll('[data-variant-id]')).find(field => field.dataset.variantId === focusKey.id);
    const target = item?.closest('tr')?.querySelector(focusKey.selector) || drawer.querySelector('.theme-drawer__close-button');
    if (target && !target.disabled) target.focus({preventScroll:true});
  }
}

// Serialize writes so a second quick Add is kept and never replaces a newer drawer.
let cartQueue = Promise.resolve();
function updateCart(id, quantity, op, origin, focusKey) {
  const card = op === 'add' ? origin.closest('[data-km-quick-add], .km-pdp') : null;
  const trigger = !card && (origin instanceof HTMLButtonElement || origin instanceof HTMLInputElement) ? origin : null;
  if (trigger) trigger.disabled = true;
  cartQueue = cartQueue.then(() => applyCartChange(id, quantity, op, origin, focusKey, card))
    .finally(() => { if (trigger) trigger.disabled = false; });
}

async function applyCartChange(id, quantity, op, origin, focusKey, card) {
  const drawer = document.querySelector('#cart-drawer');
  try {
    if (!await persistNote()) return;
    const response = await window.kmCartFetch('/__kindmind/cart', {
      method:'POST', body:new URLSearchParams({ id, quantity:String(quantity), op }),
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.description || 'The bag could not be updated. Please try again.');
    if (op === 'direct') return location.assign(checkoutPath+'?direct=1');
    cartChanged = true;
    document.querySelectorAll('[data-km-cart-count]').forEach(badge => {
      const icon = badge.closest('cart-icon');
      if (icon?.updateCount) icon.updateCount(result.itemCount, card);
      else badge.textContent = result.itemCount;
    });
    if (!drawer) throw Error('Your cart was updated. Refresh to see it.');
    // Only retry reading the drawer. Repeating the confirmed write would double the quantity.
    try { await refreshDrawer(drawer, focusKey, !card && op === 'add'); }
    catch {
      await refreshDrawer(drawer, focusKey, !card && op === 'add');
    }
  } catch (error) {
    message(origin.closest('form, dialog') || document.querySelector('main'),error.message);
  }
}

function changeQuantity(control, quantity, selector) {
  const row = control.closest('tr');
  const id = row?.querySelector('[data-variant-id]')?.dataset.variantId;
  if (id) updateCart(id, quantity, 'set', control, {id,selector});
}

function adaptBuyNow() {
  if (!location.pathname.startsWith(base+'/products/')) return;
  document.querySelectorAll('product-form-component form[action^="/cart/add"]').forEach(form => {
    const group = form.querySelector('.product-form-buttons');
    const add = group?.querySelector('button[name="add"]');
    if (!add || add.disabled || group.querySelector('.accelerated-checkout-block, [data-preview-buy]')) return;
    const block = document.createElement('div');
    block.className = 'accelerated-checkout-block';
    const button = document.createElement('button');
    button.type = 'submit';
    button.className = 'button button-primary km-jelly-brick km-jelly-brick--yellow';
    button.setAttribute('data-preview-buy','');
    button.textContent = 'Buy now';
    block.append(button);
    group.append(block);
  });
}
window.addEventListener('submit', event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  if (form.matches('[data-demo-place-order]')) {
    event.preventDefault(); event.stopImmediatePropagation(); finishDemo(form);
  } else if (form.matches('.cart-discount__form')) {
    event.preventDefault();
    event.stopImmediatePropagation();
    message(form.parentElement,'Eligible first orders get 10% off automatically. Discount codes are unavailable in this preview.');
  } else if (event.submitter?.matches('button[name="checkout"]')) {
    event.preventDefault();
    event.stopImmediatePropagation();
    openCheckout(event.submitter);
  } else if (form.matches('form[action^="/cart/add"]')) {
    event.preventDefault();
    event.stopImmediatePropagation();
    const data = new FormData(form);
    const id = data.get('id');
    const quantity = data.get('quantity') || form.closest('product-form-component')?.querySelector('input[name="quantity"]')?.value || 1;
    const trigger = event.submitter || form;
    if (id) updateCart(id,quantity,trigger.hasAttribute('data-preview-buy') ? 'direct' : 'add',trigger);
  } else if (form.matches('form[action^="/contact"]')) {
    const type = form.querySelector('[name="form_type"]')?.value;
    if (type !== 'contact' && type !== 'customer') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    message(form, type === 'customer' ? 'Local preview only. Your email has not been subscribed.' : 'Local preview only. Your message has not been sent.');
  }
}, true);

window.addEventListener('click', event => {
  const checkout = event.target.closest('button[name="checkout"],button[data-demo-wallet]');
  if (checkout && !checkout.disabled) {
    event.preventDefault();
    event.stopImmediatePropagation();
    openCheckout(checkout);
    return;
  }
  const button = event.target.closest('button');
  if (!button || !button.closest('.cart-items__quantity')) return;
  if (button.matches('.cart-items__remove') || ['plus','minus'].includes(button.name)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    const input = button.closest('tr').querySelector('input[type="number"]');
    const increment = Number(input.step) || 1;
    const removing = button.matches('.cart-items__remove');
    const quantity = removing ? 0 : Math.max(0, Number(input.value) + (button.name === 'plus' ? increment : -increment));
    changeQuantity(button,quantity,removing ? '.cart-items__remove' : 'button[name="' + button.name + '"]');
  }
}, true);
window.addEventListener('input', event => {
  const field = event.target;
  if (!field.matches('textarea[name="note"]')) return;
  event.stopImmediatePropagation();
  pendingNote = {field,value:field.value};
  clearTimeout(noteTimer);
  noteTimer = setTimeout(persistNote,300);
}, true);
window.addEventListener('change', event => {
  if (event.target.matches('[data-demo-place-order] input[name="delivery"]')) {
    const total = event.target.form.querySelector('[data-demo-total]');
    total.textContent = dollars.format(Number(event.target.dataset.total) / 100) + ' USD';
    return;
  }
  if (event.target.matches('textarea[name="note"]')) {
    event.stopImmediatePropagation();
    persistNote();
    return;
  }
  if (!event.target.matches('.cart-items__quantity input[type=number]')) return;
  event.stopImmediatePropagation();
  if (event.target.value !== '' && event.target.checkValidity()) changeQuantity(event.target,event.target.value,'input[type=number]');
}, true);
window.addEventListener('pagehide', () => { if (pendingNote) persistNote(); });
const direct = new URLSearchParams(location.search).get('direct')==='1';
const reviewData = data => {
  const items=list(direct?data.direct:data.bag);
  const note=direct?'':String(data.note||'');
  const summary=orderSummary(items,{firstOrder:discount(data)});
  return { items,note,summary,revision:JSON.stringify([owner(),items.map(i=>[i.id,i.quantity]),summary.savings,note]) };
};
function showReview(changed=false){
  const main=document.querySelector('main');
  if(!main || location.pathname!==checkoutPath)return;
  const data=read();
  const receipt=data.orders.find(order=>order.id===new URLSearchParams(location.search).get('confirmed'));
  const {items,note,summary,revision}=reviewData(data);
  let html;
  if(receipt) {
    html=confirmationView(receipt.items.reduce((n,item)=>n+Number(item.quantity),0),receipt.totalCents,receipt.owner,receipt.merchandiseCents);
  } else if(!items.length){
    html='<div class="demo-order"><div class="demo-panel"><h1>Your cart is empty</h1><a class="demo-cta" href="/collections/all">Continue shopping</a></div></div>';
  } else {
    html=checkoutView(items,{summary,note,revision:'',changed,wallet:wallets.get(new URLSearchParams(location.search).get('wallet')),action:checkoutPath});
  }
  main.innerHTML=html.replaceAll('src="/sop/','src="'+base+'/sop/').replace(/href="(\/(?:cart|pages\/creator-studio|collections\/all))"/g,'href="'+base+'$1/"');
  const form=main.querySelector('[data-demo-place-order]');
  if(form)form.elements.revision.value=revision;
  const reward=main.querySelector('[data-demo-order-owner]');
  if(reward && reward.dataset.demoOrderOwner===owner())reward.hidden=false;
  document.title=receipt?'Demo order complete · KindMind':'Preview checkout · KindMind';
}
function finishDemo(form){
  if(!form.isConnected || form.dataset.busy)return;
  form.dataset.busy='true';
  const data=read();
  const {items,revision}=reviewData(data);
  if(!items.length || form.elements.revision.value!==revision || pendingNote)return showReview(true);
  const summary=orderSummary(items,{firstOrder:discount(data),delivery:form.elements.delivery.value});
  const id=crypto.randomUUID();
  const order={id,owner:owner(),createdAt:new Date().toISOString(),totalCents:summary.cents,merchandiseCents:summary.merchandiseCents,
    purchasePoints:purchasePoints(summary.merchandiseCents),
    items:items.map(i=>({handle:i.handle,title:i.title,image:base+'/sop/assets/'+i.image.file,unitCents:i.unit,quantity:i.quantity}))};
  data.orders.unshift(order);
  if(direct)data.direct={};else{data.bag={};data.note='';}
  try{save(data);}catch{delete form.dataset.busy;message(form,'Browser storage is unavailable. No order was placed.');return;}
  history.replaceState(null,'',checkoutPath+'?confirmed='+encodeURIComponent(id));
  renderBag();renderCount();showReview();window.scrollTo(0,0);
}
function syncDemoCustomer() { renderBag();renderCount();showReview(); }
window.addEventListener('storage',event=>{ if(event.key===key || event.key===null) syncDemoCustomer(); });
window.addEventListener('km:creator-change',syncDemoCustomer);
window.addEventListener('DOMContentLoaded', () => {
  syncDemoCustomer();

  document.querySelectorAll('km-gallery-workshop [data-demo-note]').forEach(note => { note.hidden = false; });
  adaptCheckout(document);
  adaptBuyNow();
  const reward = document.querySelector('[data-demo-order-owner]');
  if (reward && reward.dataset.demoOrderOwner === window.KmCreator?.current()?.id) {
    reward.hidden = false;
  }
});
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});

})();
;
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

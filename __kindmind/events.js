export const StandardEvents=Object.freeze({"pageView":"shopify:page:view","productView":"shopify:product:view","productSelect":"shopify:product:select","cartView":"shopify:cart:view","cartError":"shopify:cart:error","cartLinesUpdate":"shopify:cart:lines-update","cartNoteUpdate":"shopify:cart:note-update","cartDiscountUpdate":"shopify:cart:discount-update","searchUpdate":"shopify:search:update","collectionView":"shopify:collection:view","collectionUpdate":"shopify:collection:update"});
export class ShopifyStandardEvent extends Event{
 constructor(type,payload={},options={}){super(type,{bubbles:true,composed:true,...options});Object.assign(this,payload)}
 static createGid(type,id){return 'gid://shopify/'+type+'/'+id}
}
export const createViewEventElement=(Component=HTMLElement)=>class extends Component{dispatchViewEvent(){}};
export class PageViewEvent extends ShopifyStandardEvent{static eventName=StandardEvents.pageView;constructor(data,options){super(StandardEvents.pageView,data,options)}}
export class ProductViewEvent extends ShopifyStandardEvent{static eventName=StandardEvents.productView;constructor(data,options){super(StandardEvents.productView,data,options)}}
export class ProductSelectEvent extends ShopifyStandardEvent{static eventName=StandardEvents.productSelect;constructor(data,options){super(StandardEvents.productSelect,data,options)}}
export class CartViewEvent extends ShopifyStandardEvent{static eventName=StandardEvents.cartView;constructor(data,options){super(StandardEvents.cartView,data,options)}}
export class CartErrorEvent extends ShopifyStandardEvent{static eventName=StandardEvents.cartError;constructor(data,options){super(StandardEvents.cartError,data,options)}}
export class CartLinesUpdateEvent extends ShopifyStandardEvent{static eventName=StandardEvents.cartLinesUpdate;constructor(data,options){super(StandardEvents.cartLinesUpdate,data,options)}}
export class CartNoteUpdateEvent extends ShopifyStandardEvent{static eventName=StandardEvents.cartNoteUpdate;constructor(data,options){super(StandardEvents.cartNoteUpdate,data,options)}}
export class CartDiscountUpdateEvent extends ShopifyStandardEvent{static eventName=StandardEvents.cartDiscountUpdate;constructor(data,options){super(StandardEvents.cartDiscountUpdate,data,options)}}
export class SearchUpdateEvent extends ShopifyStandardEvent{static eventName=StandardEvents.searchUpdate;constructor(data,options){super(StandardEvents.searchUpdate,data,options)}}
export class CollectionViewEvent extends ShopifyStandardEvent{static eventName=StandardEvents.collectionView;constructor(data,options){super(StandardEvents.collectionView,data,options)}}
export class CollectionUpdateEvent extends ShopifyStandardEvent{static eventName=StandardEvents.collectionUpdate;constructor(data,options){super(StandardEvents.collectionUpdate,data,options)}}
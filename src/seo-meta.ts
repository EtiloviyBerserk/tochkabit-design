export { HOME_META } from "./seo-config.ts";
export function setPageMeta(data:{title:string;description:string;path:string;noindex?:boolean;image?:string;ogTitle?:string;ogDescription?:string}){
 document.title=data.title;
 if (!data.path.startsWith('/news/')) document.querySelectorAll('script[type="application/ld+json"]').forEach(node=>node.remove());
 const set=(key:string,value:string,property=false)=>{let meta=document.querySelector<HTMLMetaElement>(`meta[${property?'property':'name'}="${key}"]`);if(!meta){meta=document.createElement('meta');meta.setAttribute(property?'property':'name',key);document.head.append(meta);}meta.content=value;};
 set('description',data.description);set('robots','noindex, nofollow');
 let canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href=location.origin+data.path;
 set('og:title',data.ogTitle||data.title,true);set('og:description',data.ogDescription||data.description,true);set('og:url',location.origin+data.path,true);set('og:image',location.origin+(data.image||'/images/news/fee.jpg'),true);
}

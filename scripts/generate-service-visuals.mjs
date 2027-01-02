import {createHash} from 'node:crypto';
import {mkdir,readFile,readdir,unlink,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {cardMedia,heroMedia,articleMedia} from '../src/content/media-plan.mjs';
import {site,routes} from '../src/content/site.mjs';
import {blogIndex,blogPath,blogPosts} from '../src/content/blog.mjs';
import {findPortfolioProject,portfolioIndex,portfolioProjects} from '../src/content/portfolio.mjs';

const library=new URL('../assets/library/',import.meta.url);
const output=new URL('../public/service-visuals/',import.meta.url);
const catalog=JSON.parse(await readFile(new URL('catalog.json',library),'utf8'));
await mkdir(output,{recursive:true});
const keep=new Set(['manifest.json']);
const cache=new Map();
async function save(name,data,extension=name.endsWith('-svg')?'svg':'webp'){const hash=createHash('sha256').update(data).digest('hex').slice(0,12);const file=`${name}.${hash}.${extension}`;keep.add(file);await writeFile(new URL(file,output),data);return `/service-visuals/${file}`;}
const escapeXml=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function titleLines(title,limit=26){const lines=[];let line='';for(const word of title.split(' ')){if(line&&`${line} ${word}`.length>limit){lines.push(line);line=word;}else line=line?`${line} ${word}`:word;}if(line)lines.push(line);return lines;}
async function derivative(id,variant,caption,locale){
 const key=`${id}:${variant}:${caption?.locale??locale??''}:${caption?.title??''}`;if(cache.has(key))return cache.get(key);
 const entry=catalog.find(a=>a.id===id);if(!entry)throw Error(`Unknown asset: ${id}`);
 const sourcePath=(variant==='mobile'?entry.mobileSources?.[locale]:entry.localizedSources?.[locale])??entry.source;
 const source=await readFile(new URL(sourcePath,library));
 const info=await sharp(source).metadata();const width=info.width,height=info.height;
 if(!width||!height)throw Error(`Missing dimensions: ${id}`);
 if(variant==='share'){
  let pipeline;
  if(caption){
   // The phone crop fills the preview better than the wide screenshot.
   const phone=entry.mobileSources?.[caption.locale];
   const art=await sharp(phone?await readFile(new URL(phone,library)):source).resize({width:560,height:490,fit:'contain',background:'#fff'}).png().toBuffer();
   const lines=titleLines(caption.title);
   const text=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="white"/><text x="625" y="125" font-family="Arial,sans-serif" font-size="22" fill="#a13d25">Atomic Concept</text>${lines.map((line,index)=>`<text x="625" y="${215+index*50}" font-family="Arial,sans-serif" font-size="38" fill="#202522">${escapeXml(line)}</text>`).join('')}<text x="625" y="555" font-family="Arial,sans-serif" font-size="22" fill="#59645d">${escapeXml(caption.section??'Portfolio')}</text></svg>`);
   pipeline=sharp(text).composite([{input:art,left:32,top:70}]);
  }else pipeline=sharp(source,{density:144}).resize({width:1200,height:630,fit:entry.kind==='illustration'?'contain':'cover',background:'#fff',position:'centre'});
  const data=await pipeline.flatten({background:'#fff'}).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toBuffer();
  const result={id,kind:entry.kind,src:await save(`${id}-share${caption?`-${caption.locale}`:''}`,data,'jpg'),width:1200,height:630};cache.set(key,result);return result;
 }
 if(entry.source.endsWith('.svg')){const result={id,kind:entry.kind,src:await save(`${id}-svg`,source),width,height,credit:entry.credit};cache.set(key,result);return result;}
 const limits=variant==='card'?[375,750,1125]:variant==='mobile'?[390,780]:[480,800,1200,1600];
 const max=variant==='card'&&entry.kind==='photo'?Math.min(width,Math.floor(height*1.5)):width;
 const widths=[...new Set(limits.map(w=>Math.min(w,max)))].sort((a,b)=>a-b);
 const variants=[];
 for(const w of widths){
  // DECISION: Preserve the complete illustration; only photographs may be cropped.
  const pipeline=sharp(source).resize(variant==='card'?{width:w,height:Math.round(w/1.5),fit:entry.kind==='photo'?'cover':'contain',background:'#fff',position:'centre',withoutEnlargement:true,kernel:'lanczos3'}:{width:w,withoutEnlargement:true,kernel:'lanczos3'});
  // DECISION: Encoding quality is explicit per asset/placement; preserve original card text while keeping covers fast.
  const quality=entry.webpQuality??(variant==='wide'?entry.wideWebpQuality:undefined);
  const encoding=quality?{quality,smartSubsample:true,effort:6}:variant==='card'||entry.kind==='illustration'||entry.kind==='screenshot'?{lossless:true,effort:6}:{quality:94,smartSubsample:true,effort:6};
  const data=await pipeline.webp(encoding).toBuffer();
  const src=await save(`${id}-${variant}-${w}`,data);variants.push({src,width:w});
 }
 const fallback=variants.find(v=>v.width>= (variant==='card'?750:1200))??variants.at(-1);
 const result={id,kind:entry.kind,src:fallback.src,srcSet:variants.map(v=>`${v.src} ${v.width}w`).join(', '),width:variant==='card'?375:width,height:variant==='card'?250:height,credit:entry.credit};
 if(entry.mobileSources?.[locale]&&variant!=='mobile'){
  const mobile=await derivative(id,'mobile',undefined,locale);result.mobile={src:mobile.src,width:mobile.width,height:mobile.height};
 }
 cache.set(key,result);return result;
}
// The link preview of an article shows its picture beside the title. DECISION: no large statistics (owner): next to other posts they compare unrelated things.
async function articleShare(slug,locale,cover,title){
 const entry=catalog.find(item=>item.id===cover);if(!entry)throw Error(`Unknown cover: ${cover}`);
 const art=await sharp(await readFile(new URL(entry.source,library)),{density:144}).resize({width:640,height:630,fit:'contain',background:'#f1f2f1'}).png().toBuffer();
 const text=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#fff"/>${titleLines(title,23).map((line,index)=>`<text x="56" y="${130+index*58}" font-family="Arial,sans-serif" font-size="44" font-weight="700" fill="#202522">${escapeXml(line)}</text>`).join('')}<text x="56" y="540" font-family="Arial,sans-serif" font-size="28" font-weight="700" fill="#a13d25">${escapeXml(site.owner)}</text><text x="56" y="580" font-family="Arial,sans-serif" font-size="24" fill="#59645d">${new URL(site.origin).host}/blog</text></svg>`);
 const data=await sharp(text).composite([{input:art,left:560,top:0}]).flatten({background:'#fff'}).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toBuffer();
 return {id:`blog-${slug}`,kind:'illustration',src:await save(`blog-${slug}-share-${locale}`,data,'jpg'),width:1200,height:630};
}
const manifest={};
if(new Set(Object.values(heroMedia)).size!==Object.keys(heroMedia).length)throw Error('Service opening scenes must be distinct.');
for(const page of routes.filter(path=>path.startsWith('/software/')))if(!heroMedia[page])throw Error(`Missing opening scene: ${page}`);
for(const locale of site.locales){manifest[locale]={};const pages=new Set([...Object.keys(cardMedia),...Object.keys(heroMedia),...Object.keys(articleMedia)]);
 const articles=JSON.parse(await readFile(new URL(`../src/content/${locale}-articles.json`,import.meta.url),'utf8'));
 for(const page of pages){const localize=asset=>{const entry=catalog.find(e=>e.id===asset.id);return {...asset,alt:entry.alt[locale]};};const project=findPortfolioProject(page);const card=cardMedia[page]?localize(await derivative(cardMedia[page],'card',undefined,locale)):null;const hero=heroMedia[page]?localize(await derivative(heroMedia[page],'wide',undefined,locale)):null;const share=heroMedia[page]?localize(await derivative(heroMedia[page],'share',project?{locale,title:project[locale].title}:undefined,locale)):null;const article=[];
  const sections=articles[page.slice(1,-1)]?.sections;
  const seen=new Set(heroMedia[page]?[heroMedia[page]]:[]);
  for(const placement of articleMedia[page]??[]){
   if(seen.has(placement.asset))throw Error(`Repeated article image: ${page} ${placement.asset}`);seen.add(placement.asset);
   const paragraphs=sections?.[placement.section]?.paragraphs;
   if(!paragraphs?.[placement.after])throw Error(`Missing media paragraph: ${locale} ${page} ${placement.section}:${placement.after}`);
   article.push({...placement,asset:localize(await derivative(placement.asset,placement.variant,undefined,locale))});
  }
  manifest[locale][page]={card,hero,share,article};
 }
 const cover=portfolioProjects[0].cover;
 manifest[locale]['/portfolio/']={card:null,hero:null,share:{...await derivative(cover,'share',{locale,title:portfolioIndex[locale].title}),alt:portfolioIndex[locale].title},article:[]};
 manifest[locale]['/blog/']={card:null,hero:null,share:{...await articleShare('blog',locale,blogPosts[0].cover,blogIndex[locale].title),alt:blogIndex[locale].title},article:[]};
 for(const post of blogPosts){
  const alt=catalog.find(entry=>entry.id===post.cover).alt[locale];
  manifest[locale][blogPath(post)]={card:null,hero:{...await derivative(post.cover,'wide',undefined,locale),alt},share:{...await articleShare(post.slug,locale,post.cover,post[locale].title),alt:`${post[locale].title}. ${alt}`},article:[]};
 }
 // Screens shown inside articles; other figures are drawn from their data.
 for(const post of blogPosts){
  const figures=JSON.parse(await readFile(new URL(`../src/content/blog/figures/${post.slug}.json`,import.meta.url),'utf8'));const media={};
  for(const [id,figure] of Object.entries(figures))if(figure.type==='screenshot')media[id]={...await derivative(figure.asset,'wide',undefined,locale),alt:catalog.find(entry=>entry.id===figure.asset).alt[locale]};
  manifest[locale][blogPath(post)].figures=media;
 }
}
await writeFile(new URL('manifest.json',output),JSON.stringify(manifest,null,2)+'\n');
for(const file of await readdir(output))if(!keep.has(file))await unlink(new URL(file,output));
console.log(`Generated responsive service media from ${cache.size} selected asset variants.`);

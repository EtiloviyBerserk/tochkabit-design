import type { ArticleBlock } from '../article-content';
export function ArticleBody({blocks}:{blocks:ArticleBlock[]}) {
 return <>{blocks.map((block,index)=>block.type==='h2'?<h2 key={index}>{block.text}</h2>:block.type==='h3'?<h3 key={index}>{block.text}</h3>:block.type==='list'?<ul key={index}>{block.text.split('\n').filter(Boolean).map((line,i)=><li key={i}>{line}</li>)}</ul>:block.type==='quote'?<blockquote key={index}>{block.text}</blockquote>:<p key={index} className="article-paragraph">{block.text}</p>)}</>;
}

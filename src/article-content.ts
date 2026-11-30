export type ArticleBlock = { type: 'paragraph' | 'h2' | 'h3' | 'list' | 'quote'; text: string };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]!));
export function articleBlocksHtml(blocks: ArticleBlock[]) {
  return blocks.map(block => {
    const text=escapeHtml(block.text);
    if(block.type==='list')return '<ul>'+block.text.split('\n').filter(Boolean).map(line=>'<li>'+escapeHtml(line)+'</li>').join('')+'</ul>';
    const tag=block.type==='paragraph'?'p':block.type==='quote'?'blockquote':block.type;
    return `<${tag}>${text.replace(/\n/g,'<br>')}</${tag}>`;
  }).join('\n');
}

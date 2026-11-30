import { api, errorMessage } from "../api";
import { ArticleBody } from "../components/ArticleBody";
import { useNews, normalizeArticle } from "../hooks/useNews";
import { setPageMeta } from "../seo-meta";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { NewsCard } from "../components/NewsSection";
import { newsDate } from "../news";
import type { NewsArticle } from "../news";
import "./NewsPage.css";

export function NewsPage() {
  const { articles: news, loading, error } = useNews();
  const [category, setCategory] = useState("Все");
  const articles = news.filter(article => category === "Все" || article.category === category);
  return <main className="container news-page">
    <div className="page-breadcrumb"><a href="/">Главная</a><span>/</span>Новости</div>
    <header className="pl-page-heading"><h1>Новости и полезное</h1><p className="news-page-intro">Изменения в tochkabit, инструкции по обмену и материалы для бизнеса.</p></header>
    <div className="news-filters" role="group" aria-label="Темы публикаций">{["Все", ...new Set(news.map(article => article.category))].map(value => <button type="button" key={value} aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</button>)}</div>
    {loading && <p role="status">Загружаем статьи…</p>}{error && <p role="alert">{error}</p>}
    <div className="news-archive">{articles.map(article => <NewsCard key={article.slug} article={article} headingLevel={2} />)}</div>
  </main>;
}
export function NewsArticlePage({ slug }: { slug: string }) {
  const [article,setArticle]=useState<NewsArticle|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
  const { articles: news }=useNews();
  useEffect(()=>{let active=true;void api<{article:NewsArticle}>("/articles/"+encodeURIComponent(slug)).then(data=>{if(active)setArticle(normalizeArticle(data.article));}).catch(e=>{if(active){setError(errorMessage(e));setPageMeta({title:"Публикация не найдена — tochkabit",description:"Публикация недоступна.",path:"/news/"+slug,noindex:true});}}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[slug]);
  useEffect(()=>{if(article)setPageMeta({title:article.seoTitle||article.title+" — tochkabit",description:article.description||article.summary,path:"/news/"+article.slug,noindex:article.noindex,image:article.image,ogTitle:article.ogTitle,ogDescription:article.ogDescription});},[article]);
  if(loading)return <main className="container news-page"><p role="status">Загружаем статью…</p></main>;
  if (!article) return <main className="container news-page"><h1>{error||"Публикация не найдена"}</h1><a className="text-link" href="/news">Все публикации <ArrowRight size={17} /></a></main>;
  return <main className="container news-page news-article-page">
    <a className="text-link news-back" href="/news"><ArrowLeft size={17} />Все публикации</a>
    <article>
      <header><div className="news-meta"><span>{article.category}</span><time dateTime={article.date}>{newsDate(article.date)}</time></div><h1>{article.h1||article.title}</h1><p className="news-page-intro">{article.summary}</p></header>
      {article.image && <img className="news-article-cover" src={article.image} alt={article.imageAlt||""} width="900" height="600" />}
      <div className="news-article-body">{article.blocks ? <ArticleBody blocks={article.blocks} /> : article.sections.map(section => <section key={section.title}><h2>{section.title}</h2><p>{section.text}</p></section>)}<a className="button button-primary" href={article.action.href}>{article.action.label}<ArrowRight size={18} /></a></div>
    </article>
    <aside className="news-related" aria-labelledby="related-title"><h2 id="related-title">Читайте также</h2><div className="news-archive">{news.filter(item => item.slug !== article.slug).map(item => <NewsCard key={item.slug} article={item} />)}</div></aside>
  </main>;
}

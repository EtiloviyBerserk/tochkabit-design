import {MaintenanceBoundary} from './Maintenance';
import { useNews } from "../hooks/useNews";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { newsDate } from "../news";
import type { NewsArticle } from "../news";
import "./NewsSection.css";

export function NewsCard({ article, featured = false, headingLevel = 3, imageOverride }: { article: NewsArticle; featured?: boolean; headingLevel?: 2 | 3; imageOverride?: string }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const image = imageOverride || article.image;
  return <article className={`news-entry${featured ? " news-featured" : ""}`}>
    <a className="news-cover" href={`/news/${article.slug}`} tabIndex={-1} aria-hidden="true">{image?<img src={image} alt="" width="900" height="600" loading="lazy" />:<span className="news-cover-placeholder">{article.category}</span>}</a>
    <div className="news-copy"><div className="news-meta"><span>{article.category}</span><time dateTime={article.date}>{newsDate(article.date)}</time></div>
    <Heading><a href={`/news/${article.slug}`}>{article.title}</a></Heading>
    <p>{article.summary}</p>
    <a className="news-read" href={`/news/${article.slug}`} aria-label={`Читать: ${article.title}`}>Читать материал <ArrowUpRight size={17} aria-hidden="true" /></a>
    </div>
  </article>;
}
function NewsSectionContent({cardImages = {}}: {cardImages?: Record<string,string>}) {
  const { articles: news, error, loading } = useNews();
  if (loading || error || !news.length) return null;
  return <section className="container section home-news" id="news" aria-labelledby="news-title">
    <div className="news-heading"><h2 id="news-title">Новости и полезное</h2><a className="text-link" href="/news">Все публикации <ArrowRight size={17} /></a></div>
    <div className="news-preview"><NewsCard article={news[0]} featured imageOverride={cardImages[news[0].slug]}/><div className="news-preview-list">{news.slice(1, 3).map(article => <NewsCard article={article} key={article.slug} imageOverride={cardImages[article.slug]}/>)}</div></div>
  </section>;
}

export function NewsSection(props:{cardImages?: Record<string,string>}){return <MaintenanceBoundary sections={["news"]}><NewsSectionContent {...props}/></MaintenanceBoundary>;}

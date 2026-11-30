import { ArrowUpRight } from "lucide-react";
import { documents } from "../documents";
import type { ServiceDocument } from "../documents";
import { SUPPORT } from "../support";
import "./DocumentPage.css";
export function DocumentPage({ document }: { document: ServiceDocument }) {
  return <main className="container document-page">
    <div className="page-breadcrumb"><a href="#/">Главная</a><span>/</span>{document.route === "/about" ? "О сервисе" : "Документация"}</div>
    <header className="pl-page-heading"><h1>{document.title}</h1><p className="document-intro">{document.intro}</p></header>
    {document.draft && <div className="document-draft"><strong>Рабочая редакция · 29 октября 2026</strong><p>Реквизиты оператора, юрисдикция и отмеченные условия ещё не согласованы. Это текст для доработки, а не утверждённые юридические условия.</p></div>}
    <div className="document-layout"><nav className="document-nav" aria-label="Разделы информации о сервисе">{documents.map(item => <a key={item.route} href={`#${item.route}`} aria-current={item.route === document.route ? "page" : undefined}>{item.title}</a>)}</nav>
      <article className="document-content">{document.sections.map(section => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(p => <p key={p}>{p}</p>)}</section>)}
        {document.sources && <section><h2>Первоисточники</h2>{document.sources.map(source => <p key={source.url}><a className="text-link" href={source.url} target="_blank" rel="noreferrer">{source.label}<ArrowUpRight size={15} /></a></p>)}</section>}
        <div className="document-contact"><h2>Вопрос по сервису?</h2><p>Поддержка: <a href={SUPPORT.url} target="_blank" rel="noreferrer">{SUPPORT.username}</a>.</p></div>
      </article>
    </div>
  </main>;
}

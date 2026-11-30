import { ArrowRight } from 'lucide-react';
import { COMMERCIAL_PAGES } from '../commercial-pages';
import { ExchangeCalculator } from '../components/ExchangeCalculator';
import { useAccountVerification } from '../hooks/useAccountVerification';
import type { QuoteInput } from '../types';
import './DirectionPage.css';
export function DirectionPage({direction,onSaveQuote,authenticated}:{direction:'buy'|'sell';onSaveQuote:(input:QuoteInput)=>Promise<void>;authenticated:boolean}){
 const page=COMMERCIAL_PAGES[direction==='buy'?'/buy-usdt':'/sell-usdt'];
 const verification=useAccountVerification(authenticated);
 const verified=authenticated&&!verification.error&&(verification.data?.status==='approved'||Boolean(verification.data?.testVerified&&verification.data?.testPreviewAvailable));
 return <main className="container direction-page"><div className="page-breadcrumb"><a href="/">Главная</a><span>/</span>{direction==='buy'?'Купить USDT':'Продать USDT'}</div>
  <section className="direction-hero"><div><h1>{page.h1}</h1><p>{page.intro}</p><a className="text-link" href={direction==='buy'?'/sell-usdt':'/buy-usdt'}>{direction==='buy'?'Продать USDT за рубли':'Купить USDT за рубли'}<ArrowRight size={17}/></a></div><ExchangeCalculator key={direction} initialDirection={direction} onSaveQuote={onSaveQuote} authenticated={authenticated} verified={verified}/></section>
  <section className="direction-highlights" aria-label="Условия направления">{page.sections.map(section=><article key={section.title}><h2>{section.title}</h2><p>{section.text}</p></article>)}</section>

  <section className="direction-faq"><h2>Вопросы о {direction==='buy'?'покупке':'продаже'} USDT</h2><dl>{page.faq.map(item=><div key={item.question}><dt>{item.question}</dt><dd>{item.answer}</dd></div>)}</dl><a className="text-link" href="/#/contacts">Уточнить условия у поддержки<ArrowRight size={17}/></a></section>
  <nav className="direction-related" aria-label="Полезные материалы"><a href="/news/choose-usdt-network">Как выбрать сеть USDT</a><a href="/news/zero-service-fee">Курс и комиссии</a><a href="/ved">Платежи для бизнеса</a></nav>
 </main>;
}

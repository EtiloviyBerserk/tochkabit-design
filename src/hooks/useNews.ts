import { useEffect,useState } from 'react';
import { api,errorMessage } from '../api';
import type { NewsArticle } from '../news';
export function normalizeArticle(article:NewsArticle):NewsArticle{return {...article,sections:article.sections||[],action:article.action?{...article.action,href:article.action.href==='#/ved'?'/ved':article.action.href.startsWith('#')?'/'+article.action.href:article.action.href}:{label:'Перейти к обмену',href:'/#exchange'}};}
export function useNews(){const [articles,setArticles]=useState<NewsArticle[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);useEffect(()=>{let active=true;void api<{items:NewsArticle[]}>('/articles').then(data=>{if(active)setArticles(data.items.map(normalizeArticle));}).catch(e=>{if(active)setError(errorMessage(e));}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);return {articles,error,loading};}

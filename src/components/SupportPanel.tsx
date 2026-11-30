import { ArrowUpRight } from "lucide-react";
import { SUPPORT } from "../support";
export function SupportPanel() {
  return <div className="account-support">
    <section className="account-panel"><h2>Поддержка в Telegram</h2><p>Вопрос по обмену, проверке или заявке ВЭД — напишите в поддержку. Укажите номер заявки и кратко опишите ситуацию.</p><a className="button button-primary" href={SUPPORT.url} target="_blank" rel="noreferrer">{SUPPORT.username}<ArrowUpRight size={17} /></a><p>Не отправляйте пароли, коды подтверждения, seed-фразы и приватные ключи. Фото паспорта и селфи загружаются только в интерфейсе проверки личности.</p></section>
    <nav className="account-panel support-docs" aria-label="Информация и помощь"><h2>Информация о сервисе</h2>{[["/about", "О сервисе"], ["/documents/terms", "Правила сервиса"], ["/documents/kyc-kyt", "KYC/KYT"], ["/documents/aml", "AML-политика"], ["/documents/privacy", "Персональные данные"]].map(([route, label]) => <a href={`#${route}`} key={route}>{label}<ArrowUpRight size={15} /></a>)}</nav>
  </div>;
}

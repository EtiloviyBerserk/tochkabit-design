import { useEffect, useRef, useState } from "react";
import { History } from "lucide-react";
import { api, errorMessage } from "../api";
import { formatReferralRub } from "../referrals";

type Accrual = { id: string; createdAt: string; amountMinor: string; currency: "RUB"; status: "pending" | "credited" | "cancelled" };
type AccrualPage = { items: Accrual[]; total: number; page: number; pageSize: number };
const statuses = { pending: "В обработке", credited: "Начислено", cancelled: "Отменено" };
const date = (value: string) => new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Moscow" }).format(new Date(value));

export function ReferralHistory() {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<AccrualPage | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const generation = useRef(0);
  useEffect(() => {
    const run = ++generation.current;
    void api<AccrualPage>(`/account/referrals/accruals?page=${page}`).then((response) => {
      if (run === generation.current) { setResult(response); setError(""); }
    }).catch((failure) => {
      if (run === generation.current) setError(errorMessage(failure));
    }).finally(() => { if (run === generation.current) setLoading(false); });
    return () => {
      // Invalidate stale responses when navigating between pages or leaving the account.
      // oxlint-disable-next-line react-hooks/exhaustive-deps
      generation.current++;
    };
  }, [page, retry]);
  const changePage = (value: number) => { setLoading(true); setError(""); setPage(value); };
  return (
    <section className="referral-panel referral-history" aria-busy={loading}>
      <h2>История начислений</h2>
      <p>Реферальные вознаграждения за обмены приглашённых пользователей. Время — московское.</p>
      {loading ? <p role="status">Загружаем начисления…</p> : error ? <div className="referral-history-error"><p className="form-error" role="alert">{error}</p><button className="button button-secondary" onClick={() => { setLoading(true); setRetry((value) => value + 1); }}>Повторить</button></div> : result && result.items.length ? (
        <>
          <div className="referral-history-table-wrap"><table className="referral-history-table"><caption className="sr-only">Начисления реферальных вознаграждений</caption><thead><tr><th scope="col">Дата</th><th scope="col">Сумма</th><th scope="col">Статус</th></tr></thead><tbody>{result.items.map((item) => <tr key={item.id}><td><time dateTime={item.createdAt}>{date(item.createdAt)}</time></td><td>{formatReferralRub(item.amountMinor)}</td><td><span className={`referral-accrual-status referral-accrual-${item.status}`}>{statuses[item.status]}</span></td></tr>)}</tbody></table></div>
          {result.total > result.pageSize && <nav className="referral-history-pagination" aria-label="Страницы истории начислений"><button className="button button-secondary" disabled={page === 1} onClick={() => changePage(page - 1)}>Назад</button><span>Страница {page} из {Math.ceil(result.total / result.pageSize)}</span><button className="button button-secondary" disabled={page * result.pageSize >= result.total} onClick={() => changePage(page + 1)}>Далее</button></nav>}
        </>
      ) : <div className="referral-history-empty"><History size={26} aria-hidden="true" /><strong>Начислений пока нет</strong><span>Здесь появятся дата, сумма и статус каждого вознаграждения.</span></div>}
    </section>
  );
}

import { useState, useEffect } from "react";
import { clients as initialClients, plans } from "./data";
import { getStatus, getPlan, today, isActive, addDays } from "./utils";

export default function App() {
  const [clients, setClients] = useState(() => {
    const saved = localStorage.getItem("clients");
    return saved ? JSON.parse(saved) : initialClients;
  });

  useEffect(() => {
    localStorage.setItem("clients", JSON.stringify(clients));
  }, [clients]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const selected = clients.find((c) => c.id === selectedId);
  const q = search.toLowerCase();
  const filtered = clients.filter(
    (c) => c.name.toLowerCase().includes(q) || c.phone.includes(search),
  );
  const [planId, setPlanId] = useState(1);

  function markVisit() {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== selectedId) return c;
        if (!isActive(c.membership)) return c;
        const m = c.membership;
        return {
          ...c,
          membership: {
            ...m,
            visitsLeft: m.visitsLeft === null ? null : m.visitsLeft - 1,
          },
          visits: [...c.visits, today()],
        };
      }),
    );
  }

  function sell() {
    const plan = getPlan(planId);
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== selectedId) return c;
        if (isActive(c.membership)) return c;
        return {
          ...c,
          membership: {
            planId: plan.id,
            endDate: addDays(today(), plan.days),
            visitsLeft: plan.visits,
          },
        };
      }),
    );
  }
    return (
    <div className="app">
      <h1>Ресепшен</h1>

      <div className="layout">
        {/* Левая колонка — поиск и список */}
        <div className="panel">
          <input
            className="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по имени или телефону"
          />
          <ul className="list">
            {filtered.map((c) => (
              <li
                key={c.id}
                className={c.id === selectedId ? "item active" : "item"}
                onClick={() => setSelectedId(c.id)}
              >
                <div><b>{c.name}</b></div>
                <div>{c.phone}</div>
                <div>{getStatus(c.membership)}</div>
              </li>
            ))}
          </ul>
          {filtered.length === 0 && <p>Никого не нашли</p>}
        </div>

        {/* Правая колонка — карточка */}
        <div className="panel">
          {selected ? (
            <div>
              <h2>{selected.name}</h2>
              <p>{selected.phone}</p>
              <p>
                Статус: <b>{getStatus(selected.membership)}</b>
              </p>

              {selected.membership ? (
                <div>
                  <p>Тариф: {getPlan(selected.membership.planId).title}</p>
                  <p>Действует до: {selected.membership.endDate}</p>
                  <p>
                    Осталось занятий:{" "}
                    {selected.membership.visitsLeft === null
                      ? "Безлимит"
                      : selected.membership.visitsLeft}
                  </p>
                </div>
              ) : (
                <p>Абонемента нет</p>
              )}

              <div>
                <button
                  onClick={markVisit}
                  disabled={!isActive(selected.membership)}
                >
                  Отметить посещение
                </button>
                {!isActive(selected.membership) && (
                  <span className="hint"> Нет активного абонемента</span>
                )}
              </div>

              {!isActive(selected.membership) && (
                <div>
                  <h3>Продать абонемент</h3>
                  <select
                    className="select"
                    value={planId}
                    onChange={(e) => setPlanId(Number(e.target.value))}
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} — {p.price} ₽
                      </option>
                    ))}
                  </select>
                  <button onClick={sell}>Продать</button>
                </div>
              )}

              <h3>История посещений</h3>
              {selected.visits.length === 0 ? (
                <p>Посещений пока нет</p>
              ) : (
                <ul>
                  {[...selected.visits]
                    .sort()
                    .reverse()
                    .map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                </ul>
              )}
            </div>
          ) : (
            <p>Выберите клиента из списка</p>
          )}
        </div>
      </div>
    </div>
  );
}
import { saveUsageAction } from "../actions";
import { readStore } from "@/lib/store";
import { USAGE_SOURCES } from "@/lib/usage";

function frenchDate(now = new Date()) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Europe/Paris",
  }).format(now);
}

export default async function HomePage() {
  const store = await readStore();
  const openTodos = store.todos.filter((todo) => !todo.done).slice(0, 3);

  return (
    <main>
      <h1>Bonjour.</h1>
      <p className="lede">{frenchDate()}</p>

      <section className="grid" style={{ marginBottom: 28 }}>
        <form action={saveUsageAction} className="stack">
          {USAGE_SOURCES.map((source) => {
            const value = store.usage[source.id] || "";
            return (
              <div className="card" key={source.id}>
                <div className="row">
                  <div className="name">{source.name}</div>
                  <input
                    className="usage-input"
                    type="text"
                    name={source.id}
                    defaultValue={value}
                    placeholder="—"
                    inputMode="decimal"
                    aria-label={`Usage ${source.name}`}
                  />
                </div>
                <p className={`hint ${source.needsManual ? "manual" : ""}`}>
                  {source.reason}
                </p>
              </div>
            );
          })}
          <button type="submit">Enregistrer</button>
        </form>
      </section>

      <section>
        <h2 className="name" style={{ marginBottom: 10 }}>
          Tâches
        </h2>
        {openTodos.length === 0 ? (
          <p className="empty">Rien d’ouvert.</p>
        ) : (
          <ul className="plain">
            {openTodos.map((todo) => (
              <li key={todo.id}>{todo.text}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

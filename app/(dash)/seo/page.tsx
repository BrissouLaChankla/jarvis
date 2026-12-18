import { loadSeo, type PageMove } from "@/lib/seo";

function MoveList({ items, empty }: { items: PageMove[]; empty: string }) {
  if (items.length === 0) {
    return <p className="empty">{empty}</p>;
  }
  return (
    <ul className="plain">
      {items.map((item) => (
        <li className="card" key={item.path}>
          <div className="row">
            <span>{item.path}</span>
            <span className={item.delta > 0 ? "delta-up" : "delta-down"}>
              {item.delta > 0 ? "+" : ""}
              {item.delta}
            </span>
          </div>
          <p className="hint">
            {item.previous} → {item.current}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default async function SeoPage() {
  const seo = await loadSeo();
  const waiting = !seo.gscReady && !seo.umamiReady;
  const shareFailedEmpty =
    Boolean(seo.umamiError) &&
    !seo.gscReady &&
    seo.gaining.length === 0 &&
    seo.losing.length === 0;

  return (
    <main>
      <h1>SEO</h1>
      <p className="lede">Pages qui montent, pages qui baissent.</p>

      {waiting || shareFailedEmpty ? (
        <div className="card">
          <p className="empty">
            {seo.umamiError
              ? "Pas encore de chiffres. Umami n’a pas pu être lu."
              : "Pas encore de chiffres. Search Console et Umami ne sont pas branchés."}
          </p>
          <p className="hint">Aucun nombre n’est inventé en attendant.</p>
        </div>
      ) : (
        <>
          {!seo.gscReady ? (
            <p className="hint" style={{ marginBottom: 12 }}>
              Search Console : identifiants absents.
            </p>
          ) : null}
          {!seo.umamiReady ? (
            <p className="hint" style={{ marginBottom: 12 }}>
              Umami : identifiants absents.
            </p>
          ) : null}
          {seo.gscError ? <p className="error">{seo.gscError}</p> : null}
          {seo.umamiError ? <p className="error">{seo.umamiError}</p> : null}
          {seo.umamiStats ? (
            <p className="hint" style={{ marginBottom: 16 }}>
              7 derniers jours : {seo.umamiStats.pageviews} pages vues, {seo.umamiStats.visitors}{" "}
              visiteurs, {seo.umamiStats.visits} visites.
            </p>
          ) : null}

          <div className="cols">
            <section>
              <h2 className="name" style={{ marginBottom: 10 }}>
                En hausse
              </h2>
              <MoveList
                items={seo.gaining}
                empty="Aucune page en hausse pour l’instant."
              />
            </section>
            <section>
              <h2 className="name" style={{ marginBottom: 10 }}>
                En baisse
              </h2>
              <MoveList
                items={seo.losing}
                empty="Aucune page en baisse pour l’instant."
              />
            </section>
          </div>
        </>
      )}
    </main>
  );
}

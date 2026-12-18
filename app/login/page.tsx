import { loginAction } from "../actions";
import { passwordConfigured } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; missing?: string }>;
}) {
  const params = await searchParams;
  const ready = passwordConfigured();

  return (
    <main className="login">
      <div className="card">
        <h1>Admin</h1>
        <p className="lede">Privé.</p>
        {!ready ? (
          <p className="error">Définir DASHBOARD_PASSWORD dans .env.local.</p>
        ) : (
          <form action={loginAction} className="stack">
            <label>
              Mot de passe
              <input type="password" name="password" autoFocus required />
            </label>
            {params.erreur ? <p className="error">Mot de passe incorrect.</p> : null}
            <button type="submit">Entrer</button>
          </form>
        )}
      </div>
    </main>
  );
}

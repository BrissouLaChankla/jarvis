import {
  addTodoAction,
  deleteTodoAction,
  toggleTodoAction,
} from "../../actions";
import { readStore } from "@/lib/store";

export default async function TodosPage() {
  const store = await readStore();
  return (
    <main>
      <h1>Tâches</h1>
      <p className="lede">Liste courte. Pas d’IA pour l’instant.</p>

      <form action={addTodoAction} className="stack" style={{ marginBottom: 20 }}>
        <input type="text" name="text" placeholder="Nouvelle tâche" aria-label="Nouvelle tâche" />
        <button type="submit">Ajouter</button>
      </form>

      {store.todos.length === 0 ? (
        <p className="empty">Aucune tâche.</p>
      ) : (
        <ul className="plain">
          {store.todos.map((todo) => (
            <li className={`card todo ${todo.done ? "done" : ""}`} key={todo.id}>
              <form action={toggleTodoAction}>
                <input type="hidden" name="id" value={todo.id} />
                <button className="ghost" type="submit" aria-label="Basculer">
                  {todo.done ? "✓" : "○"}
                </button>
              </form>
              <span style={{ flex: 1 }}>{todo.text}</span>
              <form action={deleteTodoAction}>
                <input type="hidden" name="id" value={todo.id} />
                <button className="ghost" type="submit">
                  ×
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

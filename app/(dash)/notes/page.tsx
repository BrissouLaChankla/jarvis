import { saveNotesAction } from "../../actions";
import { readStore } from "@/lib/store";

export default async function NotesPage() {
  const store = await readStore();
  return (
    <main>
      <h1>Notes</h1>
      <p className="lede">Texte simple.</p>
      <form action={saveNotesAction} className="stack">
        <textarea name="notes" defaultValue={store.notes} aria-label="Notes" />
        <button type="submit">Enregistrer</button>
      </form>
    </main>
  );
}

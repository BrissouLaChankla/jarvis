import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export type Todo = {
  id: string;
  text: string;
  done: boolean;
};

export type Store = {
  notes: string;
  todos: Todo[];
  usage: Record<string, string>;
};

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

const EMPTY: Store = {
  notes: "",
  todos: [],
  usage: {},
};

export async function readStore(): Promise<Store> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<Store>;
    return {
      notes: typeof parsed.notes === "string" ? parsed.notes : "",
      todos: Array.isArray(parsed.todos) ? parsed.todos : [],
      usage: parsed.usage && typeof parsed.usage === "object" ? parsed.usage : {},
    };
  } catch {
    return { ...EMPTY, todos: [], usage: {} };
  }
}

export async function writeStore(store: Store): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

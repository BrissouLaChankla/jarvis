"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  SESSION_COOKIE,
  passwordConfigured,
  passwordMatches,
  sessionToken,
} from "@/lib/auth";
import { isSignedIn } from "@/lib/session";
import { readStore, writeStore, type Todo } from "@/lib/store";
import { USAGE_SOURCES } from "@/lib/usage";

async function requireAuth() {
  if (!(await isSignedIn())) {
    redirect("/login");
  }
}

export async function loginAction(formData: FormData) {
  if (!passwordConfigured()) {
    redirect("/login?missing=1");
  }
  const password = String(formData.get("password") || "");
  if (!passwordMatches(password)) {
    redirect("/login?erreur=1");
  }
  const token = sessionToken();
  if (!token) redirect("/login?missing=1");
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}

export async function saveNotesAction(formData: FormData) {
  await requireAuth();
  const notes = String(formData.get("notes") || "");
  const data = await readStore();
  data.notes = notes;
  await writeStore(data);
  revalidatePath("/notes");
}

export async function addTodoAction(formData: FormData) {
  await requireAuth();
  const text = String(formData.get("text") || "").trim();
  if (!text) return;
  const data = await readStore();
  const todo: Todo = {
    id: crypto.randomUUID(),
    text,
    done: false,
  };
  data.todos = [todo, ...data.todos].slice(0, 40);
  await writeStore(data);
  revalidatePath("/todos");
  revalidatePath("/");
}

export async function toggleTodoAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") || "");
  const data = await readStore();
  data.todos = data.todos.map((todo) =>
    todo.id === id ? { ...todo, done: !todo.done } : todo,
  );
  await writeStore(data);
  revalidatePath("/todos");
  revalidatePath("/");
}

export async function deleteTodoAction(formData: FormData) {
  await requireAuth();
  const id = String(formData.get("id") || "");
  const data = await readStore();
  data.todos = data.todos.filter((todo) => todo.id !== id);
  await writeStore(data);
  revalidatePath("/todos");
  revalidatePath("/");
}

export async function saveUsageAction(formData: FormData) {
  await requireAuth();
  const data = await readStore();
  const usage: Record<string, string> = { ...data.usage };
  for (const source of USAGE_SOURCES) {
    const raw = String(formData.get(source.id) || "").trim();
    if (raw) usage[source.id] = raw;
    else delete usage[source.id];
  }
  data.usage = usage;
  await writeStore(data);
  revalidatePath("/");
}

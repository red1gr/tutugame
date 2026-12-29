import type { Quest } from "../types";
import type { QuestRepository } from "./repository";

const KEY = "tutugame_demo";
const ok = Promise.resolve({ error: null });

const sample = (
  id: string,
  room: string,
  goal: string,
  penalty: string,
  overrides: Partial<Quest>
): Quest => ({
  id,
  room_code: room,
  goal,
  penalty,
  created_at: new Date().toISOString(),
  is_claimed: false,
  ...overrides,
});

const seed = (room: string) => [
  sample(`${room}-1`, room, "Run 5 km", "50 push ups", {
    difficulty: "HARD",
    category: "FITNESS",
    points: 50,
  }),
  sample(`${room}-2`, room, "Finish chapter 4", "Buy coffee", {
    difficulty: "MEDIUM",
    category: "STUDY",
    points: 25,
  }),
  sample(`${room}-3`, room, "Read 30 pages", "No phone tonight", {
    difficulty: "MEDIUM",
    category: "STUDY",
    points: 25,
    is_claimed: true,
    partner_confirmed: true,
    claimed_by: "SAM",
  }),
];

type Store = Record<string, Quest[]>;

const read = (): Store => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Store;
  } catch {
    return {};
  }
};

const write = (store: Store) =>
  localStorage.setItem(KEY, JSON.stringify(store));

const listeners = new Set<() => void>();

const change = (apply: (quests: Quest[]) => Quest[]) => {
  const store = read();
  for (const room of Object.keys(store)) store[room] = apply(store[room]);
  write(store);
  listeners.forEach((notify) => notify());
};

const update = (id: string, changes: Partial<Quest>) => {
  change((quests) =>
    quests.map((q) => (q.id === id ? { ...q, ...changes } : q))
  );
  return ok;
};

export const demoRepository: QuestRepository = {
  list(room) {
    const store = read();
    if (!store[room]) {
      store[room] = seed(room);
      write(store);
    }
    return Promise.resolve({ data: store[room], error: null });
  },
  create(quest) {
    const store = read();
    const created: Quest = {
      ...quest,
      expires_at: quest.expires_at ?? undefined,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      is_claimed: false,
    };
    store[quest.room_code] = [created, ...(store[quest.room_code] ?? [])];
    write(store);
    listeners.forEach((notify) => notify());
    return ok;
  },
  update,
  claim: update,
  remove(id) {
    change((quests) => quests.filter((q) => q.id !== id));
    return Promise.resolve({ data: [{ id }], error: null });
  },
  subscribe(_room, onChange) {
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  },
};

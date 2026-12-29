// Runs schema.sql on an in-process Postgres with a minimal stand-in for Supabase.
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

const ALICE = "00000000-0000-0000-0000-00000000000a";
const BOB = "00000000-0000-0000-0000-00000000000b";
const db = new PGlite();

const as = async (id: string, name: string) => {
  await db.query("select set_config('app.uid', $1, false)", [id]);
  await db.query("select set_config('app.jwt', $1, false)", [
    JSON.stringify({ user_metadata: { full_name: name } }),
  ]);
};

const run = (sql: string) => db.query(sql);

beforeAll(async () => {
  await db.exec(`
    create schema auth;
    create role authenticated;
    create publication supabase_realtime;
    create function auth.uid() returns uuid language sql as
      $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    create function auth.jwt() returns jsonb language sql as
      $$ select nullif(current_setting('app.jwt', true), '')::jsonb $$;
  `);
  const schema = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
  await db.exec(schema);
  await db.exec(schema); // must be safe to run twice
  await db.exec(`
    grant usage on schema public, auth to authenticated;
    grant all on public.quests to authenticated;
    set role authenticated;
  `);
}, 30_000);

beforeEach(async () => {
  await as(ALICE, "Alice");
  await run("delete from quests");
  await run(
    "insert into quests (goal, penalty, room_code, points) values ('Run', 'Pay', '1', 10)"
  );
});

describe("quest security rules", () => {
  it("only lets the creator delete", async () => {
    await as(BOB, "Bob");
    expect((await run("delete from quests returning id")).rows).toHaveLength(0);
    await as(ALICE, "Alice");
    expect((await run("delete from quests returning id")).rows).toHaveLength(1);
  });

  it("protects what the creator wrote", async () => {
    await as(BOB, "Bob");
    await expect(run("update quests set points = 999")).rejects.toThrow(
      "Only the creator"
    );
  });

  it("fixes points and rejects made-up values", async () => {
    await expect(run("update quests set points = 50")).rejects.toThrow("fixed");
    await expect(
      run("insert into quests (goal, points) values ('Cheat', 999)")
    ).rejects.toThrow("row-level security");
  });

  it("stops others from hiding a live mission", async () => {
    await as(BOB, "Bob");
    await expect(run("update quests set is_archived = true")).rejects.toThrow(
      "Only expired"
    );
  });

  it("only lets players claim in their own name", async () => {
    await as(BOB, "Bob");
    await expect(
      run(
        "update quests set is_claimed = true, claimed_by = 'ALICE', partner_confirmed = true"
      )
    ).rejects.toThrow("your own name");
  });

  it("lets only the invited partner confirm a duo", async () => {
    await as(BOB, "Bob");
    await run(
      "update quests set is_claimed = true, claimed_by = 'BOB', duo_partner = 'CARL', partner_confirmed = false"
    );
    await expect(
      run("update quests set partner_confirmed = true")
    ).rejects.toThrow("invited partner");
    await as(ALICE, "Carl");
    await run("update quests set partner_confirmed = true");
  });

  it("keeps a claim from being taken over", async () => {
    await as(BOB, "Bob");
    await run(
      "update quests set is_claimed = true, claimed_by = 'BOB', partner_confirmed = true"
    );
    await as(ALICE, "Carl");
    await expect(run("update quests set claimed_by = 'CARL'")).rejects.toThrow(
      "already claimed"
    );
  });
});

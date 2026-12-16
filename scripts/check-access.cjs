// Run only against the disposable ExoVet fixtures. Never print credentials.
const { createClient } = require("@supabase/supabase-js");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const cfg = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
const [a, b, d, guest] = Array.from({ length: 4 }, cfg);
function check(label, result, expected) {
  const value = result.error?.code ?? result.data?.length;
  console.log(label, result.status, value);
  assert.equal(value, expected, label);
}
async function run() {
  const users = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const ids = await Promise.all(
    [a, b, d].map(async (client, i) => {
      const { email, password } = users[i];
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        console.log("Login", i, error.status, error.code);
        throw Error("Login");
      }
      return data.user.id;
    }),
  );
  console.log("Auth OK");
  const table = "appointments";
  const [pets, other] = await Promise.all(
    [a, b].map((c) => c.from("pets").select("id").limit(1)),
  );
  check("pets A", pets, 1);
  check("pets B", other, 1);
  check("guest", await guest.from(table).select("id"), "42501");
  check(
    "foreign pet",
    await a.from("pets").select("id").eq("id", other.data[0].id),
    0,
  );
  check(
    "role",
    await a
      .from("doctors")
      .insert({ id: ids[0], display_name: "Test", specialty: "Test" }),
    "42501",
  );
  const at = (minutes) =>
    new Date((Math.floor(Date.now() / 60000) + minutes) * 60000).toISOString();
  const record = {
    pet_id: pets.data[0].id,
    doctor_id: ids[2],
    starts_at: at(34000 + Math.floor(Math.random() * 2000)),
  };
  check(
    "past",
    await a.from(table).insert({ ...record, starts_at: at(-1) }),
    "23514",
  );
  check(
    "other pet insert",
    await a.from(table).insert({ ...record, pet_id: other.data[0].id }),
    "42501",
  );
  const created = await a.from(table).insert(record).select("id");
  check("create", created, 1);
  const id = created.data[0].id;
  const update = (client, data) =>
    client.from(table).update(data).eq("id", id).select("id");
  try {
    check("duplicate", await a.from(table).insert(record), "23505");
    check("foreign visit", await b.from(table).select("id").eq("id", id), 0);
    check("foreign change", await update(b, { status: "cancelled" }), 0);
    check(
      "owner notes",
      await update(a, {
        status: "completed",
        conclusion: "x",
        recommendations: "x",
      }),
      "42501",
    );
    check("doctor read", await d.from(table).select("id").eq("id", id), 1);
    check("doctor move", await update(d, { starts_at: at(10) }), "42501");
    check("move", await update(a, { starts_at: at(30000) }), 1);
  } finally {
    check("cancel", await update(a, { status: "cancelled" }), 1);
    check("delete", await a.from(table).delete().eq("id", id).select("id"), 1);
  }
  await Promise.all([a, b, d].map((c) => c.auth.signOut({ scope: "local" })));
}
run().catch((e) => {
  console.log("Stopped", e.name, e.code);
  process.exitCode = 1;
});

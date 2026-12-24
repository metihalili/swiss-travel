const { PGlite } = require("@electric-sql/pglite");
const fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const db = new PGlite();
  const u = (n) => "00000000-0000-4000-8000-00000000000" + n;
  const all = async (sql) => (await db.query(sql)).rows;
  const expectFail = async (sql) => {
    try {
      await all(sql);
    } catch (e) {
      if (e.code === "42501") return;
      throw e;
    }
    throw new Error(sql);
  };
  await db.exec(`create role anon;create role authenticated;create schema auth;create schema storage;
create table auth.users(id uuid primary key, email text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as 'select current_setting(''request.jwt.claim.sub'',true)::uuid';
create table storage.objects(bucket_id text,name text);alter table storage.objects enable row level security;
grant usage on schema storage,auth to anon,authenticated;
grant all on storage.objects to anon,authenticated;
create policy old on storage.objects using (true) with check (true);
create table public.offers(id uuid primary key default gen_random_uuid(),title text,destination text,active boolean,end_date text);
alter table public.offers enable row level security; create policy old on public.offers using(true) with check(true);
insert into auth.users values ('${u(1)}','owner@example.test',now());`);
  const setup = fs
    .readFileSync(
      require("node:path").join(__dirname, "../supabase/setup-admin.sql"),
      "utf8",
    )
    .replace("REPLACE_WITH_CONFIRMED_EMAIL", "owner@example.test");
  await db.exec(setup);
  await db.exec(setup);
  await db.exec(
    `insert into auth.users values ('${u(2)}','guest@example.test',now()),('${u(3)}','other@example.test',now()),('${u(4)}','pending@example.test',null);`,
  );
  const user = async (n) =>
    db.exec(
      "reset role;set role authenticated;set request.jwt.claim.sub='" +
        u(n) +
        "';",
    );
  await user(1);
  assert.equal((await all("select * from agency_customers")).length, 3);
  await all(
    "insert into offers(title,destination,active,publish_on,end_date) values ('a','x',true,null,null),('b','y',false,null,null),('c','z',true,current_date+5,null),('d','q',true,null,current_date-5)",
  );
  await all("insert into storage.objects values ('offers','x')");
  await all("update agency_settings set content='{\"test\":1}'");
  assert.equal((await all("select * from offers")).length, 4);
  await db.exec("reset role;set role anon");
  assert.equal((await all("select * from offers")).length, 1);
  await expectFail("insert into offers(title) values ('fake')");
  await expectFail("select * from agency_customers");
  await expectFail("select * from agency_messages");
  await user(2);
  assert.equal((await all("select * from agency_customers")).length, 1);
  assert.equal((await all("delete from offers returning *")).length, 0);
  assert.equal(
    (await all("update agency_settings set content='{}' returning *")).length,
    0,
  );
  await expectFail("insert into storage.objects values ('offers','y')");
  await expectFail("insert into offers(title) values ('fake')");
  await expectFail("insert into agency_staff values ('" + u(2) + "')");
  await expectFail("update agency_customers set email='x'");
  const msg = (n, staff) =>
    "insert into agency_messages(user_id,subject,body,staff) values ('" +
    u(n) +
    "','Trip','Hello'," +
    staff +
    ")";
  await all(msg(2, false));
  await expectFail(msg(3, false));
  await expectFail(msg(2, true));
  await all("insert into agency_saved values ('" + u(2) + "','rome')");
  await user(3);
  assert.equal((await all("select * from agency_messages")).length, 0);
  assert.equal((await all("select * from agency_saved")).length, 0);
  await user(1);
  await all(msg(2, true));
  await user(2);
  assert.equal((await all("select * from agency_messages")).length, 2);
  await user(1);
  await all(
    "update agency_customers set suspended=true where user_id='" + u(2) + "'",
  );
  await user(2);
  await expectFail(msg(2, false));
  assert.equal((await all("select * from agency_saved")).length, 0);
  // Simulate the real confirmation event after a customer signs up.
  await user(4);
  assert.equal((await all("select * from agency_customers")).length, 0);
  await expectFail(msg(4, false));
  await db.exec("reset role");
  await all("update auth.users set email_confirmed_at = now() where id = '" + u(4) + "'");
  await user(4);
  const profile = await all("select email from agency_customers");
  assert.deepEqual(profile, [{ email: "pending@example.test" }]);
  await all(msg(4, false));
  await expectFail(msg(4, true));
  await user(1);
  await all(msg(4, true));
  await user(4);
  const thread = await all("select user_id,staff from agency_messages order by staff");
  assert.deepEqual(thread, [
    { user_id: u(4), staff: false },
    { user_id: u(4), staff: true },
  ]);
  await user(3);
  assert.equal((await all("select * from agency_messages")).length, 0);
  await user(1);
  await all("delete from offers where title='b'");
  assert.equal(
    (await all("update offers set active=false returning *")).length,
    3,
  );
  console.log(
    "PASS: idempotence, profile trigger, publishing lifecycle, storage permissions, isolated favorites and chats, verified identities, role checks, suspension",
  );
  await db.close();
})().catch((e) => {
  console.error(e.message, e.code, e.position);
  process.exitCode = 1;
});

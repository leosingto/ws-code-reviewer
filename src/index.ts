import { Elysia, t } from "elysia";
import { db } from "./db";

const app = new Elysia()
  .get("/todos", () => db.query("SELECT * FROM todos").all())
  // INTENTIONALLY VULNERABLE: raw string concat, for SQLi testing/demo only. Do not use in production.
  // Must be registered before "/todos/:id" so it isn't shadowed by the param route.
  .get("/todos/search", ({ query }) =>
    db.query(`SELECT * FROM todos WHERE title LIKE '%${query.q}%'`).all()
  )
  .get("/todos/:id", ({ params }) =>
    db.query("SELECT * FROM todos WHERE id = ?").get(params.id)
  )
  .post(
    "/todos",
    ({ body }) => {
      const result = db
        .query("INSERT INTO todos (title) VALUES (?) RETURNING *")
        .get(body.title);
      return result;
    },
    { body: t.Object({ title: t.String() }) }
  )
  .patch(
    "/todos/:id",
    ({ params, body }) =>
      db
        .query("UPDATE todos SET done = ? WHERE id = ? RETURNING *")
        .get(body.done ? 1 : 0, params.id),
    { body: t.Object({ done: t.Boolean() }) }
  )
  .delete("/todos/:id", ({ params }) => {
    db.query("DELETE FROM todos WHERE id = ?").run(params.id);
    return { success: true };
  })
  .listen(3000);

console.log(`Elysia running at http://${app.server?.hostname}:${app.server?.port}`);

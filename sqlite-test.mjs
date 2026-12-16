import { DatabaseSync } from "node:sqlite";
import { migrate } from "./finance/ledger.ts";
export function connect(path = ":memory:", legacy = false) {
  const sql = new DatabaseSync(path);
  const db = {
    execSync: (s) => sql.exec(s),
    getFirstSync: (s, ...a) => sql.prepare(s).get(...a) ?? null,
    getAllSync: (s, ...a) => sql.prepare(s).all(...a),
    runSync: (s, ...a) => sql.prepare(s).run(...a),
    withTransactionSync: (fn) => {
      sql.exec("BEGIN");
      try {
        fn();
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
    close: () => sql.close(),
  };
  if (legacy) {
    const run = db.execSync;
    db.execSync = (s) => {
      if (
        !(legacy === true && s.includes("CREATE TABLE wants(")) &&
        !(legacy !== 3 && s.includes("CREATE TABLE receipts(")) &&
        !s.includes("ALTER TABLE possessions")
      )
        run(s);
    };
    migrate(db);
    db.execSync = run;
  } else migrate(db);
  return db;
}

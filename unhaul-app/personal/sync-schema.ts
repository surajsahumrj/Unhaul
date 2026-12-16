import type { DB } from "../finance/ledger.ts";

type Field = { name: string; expression?: string };
type Entity = {
  name: string;
  table: string;
  key: string[];
  initialId: string;
  fields: Field[];
};

const entities: Entity[] = [
  {
    name: "categories",
    table: "categories",
    key: ["name"],
    initialId: "'category:' || lower(name)",
    fields: [{ name: "name" }, { name: "created" }],
  },
  {
    name: "motivations",
    table: "motivations",
    key: ["name"],
    initialId: "'motivation:' || name",
    fields: [{ name: "name" }, { name: "created" }],
  },
  {
    name: "budgets",
    table: "budgets",
    key: ["month"],
    initialId: "'budget:' || month",
    fields: [{ name: "month" }, { name: "amount" }, { name: "created" }, { name: "updated" }],
  },
  {
    name: "entries",
    table: "entries",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      { name: "kind" },
      { name: "name" },
      { name: "amount" },
      { name: "date" },
      { name: "category" },
      { name: "motivation" },
      { name: "classification" },
      { name: "method" },
      { name: "notes" },
      { name: "created" },
      { name: "updated" },
    ],
  },
  {
    name: "wants",
    table: "wants",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      { name: "name" },
      { name: "price" },
      { name: "category" },
      { name: "motivation" },
      { name: "reason" },
      { name: "link" },
      { name: "urgency" },
      { name: "urge" },
      { name: "created" },
      { name: "updated" },
      { name: "start" },
      { name: "round" },
      { name: "status" },
      {
        name: "expense_sync_id",
        expression: "(SELECT sync_id FROM entries WHERE id=r.expense)",
      },
      {
        name: "alternative_sync_id",
        expression: "(SELECT sync_id FROM possessions WHERE id=r.alternative)",
      },
    ],
  },
  {
    name: "photos",
    table: "photos",
    key: ["want"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      {
        name: "want_sync_id",
        expression: "(SELECT sync_id FROM wants WHERE id=r.want)",
      },
      { name: "data" },
    ],
  },
  {
    name: "reflections",
    table: "reflections",
    key: ["want", "round", "step"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      {
        name: "want_sync_id",
        expression: "(SELECT sync_id FROM wants WHERE id=r.want)",
      },
      { name: "round" },
      { name: "step" },
      { name: "response" },
      { name: "at" },
    ],
  },
  {
    name: "decisions",
    table: "decisions",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      {
        name: "want_sync_id",
        expression: "(SELECT sync_id FROM wants WHERE id=r.want)",
      },
      { name: "round" },
      { name: "start" },
      { name: "choice" },
      { name: "at" },
      { name: "urge" },
      { name: "early" },
    ],
  },
  {
    name: "receipts",
    table: "receipts",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [{ name: "created" }, { name: "snapshot" }],
  },
  {
    name: "possessions",
    table: "possessions",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      { name: "name" },
      { name: "created" },
      { name: "category" },
      { name: "condition" },
      { name: "purchased" },
      { name: "cost" },
      { name: "photo" },
      { name: "updated" },
    ],
  },
  {
    name: "actions",
    table: "actions",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      { name: "kind" },
      { name: "item" },
      { name: "notes" },
      { name: "date" },
      { name: "photo" },
      { name: "created" },
    ],
  },
  {
    name: "reviews",
    table: "reviews",
    key: ["entry", "days"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      {
        name: "entry_sync_id",
        expression: "(SELECT sync_id FROM entries WHERE id=r.entry)",
      },
      { name: "days" },
      { name: "answers" },
      { name: "created" },
    ],
  },
  {
    name: "uses",
    table: "uses",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      {
        name: "item_sync_id",
        expression: "(SELECT sync_id FROM possessions WHERE id=r.item)",
      },
      { name: "day" },
      { name: "created" },
    ],
  },
  {
    name: "challenges",
    table: "challenges",
    key: ["id"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      { name: "title" },
      { name: "started" },
      { name: "finished" },
      { name: "ended" },
    ],
  },
  {
    name: "checkins",
    table: "checkins",
    key: ["challenge", "step"],
    initialId: "lower(hex(randomblob(16)))",
    fields: [
      {
        name: "challenge_sync_id",
        expression: "(SELECT sync_id FROM challenges WHERE id=r.challenge)",
      },
      { name: "step" },
      { name: "day" },
      { name: "note" },
      { name: "created" },
    ],
  },
  {
    name: "reminders",
    table: "reminders",
    key: ["id"],
    initialId: "'reminder:1'",
    fields: [{ name: "settings" }],
  },
];

const timestamp =
  "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

function matchKey(
  entity: Entity,
  row: "NEW" | "OLD",
  alias?: string,
) {
  return entity.key
    .map((column) => `${alias ? `${alias}.` : ""}${column}=${row}.${column}`)
    .join(" AND ");
}

function queueValues(entity: Entity) {
  const fields = [
    { name: "sync_id", expression: "r.sync_id" },
    ...entity.fields.map((field) => ({
      name: field.name,
      expression: field.expression ?? `r.${field.name}`,
    })),
  ];
  return `json_object(${fields
    .map(
      (field) =>
        `'${field.name.replaceAll("'", "''")}', ${field.expression}`,
    )
    .join(", ")})`;
}

function upsertQueue(entity: Entity, where: string) {
  return `INSERT INTO sync_queue(entity,record_id,operation,payload,modified_at,writer_id)
SELECT '${entity.name}',r.sync_id,'upsert',${queueValues(entity)},${timestamp},
       (SELECT device_id FROM sync_state WHERE id=1)
FROM ${entity.table} r WHERE ${where}
  AND (SELECT enabled FROM sync_state WHERE id=1)=1
  AND (SELECT suppress FROM sync_state WHERE id=1)=0
ON CONFLICT(entity,record_id) DO UPDATE SET
  operation=excluded.operation,
  payload=excluded.payload,
  modified_at=MAX(sync_queue.modified_at+1,excluded.modified_at),
  writer_id=excluded.writer_id;`;
}

export function migrateSyncSchema(db: DB) {
  db.withTransactionSync(() => {
    db.execSync(`
CREATE TABLE sync_state(
  id INTEGER PRIMARY KEY CHECK(id=1),
  device_id TEXT NOT NULL,
  owner_id TEXT,
  enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)),
  suppress INTEGER NOT NULL DEFAULT 0 CHECK(suppress IN (0,1)),
  last_sync_at INTEGER
);
INSERT INTO sync_state(id,device_id) VALUES(1,lower(hex(randomblob(16))));
CREATE TABLE sync_queue(
  entity TEXT NOT NULL,
  record_id TEXT NOT NULL,
  operation TEXT NOT NULL CHECK(operation IN ('upsert','delete')),
  payload TEXT,
  modified_at INTEGER NOT NULL,
  writer_id TEXT NOT NULL,
  PRIMARY KEY(entity,record_id)
);
CREATE TABLE sync_versions(
  entity TEXT NOT NULL,
  record_id TEXT NOT NULL,
  modified_at INTEGER NOT NULL,
  writer_id TEXT NOT NULL,
  PRIMARY KEY(entity,record_id)
);`);

    for (const entity of entities) {
      db.execSync(`ALTER TABLE ${entity.table} ADD COLUMN sync_id TEXT;`);
      db.execSync(
        `UPDATE ${entity.table} SET sync_id=${entity.initialId} WHERE sync_id IS NULL;`,
      );
      db.execSync(
        `CREATE UNIQUE INDEX ${entity.table}_sync_id ON ${entity.table}(sync_id);`,
      );
      const newKey = matchKey(entity, "NEW");
      const newId = entity.initialId.replaceAll(
        /\b(name|month)\b/g,
        (column) => `NEW.${column}`,
      );
      db.execSync(`
CREATE TRIGGER sync_${entity.table}_insert AFTER INSERT ON ${entity.table}
BEGIN
  UPDATE ${entity.table} SET sync_id=COALESCE(NEW.sync_id,${newId})
  WHERE ${newKey};
  ${upsertQueue(entity, matchKey(entity, "NEW", "r"))}
END;
CREATE TRIGGER sync_${entity.table}_update AFTER UPDATE ON ${entity.table}
WHEN OLD.sync_id IS NEW.sync_id
 AND (SELECT enabled FROM sync_state WHERE id=1)=1
 AND (SELECT suppress FROM sync_state WHERE id=1)=0
BEGIN
  ${upsertQueue(entity, matchKey(entity, "NEW", "r"))}
END;
CREATE TRIGGER sync_${entity.table}_delete AFTER DELETE ON ${entity.table}
WHEN OLD.sync_id IS NOT NULL
 AND (SELECT enabled FROM sync_state WHERE id=1)=1
 AND (SELECT suppress FROM sync_state WHERE id=1)=0
BEGIN
  INSERT INTO sync_queue(entity,record_id,operation,payload,modified_at,writer_id)
  VALUES('${entity.name}',OLD.sync_id,'delete',NULL,${timestamp},
         (SELECT device_id FROM sync_state WHERE id=1))
  ON CONFLICT(entity,record_id) DO UPDATE SET
    operation='delete',payload=NULL,
    modified_at=MAX(sync_queue.modified_at+1,excluded.modified_at),
    writer_id=excluded.writer_id;
END;`);
    }

    db.execSync("PRAGMA user_version=5;");
  });
}

export function activateSync(db: DB, userId: string) {
  db.withTransactionSync(() => {
    const state = db.getFirstSync<{
      owner_id: string | null;
      enabled: number;
    }>("SELECT owner_id,enabled FROM sync_state WHERE id=1");
    if (!state) throw Error("Local sync state is missing.");
    if (state.owner_id && state.owner_id !== userId)
      throw Error("These local records belong to a different account.");
    if (state.enabled) return;
    db.runSync(
      "UPDATE sync_state SET owner_id=?,enabled=1 WHERE id=1",
      userId,
    );
    for (const entity of entities)
      db.execSync(upsertQueue(entity, "1=1"));
  });
}

export const syncEntities = entities;

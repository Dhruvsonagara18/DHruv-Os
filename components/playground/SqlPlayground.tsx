"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, ShieldCheck } from "lucide-react";
import type { Database } from "sql.js";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/States";

const SEED_SQL = `
CREATE TABLE demo_courses (
  course_id INTEGER PRIMARY KEY,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  credits INTEGER NOT NULL
);

CREATE TABLE demo_students (
  student_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  branch TEXT NOT NULL,
  semester INTEGER NOT NULL
);

CREATE TABLE demo_enrollments (
  enrollment_id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,
  grade_points REAL NOT NULL,
  FOREIGN KEY (student_id) REFERENCES demo_students(student_id),
  FOREIGN KEY (course_id) REFERENCES demo_courses(course_id)
);

INSERT INTO demo_courses VALUES
  (1, 'CS201', 'Data Structures & Algorithms', 4),
  (2, 'CS302', 'Database Management Systems', 4),
  (3, 'CS304', 'Operating Systems', 4),
  (4, 'CS310', 'Computer Networks', 3);

INSERT INTO demo_students VALUES
  (101, 'Aarav Mehta', 'CSE', 4),
  (102, 'Diya Shah', 'CSE', 4),
  (103, 'Rohan Verma', 'AI', 4),
  (104, 'Neha Nair', 'CSE', 6);

INSERT INTO demo_enrollments VALUES
  (1, 101, 1, 9.2),
  (2, 101, 2, 8.9),
  (3, 102, 1, 9.6),
  (4, 102, 3, 9.1),
  (5, 103, 2, 8.4),
  (6, 104, 2, 9.4),
  (7, 104, 4, 8.8);
`;

const PRESET_QUERIES = [
  {
    label: "SELECT + WHERE + ORDER BY",
    sql: `SELECT student_id, name, branch, semester\nFROM demo_students\nWHERE branch = 'CSE'\nORDER BY semester DESC, name ASC;`,
  },
  {
    label: "JOIN + GROUP BY",
    sql: `SELECT c.code, c.title, COUNT(e.enrollment_id) AS enrolled, ROUND(AVG(e.grade_points), 2) AS avg_gp\nFROM demo_courses c\nLEFT JOIN demo_enrollments e ON c.course_id = e.course_id\nGROUP BY c.course_id\nORDER BY avg_gp DESC;`,
  },
  {
    label: "INSERT",
    sql: `INSERT INTO demo_students (student_id, name, branch, semester)\nVALUES (105, 'Kabir Joshi', 'CSE', 2);\nSELECT * FROM demo_students ORDER BY student_id;`,
  },
  {
    label: "UPDATE",
    sql: `UPDATE demo_enrollments\nSET grade_points = 9.5\nWHERE student_id = 101 AND course_id = 2;\nSELECT * FROM demo_enrollments WHERE student_id = 101;`,
  },
  {
    label: "DELETE",
    sql: `DELETE FROM demo_enrollments WHERE enrollment_id = 7;\nSELECT COUNT(*) AS remaining_enrollments FROM demo_enrollments;`,
  },
] as const;

interface QueryResultSet {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}

export function SqlPlayground() {
  const dbRef = useRef<Database | null>(null);
  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [sql, setSql] = useState<string>(PRESET_QUERIES[1].sql);
  const [results, setResults] = useState<QueryResultSet[]>([]);
  const [execError, setExecError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Isolated SQLite WASM sandbox initialized with demonstration tables."
  );

  const initSandbox = async () => {
    setExecError(null);
    setInitError(null);
    try {
      const sqlModule = await import("sql.js");
      const initSqlJs = sqlModule.default;
      const SQL = await initSqlJs({
        locateFile: () => "/sql-wasm.wasm",
      });
      if (dbRef.current) {
        dbRef.current.close();
      }
      const db = new SQL.Database();
      db.run(SEED_SQL);
      dbRef.current = db;
      setReady(true);
      const initialRes = db.exec(PRESET_QUERIES[1].sql);
      setResults(initialRes);
      setStatusMessage("Sandbox reset to clean demonstration dataset.");
    } catch {
      setInitError(
        "Unable to initialize browser SQLite WASM engine (/sql-wasm.wasm)."
      );
    }
  };

  useEffect(() => {
    let mounted = true;
    import("sql.js")
      .then((mod) =>
        mod.default({
          locateFile: () => "/sql-wasm.wasm",
        })
      )
      .then((SQL) => {
        if (!mounted) return;
        const db = new SQL.Database();
        db.run(SEED_SQL);
        dbRef.current = db;
        setReady(true);
        setResults(db.exec(PRESET_QUERIES[1].sql));
      })
      .catch(() => {
        if (mounted) {
          setInitError("Unable to load isolated SQLite WASM binary.");
        }
      });

    return () => {
      mounted = false;
      if (dbRef.current) {
        dbRef.current.close();
        dbRef.current = null;
      }
    };
  }, []);

  const executeQuery = (queryToRun = sql) => {
    if (!dbRef.current) return;
    setExecError(null);
    try {
      const out = dbRef.current.exec(queryToRun);
      setResults(out);
      const modified = dbRef.current.getRowsModified();
      setStatusMessage(
        out.length > 0
          ? `Executed cleanly (${out[0].values.length} row(s) returned).`
          : `Statement executed cleanly (${modified} row(s) modified in sandbox).`
      );
    } catch (err) {
      setExecError((err as Error).message);
      setResults([]);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Schema & Presets */}
      <Card className="lg:col-span-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">Demo Sandbox Schema</CardTitle>
            <Badge variant="success" dot>
              Isolated
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-[10px] border border-border bg-surface-elevated/60 p-3 text-xs leading-5 text-muted">
            <p className="flex items-center gap-1.5 font-semibold text-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-success" />
              Zero Production DB Access
            </p>
            <p className="mt-1">
              Runs inside ephemeral in-browser SQLite WebAssembly against clearly marked <code className="font-mono text-foreground">demo_*</code> tables.
            </p>
          </div>

          <div className="space-y-2 font-mono text-[11px]">
            <div className="rounded-lg border border-border bg-surface p-2.5">
              <p className="text-accent">demo_courses</p>
              <p className="text-muted">course_id, code, title, credits</p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-2.5">
              <p className="text-accent">demo_students</p>
              <p className="text-muted">student_id, name, branch, semester</p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-2.5">
              <p className="text-accent">demo_enrollments</p>
              <p className="text-muted">
                enrollment_id, student_id, course_id, grade_points
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              Sample Operations
            </p>
            {PRESET_QUERIES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setSql(preset.sql);
                  executeQuery(preset.sql);
                }}
                className="block w-full rounded-lg border border-border bg-surface-elevated/40 px-3 py-2 text-left font-mono text-[11px] text-foreground transition-colors hover:border-border-strong hover:bg-surface-elevated"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SQL Editor & Results */}
      <Card className="lg:col-span-8">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl">SQL Laboratory</CardTitle>
              <p className="mt-1 text-xs text-muted">{statusMessage}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={initSandbox}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Reset DB
              </Button>
              <Button
                size="sm"
                disabled={!ready}
                onClick={() => executeQuery()}
                leftIcon={<Play className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Run SQL
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-5">
          {initError ? (
            <ErrorState title="SQL Sandbox Error" description={initError} />
          ) : null}

          <div>
            <label
              htmlFor="sql-editor-textarea"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
            >
              Query Editor (SELECT, WHERE, ORDER BY, GROUP BY, JOIN, INSERT, UPDATE, DELETE)
            </label>
            <textarea
              id="sql-editor-textarea"
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              rows={6}
              spellCheck={false}
              className="w-full rounded-[12px] border border-border-strong bg-background/80 p-3.5 font-mono text-xs leading-6 text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          {execError ? (
            <ErrorState title="SQL Syntax / Constraint Error" description={execError} />
          ) : null}

          {results.length > 0 ? (
            <div className="space-y-4">
              {results.map((set, idx) => (
                <div
                  key={idx}
                  className="overflow-x-auto rounded-[12px] border border-border"
                >
                  <table className="w-full border-collapse text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-border bg-surface-elevated">
                        {set.columns.map((col) => (
                          <th
                            key={col}
                            className="px-3.5 py-2.5 font-semibold text-accent"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-surface">
                      {set.values.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-surface-elevated/40">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3.5 py-2 text-foreground">
                              {cell === null ? (
                                <span className="text-muted">NULL</span>
                              ) : (
                                String(cell)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          ) : !execError ? (
            <p className="rounded-[10px] border border-border bg-surface-elevated/40 px-4 py-3 font-mono text-xs text-muted">
              Query executed with zero result rows (or run a SELECT query to inspect updated table state).
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

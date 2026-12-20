import type { Answers } from "../src/lib/startForm.ts"

/** The slice of a D1 binding this module uses. */
export interface InquiryDb {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      first<T>(): Promise<T | null>
      run(): Promise<unknown>
    }
  }
}

/**
 * Stores one inquiry before its email goes out, so a failed send never loses it.
 * Returns the row id, or null when there is no database or the insert fails:
 * the email still goes out either way.
 */
export async function saveInquiry(
  db: InquiryDb | undefined,
  answers: Answers,
  now = new Date(),
): Promise<number | null> {
  if (!db) return null
  try {
    const row = await db
      .prepare(
        "INSERT INTO inquiries (created_at, via, name, email, answers) VALUES (?, ?, ?, ?, ?) RETURNING id",
      )
      .bind(now.toISOString(), answers.via ?? "", answers.name, answers.email, JSON.stringify(answers))
      .first<{ id: number }>()
    return row?.id ?? null
  } catch (error) {
    console.error("inquiries: insert failed", (error as { message?: string })?.message)
    return null
  }
}

/** Records how the email went: `error` null means it was sent. */
export async function markInquiry(
  db: InquiryDb | undefined,
  id: number | null,
  error: string | null,
  now = new Date(),
): Promise<void> {
  if (!db || id === null) return
  try {
    await db
      .prepare("UPDATE inquiries SET sent_at = ?, error = ? WHERE id = ?")
      .bind(error ? null : now.toISOString(), error, id)
      .run()
  } catch (e) {
    console.error("inquiries: update failed", (e as { message?: string })?.message)
  }
}

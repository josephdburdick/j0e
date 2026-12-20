-- One row per /start inquiry, written before the email is sent.
-- sent_at is set when the email goes out; error holds why it didn't.
CREATE TABLE inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  via TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  answers TEXT NOT NULL,
  sent_at TEXT,
  error TEXT
);

CREATE INDEX inquiries_created_at ON inquiries (created_at);

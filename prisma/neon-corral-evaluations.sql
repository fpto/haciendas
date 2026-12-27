BEGIN;
CREATE TABLE IF NOT EXISTS corral_evaluations (
  id SERIAL PRIMARY KEY,
  corral_id INTEGER NOT NULL REFERENCES corrals(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  observed TIMESTAMPTZ(3) NOT NULL,
  received TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reporter TEXT NOT NULL,
  source_key TEXT NOT NULL UNIQUE,
  quantity BOOLEAN, quality BOOLEAN, minerals BOOLEAN, supplement BOOLEAN,
  notes TEXT, lots TEXT,
  method TEXT NOT NULL CHECK(method IN ('foto','compartido','declarado','inconsistente')),
  shared JSONB, warnings TEXT[] NOT NULL DEFAULT '{}'
);
ALTER TABLE corral_evaluations ADD COLUMN IF NOT EXISTS counted_heads INTEGER CHECK (counted_heads >= 0);
CREATE TABLE IF NOT EXISTS corral_evidence (
  id SERIAL PRIMARY KEY, evaluation_id INTEGER NOT NULL REFERENCES corral_evaluations(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  kind TEXT NOT NULL, digest TEXT NOT NULL, captured TEXT, lat DOUBLE PRECISION, lng DOUBLE PRECISION,
  meters DOUBLE PRECISION, accuracy DOUBLE PRECISION, jpeg BYTEA NOT NULL,
  UNIQUE(evaluation_id,digest)
);
CREATE INDEX IF NOT EXISTS corral_evaluations_corral_id_observed_id_idx ON corral_evaluations(corral_id, observed, id);
CREATE INDEX IF NOT EXISTS corral_evidence_digest_idx ON corral_evidence(digest);
GRANT SELECT, INSERT ON corral_evaluations, corral_evidence TO luis_agent;
GRANT USAGE ON SEQUENCE corral_evaluations_id_seq,corral_evidence_id_seq TO luis_agent;
COMMIT;
-- ============================================================
-- ServerManager - Schema PostgreSQL
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role        VARCHAR(20) NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- REFRESH TOKENS
-- ============================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       VARCHAR(512) NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PROXMOX SERVERS
-- ============================================================
CREATE TABLE IF NOT EXISTS proxmox_servers (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prefijo_nas       VARCHAR(50),
  nombre            VARCHAR(150) NOT NULL,
  ip                VARCHAR(45) NOT NULL,
  ubicacion         VARCHAR(150),
  proveedor         VARCHAR(150),
  costo             NUMERIC(10,2) DEFAULT 0,
  costo_ip          NUMERIC(10,2) DEFAULT 0,
  cantidad_ips      INTEGER DEFAULT 0,
  fecha_contrato    DATE,
  notas             TEXT,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- VIRTUAL MACHINES
-- ============================================================
CREATE TABLE IF NOT EXISTS virtual_machines (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proxmox_server_id   UUID NOT NULL REFERENCES proxmox_servers(id) ON DELETE CASCADE,
  vm_id               INTEGER,
  ip                  VARCHAR(45),
  nombre              VARCHAR(150) NOT NULL,
  disco               VARCHAR(50),
  ram                 VARCHAR(50),
  nucleos             VARCHAR(50),
  cuentas_activas     INTEGER DEFAULT 0,
  dominios_apuntados  INTEGER DEFAULT 0,
  cuenta              VARCHAR(200),
  notas               TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- VAULT / CREDENCIALES SEGURAS (cifradas AES-256)
-- ============================================================
CREATE TABLE IF NOT EXISTS credentials (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            VARCHAR(150) NOT NULL,
  username        VARCHAR(150),
  password_enc    TEXT NOT NULL,
  url             VARCHAR(500),
  category        VARCHAR(80) DEFAULT 'general',
  server_id       UUID REFERENCES proxmox_servers(id) ON DELETE SET NULL,
  notas           TEXT,
  created_by      UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_vms_server      ON virtual_machines(proxmox_server_id);
CREATE INDEX IF NOT EXISTS idx_creds_server    ON credentials(server_id);
CREATE INDEX IF NOT EXISTS idx_tokens_user     ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_tokens_token    ON refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_servers_ip      ON proxmox_servers(ip);

-- ============================================================
-- UPDATED_AT trigger
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$ DECLARE t TEXT;
BEGIN
  FOR t IN VALUES ('users'),('proxmox_servers'),('virtual_machines'),('credentials')
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_updated_at ON %I', t);
    EXECUTE format('CREATE TRIGGER trg_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()', t);
  END LOOP;
END $$;

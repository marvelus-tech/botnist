-- MockProd PO automation demo (fictional manufacturer) — run in Supabase SQL editor
-- Creates tables, RLS, storage policies, and seed data for one demo organization.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Fixed demo org (matches seed)
-- org id: 11111111-1111-4111-8111-111111111111

CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  payment_terms TEXT DEFAULT 'Net 30',
  currency TEXT DEFAULT 'USD',
  bill_to_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, code)
);

CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  role TEXT DEFAULT 'buyer',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS parts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  part_number TEXT NOT NULL,
  description TEXT NOT NULL,
  unit TEXT DEFAULT 'EA',
  list_price NUMERIC(12, 2) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  UNIQUE (org_id, part_number)
);

CREATE TYPE po_status AS ENUM (
  'reading',
  'needs_review',
  'approving',
  'writing',
  'done',
  'failed'
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  status po_status NOT NULL DEFAULT 'reading',
  pdf_storage_path TEXT,
  po_number TEXT,
  po_date DATE,
  customer_id UUID REFERENCES customers(id),
  buyer_name TEXT,
  buyer_email TEXT,
  bill_to TEXT,
  ship_to TEXT,
  requested_ship_date DATE,
  subtotal NUMERIC(12, 2),
  tax NUMERIC(12, 2),
  freight NUMERIC(12, 2),
  total NUMERIC(12, 2),
  extracted_json JSONB,
  approved_json JSONB,
  validation_json JSONB,
  email_draft TEXT,
  ai_read_ms INTEGER,
  token_input INTEGER,
  token_output INTEGER,
  folder_storage_path TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  approved_by UUID REFERENCES auth.users(id),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  approved_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS purchase_order_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  line_no INTEGER NOT NULL,
  part_number TEXT NOT NULL,
  description TEXT,
  quantity NUMERIC(12, 3) NOT NULL,
  unit TEXT DEFAULT 'EA',
  unit_price NUMERIC(12, 2) NOT NULL,
  line_total NUMERIC(12, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS sales_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  purchase_order_id UUID UNIQUE REFERENCES purchase_orders(id) ON DELETE SET NULL,
  order_number TEXT NOT NULL,
  customer_id UUID NOT NULL REFERENCES customers(id),
  status TEXT NOT NULL DEFAULT 'Open',
  total NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sales_order_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sales_order_id UUID NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
  part_number TEXT NOT NULL,
  quantity NUMERIC(12, 3) NOT NULL,
  unit_price NUMERIC(12, 2) NOT NULL,
  line_total NUMERIC(12, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS order_log_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  row_json JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS emails_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  purchase_order_id UUID REFERENCES purchase_orders(id) ON DELETE SET NULL,
  to_address TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  resend_id TEXT,
  sent_at TIMESTAMPTZ,
  demo_redirected_to TEXT
);

CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  meta_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pipeline_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  step TEXT NOT NULL,
  status TEXT NOT NULL,
  message TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS org_members (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  PRIMARY KEY (user_id, org_id)
);

-- Helpers for RLS
CREATE OR REPLACE FUNCTION public.user_org_ids()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT org_id FROM org_members WHERE user_id = auth.uid();
$$;

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_order_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_log_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE pipeline_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;

-- organizations: members can read their org
CREATE POLICY org_select ON organizations FOR SELECT
  USING (id IN (SELECT public.user_org_ids()));

-- org_members
CREATE POLICY org_members_select ON org_members FOR SELECT
  USING (user_id = auth.uid() OR org_id IN (SELECT public.user_org_ids()));

-- Generic org-scoped tables
CREATE POLICY customers_all ON customers FOR ALL
  USING (org_id IN (SELECT public.user_org_ids()))
  WITH CHECK (org_id IN (SELECT public.user_org_ids()));

CREATE POLICY contacts_all ON contacts FOR ALL
  USING (customer_id IN (SELECT id FROM customers WHERE org_id IN (SELECT public.user_org_ids())))
  WITH CHECK (customer_id IN (SELECT id FROM customers WHERE org_id IN (SELECT public.user_org_ids())));

CREATE POLICY parts_all ON parts FOR ALL
  USING (org_id IN (SELECT public.user_org_ids()))
  WITH CHECK (org_id IN (SELECT public.user_org_ids()));

CREATE POLICY po_all ON purchase_orders FOR ALL
  USING (org_id IN (SELECT public.user_org_ids()))
  WITH CHECK (org_id IN (SELECT public.user_org_ids()));

CREATE POLICY po_lines_all ON purchase_order_lines FOR ALL
  USING (purchase_order_id IN (SELECT id FROM purchase_orders WHERE org_id IN (SELECT public.user_org_ids())))
  WITH CHECK (purchase_order_id IN (SELECT id FROM purchase_orders WHERE org_id IN (SELECT public.user_org_ids())));

CREATE POLICY so_all ON sales_orders FOR ALL
  USING (org_id IN (SELECT public.user_org_ids()))
  WITH CHECK (org_id IN (SELECT public.user_org_ids()));

CREATE POLICY so_lines_all ON sales_order_lines FOR ALL
  USING (sales_order_id IN (SELECT id FROM sales_orders WHERE org_id IN (SELECT public.user_org_ids())))
  WITH CHECK (sales_order_id IN (SELECT id FROM sales_orders WHERE org_id IN (SELECT public.user_org_ids())));

CREATE POLICY order_log_all ON order_log_entries FOR ALL
  USING (org_id IN (SELECT public.user_org_ids()))
  WITH CHECK (org_id IN (SELECT public.user_org_ids()));

CREATE POLICY outbox_all ON emails_outbox FOR ALL
  USING (org_id IN (SELECT public.user_org_ids()))
  WITH CHECK (org_id IN (SELECT public.user_org_ids()));

CREATE POLICY activity_all ON activity_log FOR ALL
  USING (org_id IN (SELECT public.user_org_ids()))
  WITH CHECK (org_id IN (SELECT public.user_org_ids()));

CREATE POLICY pipeline_all ON pipeline_runs FOR ALL
  USING (purchase_order_id IN (SELECT id FROM purchase_orders WHERE org_id IN (SELECT public.user_org_ids())))
  WITH CHECK (purchase_order_id IN (SELECT id FROM purchase_orders WHERE org_id IN (SELECT public.user_org_ids())));

-- Storage bucket (create in dashboard or via API): po-pdfs, customer-folders
-- Policies (run after bucket exists):
-- INSERT/SELECT/UPDATE for authenticated users in org — simplified demo policy:

-- CREATE POLICY "PO PDFs read" ON storage.objects FOR SELECT TO authenticated
--   USING (bucket_id = 'po-pdfs');
-- CREATE POLICY "PO PDFs write" ON storage.objects FOR INSERT TO authenticated
--   WITH CHECK (bucket_id = 'po-pdfs');
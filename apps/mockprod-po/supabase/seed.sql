-- Seed MockProd demo org, customers, parts (run after schema.sql)
-- Link your Supabase auth user: see README "First login"

INSERT INTO organizations (id, name)
VALUES ('11111111-1111-4111-8111-111111111111', 'MockProd')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- 20 customers (abbreviated names; includes Test Company B)
INSERT INTO customers (org_id, name, code, payment_terms, bill_to_json) VALUES
('11111111-1111-4111-8111-111111111111', 'Test Company B', 'TCB', 'Net 30', '{"line1":"100 Demo Way","city":"Cleveland","state":"OH","postal":"44101"}'),
('11111111-1111-4111-8111-111111111111', 'Midwest Fabrication LLC', 'MWF', 'Net 30', '{"line1":"2200 Steel Rd","city":"Gary","state":"IN","postal":"46402"}'),
('11111111-1111-4111-8111-111111111111', 'Harbor Logistics Inc', 'HLI', 'Net 45', '{"line1":"88 Dock St","city":"Baltimore","state":"MD","postal":"21202"}'),
('11111111-1111-4111-8111-111111111111', 'Summit Retail Group', 'SRG', 'Net 30', '{"line1":"500 Mall Dr","city":"Columbus","state":"OH","postal":"43215"}'),
('11111111-1111-4111-8111-111111111111', 'Prairie Ag Co-op', 'PAC', 'Net 30', '{"line1":"12 Grain Ave","city":"Des Moines","state":"IA","postal":"50309"}'),
('11111111-1111-4111-8111-111111111111', 'Northern Tool & Supply', 'NTS', 'Net 30', '{"line1":"77 Industrial Pkwy","city":"Milwaukee","state":"WI","postal":"53202"}'),
('11111111-1111-4111-8111-111111111111', 'BlueLine Automotive', 'BLA', 'Net 45', '{"line1":"900 Assembly Ln","city":"Detroit","state":"MI","postal":"48201"}'),
('11111111-1111-4111-8111-111111111111', 'Cascade Foods', 'CFD', 'Net 30', '{"line1":"40 Cold Chain Rd","city":"Portland","state":"OR","postal":"97201"}'),
('11111111-1111-4111-8111-111111111111', 'Vertex Pharma', 'VPH', 'Net 60', '{"line1":"1 Research Cir","city":"Raleigh","state":"NC","postal":"27601"}'),
('11111111-1111-4111-8111-111111111111', 'Ironclad Manufacturing', 'ICM', 'Net 30', '{"line1":"300 Forge Blvd","city":"Pittsburgh","state":"PA","postal":"15222"}'),
('11111111-1111-4111-8111-111111111111', 'Sunbelt Warehousing', 'SBW', 'Net 30', '{"line1":"15 Pallet Ct","city":"Atlanta","state":"GA","postal":"30303"}'),
('11111111-1111-4111-8111-111111111111', 'Great Lakes University', 'GLU', 'Net 30', '{"line1":"Campus Store","city":"Ann Arbor","state":"MI","postal":"48104"}'),
('11111111-1111-4111-8111-111111111111', 'Metro Hospital Supply', 'MHS', 'Net 45', '{"line1":"600 Medical Dr","city":"Chicago","state":"IL","postal":"60601"}'),
('11111111-1111-4111-8111-111111111111', 'Red River Energy', 'RRE', 'Net 30', '{"line1":"44 Pipeline Rd","city":"Houston","state":"TX","postal":"77002"}'),
('11111111-1111-4111-8111-111111111111', 'Pacific Paper Co', 'PPC', 'Net 30', '{"line1":"12 Mill St","city":"Seattle","state":"WA","postal":"98101"}'),
('11111111-1111-4111-8111-111111111111', 'Alpine Outfitters', 'AOT', 'Net 30', '{"line1":"9 Trailhead Way","city":"Denver","state":"CO","postal":"80202"}'),
('11111111-1111-4111-8111-111111111111', 'Coastal Marine', 'CME', 'Net 45', '{"line1":"3 Pier Ln","city":"Norfolk","state":"VA","postal":"23510"}'),
('11111111-1111-4111-8111-111111111111', 'Sterling Office Interiors', 'SOI', 'Net 30', '{"line1":"250 Design Ave","city":"Minneapolis","state":"MN","postal":"55401"}'),
('11111111-1111-4111-8111-111111111111', 'Frontier Mining', 'FRM', 'Net 60', '{"line1":"800 Pit Rd","city":"Salt Lake City","state":"UT","postal":"84101"}'),
('11111111-1111-4111-8111-111111111111', 'Evergreen Schools', 'EVS', 'Net 30', '{"line1":"District HQ","city":"Eugene","state":"OR","postal":"97401"}')
ON CONFLICT DO NOTHING;

INSERT INTO contacts (customer_id, name, email, role)
SELECT c.id, 'Dana Reeves', 'dana@testcompanyb.example', 'buyer'
FROM customers c WHERE c.code = 'TCB' LIMIT 1
ON CONFLICT DO NOTHING;

-- 60 parts — steel carts, shelving, workbenches
INSERT INTO parts (org_id, part_number, description, unit, list_price)
SELECT '11111111-1111-4111-8111-111111111111',
  'OC-CART-' || lpad(n::text, 2, '0'),
  'Heavy-duty steel cart model ' || n,
  'EA',
  450.00 + (n * 12.5)
FROM generate_series(1, 20) AS n
ON CONFLICT DO NOTHING;

INSERT INTO parts (org_id, part_number, description, unit, list_price)
SELECT '11111111-1111-4111-8111-111111111111',
  'OC-SHELF-' || lpad(n::text, 2, '0'),
  'Boltless shelving unit ' || n || '"',
  'EA',
  280.00 + (n * 8.0)
FROM generate_series(48, 72, 2) AS n
ON CONFLICT DO NOTHING;

INSERT INTO parts (org_id, part_number, description, unit, list_price)
SELECT '11111111-1111-4111-8111-111111111111',
  'OC-BENCH-' || lpad(n::text, 2, '0'),
  'Industrial workbench ' || n,
  'EA',
  620.00 + (n * 15.0)
FROM generate_series(1, 20) AS n
ON CONFLICT DO NOTHING;
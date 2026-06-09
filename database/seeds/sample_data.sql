-- DocStream: sample transactions

INSERT INTO transactions (customer_name, amount, transaction_date, description, status) VALUES
  ('John Doe',       100.00, '2026-01-05', 'Consulting fee',      'completed'),
  ('Mary Wanjiku',   250.00, '2026-01-12', 'Design work',         'completed'),
  ('Alex Ochieng',   500.00, '2026-01-20', 'Dev contract',        'completed'),
  ('Grace Kamau',    750.00, '2026-01-22', 'Content writing',     'completed'),
  ('Brian Mutua',    320.00, '2026-01-25', 'SEO audit',           'completed'),
  ('Lilian Achieng', 180.00, '2026-01-28', 'Social media mgmt',   'completed'),
  ('Peter Njoroge',  940.00, '2026-01-30', 'Backend development', 'completed');

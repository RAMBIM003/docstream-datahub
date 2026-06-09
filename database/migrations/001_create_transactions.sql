-- DocStream: initial schema

CREATE TABLE IF NOT EXISTS transactions (
    id            SERIAL PRIMARY KEY,
    customer_name VARCHAR(100)    NOT NULL,
    amount        DECIMAL(10, 2)  NOT NULL,
    transaction_date DATE         NOT NULL,
    description   TEXT,
    status        VARCHAR(20)     DEFAULT 'completed',
    created_at    TIMESTAMP       DEFAULT NOW()
);

CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_customer ON transactions(customer_name);

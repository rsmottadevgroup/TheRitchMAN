-- THE RITCHMAN — Atomic balance updates + Recurring transactions support

-- ============================================================
-- Atomic balance adjustment (RPC)
-- ============================================================
CREATE OR REPLACE FUNCTION public.adjust_account_balance(
  p_account_id UUID,
  p_delta NUMERIC
)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_new_balance NUMERIC;
BEGIN
  -- Ensure the account belongs to the calling user
  SELECT user_id INTO v_user_id
  FROM public.accounts
  WHERE id = p_account_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Account not found';
  END IF;

  IF v_user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  UPDATE public.accounts
  SET current_balance = current_balance + p_delta
  WHERE id = p_account_id
  RETURNING current_balance INTO v_new_balance;

  RETURN v_new_balance;
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.adjust_account_balance(UUID, NUMERIC) TO authenticated;

-- ============================================================
-- RECURRING TRANSACTIONS table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.recurring_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  description TEXT,
  amount NUMERIC(18, 4) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'BRL' CHECK (currency IN ('BRL', 'USD', 'EUR', 'GBP', 'CHF')),
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
  next_execution_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recurring_user_id ON public.recurring_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_recurring_next_date ON public.recurring_transactions(user_id, next_execution_date)
  WHERE is_active = TRUE;

ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own recurring transactions"
  ON public.recurring_transactions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- Helper: create transaction + adjust balance in one call (optional convenience)
-- ============================================================
CREATE OR REPLACE FUNCTION public.create_transaction_with_balance(
  p_account_id UUID,
  p_category_id UUID,
  p_type TEXT,
  p_amount NUMERIC,
  p_currency TEXT,
  p_description TEXT DEFAULT NULL,
  p_transaction_date DATE DEFAULT CURRENT_DATE,
  p_notes TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_tx_id UUID;
  v_delta NUMERIC;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;

  -- Verify account ownership
  IF NOT EXISTS (
    SELECT 1 FROM public.accounts WHERE id = p_account_id AND user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Account not found or not authorized';
  END IF;

  INSERT INTO public.transactions (
    user_id, account_id, category_id, type, amount, currency,
    description, transaction_date, status, is_recurring, notes
  ) VALUES (
    v_user_id, p_account_id, p_category_id, p_type, p_amount, p_currency,
    p_description, p_transaction_date, 'completed', FALSE, p_notes
  )
  RETURNING id INTO v_tx_id;

  v_delta := CASE WHEN p_type = 'income' THEN p_amount ELSE -p_amount END;

  UPDATE public.accounts
  SET current_balance = current_balance + v_delta
  WHERE id = p_account_id;

  RETURN v_tx_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_transaction_with_balance TO authenticated;

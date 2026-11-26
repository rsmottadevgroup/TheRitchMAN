export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Currency = 'BRL' | 'USD' | 'EUR' | 'GBP' | 'CHF'

export type AccountType =
  | 'checking'
  | 'savings'
  | 'investment'
  | 'cash'
  | 'international'
  | 'other'

export type TransactionType = 'income' | 'expense' | 'transfer'

export type AssetType =
  | 'real_estate'
  | 'vehicle'
  | 'motorcycle'
  | 'boat'
  | 'aircraft'
  | 'jewelry'
  | 'watch'
  | 'art'
  | 'land'
  | 'company_share'
  | 'other'

export type InvestmentAssetType =
  | 'stock'
  | 'fii'
  | 'etf'
  | 'cdb'
  | 'lci'
  | 'lca'
  | 'treasury'
  | 'fund'
  | 'crypto'
  | 'international'
  | 'other'

export interface Profile {
  id: string
  user_id: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
  phone: string | null
  preferred_currency: Currency
  country: string | null
  created_at: string
  updated_at: string
}

export interface Account {
  id: string
  user_id: string
  name: string
  institution: string | null
  account_type: AccountType
  currency: Currency
  initial_balance: number
  current_balance: number
  color: string | null
  is_active: boolean
  created_at: string
}

export interface Category {
  id: string
  user_id: string
  name: string
  type: 'income' | 'expense'
  icon: string | null
  color: string | null
  is_default: boolean
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  account_id: string
  category_id: string | null
  type: TransactionType
  amount: number
  currency: Currency
  description: string | null
  transaction_date: string
  payment_method: string | null
  status: 'pending' | 'completed' | 'cancelled'
  is_recurring: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Investment {
  id: string
  user_id: string
  account_id: string | null
  name: string
  asset_type: InvestmentAssetType
  institution: string | null
  ticker: string | null
  quantity: number
  average_purchase_price: number
  current_unit_price: number
  currency: Currency
  purchase_date: string | null
  maturity_date: string | null
  notes: string | null
  created_at: string
}

export interface Asset {
  id: string
  user_id: string
  name: string
  asset_type: AssetType
  description: string | null
  acquisition_value: number
  current_market_value: number
  currency: Currency
  acquisition_date: string | null
  location: string | null
  image_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Liability {
  id: string
  user_id: string
  name: string
  liability_type: string
  original_amount: number
  outstanding_balance: number
  interest_rate: number | null
  installment_value: number | null
  installments_remaining: number | null
  due_date: string | null
  currency: Currency
  created_at: string
}

export interface Goal {
  id: string
  user_id: string
  name: string
  target_amount: number
  current_amount: number
  deadline: string | null
  category: string | null
  status: 'active' | 'completed' | 'cancelled'
  created_at: string
}

export interface NetWorthSnapshot {
  id: string
  user_id: string
  snapshot_date: string
  total_assets: number
  total_liabilities: number
  net_worth: number
  currency: Currency
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Profile>
      }
      accounts: {
        Row: Account
        Insert: Omit<Account, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Account>
      }
      categories: {
        Row: Category
        Insert: Omit<Category, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Category>
      }
      transactions: {
        Row: Transaction
        Insert: Omit<Transaction, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Transaction>
      }
      investments: {
        Row: Investment
        Insert: Omit<Investment, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Investment>
      }
      assets: {
        Row: Asset
        Insert: Omit<Asset, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Asset>
      }
      liabilities: {
        Row: Liability
        Insert: Omit<Liability, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Liability>
      }
      goals: {
        Row: Goal
        Insert: Omit<Goal, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Goal>
      }
      net_worth_snapshots: {
        Row: NetWorthSnapshot
        Insert: Omit<NetWorthSnapshot, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<NetWorthSnapshot>
      }
    }
  }
}

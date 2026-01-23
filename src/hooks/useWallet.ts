import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Wallet {
  id: string;
  user_id: string;
  balance_cents: number;
  currency: string;
  crypto_balance: Record<string, number>;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  type: 'deposit' | 'withdrawal' | 'purchase' | 'refund' | 'transfer';
  amount_cents: number;
  currency: string;
  crypto_type?: string;
  crypto_amount?: number;
  description?: string;
  reference_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  created_at: string;
}

export function useWallet() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      let { data: walletData, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code === 'PGRST116') {
        // Create wallet if doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from('wallets')
          .insert({ user_id: user.id })
          .select()
          .single();

        if (createError) throw createError;
        walletData = newWallet;
      } else if (error) {
        throw error;
      }

      setWallet(walletData as Wallet);

      // Fetch transactions
      const { data: txData } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('wallet_id', walletData?.id)
        .order('created_at', { ascending: false });

      setTransactions((txData || []) as WalletTransaction[]);
    } catch (error) {
      console.error('Error fetching wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  const deposit = async (amountCents: number, currency: string = 'USD') => {
    if (!wallet) return { success: false, error: 'No wallet found' };

    try {
      // Create transaction
      const { error: txError } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: wallet.id,
          type: 'deposit',
          amount_cents: amountCents,
          currency,
          status: 'completed',
          description: `Deposit of ${(amountCents / 100).toFixed(2)} ${currency}`
        });

      if (txError) throw txError;

      // Update wallet balance
      const { error: updateError } = await supabase
        .from('wallets')
        .update({ balance_cents: wallet.balance_cents + amountCents })
        .eq('id', wallet.id);

      if (updateError) throw updateError;

      await fetchWallet();
      toast({ title: 'Deposit successful', description: `Added ${(amountCents / 100).toFixed(2)} ${currency}` });
      return { success: true };
    } catch (error) {
      toast({ title: 'Deposit failed', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const depositCrypto = async (cryptoType: string, amount: number) => {
    if (!wallet) return { success: false, error: 'No wallet found' };

    try {
      const newCryptoBalance = { ...wallet.crypto_balance as Record<string, number> };
      newCryptoBalance[cryptoType] = (newCryptoBalance[cryptoType] || 0) + amount;

      const { error: txError } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: wallet.id,
          type: 'deposit',
          amount_cents: 0,
          crypto_type: cryptoType,
          crypto_amount: amount,
          status: 'completed',
          description: `Crypto deposit of ${amount} ${cryptoType}`
        });

      if (txError) throw txError;

      const { error: updateError } = await supabase
        .from('wallets')
        .update({ crypto_balance: newCryptoBalance })
        .eq('id', wallet.id);

      if (updateError) throw updateError;

      await fetchWallet();
      toast({ title: 'Crypto deposit successful', description: `Added ${amount} ${cryptoType}` });
      return { success: true };
    } catch (error) {
      toast({ title: 'Crypto deposit failed', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const purchase = async (amountCents: number, description: string, referenceId?: string) => {
    if (!wallet) return { success: false, error: 'No wallet found' };
    if (wallet.balance_cents < amountCents) {
      toast({ title: 'Insufficient funds', variant: 'destructive' });
      return { success: false, error: 'Insufficient funds' };
    }

    try {
      const { error: txError } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: wallet.id,
          type: 'purchase',
          amount_cents: -amountCents,
          status: 'completed',
          description,
          reference_id: referenceId
        });

      if (txError) throw txError;

      const { error: updateError } = await supabase
        .from('wallets')
        .update({ balance_cents: wallet.balance_cents - amountCents })
        .eq('id', wallet.id);

      if (updateError) throw updateError;

      await fetchWallet();
      return { success: true };
    } catch (error) {
      toast({ title: 'Purchase failed', variant: 'destructive' });
      return { success: false, error };
    }
  };

  return {
    wallet,
    transactions,
    loading,
    deposit,
    depositCrypto,
    purchase,
    refetch: fetchWallet
  };
}

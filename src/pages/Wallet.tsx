import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet as WalletIcon, Plus, ArrowUpRight, ArrowDownLeft, Bitcoin, DollarSign, CreditCard, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWallet } from '@/hooks/useWallet';
import { NavLink } from '@/components/NavLink';

const CRYPTO_OPTIONS = [
  { value: 'BTC', label: 'Bitcoin', icon: '₿' },
  { value: 'ETH', label: 'Ethereum', icon: 'Ξ' },
  { value: 'USDC', label: 'USD Coin', icon: '$' },
];

export default function Wallet() {
  const { wallet, transactions, loading, deposit, depositCrypto } = useWallet();
  const [depositAmount, setDepositAmount] = useState('');
  const [cryptoType, setCryptoType] = useState('BTC');
  const [cryptoAmount, setCryptoAmount] = useState('');
  const [isDepositing, setIsDepositing] = useState(false);

  const handleFiatDeposit = async () => {
    const cents = Math.round(parseFloat(depositAmount) * 100);
    if (cents <= 0) return;
    
    setIsDepositing(true);
    await deposit(cents);
    setDepositAmount('');
    setIsDepositing(false);
  };

  const handleCryptoDeposit = async () => {
    const amount = parseFloat(cryptoAmount);
    if (amount <= 0) return;
    
    setIsDepositing(true);
    await depositCrypto(cryptoType, amount);
    setCryptoAmount('');
    setIsDepositing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading wallet...</div>
      </div>
    );
  }

  const cryptoBalances = wallet?.crypto_balance as Record<string, number> || {};

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <NavLink to="/" className="font-display text-xl font-medium text-foreground">
            ACC
          </NavLink>
          <nav className="flex items-center gap-4">
            <NavLink to="/store">Store</NavLink>
            <NavLink to="/dashboard/fan">Dashboard</NavLink>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Balance Cards */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Fiat Balance */}
            <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium opacity-90">USD Balance</CardTitle>
                <DollarSign className="h-5 w-5 opacity-70" />
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-display font-bold">
                  ${((wallet?.balance_cents || 0) / 100).toFixed(2)}
                </div>
                <p className="text-sm opacity-70 mt-1">Available for purchases</p>
              </CardContent>
            </Card>

            {/* Crypto Balance */}
            <Card className="bg-gradient-to-br from-accent to-accent/80">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">Crypto Holdings</CardTitle>
                <Bitcoin className="h-5 w-5 opacity-70" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(cryptoBalances).length > 0 ? (
                    Object.entries(cryptoBalances).map(([crypto, amount]) => (
                      <div key={crypto} className="flex justify-between items-center">
                        <span className="font-medium">{crypto}</span>
                        <span>{(amount as number).toFixed(6)}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm opacity-70">No crypto holdings yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Deposit Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add Funds
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="fiat">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="fiat" className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    USD
                  </TabsTrigger>
                  <TabsTrigger value="crypto" className="flex items-center gap-2">
                    <Bitcoin className="h-4 w-4" />
                    Crypto
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="fiat" className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="fiat-amount">Amount (USD)</Label>
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        id="fiat-amount"
                        type="number"
                        placeholder="0.00"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        className="pl-8"
                        min="0"
                        step="0.01"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {[10, 25, 50, 100].map((amount) => (
                      <Button
                        key={amount}
                        variant="outline"
                        size="sm"
                        onClick={() => setDepositAmount(amount.toString())}
                      >
                        ${amount}
                      </Button>
                    ))}
                  </div>
                  <Button
                    onClick={handleFiatDeposit}
                    disabled={isDepositing || !depositAmount}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    {isDepositing ? 'Processing...' : 'Deposit USD'}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Demo mode: Deposits are simulated
                  </p>
                </TabsContent>

                <TabsContent value="crypto" className="space-y-4 mt-4">
                  <div>
                    <Label>Cryptocurrency</Label>
                    <Select value={cryptoType} onValueChange={setCryptoType}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CRYPTO_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <span className="flex items-center gap-2">
                              <span className="font-mono">{option.icon}</span>
                              {option.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="crypto-amount">Amount</Label>
                    <Input
                      id="crypto-amount"
                      type="number"
                      placeholder="0.000000"
                      value={cryptoAmount}
                      onChange={(e) => setCryptoAmount(e.target.value)}
                      className="mt-1"
                      min="0"
                      step="0.000001"
                    />
                  </div>
                  <Button
                    onClick={handleCryptoDeposit}
                    disabled={isDepositing || !cryptoAmount}
                    className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                  >
                    {isDepositing ? 'Processing...' : `Deposit ${cryptoType}`}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Demo mode: Crypto deposits are simulated
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Transaction History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Transaction History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length > 0 ? (
                <div className="space-y-3">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          tx.type === 'deposit' ? 'bg-green-500/20 text-green-600' :
                          tx.type === 'purchase' ? 'bg-red-500/20 text-red-600' :
                          'bg-muted'
                        }`}>
                          {tx.type === 'deposit' ? (
                            <ArrowDownLeft className="h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{tx.type}</p>
                          <p className="text-sm text-muted-foreground">{tx.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        {tx.crypto_type ? (
                          <p className="font-medium">
                            {tx.crypto_amount} {tx.crypto_type}
                          </p>
                        ) : (
                          <p className={`font-medium ${tx.amount_cents > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {tx.amount_cents > 0 ? '+' : ''}${(tx.amount_cents / 100).toFixed(2)}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(tx.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No transactions yet
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}

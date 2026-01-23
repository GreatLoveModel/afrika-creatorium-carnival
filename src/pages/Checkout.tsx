import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { useWearableStore } from '@/hooks/useWearableStore';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Loader2, Trash2, Plus, Minus, ShoppingCart, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Checkout() {
  const { user } = useAuth();
  const { cartItems, getCartTotal, updateCartQuantity, removeFromCart, createOrder } = useWearableStore();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<'cart' | 'shipping' | 'confirmation'>('cart');
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
  });

  const cartTotal = getCartTotal();

  const handleSubmitOrder = async () => {
    setIsProcessing(true);
    const { error } = await createOrder(shippingAddress);
    
    if (!error) {
      setStep('confirmation');
    }
    setIsProcessing(false);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-50 glass border-b border-border/50">
          <div className="container flex items-center justify-between h-16 px-4">
            <Link to="/store" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Store</span>
            </Link>
            <ACCLogo size="sm" variant="dark" />
            <div className="w-16" />
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="font-display text-2xl text-foreground mb-4">Sign in to checkout</h1>
            <p className="text-muted-foreground mb-6">Please sign in to complete your order.</p>
            <Button variant="hero" asChild>
              <Link to="/auth/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'confirmation') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-50 glass border-b border-border/50">
          <div className="container flex items-center justify-center h-16 px-4">
            <ACCLogo size="sm" variant="dark" />
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
          >
            <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-white" />
            </div>
            <h1 className="font-display text-3xl text-foreground mb-4">Order Confirmed!</h1>
            <p className="text-muted-foreground mb-8">
              Thank you for your order. Your Connect™ Wearable will be shipped soon.
              We'll send you tracking information via email.
            </p>
            <Button variant="hero" asChild>
              <Link to="/dashboard/fan">Go to Dashboard</Link>
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <Link to="/store" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Store</span>
          </Link>
          <ACCLogo size="sm" variant="dark" />
          <div className="w-16" />
        </div>
      </header>

      {/* Progress Steps */}
      <div className="border-b border-border">
        <div className="container max-w-3xl mx-auto px-6 py-4">
          <div className="flex justify-center gap-8">
            {['Cart', 'Shipping', 'Confirmation'].map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
                    (step === 'cart' && i === 0) || (step === 'shipping' && i <= 1)
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {i + 1}
                </div>
                <span className="text-sm text-muted-foreground hidden sm:inline">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container max-w-3xl mx-auto px-6 py-8">
        {step === 'cart' && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="font-display text-2xl text-foreground mb-6">Your Cart</h1>

            {cartItems.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-6">Your cart is empty</p>
                <Button variant="outline" asChild>
                  <Link to="/store">Continue Shopping</Link>
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-8">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border"
                    >
                      <div className="flex-1">
                        <h3 className="font-display text-lg text-foreground">
                          {item.product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          ${(item.product.price_cents / 100).toFixed(0)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>

                      <p className="font-semibold text-foreground w-20 text-right">
                        ${((item.product.price_cents * item.quantity) / 100).toFixed(0)}
                      </p>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-lg text-muted-foreground">Total</span>
                    <span className="text-2xl font-bold text-foreground">
                      ${(cartTotal / 100).toFixed(2)}
                    </span>
                  </div>

                  <Button
                    variant="hero"
                    size="lg"
                    className="w-full"
                    onClick={() => setStep('shipping')}
                  >
                    Continue to Shipping
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        )}

        {step === 'shipping' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="font-display text-2xl text-foreground mb-6">Shipping Address</h1>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitOrder();
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={shippingAddress.name}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="street">Street Address</Label>
                <Input
                  id="street"
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State / Province</Label>
                  <Input
                    id="state"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={shippingAddress.country}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postal_code">Postal Code</Label>
                  <Input
                    id="postal_code"
                    value={shippingAddress.postal_code}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postal_code: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="border-t border-border pt-6 mt-6">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-muted-foreground">Order Total</span>
                  <span className="text-xl font-bold text-foreground">
                    ${(cartTotal / 100).toFixed(2)}
                  </span>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep('cart')}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="golden"
                    size="lg"
                    className="flex-1"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Place Order'
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { useWearableStore, WearableProduct } from '@/hooks/useWearableStore';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, ShoppingCart, Check, Loader2, Watch, Heart, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import heroImage from '@/assets/hero-3.jpg';

function ProductCard({ 
  product, 
  isRecommended, 
  onAddToCart 
}: { 
  product: WearableProduct; 
  isRecommended: boolean;
  onAddToCart: () => void;
}) {
  const priceFormatted = `$${(product.price_cents / 100).toFixed(0)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn(
        'relative rounded-2xl p-6 border transition-all',
        isRecommended
          ? 'border-accent bg-accent/5 shadow-lg scale-105'
          : 'border-border bg-card hover:border-accent/50'
      )}
    >
      {isRecommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs font-semibold px-3 py-1 rounded-full">
          Most Popular
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <Watch className="w-5 h-5 text-accent" />
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{product.tier}</span>
      </div>

      <h3 className="font-display text-xl text-foreground mb-2">{product.name}</h3>
      
      <div className="flex items-baseline gap-1 mb-4">
        <span className="text-3xl font-bold text-foreground">{priceFormatted}</span>
      </div>

      <p className="text-sm text-muted-foreground mb-6">{product.description}</p>

      <ul className="space-y-2 mb-6">
        {product.features.map((feature, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="w-4 h-4 text-accent flex-shrink-0" />
            {feature}
          </li>
        ))}
      </ul>

      <Button
        variant={isRecommended ? 'hero' : 'outline'}
        className="w-full"
        onClick={onAddToCart}
      >
        <ShoppingCart className="w-4 h-4" />
        Add to Cart
      </Button>
    </motion.div>
  );
}

export default function WearableStore() {
  const { products, loading, addToCart, cartItems, getCartTotal } = useWearableStore();
  const { user } = useAuth();
  const [showCart, setShowCart] = useState(false);

  const cartTotal = getCartTotal();
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <Link to="/connect-wearable" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
          <ACCLogo size="sm" variant="dark" />
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setShowCart(!showCart)}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-accent-foreground text-xs font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-16 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src={heroImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background" />
        </div>

        <div className="container max-w-4xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Watch className="w-5 h-5 text-accent" />
              <span className="text-accent font-semibold text-sm uppercase tracking-wider">Connect™ Store</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4">
              Choose Your <span className="text-accent italic">Connection</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Three tiers, one purpose: keeping you connected to what matters most.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12 px-6">
        <div className="container max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isRecommended={product.tier === 'core'}
                onAddToCart={() => addToCart(product)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-12 px-6 bg-secondary/30">
        <div className="container max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, label: 'Secure Payment' },
              { icon: Heart, label: 'Free Pairing' },
              { icon: Watch, label: '2 Year Warranty' },
              { icon: Check, label: '30 Day Returns' },
            ].map((badge, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <badge.icon className="w-6 h-6 text-accent mb-2" />
                <span className="text-sm text-muted-foreground">{badge.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy Banner */}
      <section className="py-12 px-6 bg-primary">
        <div className="container max-w-3xl mx-auto text-center">
          <Shield className="w-10 h-10 text-accent mx-auto mb-4" />
          <h3 className="font-display text-xl text-primary-foreground mb-2">
            Your Data is Yours
          </h3>
          <p className="text-primary-foreground/80 text-sm">
            All wellness and location data is opt-in, encrypted, and never sold.
            GDPR & POPIA compliant.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="container max-w-2xl mx-auto text-center">
          <h2 className="font-display text-2xl text-foreground mb-6">
            Ready to connect?
          </h2>
          {cartCount > 0 ? (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                {cartCount} item{cartCount > 1 ? 's' : ''} in cart • ${(cartTotal / 100).toFixed(2)}
              </p>
              <Button variant="golden" size="lg" asChild>
                <Link to="/checkout">Proceed to Checkout</Link>
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground">
              Add a wearable to your cart to continue
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

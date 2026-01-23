import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

export interface WearableProduct {
  id: string;
  name: string;
  tier: 'lite' | 'core' | 'pro';
  price_cents: number;
  description: string | null;
  features: string[];
  image_url: string | null;
  is_available: boolean;
  stock_count: number;
}

export interface Order {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  total_cents: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  shipping_address: {
    name: string;
    street: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  } | null;
  created_at: string;
  product?: WearableProduct;
}

export function useWearableStore() {
  const [products, setProducts] = useState<WearableProduct[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState<{ product: WearableProduct; quantity: number }[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch products
  const fetchProducts = useCallback(async () => {
    const { data, error } = await supabase
      .from('wearable_products')
      .select('*')
      .eq('is_available', true)
      .order('price_cents', { ascending: true });

    if (error) {
      console.error('Error fetching products:', error);
      return;
    }

    setProducts(
      (data || []).map((p) => ({
        ...p,
        tier: p.tier as 'lite' | 'core' | 'pro',
        features: Array.isArray(p.features) ? (p.features as string[]) : [],
      }))
    );
    setLoading(false);
  }, []);

  // Fetch user orders
  const fetchOrders = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
      return;
    }

    // Fetch products for orders
    const ordersWithProducts: Order[] = [];
    for (const order of data || []) {
      const product = products.find((p) => p.id === order.product_id);
      ordersWithProducts.push({
        ...order,
        status: order.status as Order['status'],
        shipping_address: order.shipping_address as Order['shipping_address'],
        product,
      });
    }

    setOrders(ordersWithProducts);
  }, [user, products]);

  // Add to cart
  const addToCart = useCallback((product: WearableProduct, quantity: number = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });

    toast({
      title: 'Added to cart',
      description: `${product.name} has been added to your cart.`,
    });
  }, [toast]);

  // Remove from cart
  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  // Update cart quantity
  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  // Get cart total
  const getCartTotal = useCallback(() => {
    return cartItems.reduce(
      (total, item) => total + item.product.price_cents * item.quantity,
      0
    );
  }, [cartItems]);

  // Create order
  const createOrder = useCallback(
    async (shippingAddress: Order['shipping_address']) => {
      if (!user) {
        toast({
          title: 'Sign in required',
          description: 'Please sign in to complete your order.',
          variant: 'destructive',
        });
        return { error: new Error('Not authenticated') };
      }

      if (cartItems.length === 0) {
        toast({
          title: 'Cart is empty',
          description: 'Add items to your cart before checkout.',
          variant: 'destructive',
        });
        return { error: new Error('Cart is empty') };
      }

      // Create orders for each cart item
      const ordersToCreate = cartItems.map((item) => ({
        user_id: user.id,
        product_id: item.product.id,
        quantity: item.quantity,
        total_cents: item.product.price_cents * item.quantity,
        status: 'pending' as const,
        shipping_address: shippingAddress,
      }));

      const { data, error } = await supabase
        .from('orders')
        .insert(ordersToCreate)
        .select();

      if (error) {
        toast({
          title: 'Order failed',
          description: error.message,
          variant: 'destructive',
        });
        return { error };
      }

      toast({
        title: 'Order placed! 🎉',
        description: 'Your Connect™ Wearable order has been placed.',
      });

      // Clear cart
      setCartItems([]);
      
      // Refresh orders
      fetchOrders();

      return { data };
    },
    [user, cartItems, toast, fetchOrders]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (products.length > 0) {
      fetchOrders();
    }
  }, [fetchOrders, products]);

  return {
    products,
    orders,
    loading,
    cartItems,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    getCartTotal,
    createOrder,
    refetchProducts: fetchProducts,
    refetchOrders: fetchOrders,
  };
}

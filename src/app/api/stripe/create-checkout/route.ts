import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { stripe } from '@/lib/stripe';

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Check if already has active subscription
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single();

  if (subscription) {
    return NextResponse.json({ error: 'Already subscribed' }, { status: 400 });
  }

  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: process.env.STRIPE_PRICE_ID!,
        quantity: 1,
      },
    ],
    customer_email: user.email,
    metadata: {
      user_id: user.id,
      user_email: user.email ?? '',
    },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/student?subscription=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscribe`,
  });

  return NextResponse.json({ url: session.url });
}

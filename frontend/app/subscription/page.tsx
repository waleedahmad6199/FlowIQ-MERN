'use client';

import { useState, useEffect } from 'react';
import { Check, Crown, Star, Zap, ArrowLeft, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AnimatedText } from '@/components/ui/animated-text';
import { subscriptionService, type PlanType, type SubscriptionData } from '@/services/api-subscription';
import { useUIStore } from '@/store/ui-store';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type PlanInfo = {
  id: string;
  name: string;
  price: number;
  maxWorkspaces: number;
  maxWorkspaceProjects: number;
  workspaceStorage: number;
  personalStorage: number;
  aiCredits: number;
};

function formatBytes(bytes: number): string {
  if (bytes === Infinity) return 'Unlimited';
  const gb = bytes / (1024 * 1024 * 1024);
  return gb >= 1 ? `${gb} GB` : `${Math.round(bytes / (1024 * 1024))} MB`;
}

function formatCredits(val: number): string {
  if (val === Infinity) return 'Unlimited';
  return `${val} / month`;
}

export default function SubscriptionPage() {
  const router = useRouter();
  const setPlan = useUIStore((s) => s.setPlan);
  const [plans, setPlans] = useState<PlanInfo[]>([]);
  const [currentPlan, setCurrentPlan] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([
      subscriptionService.get(),
      subscriptionService.getPlans(),
    ]).then(([sub, planList]) => {
      setCurrentPlan(sub);
      setPlans(planList);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const openPayment = (planId: string) => {
    setSelectedPlanId(planId);
    setErrors({});
    setPaymentOpen(true);
  };

  const validateCard = (): boolean => {
    const errs: Record<string, string> = {};
    const cleaned = cardNumber.replace(/\s/g, '');
    if (!/^\d{16}$/.test(cleaned)) errs.cardNumber = 'Enter a valid 16-digit card number';
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) errs.cardExpiry = 'Use MM/YY format';
    else {
      const [m, y] = cardExpiry.split('/').map(Number);
      if (m < 1 || m > 12) errs.cardExpiry = 'Month must be 01–12';
      else {
        const now = new Date();
        const expiry = new Date(2000 + y, m);
        if (expiry <= now) errs.cardExpiry = 'Card is expired';
      }
    }
    if (!/^\d{3,4}$/.test(cardCvv)) errs.cardCvv = 'CVV must be 3–4 digits';
    if (!cardName.trim()) errs.cardName = 'Name on card is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePayment = async () => {
    if (!selectedPlanId) return;
    if (paymentMethod === 'card' && !validateCard()) return;
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1200));
    try {
      await subscriptionService.upgrade(selectedPlanId as PlanType);
      const sub = await subscriptionService.get();
      setCurrentPlan(sub);
      setPlan(sub.plan);
      setPaymentOpen(false);
      setCardNumber(''); setCardExpiry(''); setCardCvv(''); setCardName('');
    } catch (e: any) {
      alert(e?.response?.data?.error || 'Failed to upgrade plan');
    } finally {
      setProcessing(false);
    }
  };

  const handleDowngrade = async (planId: string) => {
    if (planId === currentPlan?.plan) return;
    try {
      await subscriptionService.upgrade(planId as PlanType);
      const sub = await subscriptionService.get();
      setCurrentPlan(sub);
      setPlan(sub.plan);
    } catch (e: any) {
      alert(e?.response?.data?.error || 'Failed to downgrade plan');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-40 text-muted-foreground">Loading…</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <AnimatedText
          text="Subscription Plans"
          as="h1"
          className="text-3xl font-bold tracking-tight"
        />
      </div>

      {currentPlan && (
        <GlassCard className="flex items-center gap-3">
          {currentPlan.plan === 'enterprise' ? <Crown className="h-5 w-5 text-yellow-500" /> :
           currentPlan.plan === 'professional' ? <Star className="h-5 w-5 text-blue-400" /> :
           <Zap className="h-5 w-5 text-muted-foreground" />}
          <div>
            <p className="text-sm font-medium">
              Current plan: <span className={currentPlan.plan === 'enterprise' ? 'text-yellow-500' : currentPlan.plan === 'professional' ? 'text-blue-400' : ''}>
                {currentPlan.plan === 'enterprise' ? 'Enterprise' : currentPlan.plan === 'professional' ? 'Professional' : 'Free'}
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              AI credits: {currentPlan.aiCreditsRemaining === Infinity ? 'Unlimited' : `${currentPlan.aiCreditsRemaining} remaining`}
            </p>
          </div>
        </GlassCard>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlan?.plan;
          const isEnterprise = plan.id === 'enterprise';
          const isFree = plan.price === 0;

          return (
            <GlassCard key={plan.id} tilt className={`flex flex-col ${isCurrent ? 'ring-2 ring-primary' : ''}`}>
              <div className="flex items-center gap-2 mb-2">
                {plan.id === 'enterprise' ? <Crown className="h-5 w-5 text-yellow-500" /> :
                 plan.id === 'professional' ? <Star className="h-5 w-5 text-blue-400" /> :
                 <Zap className="h-5 w-5 text-muted-foreground" />}
                <h2 className="text-xl font-semibold">{plan.name}</h2>
              </div>

              <div className="mb-4">
                <span className="text-3xl font-bold">
                  {isFree ? 'Free' : isEnterprise ? 'Custom' : `$${plan.price}`}
                </span>
                {plan.price > 0 && <span className="text-muted-foreground text-sm"> / month</span>}
              </div>

              <ul className="space-y-2 text-sm flex-1 mb-6">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> Workspaces: {plan.maxWorkspaces === Infinity ? 'Unlimited' : plan.maxWorkspaces}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> Projects per workspace: {plan.maxWorkspaceProjects === Infinity ? 'Unlimited' : plan.maxWorkspaceProjects}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> Workspace storage: {formatBytes(plan.workspaceStorage)}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> Personal storage: {formatBytes(plan.personalStorage)}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500 shrink-0" /> AI credits: {formatCredits(plan.aiCredits)}</li>
              </ul>

              {isEnterprise ? (
                <a href="mailto:sales@example.com?subject=Enterprise%20Plan%20Inquiry" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium border border-input bg-transparent hover:bg-accent hover:text-accent-foreground shadow-sm shadow-transparent hover:shadow-md transition-[background-color,box-shadow,color,border-color] duration-200 h-10 px-4 w-full">Contact Sales</a>
              ) : (
                <Button
                  variant={isCurrent ? 'secondary' : 'default'}
                  className="w-full"
                  disabled={isCurrent}
                  onClick={() => isFree ? handleDowngrade(plan.id) : openPayment(plan.id)}
                >
                  {isCurrent ? 'Current Plan' : isFree ? 'Downgrade' : 'Upgrade'}
                </Button>
              )}
            </GlassCard>
          );
        })}
      </div>

      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" /> Complete Payment
            </DialogTitle>
            <DialogDescription>
              {plans.find((p) => p.id === selectedPlanId)?.name} plan &mdash; ${plans.find((p) => p.id === selectedPlanId)?.price ?? 0}/month
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Payment Method</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setPaymentMethod('card'); setErrors({}); }}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${paymentMethod === 'card' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-transparent text-muted-foreground hover:bg-accent'}`}
                >
                  Credit Card
                </button>
                <button
                  type="button"
                  onClick={() => { setPaymentMethod('paypal'); setErrors({}); }}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${paymentMethod === 'paypal' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-transparent text-muted-foreground hover:bg-accent'}`}
                >
                  PayPal
                </button>
              </div>
            </div>

            {paymentMethod === 'card' ? (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">Card Number</label>
                  <Input placeholder="4242 4242 4242 4242" value={cardNumber} onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())} maxLength={19} />
                  {errors.cardNumber && <p className="text-xs text-destructive mt-1">{errors.cardNumber}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Expiry</label>
                    <Input placeholder="MM/YY" value={cardExpiry} onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '');
                      setCardExpiry(v.length >= 3 ? v.slice(0, 2) + '/' + v.slice(2, 4) : v);
                    }} maxLength={5} />
                    {errors.cardExpiry && <p className="text-xs text-destructive mt-1">{errors.cardExpiry}</p>}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">CVV</label>
                    <Input placeholder="123" value={cardCvv} onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))} maxLength={4} />
                    {errors.cardCvv && <p className="text-xs text-destructive mt-1">{errors.cardCvv}</p>}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Name on Card</label>
                  <Input placeholder="John Doe" value={cardName} onChange={(e) => setCardName(e.target.value)} />
                  {errors.cardName && <p className="text-xs text-destructive mt-1">{errors.cardName}</p>}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-sm text-muted-foreground">
                You will be redirected to PayPal to complete your payment.
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setPaymentOpen(false)} disabled={processing}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handlePayment} disabled={processing}>
                {processing ? 'Processing…' : `Pay $${plans.find((p) => p.id === selectedPlanId)?.price ?? 0}`}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

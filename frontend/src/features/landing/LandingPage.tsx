import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Gauge,
  KeyRound,
  Lock,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Badge, Button } from '@/components/common';
import { CreditCardPreview } from '@/components/cards/CreditCardPreview';

const benefits = [
  {
    title: 'Instant Automated Evaluation',
    description:
      'Submit your profile once and receive a transparent credit score and card tier decision without manual paperwork.',
    icon: Gauge,
  },
  {
    title: 'Clear USD Credit Tiers',
    description:
      'Straightforward eligibility rules map your credit profile directly to Platinum, Gold, or Visa credit limits.',
    icon: CreditCard,
  },
  {
    title: 'One-Time Default PIN & Setup',
    description:
      'Approved cards issue a one-time default PIN and guide you through secure first-time 4-digit PIN configuration.',
    icon: KeyRound,
  },
];

const features = [
  {
    title: 'Guided Multi-Step Application',
    description:
      'Review personal, employment, and identity details step by step before submitting.',
    icon: FileCheck2,
  },
  {
    title: 'Interactive 3D Card Management',
    description:
      'Inspect your issued card tier, masked number, credit limit, and PIN setup state in real time.',
    icon: Sparkles,
  },
  {
    title: 'Full Activity & Audit Trail',
    description:
      'Track every application decision, card issuance, and PIN security event from your portal.',
    icon: Shield,
  },
];

const steps = [
  {
    step: '01',
    title: 'Create an account',
    description: 'Register with your full name, email, and a strong password.',
  },
  {
    step: '02',
    title: 'Complete required information',
    description: 'Set up your customer profile with employment, USD salary, and PAN details.',
  },
  {
    step: '03',
    title: 'Submit an application',
    description: 'Review your details in the multi-step wizard and submit for evaluation.',
  },
  {
    step: '04',
    title: 'Receive an automated decision',
    description: 'View your calculated credit score and instant approval or document status.',
  },
  {
    step: '05',
    title: 'Access the issued card if approved',
    description: 'Record your one-time default PIN and complete first-time PIN setup.',
  },
];

const cardTiers = [
  {
    tier: 'PLATINUM' as const,
    score: 'Score 500',
    limit: 'USD 40,000',
    criteria: 'Annual salary above USD 200,000 (with fewer than 2 existing cards)',
  },
  {
    tier: 'GOLD' as const,
    score: 'Score 300',
    limit: 'USD 20,000',
    criteria: '2 or more existing credit cards',
  },
  {
    tier: 'VISA' as const,
    score: 'Score 150',
    limit: 'USD 10,000',
    criteria: 'Annual salary between USD 50,000 and USD 200,000',
  },
];

export function LandingPage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#E4E7EC] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="info" dot>
              Digital Credit Card Platform
            </Badge>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-5xl leading-[1.12]">
              Apply, get scored, and manage your digital credit card in minutes.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Aurelia Bank brings transparent credit evaluation, instant card tier decisions, and
              protected first-time PIN setup into one unified customer experience.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/register">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Apply Now
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="lg">
                  Learn More
                </Button>
              </a>
            </div>
            <p className="text-xs text-[#64748B]">
              Demonstration system: card numbers, document verification, and PINs are simulated.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <CreditCardPreview
              cardType="PLATINUM"
              cardNumberMasked="9999 **** **** 8819"
              cardholderName="AARAV SHARMA"
              creditLimit={40000}
              isPinChanged={true}
            />
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">Benefits</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl">
            Built for clarity from application to PIN setup
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Every step of the credit card lifecycle is structured around transparent rules and clear
            status visibility.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {benefits.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features & Tiers Section */}
      <section id="features" className="border-y border-[#E4E7EC] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Features
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                  Everything you need in one portal
                </h2>
              </div>
              <div className="space-y-4">
                {features.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div key={feat.title} className="flex items-start gap-3.5">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F2F5] text-[#0F172A]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#0F172A]">{feat.title}</h3>
                        <p className="mt-1 text-sm text-[#64748B]">{feat.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-6">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Automated Card Tier Mapping (USD)
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Evaluated by the backend rule engine. Existing card count (&ge; 2) takes
                  precedence over salary.
                </p>
                <div className="mt-5 space-y-3">
                  {cardTiers.map((item) => (
                    <div
                      key={item.tier}
                      className="flex flex-col gap-2 rounded-lg border border-[#E4E7EC] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#0F172A]">
                            {item.tier}
                          </span>
                          <Badge variant="neutral">{item.score}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-[#64748B]">{item.criteria}</p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums shrink-0">
                        {item.limit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            How It Works
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl">
            Five steps from registration to card readiness
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-2xs"
            >
              <span className="font-mono text-xs font-semibold text-[#1D4ED8]">{item.step}</span>
              <h3 className="mt-2 text-sm font-semibold text-[#0F172A]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 rounded-2xl border border-[#E4E7EC] bg-[#0F172A] p-8 text-white lg:grid-cols-12 lg:items-center lg:p-10">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-[#BFDBFE]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Security Architecture
              </div>
              <h2 className="font-display text-2xl font-semibold">
                Designed to protect credentials and customer ownership
              </h2>
              <p className="text-sm leading-relaxed text-[#CBD5E1]">
                Passwords and card PINs are hashed with BCrypt on the server, PAN identifiers are
                protected with keyed hashing and masked in read responses, and one-time default PINs
                are never stored in plaintext or re-exposed after issuance.
              </p>
            </div>
            <div className="lg:col-span-5 space-y-2.5 text-sm text-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>Stateless JWT access tokens with rotating refresh tokens</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>Server-enforced resource ownership and role permissions</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>Simulated document verification (clearly marked as mock KYC)</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

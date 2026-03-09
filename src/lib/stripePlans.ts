// Stripe plan configuration - maps price IDs to plan details
export const STRIPE_PLANS = {
  free: {
    name: "Free",
    priceId: null,
    productId: null,
    price: 0,
    dailyTokens: 20000,
    features: ["3 agents", "5 papers/search", "Basic export"],
    type: "individual" as const,
  },
  starter: {
    name: "Starter",
    priceId: "price_1T8tTK8nxXw9b1h2pmF5sC5U",
    productId: "prod_U77inE5E5ySLw6",
    price: 9,
    dailyTokens: 50000,
    features: ["All 6 agents", "50 papers/search", "Unlimited exports", "Full pipeline"],
    type: "individual" as const,
  },
  pro: {
    name: "Pro",
    priceId: "price_1T8tTj8nxXw9b1h2wqsdLL0H",
    productId: "prod_U77jiRwVgRjvW2",
    price: 29,
    dailyTokens: 200000,
    features: ["Priority processing", "API access", "Advanced analytics"],
    type: "individual" as const,
  },
  academic: {
    name: "Academic",
    priceId: "price_1T8tWS8nxXw9b1h2DSX8kpVW",
    productId: "prod_U77mcQHnFZgqut",
    price: 49,
    dailyTokens: 500000,
    features: ["Up to 10 members", "Shared library", "Team analytics"],
    type: "organization" as const,
  },
  professional: {
    name: "Professional",
    priceId: "price_1T8tWq8nxXw9b1h2UOw1Gqk5",
    productId: "prod_U77mb9P9qN9gHT",
    price: 149,
    dailyTokens: 2000000,
    features: ["Up to 50 members", "Org analytics", "Custom workflows"],
    type: "organization" as const,
  },
  enterprise: {
    name: "Enterprise",
    priceId: "price_1T8tZU8nxXw9b1h2dRU3GHvw",
    productId: "prod_U77pQHMs8VJWOl",
    price: 499,
    dailyTokens: null, // Custom
    features: ["Unlimited members", "SSO", "SLA", "Dedicated support"],
    type: "organization" as const,
  },
} as const;

export type PlanKey = keyof typeof STRIPE_PLANS;

export function getPlanByPriceId(priceId: string): PlanKey | null {
  for (const [key, plan] of Object.entries(STRIPE_PLANS)) {
    if (plan.priceId === priceId) return key as PlanKey;
  }
  return null;
}

export function getPlanByProductId(productId: string): PlanKey | null {
  for (const [key, plan] of Object.entries(STRIPE_PLANS)) {
    if (plan.productId === productId) return key as PlanKey;
  }
  return null;
}

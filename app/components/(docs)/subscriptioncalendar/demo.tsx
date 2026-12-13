"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import SubscriptionCalendar, {
  type Subscription,
} from "@/components/ui/subscription-calendar";

type Plan = {
  day: number;
  name: string;
  amount: number;
  color: string;
  icon: ReactNode;
};

const logo = (file: string) => (
  <Image src={`/subscriptions/${file}.svg`} alt="" width={36} height={36} />
);

const PLANS: Plan[] = [
  { day: 2, name: "Linear", amount: 8, color: "#7b80ff", icon: logo("linear") },
  {
    day: 7,
    name: "Netflix",
    amount: 7.99,
    color: "#e50914",
    icon: logo("netflix"),
  },
  {
    day: 11,
    name: "Supabase",
    amount: 0,
    color: "#3ecf8e",
    icon: logo("supabase"),
  },
  {
    day: 12,
    name: "Notion",
    amount: 10,
    color: "#9b9a97",
    icon: logo("notion"),
  },
  {
    day: 15,
    name: "Spotify",
    amount: 6.99,
    color: "#1ed760",
    icon: logo("spotify"),
  },
  {
    day: 24,
    name: "LinkedIn",
    amount: 29.99,
    color: "#0a66c2",
    icon: logo("linkedin"),
  },
  { day: 27, name: "Make", amount: 9, color: "#b02de9", icon: logo("make") },
  {
    day: 30,
    name: "ChatGPT Plus",
    amount: 23,
    color: "#10a37f",
    icon: (
      <>
        <Image
          src="/subscriptions/openai.svg"
          alt=""
          width={36}
          height={36}
          className="dark:hidden"
        />
        <Image
          src="/subscriptions/openai-dark.svg"
          alt=""
          width={36}
          height={36}
          className="hidden dark:block"
        />
      </>
    ),
  },
];

const euro = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

export default function SubscriptionCalendarPage() {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [plans, setPlans] = useState(PLANS);

  const lastDay = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const subscriptions: Subscription[] = plans.map((plan) => ({
    id: plan.name,
    // a renewal on the 30th lands on the last day of shorter months
    date: new Date(
      month.getFullYear(),
      month.getMonth(),
      Math.min(plan.day, lastDay),
    ),
    name: plan.name,
    price: plan.amount === 0 ? "Free" : euro.format(plan.amount),
    icon: plan.icon,
    color: plan.color,
  }));
  const total = plans.reduce((sum, plan) => sum + plan.amount, 0);

  return (
    <div className="relative flex h-full items-center justify-center px-6">
      <SubscriptionCalendar
        subscriptions={subscriptions}
        month={month}
        onMonthChange={setMonth}
        onCancel={async (subscription) => {
          // stands in for the request to your billing api
          const { promise, resolve } = Promise.withResolvers<void>();
          setTimeout(resolve, 900);
          await promise;
          setPlans((current) =>
            current.filter((plan) => plan.name !== subscription.id),
          );
        }}
        summaryLabel="Monthly spend"
        summaryValue={euro.format(total)}
      />
    </div>
  );
}

import { addDays, formatISO } from "date-fns";
import { seedData } from "./seed";
import type { AppData, BoxRecord, Channel, ChannelGroup, Customer, Payment, PaymentMode, Plan } from "./types";

const STORAGE_KEY = "kcn-cable-manager-v1";

export function uid(prefix: string) {
  if (typeof crypto?.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function loadData(): AppData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return seedData;
  try {
    return JSON.parse(raw) as AppData;
  } catch {
    return seedData;
  }
}

export async function loadSharedData(): Promise<AppData | null> {
  try {
    const response = await fetch("/api/data");
    if (!response.ok) return null;
    return (await response.json()) as AppData | null;
  } catch {
    return null;
  }
}

export function saveData(data: AppData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  fetch("/api/data", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).catch(() => {});
}

export function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  return seedData;
}

export function calculateGroupPrice(group: ChannelGroup, channels: Channel[]) {
  if (typeof group.overridePrice === "number") return group.overridePrice;
  return group.channelIds.reduce((total, id) => total + (channels.find((channel) => channel.id === id)?.rate ?? 0), 0);
}

export function customerMonthlyCharge(customer: Customer, plans: Plan[]) {
  const combo = plans.find((plan) => plan.id === customer.comboPlanId);
  if (combo) return combo.charge;
  const tv = plans.find((plan) => plan.id === customer.currentPlanId)?.charge ?? 0;
  const internet = plans.find((plan) => plan.id === customer.internetPlanId)?.charge ?? 0;
  return tv + internet;
}

export function addCustomer(data: AppData, input: Omit<Customer, "id" | "boxes" | "createdAt" | "pendingAmount" | "planValidTill"> & { openingPending?: number }) {
  const tvPlan = data.plans.find((plan) => plan.id === input.currentPlanId);
  const validDays = tvPlan?.validityDays ?? 30;
  const customer: Customer = {
    ...input,
    id: uid("c"),
    pendingAmount: input.openingPending ?? customerMonthlyCharge(input as Customer, data.plans),
    planValidTill: formatISO(addDays(new Date(), validDays)),
    boxes: [
      {
        id: uid("box"),
        setTopBoxNo: input.setTopBoxNo,
        cardNo: input.cardNo,
        kind: "primary",
        active: true,
        issuedAt: formatISO(new Date())
      }
    ],
    createdAt: formatISO(new Date())
  };
  return { ...data, customers: [customer, ...data.customers] };
}

export function recordPayment(data: AppData, customerId: string, amount: number, mode: PaymentMode, collectedBy: string, notes?: string) {
  const payment: Payment = {
    id: uid("pay"),
    customerId,
    amount,
    mode,
    collectedBy,
    paidAt: formatISO(new Date()),
    notes
  };
  return {
    ...data,
    payments: [payment, ...data.payments],
    customers: data.customers.map((customer) =>
      customer.id === customerId ? { ...customer, pendingAmount: Math.max(0, customer.pendingAmount - amount) } : customer
    )
  };
}

export function renewPlan(data: AppData, customerId: string, planId: string) {
  const plan = data.plans.find((item) => item.id === planId);
  if (!plan) return data;
  return {
    ...data,
    customers: data.customers.map((customer) =>
      customer.id === customerId
        ? {
            ...customer,
            currentPlanId: plan.type === "TV" ? plan.id : customer.currentPlanId,
            internetPlanId: plan.type === "Internet" ? plan.id : customer.internetPlanId,
            comboPlanId: plan.type === "Combo" ? plan.id : customer.comboPlanId,
            planValidTill: formatISO(addDays(new Date(), plan.validityDays)),
            pendingAmount: customer.pendingAmount + plan.charge
          }
        : customer
    )
  };
}

export function addLoanerBox(data: AppData, customerId: string, box: Pick<BoxRecord, "setTopBoxNo" | "cardNo" | "note">) {
  const record: BoxRecord = {
    id: uid("box"),
    setTopBoxNo: box.setTopBoxNo,
    cardNo: box.cardNo,
    kind: "repair-loaner",
    active: true,
    issuedAt: formatISO(new Date()),
    note: box.note
  };
  return {
    ...data,
    customers: data.customers.map((customer) =>
      customer.id === customerId
        ? {
            ...customer,
            alternateSetTopBoxNo: box.setTopBoxNo,
            alternateCardNo: box.cardNo,
            boxes: [record, ...customer.boxes]
          }
        : customer
    )
  };
}

export function addChannel(data: AppData, input: Omit<Channel, "id">) {
  return { ...data, channels: [{ ...input, id: uid("ch") }, ...data.channels] };
}

export function addGroup(data: AppData, input: Omit<ChannelGroup, "id">) {
  return { ...data, groups: [{ ...input, id: uid("grp") }, ...data.groups] };
}

export function addPlan(data: AppData, input: Omit<Plan, "id">) {
  return { ...data, plans: [{ ...input, id: uid("pl") }, ...data.plans] };
}

export type Role = "admin" | "collector";
export type PaymentMode = "UPI" | "Cash";
export type CustomerStatus = "active" | "inactive";

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Channel = {
  id: string;
  name: string;
  category: string;
  rate: number;
};

export type ChannelGroup = {
  id: string;
  name: string;
  channelIds: string[];
  overridePrice?: number;
};

export type PlanType = "TV" | "Internet" | "Combo";

export type Plan = {
  id: string;
  name: string;
  type: PlanType;
  charge: number;
  validityDays: number;
  channelGroupId?: string;
  internetSpeedMbps?: number;
  dataLimit?: string;
};

export type BoxRecord = {
  id: string;
  setTopBoxNo: string;
  cardNo: string;
  kind: "primary" | "alternate" | "repair-loaner";
  active: boolean;
  issuedAt: string;
  returnedAt?: string;
  note?: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  address: string;
  status: CustomerStatus;
  setTopBoxNo: string;
  cardNo: string;
  alternateSetTopBoxNo?: string;
  alternateCardNo?: string;
  currentPlanId: string;
  internetPlanId?: string;
  comboPlanId?: string;
  planValidTill: string;
  pendingAmount: number;
  notes?: string;
  boxes: BoxRecord[];
  createdAt: string;
};

export type Payment = {
  id: string;
  customerId: string;
  amount: number;
  mode: PaymentMode;
  collectedBy: string;
  paidAt: string;
  notes?: string;
};

export type AppData = {
  staff: StaffUser[];
  customers: Customer[];
  channels: Channel[];
  groups: ChannelGroup[];
  plans: Plan[];
  payments: Payment[];
};

import { addDays, formatISO, subDays } from "date-fns";
import type { AppData } from "./types";

const now = new Date();

export const seedData: AppData = {
  staff: [
    { id: "u-admin", name: "KCN Admin", email: "admin@kcn.local", role: "admin" },
    { id: "u-collector", name: "Field Collector", email: "collector@kcn.local", role: "collector" }
  ],
  channels: [
    { id: "ch-1", name: "Star Sports 1", category: "Sports", rate: 22 },
    { id: "ch-2", name: "Sony Sports Ten 1", category: "Sports", rate: 20 },
    { id: "ch-3", name: "Zee Cinema", category: "Movies", rate: 19 },
    { id: "ch-4", name: "Star Plus", category: "Entertainment", rate: 19 },
    { id: "ch-5", name: "Sun TV", category: "Regional", rate: 19 },
    { id: "ch-6", name: "Discovery", category: "Knowledge", rate: 4 },
    { id: "ch-7", name: "Aaj Tak", category: "News", rate: 1 },
    { id: "ch-8", name: "Cartoon Network", category: "Kids", rate: 5 }
  ],
  groups: [
    { id: "grp-basic", name: "KCN Basic", channelIds: ["ch-3", "ch-4", "ch-7"], overridePrice: 199 },
    { id: "grp-family", name: "KCN Family", channelIds: ["ch-1", "ch-3", "ch-4", "ch-5", "ch-6", "ch-7", "ch-8"], overridePrice: 349 },
    { id: "grp-sports", name: "Sports Add-on", channelIds: ["ch-1", "ch-2"], overridePrice: 79 }
  ],
  plans: [
    { id: "pl-tv-basic", name: "TV Basic", type: "TV", charge: 249, validityDays: 30, channelGroupId: "grp-basic" },
    { id: "pl-tv-family", name: "TV Family", type: "TV", charge: 399, validityDays: 30, channelGroupId: "grp-family" },
    { id: "pl-net-50", name: "Internet 50 Mbps", type: "Internet", charge: 499, validityDays: 30, internetSpeedMbps: 50, dataLimit: "Unlimited" },
    { id: "pl-net-100", name: "Internet 100 Mbps", type: "Internet", charge: 699, validityDays: 30, internetSpeedMbps: 100, dataLimit: "Unlimited" },
    { id: "pl-combo-family-50", name: "Family TV + 50 Mbps", type: "Combo", charge: 799, validityDays: 30, channelGroupId: "grp-family", internetSpeedMbps: 50, dataLimit: "Unlimited" },
    { id: "pl-combo-premium-100", name: "Family TV + 100 Mbps", type: "Combo", charge: 999, validityDays: 30, channelGroupId: "grp-family", internetSpeedMbps: 100, dataLimit: "Unlimited" }
  ],
  customers: [
    {
      id: "c-1",
      name: "Ravi Kumar",
      phone: "9876543210",
      address: "12 MG Road, 2nd Cross",
      status: "active",
      setTopBoxNo: "KCN-STB-1001",
      cardNo: "CARD-7781",
      alternateSetTopBoxNo: "",
      alternateCardNo: "",
      currentPlanId: "pl-tv-family",
      internetPlanId: "pl-net-50",
      planValidTill: formatISO(addDays(now, 9)),
      pendingAmount: 0,
      boxes: [
        { id: "box-1", setTopBoxNo: "KCN-STB-1001", cardNo: "CARD-7781", kind: "primary", active: true, issuedAt: formatISO(subDays(now, 210)) }
      ],
      createdAt: formatISO(subDays(now, 210))
    },
    {
      id: "c-2",
      name: "Anita Sharma",
      phone: "9123456780",
      address: "44 Market Street",
      status: "active",
      setTopBoxNo: "KCN-STB-1112",
      cardNo: "CARD-8892",
      currentPlanId: "pl-combo-family-50",
      planValidTill: formatISO(subDays(now, 2)),
      pendingAmount: 799,
      boxes: [
        { id: "box-2", setTopBoxNo: "KCN-STB-1112", cardNo: "CARD-8892", kind: "primary", active: true, issuedAt: formatISO(subDays(now, 80)) },
        { id: "box-3", setTopBoxNo: "KCN-STB-2010", cardNo: "CARD-9910", kind: "repair-loaner", active: true, issuedAt: formatISO(subDays(now, 3)), note: "Primary box under repair" }
      ],
      createdAt: formatISO(subDays(now, 80))
    },
    {
      id: "c-3",
      name: "Mohammed Ali",
      phone: "9988776655",
      address: "8 Lake View Apartments",
      status: "active",
      setTopBoxNo: "KCN-STB-1207",
      cardNo: "CARD-9014",
      currentPlanId: "pl-tv-basic",
      planValidTill: formatISO(addDays(now, 21)),
      pendingAmount: 249,
      boxes: [
        { id: "box-4", setTopBoxNo: "KCN-STB-1207", cardNo: "CARD-9014", kind: "primary", active: true, issuedAt: formatISO(subDays(now, 34)) }
      ],
      createdAt: formatISO(subDays(now, 34))
    }
  ],
  payments: [
    { id: "pay-1", customerId: "c-1", amount: 898, mode: "UPI", collectedBy: "u-collector", paidAt: formatISO(subDays(now, 8)), notes: "TV + internet monthly bill" }
  ]
};

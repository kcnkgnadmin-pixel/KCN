import { addDays, differenceInCalendarDays, format } from "date-fns";
import {
  Banknote,
  Cable,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  History,
  LayoutDashboard,
  ListFilter,
  LogOut,
  Plus,
  Router,
  Search,
  ShieldCheck,
  Smartphone,
  Tv,
  UserPlus,
  Users
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  addChannel,
  addCustomer,
  addGroup,
  addLoanerBox,
  addPlan,
  calculateGroupPrice,
  customerMonthlyCharge,
  loadData,
  loadSharedData,
  recordPayment,
  renewPlan,
  saveData
} from "./store";
import type { AppData, Customer, PaymentMode, PlanType, Role, StaffUser } from "./types";

type View = "dashboard" | "customers" | "collections" | "plans" | "details";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [sharedReady, setSharedReady] = useState(false);
  const [user, setUser] = useState<StaffUser | null>(null);
  const [view, setView] = useState<View>("dashboard");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");

  useEffect(() => {
    let active = true;
    loadSharedData().then((sharedData) => {
      if (!active) return;
      if (sharedData) {
        setData(sharedData);
      } else {
        saveData(data);
      }
      setSharedReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (sharedReady) saveData(data);
  }, [data, sharedReady]);

  const selectedCustomer = data.customers.find((customer) => customer.id === selectedCustomerId) ?? data.customers[0];

  if (!user) return <Login data={data} onLogin={setUser} />;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">KCN</div>
          <div>
            <strong>KCN Manager</strong>
            <span>Cable TV and Internet</span>
          </div>
        </div>
        <nav>
          <NavButton icon={<LayoutDashboard />} label="Dashboard" active={view === "dashboard"} onClick={() => setView("dashboard")} />
          <NavButton icon={<Users />} label="Customers" active={view === "customers"} onClick={() => setView("customers")} />
          <NavButton icon={<CircleDollarSign />} label="Collections" active={view === "collections"} onClick={() => setView("collections")} />
          <NavButton icon={<Tv />} label="Plans" active={view === "plans"} onClick={() => setView("plans")} />
          <NavButton icon={<CreditCard />} label="Details" active={view === "details"} onClick={() => setView("details")} />
        </nav>
        <div className="signed-in">
          <ShieldCheck size={18} />
          <div>
            <strong>{user.name}</strong>
            <span>{user.role === "admin" ? "Admin account" : "Collection account"}</span>
          </div>
          <button className="icon-button" aria-label="Sign out" onClick={() => setUser(null)}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main>
        {view === "dashboard" && <Dashboard data={data} />}
        {view === "customers" && (
          <Customers
            data={data}
            user={user}
            onChange={setData}
            onOpen={(id) => {
              setSelectedCustomerId(id);
              setView("details");
            }}
          />
        )}
        {view === "collections" && <Collections data={data} user={user} onChange={setData} onOpen={setSelectedCustomerId} />}
        {view === "plans" && <Plans data={data} role={user.role} onChange={setData} />}
        {view === "details" && selectedCustomer && <CustomerDetails data={data} customer={selectedCustomer} user={user} onChange={setData} />}
      </main>
    </div>
  );
}

function Login({ data, onLogin }: { data: AppData; onLogin: (user: StaffUser) => void }) {
  const [role, setRole] = useState<Role>("admin");
  const demo = role === "admin" ? "admin@kcn.local / admin123" : "collector@kcn.local / collect123";
  return (
    <div className="login-screen">
      <section className="login-panel">
        <div className="brand large">
          <div className="brand-mark">KCN</div>
          <div>
            <strong>KCN Manager</strong>
            <span>{demo}</span>
          </div>
        </div>
        <div className="role-toggle" role="tablist" aria-label="Login role">
          <button className={role === "admin" ? "active" : ""} onClick={() => setRole("admin")}>
            <ShieldCheck size={18} /> Admin
          </button>
          <button className={role === "collector" ? "active" : ""} onClick={() => setRole("collector")}>
            <Smartphone size={18} /> Collector
          </button>
        </div>
        <button className="primary full" onClick={() => onLogin(data.staff.find((staff) => staff.role === role)!)}>Open {role} account</button>
      </section>
    </div>
  );
}

function Dashboard({ data }: { data: AppData }) {
  const active = data.customers.filter((customer) => customer.status === "active");
  const collected = data.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const pending = active.reduce((sum, customer) => sum + customer.pendingAmount, 0);
  const expiring = active.filter((customer) => differenceInCalendarDays(new Date(customer.planValidTill), new Date()) <= 7);
  const internet = active.filter((customer) => customer.internetPlanId || customer.comboPlanId);
  return (
    <section className="page">
      <PageTitle title="Dashboard" subtitle="Live view of collections, active users, pending amount, and plan validity." />
      <div className="metrics">
        <Metric icon={<Users />} label="Active users" value={active.length.toString()} />
        <Metric icon={<Banknote />} label="Collected" value={money.format(collected)} />
        <Metric icon={<CircleDollarSign />} label="Yet to collect" value={money.format(pending)} />
        <Metric icon={<Router />} label="Internet users" value={internet.length.toString()} />
      </div>
      <div className="grid two">
        <Panel title="Plan validity alerts" icon={<ListFilter />}>
          <div className="list">
            {expiring.map((customer) => (
              <div className="row" key={customer.id}>
                <div>
                  <strong>{customer.name}</strong>
                  <span>{customer.address}</span>
                </div>
                <Badge tone={differenceInCalendarDays(new Date(customer.planValidTill), new Date()) < 0 ? "danger" : "warn"}>
                  {format(new Date(customer.planValidTill), "dd MMM")}
                </Badge>
              </div>
            ))}
            {!expiring.length && <Empty text="No plans expiring in the next 7 days." />}
          </div>
        </Panel>
        <Panel title="Repair box tracking" icon={<Cable />}>
          <div className="list">
            {data.customers
              .filter((customer) => customer.boxes.some((box) => box.kind === "repair-loaner" && box.active))
              .map((customer) => (
                <div className="row" key={customer.id}>
                  <div>
                    <strong>{customer.name}</strong>
                    <span>{customer.alternateSetTopBoxNo} / {customer.alternateCardNo}</span>
                  </div>
                  <Badge tone="info">Loaner</Badge>
                </div>
              ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function Customers({ data, user, onChange, onOpen }: { data: AppData; user: StaffUser; onChange: (data: AppData) => void; onOpen: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const filtered = data.customers.filter((customer) => `${customer.name} ${customer.phone} ${customer.address} ${customer.setTopBoxNo}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <section className="page">
      <PageTitle title="Customers" subtitle="Store customer data, plans, set-top box numbers, card numbers, and active status." action={user.role === "admin" && <button className="primary" onClick={() => setShowForm(!showForm)}><UserPlus size={18} /> Add customer</button>} />
      {showForm && <CustomerForm data={data} onSubmit={(input) => { onChange(addCustomer(data, input)); setShowForm(false); }} />}
      <div className="toolbar">
        <Search size={18} />
        <input placeholder="Search by name, phone, address, STB..." value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="customer-grid">
        {filtered.map((customer) => <CustomerCard key={customer.id} data={data} customer={customer} onClick={() => onOpen(customer.id)} />)}
      </div>
    </section>
  );
}

function CustomerForm({ data, onSubmit }: { data: AppData; onSubmit: (input: any) => void }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    setTopBoxNo: "",
    cardNo: "",
    alternateSetTopBoxNo: "",
    alternateCardNo: "",
    currentPlanId: data.plans.find((plan) => plan.type === "TV")?.id ?? data.plans[0]?.id,
    internetPlanId: "",
    comboPlanId: "",
    status: "active",
    notes: "",
    openingPending: 0
  });
  return (
    <form className="form-panel" onSubmit={(event) => { event.preventDefault(); onSubmit(form); }}>
      <input required placeholder="Customer name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      <input required placeholder="Mobile number" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
      <input required placeholder="Address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
      <input required placeholder="Set-top box number" value={form.setTopBoxNo} onChange={(event) => setForm({ ...form, setTopBoxNo: event.target.value })} />
      <input required placeholder="Card number" value={form.cardNo} onChange={(event) => setForm({ ...form, cardNo: event.target.value })} />
      <input placeholder="Alternate STB number" value={form.alternateSetTopBoxNo} onChange={(event) => setForm({ ...form, alternateSetTopBoxNo: event.target.value })} />
      <input placeholder="Alternate card number" value={form.alternateCardNo} onChange={(event) => setForm({ ...form, alternateCardNo: event.target.value })} />
      <select value={form.currentPlanId} onChange={(event) => setForm({ ...form, currentPlanId: event.target.value, comboPlanId: "" })}>
        {data.plans.filter((plan) => plan.type === "TV").map((plan) => <option key={plan.id} value={plan.id}>{plan.name} - {money.format(plan.charge)}</option>)}
      </select>
      <select value={form.internetPlanId} onChange={(event) => setForm({ ...form, internetPlanId: event.target.value, comboPlanId: "" })}>
        <option value="">No internet plan</option>
        {data.plans.filter((plan) => plan.type === "Internet").map((plan) => <option key={plan.id} value={plan.id}>{plan.name} - {money.format(plan.charge)}</option>)}
      </select>
      <select value={form.comboPlanId} onChange={(event) => setForm({ ...form, comboPlanId: event.target.value })}>
        <option value="">No combo plan</option>
        {data.plans.filter((plan) => plan.type === "Combo").map((plan) => <option key={plan.id} value={plan.id}>{plan.name} - {money.format(plan.charge)}</option>)}
      </select>
      <input type="number" min="0" placeholder="Opening pending amount" value={form.openingPending} onChange={(event) => setForm({ ...form, openingPending: Number(event.target.value) })} />
      <button className="primary"><Plus size={18} /> Save customer</button>
    </form>
  );
}

function Collections({ data, user, onChange, onOpen }: { data: AppData; user: StaffUser; onChange: (data: AppData) => void; onOpen: (id: string) => void }) {
  const [filter, setFilter] = useState<"all" | "paid" | "pending">("pending");
  const [mode, setMode] = useState<PaymentMode>("UPI");
  const visible = data.customers.filter((customer) => filter === "all" || (filter === "paid" ? customer.pendingAmount === 0 : customer.pendingAmount > 0));
  const totalPending = visible.reduce((sum, customer) => sum + customer.pendingAmount, 0);
  return (
    <section className="page">
      <PageTitle title="Collections" subtitle={`Total visible pending: ${money.format(totalPending)}. Record UPI or cash with date and time.`} />
      <div className="segmented">
        {(["pending", "paid", "all"] as const).map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
      </div>
      <div className="segmented compact">
        <button className={mode === "UPI" ? "active" : ""} onClick={() => setMode("UPI")}>UPI</button>
        <button className={mode === "Cash" ? "active" : ""} onClick={() => setMode("Cash")}>Cash</button>
      </div>
      <div className="table">
        {visible.map((customer) => (
          <div className="table-row" key={customer.id}>
            <button className="link-cell" onClick={() => onOpen(customer.id)}>{customer.name}<span>{customer.phone} | {customer.address}</span></button>
            <strong>{money.format(customer.pendingAmount)}</strong>
            <button className="primary small" disabled={customer.pendingAmount <= 0} onClick={() => onChange(recordPayment(data, customer.id, customer.pendingAmount, mode, user.id))}>
              <CheckCircle2 size={16} /> Mark paid
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function Plans({ data, role, onChange }: { data: AppData; role: Role; onChange: (data: AppData) => void }) {
  const [channelName, setChannelName] = useState("");
  const [rate, setRate] = useState(0);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");
  const [overridePrice, setOverridePrice] = useState("");
  const [plan, setPlan] = useState({ name: "", type: "TV" as PlanType, charge: 0, validityDays: 30, channelGroupId: "", internetSpeedMbps: 0, dataLimit: "Unlimited" });
  const canEdit = role === "admin";
  return (
    <section className="page">
      <PageTitle title="Plans and channels" subtitle="Create channels, bundled groups, TV plans, internet plans, and combo plans." />
      <div className="grid two">
        <Panel title="Available plans" icon={<Tv />}>
          <div className="plan-list">
            {data.plans.map((item) => (
              <div className="plan-row" key={item.id}>
                <div><strong>{item.name}</strong><span>{item.type} | {item.validityDays} days {item.internetSpeedMbps ? `| ${item.internetSpeedMbps} Mbps` : ""}</span></div>
                <Badge tone="ok">{money.format(item.charge)}</Badge>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Channel groups" icon={<Cable />}>
          {data.groups.map((group) => (
            <div className="plan-row" key={group.id}>
              <div><strong>{group.name}</strong><span>{group.channelIds.length} channels</span></div>
              <Badge tone="info">{money.format(calculateGroupPrice(group, data.channels))}</Badge>
            </div>
          ))}
        </Panel>
      </div>
      {canEdit && (
        <div className="grid three">
          <form className="form-panel mini" onSubmit={(event) => { event.preventDefault(); onChange(addChannel(data, { name: channelName, category: "Custom", rate })); setChannelName(""); setRate(0); }}>
            <h3>Add channel</h3>
            <input required placeholder="Channel name" value={channelName} onChange={(event) => setChannelName(event.target.value)} />
            <input required type="number" min="0" placeholder="Rate" value={rate} onChange={(event) => setRate(Number(event.target.value))} />
            <button className="primary"><Plus size={16} /> Add</button>
          </form>
          <form className="form-panel mini" onSubmit={(event) => { event.preventDefault(); onChange(addGroup(data, { name: groupName, channelIds: selectedChannels, overridePrice: overridePrice ? Number(overridePrice) : undefined })); setGroupName(""); setOverridePrice(""); setSelectedChannels([]); }}>
            <h3>Create group</h3>
            <input required placeholder="Group name" value={groupName} onChange={(event) => setGroupName(event.target.value)} />
            <div className="checks">
              {data.channels.map((channel) => (
                <label key={channel.id}><input type="checkbox" checked={selectedChannels.includes(channel.id)} onChange={(event) => setSelectedChannels(event.target.checked ? [...selectedChannels, channel.id] : selectedChannels.filter((id) => id !== channel.id))} /> {channel.name} ({money.format(channel.rate)})</label>
              ))}
            </div>
            <input placeholder="Override price / discount" value={overridePrice} onChange={(event) => setOverridePrice(event.target.value)} />
            <button className="primary"><Plus size={16} /> Save group</button>
          </form>
          <form className="form-panel mini" onSubmit={(event) => { event.preventDefault(); onChange(addPlan(data, plan)); setPlan({ ...plan, name: "", charge: 0 }); }}>
            <h3>Add plan</h3>
            <input required placeholder="Plan name" value={plan.name} onChange={(event) => setPlan({ ...plan, name: event.target.value })} />
            <select value={plan.type} onChange={(event) => setPlan({ ...plan, type: event.target.value as PlanType })}>
              <option>TV</option><option>Internet</option><option>Combo</option>
            </select>
            <input type="number" min="0" placeholder="Monthly charge" value={plan.charge} onChange={(event) => setPlan({ ...plan, charge: Number(event.target.value) })} />
            <select value={plan.channelGroupId} onChange={(event) => setPlan({ ...plan, channelGroupId: event.target.value })}>
              <option value="">No channel group</option>
              {data.groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
            </select>
            <input type="number" min="0" placeholder="Internet speed Mbps" value={plan.internetSpeedMbps} onChange={(event) => setPlan({ ...plan, internetSpeedMbps: Number(event.target.value) })} />
            <button className="primary"><Plus size={16} /> Save plan</button>
          </form>
        </div>
      )}
    </section>
  );
}

function CustomerDetails({ data, customer, user, onChange }: { data: AppData; customer: Customer; user: StaffUser; onChange: (data: AppData) => void }) {
  const plan = data.plans.find((item) => item.id === customer.comboPlanId || item.id === customer.currentPlanId);
  const history = data.payments.filter((payment) => payment.customerId === customer.id);
  const [loaner, setLoaner] = useState({ setTopBoxNo: "", cardNo: "", note: "" });
  return (
    <section className="page">
      <PageTitle title={customer.name} subtitle={`${customer.phone} | ${customer.address}`} />
      <div className="metrics">
        <Metric icon={<Tv />} label="Current plan" value={plan?.name ?? "No plan"} />
        <Metric icon={<CircleDollarSign />} label="Pending" value={money.format(customer.pendingAmount)} />
        <Metric icon={<History />} label="Valid till" value={format(new Date(customer.planValidTill), "dd MMM yyyy")} />
        <Metric icon={<Cable />} label="Monthly charge" value={money.format(customerMonthlyCharge(customer, data.plans))} />
      </div>
      <div className="grid two">
        <Panel title="Customer details" icon={<CreditCard />}>
          <Info label="Set-top box" value={customer.setTopBoxNo} />
          <Info label="Card number" value={customer.cardNo} />
          <Info label="Alternate STB" value={customer.alternateSetTopBoxNo || "None"} />
          <Info label="Alternate card" value={customer.alternateCardNo || "None"} />
          <Info label="Next plan available" value={data.plans.filter((item) => item.id !== plan?.id).slice(0, 3).map((item) => item.name).join(", ")} />
        </Panel>
        <Panel title="Payment history" icon={<History />}>
          {history.map((payment) => (
            <div className="row" key={payment.id}>
              <div><strong>{money.format(payment.amount)}</strong><span>{payment.mode} | {format(new Date(payment.paidAt), "dd MMM yyyy, hh:mm a")}</span></div>
              <Badge tone="ok">Paid</Badge>
            </div>
          ))}
          {!history.length && <Empty text="No payment history yet." />}
        </Panel>
      </div>
      <div className="grid two">
        <Panel title="Renew or change plan" icon={<Router />}>
          <div className="plan-list">
            {data.plans.map((item) => <button className="plan-button" key={item.id} onClick={() => onChange(renewPlan(data, customer.id, item.id))}>{item.name}<span>{money.format(item.charge)}</span></button>)}
          </div>
        </Panel>
        <Panel title="Repair loaner box" icon={<Cable />}>
          {user.role === "admin" && (
            <form className="inline-form" onSubmit={(event: FormEvent) => { event.preventDefault(); onChange(addLoanerBox(data, customer.id, loaner)); setLoaner({ setTopBoxNo: "", cardNo: "", note: "" }); }}>
              <input required placeholder="Loaner STB number" value={loaner.setTopBoxNo} onChange={(event) => setLoaner({ ...loaner, setTopBoxNo: event.target.value })} />
              <input required placeholder="Loaner card number" value={loaner.cardNo} onChange={(event) => setLoaner({ ...loaner, cardNo: event.target.value })} />
              <input placeholder="Repair note" value={loaner.note} onChange={(event) => setLoaner({ ...loaner, note: event.target.value })} />
              <button className="primary"><Plus size={16} /> Assign</button>
            </form>
          )}
          {customer.boxes.map((box) => <Info key={box.id} label={`${box.kind} ${box.active ? "(active)" : ""}`} value={`${box.setTopBoxNo} / ${box.cardNo}`} />)}
        </Panel>
      </div>
    </section>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return <button aria-label={label} className={active ? "active" : ""} onClick={onClick}>{icon}<span>{label}</span></button>;
}

function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <header className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</header>;
}

function Panel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <section className="panel"><h2>{icon}{title}</h2>{children}</section>;
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="metric">{icon}<span>{label}</span><strong>{value}</strong></div>;
}

function Badge({ children, tone }: { children: React.ReactNode; tone: "ok" | "warn" | "danger" | "info" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="info"><span>{label}</span><strong>{value}</strong></div>;
}

function Empty({ text }: { text: string }) {
  return <p className="empty">{text}</p>;
}

function CustomerCard({ data, customer, onClick }: { data: AppData; customer: Customer; onClick: () => void }) {
  const plan = data.plans.find((item) => item.id === customer.comboPlanId || item.id === customer.currentPlanId);
  return (
    <button className="customer-card" onClick={onClick}>
      <div className="avatar">{customer.name.slice(0, 2).toUpperCase()}</div>
      <div>
        <strong>{customer.name}</strong>
        <span>{customer.address}</span>
        <small>{customer.setTopBoxNo} | {plan?.name}</small>
      </div>
      <Badge tone={customer.pendingAmount > 0 ? "warn" : "ok"}>{customer.pendingAmount > 0 ? money.format(customer.pendingAmount) : "Paid"}</Badge>
    </button>
  );
}

export default App;

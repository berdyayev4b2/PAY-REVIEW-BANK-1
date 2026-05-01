import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type TransactionType = "send" | "receive" | "topup" | "bill" | "bitcoin" | "bitcoin_receive" | "loan";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  counterparty: string;
  note?: string;
  category?: string;
  network?: string;
  createdAt: string;
  /** BTC amount string, e.g. "0.00148200" — only on bitcoin/bitcoin_receive */
  btcAmount?: string;
  /** Destination wallet address — only on bitcoin sends */
  walletAddress?: string;
}

export interface Contact {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
}

const STORAGE_KEY = "payreview.wallet.v3";
const ONBOARDING_KEY = "payreview.onboarded.v1";

const SEED_BALANCE = 52_467_000;

const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-seed-1",
    type: "send",
    amount: -125_000,
    counterparty: "Mark Anderson",
    note: "Office lease — May",
    category: "Bank Transfer",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    id: "tx-seed-2",
    type: "receive",
    amount: 250_000,
    counterparty: "Acme Corp Payroll",
    note: "Salary deposit",
    category: "Income",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
  },
  {
    id: "tx-seed-3",
    type: "bill",
    amount: -5_000,
    counterparty: "Verizon Wireless",
    note: "Mobile bill",
    category: "Bills",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
  },
  {
    id: "tx-seed-4",
    type: "send",
    amount: -42_75,
    counterparty: "Sara Chen",
    note: "Dinner split",
    category: "PayPal",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 78).toISOString(),
  },
  {
    id: "tx-seed-5",
    type: "receive",
    amount: 18_500,
    counterparty: "Daniel Park",
    note: "Project payment",
    category: "Cash App",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
  },
  {
    id: "tx-seed-6",
    type: "bitcoin",
    amount: -75_000,
    counterparty: "Bitcoin Network",
    note: "BTC purchase 0.00074 BTC",
    category: "Bitcoin",
    btcAmount: "0.00074000",
    walletAddress: "1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf1b",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
  },
  {
    id: "tx-seed-7",
    type: "bitcoin_receive",
    amount: 0,
    counterparty: "Bitcoin Network",
    note: "BTC credited 0.00074 BTC",
    category: "Bitcoin",
    btcAmount: "0.00074000",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
  },
];

export const CONTACTS: Contact[] = [
  { id: "c1", name: "Mark Anderson", handle: "@markand", initials: "MA", color: "#2a7fff" },
  { id: "c2", name: "Sara Chen", handle: "@sarachen", initials: "SC", color: "#f5b800" },
  { id: "c3", name: "Daniel Park", handle: "@dpark", initials: "DP", color: "#34d399" },
  { id: "c4", name: "Priya Shah", handle: "@priya", initials: "PS", color: "#a78bfa" },
  { id: "c5", name: "Jordan Lee", handle: "@jlee", initials: "JL", color: "#f472b6" },
  { id: "c6", name: "Alex Romero", handle: "@aromero", initials: "AR", color: "#fb923c" },
  { id: "c7", name: "Emma Wilson", handle: "@emmaw", initials: "EW", color: "#22d3ee" },
  { id: "c8", name: "Liam Patel", handle: "@liampatel", initials: "LP", color: "#f87171" },
];

interface WalletState {
  balance: number;
  btcSatoshis: number; // total simulated BTC holdings in satoshis
  transactions: Transaction[];
  hydrated: boolean;
}

interface WalletContextValue extends WalletState {
  addFunds: (amount: number, note?: string) => void;
  sendMoney: (contact: Contact, amount: number, note?: string, network?: string) => void;
  requestMoney: (contact: Contact, amount: number, note?: string) => void;
  payBill: (biller: string, amount: number) => void;
  buyBitcoin: (amountCents: number, btcAmount: string, walletAddress: string) => void;
  resetWallet: () => Promise<void>;
  getTransaction: (id: string) => Transaction | undefined;
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

function makeId(): string {
  return Date.now().toString() + Math.random().toString(36).slice(2, 9);
}

/** Convert BTC string like "0.00148200" to satoshis */
function btcToSats(btc: string): number {
  return Math.round(parseFloat(btc) * 1e8);
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WalletState>({
    balance: SEED_BALANCE,
    btcSatoshis: btcToSats("0.00074000"), // seed BTC from seed tx
    transactions: SEED_TRANSACTIONS,
    hydrated: false,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && !cancelled) {
          const parsed = JSON.parse(raw) as Omit<WalletState, "hydrated">;
          setState({
            balance: parsed.balance ?? SEED_BALANCE,
            btcSatoshis: parsed.btcSatoshis ?? btcToSats("0.00074000"),
            transactions: parsed.transactions ?? SEED_TRANSACTIONS,
            hydrated: true,
          });
          return;
        }
      } catch {
        /* fall through */
      }
      if (!cancelled) setState((s) => ({ ...s, hydrated: true }));
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ balance: state.balance, btcSatoshis: state.btcSatoshis, transactions: state.transactions }),
    ).catch(() => {});
  }, [state.balance, state.btcSatoshis, state.transactions, state.hydrated]);

  const pushTransactions = useCallback(
    (txs: Array<{ delta: number; tx: Omit<Transaction, "id" | "createdAt"> }>, btcDelta = 0) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        balance: prev.balance + txs.reduce((s, t) => s + t.delta, 0),
        btcSatoshis: prev.btcSatoshis + btcDelta,
        transactions: [
          ...txs.map(({ tx }) => ({ ...tx, id: makeId(), createdAt: now })),
          ...prev.transactions,
        ],
      }));
    },
    [],
  );

  const pushTransaction = useCallback(
    (delta: number, tx: Omit<Transaction, "id" | "createdAt">) => {
      pushTransactions([{ delta, tx }]);
    },
    [pushTransactions],
  );

  const addFunds = useCallback<WalletContextValue["addFunds"]>(
    (amount, note) => {
      pushTransaction(amount, {
        type: "topup",
        amount,
        counterparty: "Stripe Deposit",
        note: note ?? "Card deposit",
        category: "Top-up",
      });
    },
    [pushTransaction],
  );

  const sendMoney = useCallback<WalletContextValue["sendMoney"]>(
    (contact, amount, note, network) => {
      pushTransaction(-amount, {
        type: "send",
        amount: -amount,
        counterparty: contact.name,
        note,
        category: network ?? "Transfer",
        network,
      });
    },
    [pushTransaction],
  );

  const requestMoney = useCallback<WalletContextValue["requestMoney"]>(
    (contact, amount, note) => {
      pushTransaction(amount, {
        type: "receive",
        amount,
        counterparty: contact.name,
        note: note ?? "Payment request",
        category: "Income",
      });
    },
    [pushTransaction],
  );

  const payBill = useCallback<WalletContextValue["payBill"]>(
    (biller, amount) => {
      pushTransaction(-amount, {
        type: "bill",
        amount: -amount,
        counterparty: biller,
        category: "Bills",
      });
    },
    [pushTransaction],
  );

  const buyBitcoin = useCallback<WalletContextValue["buyBitcoin"]>(
    (amountCents, btcAmount, walletAddress) => {
      const sats = btcToSats(btcAmount);
      // Two transactions: USD debit + BTC credit (amount=0, tracked via btcSatoshis)
      pushTransactions(
        [
          {
            delta: -amountCents,
            tx: {
              type: "bitcoin",
              amount: -amountCents,
              counterparty: "Bitcoin Network",
              note: `Sent ${btcAmount} BTC to ${walletAddress.slice(0, 8)}…${walletAddress.slice(-6)}`,
              category: "Bitcoin",
              btcAmount,
              walletAddress,
            },
          },
          {
            delta: 0,
            tx: {
              type: "bitcoin_receive",
              amount: 0,
              counterparty: "Bitcoin Network",
              note: `Received ${btcAmount} BTC — wallet credited`,
              category: "Bitcoin",
              btcAmount,
              walletAddress,
            },
          },
        ],
        sats,
      );
    },
    [pushTransactions],
  );

  const resetWallet = useCallback(async () => {
    await AsyncStorage.multiRemove([STORAGE_KEY, ONBOARDING_KEY]);
    setState({
      balance: SEED_BALANCE,
      btcSatoshis: btcToSats("0.00074000"),
      transactions: SEED_TRANSACTIONS,
      hydrated: true,
    });
  }, []);

  const getTransaction = useCallback(
    (id: string) => state.transactions.find((t) => t.id === id),
    [state.transactions],
  );

  const value = useMemo<WalletContextValue>(
    () => ({ ...state, addFunds, sendMoney, requestMoney, payBill, buyBitcoin, resetWallet, getTransaction }),
    [state, addFunds, sendMoney, requestMoney, payBill, buyBitcoin, resetWallet, getTransaction],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}

export const ONBOARDING_STORAGE_KEY = ONBOARDING_KEY;

'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';
import { EXPENSE_CATEGORIES } from '@/lib/tasks';

function monthKey(dateStr) {
  return dateStr.slice(0, 7); // YYYY-MM
}

export default function BudgetPage() {
  const supabase = useMemo(() => supabaseBrowser(), []);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    amount: '',
    category: EXPENSE_CATEGORIES[0],
    paid_by: 'Darcy',
    note: '',
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('expenses')
      .select('*')
      .order('date', { ascending: false })
      .limit(100);
    setExpenses(data || []);
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount) return;

    await supabase.from('expenses').insert({
      amount: parseFloat(form.amount),
      category: form.category,
      paid_by: form.paid_by,
      note: form.note || null,
      date: form.date,
    });

    setForm((f) => ({ ...f, amount: '', note: '' }));
    load();
  }

  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthExpenses = expenses.filter((e) => monthKey(e.date) === thisMonth);
  const total = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const darcyPaid = monthExpenses
    .filter((e) => e.paid_by === 'Darcy')
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const bryanPaid = monthExpenses
    .filter((e) => e.paid_by === 'Bryan')
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const halfEach = total / 2;
  const balance = darcyPaid - halfEach; // positive: Bryan owes Darcy; negative: Darcy owes Bryan

  const byCategory = EXPENSE_CATEGORIES.map((cat) => ({
    cat,
    total: monthExpenses.filter((e) => e.category === cat).reduce((s, e) => s + Number(e.amount), 0),
  })).filter((c) => c.total > 0);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-black/5 p-4">
        <p className="text-xs text-ink/50 mb-1">This month</p>
        <p className="text-2xl font-bold mb-3">${total.toFixed(2)}</p>
        <div className="text-xs text-ink/60 space-y-1">
          <p>Darcy paid ${darcyPaid.toFixed(2)} · Bryan paid ${bryanPaid.toFixed(2)}</p>
          {Math.abs(balance) < 0.01 ? (
            <p className="font-semibold text-amber">Even — nobody owes anybody</p>
          ) : balance > 0 ? (
            <p className="font-semibold text-amber">Bryan owes Darcy ${balance.toFixed(2)}</p>
          ) : (
            <p className="font-semibold text-amber">Darcy owes Bryan ${Math.abs(balance).toFixed(2)}</p>
          )}
        </div>
        {byCategory.length > 0 && (
          <div className="mt-3 pt-3 border-t border-black/5 space-y-1">
            {byCategory.map((c) => (
              <div key={c.cat} className="flex justify-between text-xs text-ink/60">
                <span>{c.cat}</span>
                <span>${c.total.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-black/5 p-4 space-y-3">
        <p className="font-bold text-sm">Add expense</p>
        <input
          type="number"
          step="0.01"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          className="w-full border border-black/10 rounded-lg px-3 py-2 text-sm"
          required
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="w-full border border-black/10 rounded-lg px-3 py-2 text-sm"
        >
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <div className="flex gap-2">
          {['Darcy', 'Bryan'].map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => setForm({ ...form, paid_by: p })}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold border ${
                form.paid_by === p ? 'bg-ink text-white border-ink' : 'border-black/10 text-ink/60'
              }`}
            >
              {p} paid
            </button>
          ))}
        </div>
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="w-full border border-black/10 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Note (optional)"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          className="w-full border border-black/10 rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="w-full bg-amber text-white py-2 rounded-lg text-sm font-semibold">
          Add
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-black/5 p-4">
        <p className="font-bold text-sm mb-2">Recent</p>
        {loading ? (
          <p className="text-sm text-ink/40">Loading…</p>
        ) : expenses.length === 0 ? (
          <p className="text-sm text-ink/40">No expenses logged yet.</p>
        ) : (
          <div className="space-y-2">
            {expenses.slice(0, 20).map((e) => (
              <div key={e.id} className="flex justify-between text-sm border-b border-black/5 pb-2 last:border-0">
                <div>
                  <p className="font-medium">{e.category}{e.note ? ` · ${e.note}` : ''}</p>
                  <p className="text-xs text-ink/40">{e.date} · {e.paid_by}</p>
                </div>
                <p className="font-semibold">${Number(e.amount).toFixed(2)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useState, useMemo, useActionState, useEffect } from 'react';
import {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  resetAllTransactions,
  addCategory,
  updateCategory,
  deleteCategory,
  type ActionResult,
} from './actions';

export interface Category {
  id: number;
  name: string;
}

export interface Transaction {
  id: number;
  amount: number;
  type: string;
  category_id: number;
  note?: string | null;
  created_at: string;
  categories?: { name: string } | null;
}

interface TransactionViewProps {
  transactions: Transaction[];
  categories: Category[];
  userEmail?: string;
  children?: React.ReactNode;
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  );
}

function ErrorMsg({ msg }: { msg: string }) {
  return <p className="text-xs text-rose-400 mt-2">{msg}</p>;
}

// Reusable smooth popup modal (fade + scale/slide, Esc & backdrop close)
function Modal({
  title,
  onClose,
  disabled = false,
  maxWidth = 'max-w-lg',
  children,
}: {
  title: string;
  onClose: () => void;
  disabled?: boolean;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !disabled) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, disabled]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget && !disabled) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
    >
      <div
        className={`bg-zinc-900 border border-zinc-800 rounded-2xl w-full ${maxWidth} p-6 shadow-2xl relative animate-modal-in max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800 mb-5">
          <h3 className="text-lg font-bold text-zinc-100">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={disabled}
            aria-label="Tutup"
            className="text-zinc-400 hover:text-zinc-100 p-1.5 rounded-lg hover:bg-zinc-800 transition disabled:opacity-50"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Shared form fields for Add & Edit transaction modals
function TransactionFormFields({
  categories,
  defaultDate,
  defaultType = 'pengeluaran',
  defaultCategoryId = '',
  defaultAmount,
  defaultNote = '',
  pending,
}: {
  categories: Category[];
  defaultDate: string;
  defaultType?: string;
  defaultCategoryId?: number | string;
  defaultAmount?: number;
  defaultNote?: string;
  pending: boolean;
}) {
  const inputClass =
    'w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition placeholder:text-zinc-500 disabled:opacity-50';

  return (
    <>
      <div>
        <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
          Tanggal Transaksi
        </label>
        <input type="date" name="date" defaultValue={defaultDate} required disabled={pending} className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
            Jenis
          </label>
          <select name="type" defaultValue={defaultType} required disabled={pending} className={inputClass}>
            <option value="pengeluaran">Pengeluaran</option>
            <option value="pemasukan">Pemasukan</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
            Kategori
          </label>
          <select name="category_id" defaultValue={defaultCategoryId} required disabled={pending} className={inputClass}>
            <option value="">Pilih...</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
          Nominal (Rp)
        </label>
        <input
          type="number"
          name="amount"
          min="1"
          defaultValue={defaultAmount}
          required
          disabled={pending}
          placeholder="Contoh: 75000"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
          Catatan / Keterangan
        </label>
        <input
          type="text"
          name="note"
          defaultValue={defaultNote}
          disabled={pending}
          placeholder="Contoh: Beli kopi, Gaji bulanan"
          className={inputClass}
        />
      </div>
    </>
  );
}

// ── Modals ────────────────────────────────────────────────

function AddTransactionModal({
  categories,
  todayDate,
  onClose,
}: {
  categories: Category[];
  todayDate: string;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await addTransaction(prev, fd);
      if ('success' in res) onClose();
      return res;
    },
    null
  );

  return (
    <Modal title="Tambah Transaksi" onClose={onClose} disabled={pending}>
      <form action={formAction} className="space-y-4">
        <TransactionFormFields categories={categories} defaultDate={todayDate} pending={pending} />

        {state && 'error' in state && <ErrorMsg msg={state.error} />}

        <div className="flex items-center justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={pending}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {pending ? <><Spinner /> Menyimpan...</> : 'Simpan Transaksi'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EditTransactionModal({
  trx,
  categories,
  onClose,
}: {
  trx: Transaction;
  categories: Category[];
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await updateTransaction(prev, fd);
      if ('success' in res) onClose();
      return res;
    },
    null
  );

  const defaultDate = new Date(trx.created_at).toLocaleDateString('en-CA');

  return (
    <Modal title="Edit Transaksi" onClose={onClose} disabled={pending}>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="id" value={trx.id} />

        <TransactionFormFields
          categories={categories}
          defaultDate={defaultDate}
          defaultType={trx.type}
          defaultCategoryId={trx.category_id}
          defaultAmount={trx.amount}
          defaultNote={trx.note || ''}
          pending={pending}
        />

        {state && 'error' in state && <ErrorMsg msg={state.error} />}

        <div className="flex items-center justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={pending}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {pending ? <><Spinner /> Menyimpan...</> : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteConfirmModal({
  trx,
  onClose,
}: {
  trx: Transaction;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await deleteTransaction(prev, fd);
      if ('success' in res) onClose();
      return res;
    },
    null
  );

  const isExpense = trx.type === 'pengeluaran';
  const dateFormatted = new Date(trx.created_at).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Modal title="Hapus Transaksi" onClose={onClose} disabled={pending} maxWidth="max-w-md">
      <div className="space-y-4">
        <p className="text-sm text-zinc-300">
          Apakah Anda yakin ingin menghapus transaksi berikut? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-100 truncate">
              {trx.categories?.name || 'Tanpa Kategori'}
            </p>
            <p className="text-xs text-zinc-400 truncate">
              {dateFormatted}{trx.note ? ` · ${trx.note}` : ''}
            </p>
          </div>
          <span className={`text-sm font-bold whitespace-nowrap ${isExpense ? 'text-rose-400' : 'text-emerald-400'}`}>
            {isExpense ? '- ' : '+ '}Rp {Number(trx.amount).toLocaleString('id-ID')}
          </span>
        </div>

        {state && 'error' in state && <ErrorMsg msg={state.error} />}

        <form action={formAction} className="flex items-center justify-end gap-3 pt-2">
          <input type="hidden" name="id" value={trx.id} />
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={pending}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/25 transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {pending ? <><Spinner /> Menghapus...</> : 'Ya, Hapus'}
          </button>
        </form>
      </div>
    </Modal>
  );
}

function ResetHistoryModal({
  count,
  onClose,
}: {
  count: number;
  onClose: () => void;
}) {
  const [confirmText, setConfirmText] = useState('');
  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await resetAllTransactions(prev, fd);
      if ('success' in res) onClose();
      return res;
    },
    null
  );

  const isConfirmed = confirmText.trim() === 'RESET';

  return (
    <Modal title="Reset Semua Riwayat" onClose={onClose} disabled={pending} maxWidth="max-w-md">
      <form action={formAction} className="space-y-4">
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs sm:text-sm text-rose-300 leading-relaxed">
          Tindakan ini akan menghapus permanen <strong>{count} transaksi</strong> dan mengembalikan
          Total Saldo, Pemasukan, Pengeluaran, serta Grafik ke <strong>Rp 0</strong>. Kategori Anda
          tetap aman.
        </div>

        <div>
          <label
            htmlFor="confirmText"
            className="block text-xs font-semibold text-zinc-300 mb-1.5"
          >
            Ketik <span className="text-rose-400 font-bold">RESET</span> untuk melanjutkan
          </label>
          <input
            id="confirmText"
            name="confirmText"
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            disabled={pending}
            autoComplete="off"
            placeholder="RESET"
            className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition placeholder:text-zinc-600 disabled:opacity-50"
          />
        </div>

        {state && 'error' in state && <ErrorMsg msg={state.error} />}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={pending || !isConfirmed}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/25 transition active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {pending ? <><Spinner /> Mereset...</> : 'Reset Semua Riwayat'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CategoryManagerModal({
  categories,
  onClose,
}: {
  categories: Category[];
  onClose: () => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [addState, addAction, addPending] = useActionState(addCategory, null);
  const [editState, editAction, editPending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await updateCategory(prev, fd);
      if ('success' in res) setEditingId(null);
      return res;
    },
    null
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await deleteCategory(prev, fd);
      if ('success' in res) setDeletingId(null);
      return res;
    },
    null
  );

  return (
    <Modal title={`Kelola Kategori (${categories.length})`} onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-4">
        <ul className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
          {categories.length === 0 ? (
            <li className="text-xs text-zinc-500 text-center py-6">Belum ada kategori</li>
          ) : (
            categories.map((cat) => {
              const isEditingThis = editingId === cat.id;
              const isDeletingThis = deletingId === cat.id;

              return (
                <li key={cat.id} className="flex flex-col gap-1">
                  {isEditingThis ? (
                    <form
                      action={(fd) => {
                        fd.append('id', String(cat.id));
                        editAction(fd);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        name="name"
                        defaultValue={cat.name}
                        autoFocus
                        disabled={editPending}
                        maxLength={50}
                        className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                      />
                      <button
                        type="submit"
                        disabled={editPending}
                        className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold disabled:opacity-50 shrink-0"
                      >
                        {editPending ? <Spinner /> : 'Simpan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-xs text-zinc-500 hover:text-zinc-300 shrink-0"
                      >
                        Batal
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-950/60 border border-zinc-800/80 hover:border-zinc-700/80 transition">
                      <span className="flex-1 text-xs font-medium text-zinc-200 truncate">{cat.name}</span>
                      <button
                        type="button"
                        onClick={() => setEditingId(cat.id)}
                        className="p-1 text-zinc-500 hover:text-indigo-400 transition"
                        title="Ubah nama"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <form
                        action={(fd) => {
                          fd.append('id', String(cat.id));
                          setDeletingId(cat.id);
                          deleteAction(fd);
                        }}
                      >
                        <button
                          type="submit"
                          disabled={deletePending && isDeletingThis}
                          className="p-1 text-zinc-500 hover:text-rose-400 transition disabled:opacity-50"
                          title="Hapus kategori"
                        >
                          {deletePending && isDeletingThis ? (
                            <Spinner />
                          ) : (
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          )}
                        </button>
                      </form>
                    </div>
                  )}
                  {isDeletingThis && deleteState && 'error' in deleteState && (
                    <span className="text-[11px] text-rose-400 pl-2">{deleteState.error}</span>
                  )}
                </li>
              );
            })
          )}
        </ul>

        {editState && 'error' in editState && <ErrorMsg msg={editState.error} />}

        <form action={addAction} className="flex items-center gap-2 pt-3 border-t border-zinc-800">
          <input
            name="name"
            placeholder="Nama kategori baru..."
            disabled={addPending}
            maxLength={50}
            className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 transition placeholder:text-zinc-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={addPending}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
          >
            {addPending ? <Spinner /> : '+ Tambah'}
          </button>
        </form>
        {addState && 'error' in addState && <ErrorMsg msg={addState.error} />}
      </div>
    </Modal>
  );
}

// ── Main Single-Page View ─────────────────────────────────

export default function TransactionView({
  transactions,
  categories,
  userEmail,
  children,
}: TransactionViewProps) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'pemasukan' | 'pengeluaran'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [editingTrx, setEditingTrx] = useState<Transaction | null>(null);
  const [deletingTrx, setDeletingTrx] = useState<Transaction | null>(null);

  const todayDate = useMemo(() => new Date().toLocaleDateString('en-CA'), []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((trx) => {
      const matchType = filterType === 'all' || trx.type === filterType;
      const matchCategory = selectedCategory === 'all' || String(trx.category_id) === selectedCategory;
      const matchSearch =
        search.trim() === '' ||
        (trx.note?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
        (trx.categories?.name?.toLowerCase().includes(search.toLowerCase()) ?? false);
      return matchType && matchCategory && matchSearch;
    });
  }, [transactions, filterType, selectedCategory, search]);

  return (
    <div className="space-y-8">
      {/* Header Banner + Quick Modal Triggers */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-800/80">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">Dashboard Overview</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Selamat datang kembali,{' '}
            <span className="font-semibold text-zinc-200">{userEmail}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowCategoryModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 transition active:scale-[0.99]"
          >
            <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-5 5a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 10V5a2 2 0 012-2z" />
            </svg>
            Kategori
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition active:scale-[0.99]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tambah Transaksi
          </button>
        </div>
      </div>

      {/* Server-rendered Metrics & Charts */}
      {children}

      {/* Full-width Riwayat Transaksi Section */}
      <section
        id="transaksi"
        className="scroll-mt-6 bg-zinc-900 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-zinc-100">Riwayat Transaksi</h3>
            <p className="text-xs text-zinc-400">Total {filteredTransactions.length} data ditemukan</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-zinc-950/80 p-1 rounded-xl border border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${filterType === 'all' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setFilterType('pemasukan')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${filterType === 'pemasukan' ? 'bg-emerald-500/20 text-emerald-400 font-semibold shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                Pemasukan
              </button>
              <button
                type="button"
                onClick={() => setFilterType('pengeluaran')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${filterType === 'pengeluaran' ? 'bg-rose-500/20 text-rose-400 font-semibold shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                Pengeluaran
              </button>
            </div>
            {transactions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition active:scale-[0.99]"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset Riwayat
              </button>
            )}
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Cari catatan atau kategori..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 bg-zinc-950/70 border border-zinc-800 rounded-xl text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 transition placeholder:text-zinc-500"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-950/70 border border-zinc-800 rounded-xl text-xs sm:text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 transition"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto rounded-xl border border-zinc-800/80">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] uppercase tracking-wider text-zinc-400 bg-zinc-950/90 border-b border-zinc-800">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Catatan</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-zinc-500">
                    Tidak ada transaksi yang cocok.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((trx) => {
                  const isExpense = trx.type === 'pengeluaran';
                  const dateFormatted = new Date(trx.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });

                  return (
                    <tr key={trx.id} className="hover:bg-zinc-800/30 transition-colors">
                      <td className="px-4 py-3 text-xs text-zinc-400 whitespace-nowrap">{dateFormatted}</td>
                      <td className="px-4 py-3 text-xs font-medium text-zinc-200">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700/60 text-zinc-300">
                          {trx.categories?.name || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-300 max-w-[260px] truncate" title={trx.note || ''}>
                        {trx.note || '-'}
                      </td>
                      <td className={`px-4 py-3 text-xs sm:text-sm font-bold text-right whitespace-nowrap ${isExpense ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {isExpense ? '- ' : '+ '}Rp {Number(trx.amount).toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingTrx(trx)}
                            aria-label="Edit Transaksi"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800 transition"
                            title="Edit Transaksi"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTrx(trx)}
                            aria-label="Hapus Transaksi"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                            title="Hapus Transaksi"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Smooth Popup Modals */}
      {showAddModal && (
        <AddTransactionModal
          categories={categories}
          todayDate={todayDate}
          onClose={() => setShowAddModal(false)}
        />
      )}
      {showCategoryModal && (
        <CategoryManagerModal
          categories={categories}
          onClose={() => setShowCategoryModal(false)}
        />
      )}
      {editingTrx && (
        <EditTransactionModal
          trx={editingTrx}
          categories={categories}
          onClose={() => setEditingTrx(null)}
        />
      )}
      {deletingTrx && (
        <DeleteConfirmModal
          trx={deletingTrx}
          onClose={() => setDeletingTrx(null)}
        />
      )}
      {showResetModal && (
        <ResetHistoryModal
          count={transactions.length}
          onClose={() => setShowResetModal(false)}
        />
      )}
    </div>
  );
}

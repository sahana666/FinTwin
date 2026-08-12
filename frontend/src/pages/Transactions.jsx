import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { transactionApi } from "../services/api";

const initialForm = {
  type: "expense",
  amount: "",
  category: "",
  description: "",
  date: new Date().toISOString().split("T")[0],
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const Transactions = () => {
  const [transactions, setTransactions] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [typeFilter, setTypeFilter] =
    useState("all");

  const [showModal, setShowModal] =
    useState(false);

  const [form, setForm] =
    useState(initialForm);

  const [submitting, setSubmitting] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState(null);

  const fetchTransactions =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await transactionApi.getAll();

        setTransactions(
          response.data.data || []
        );
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            "Unable to load transactions."
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransactions =
    useMemo(() => {
      return transactions.filter(
        (transaction) => {
          const matchesType =
            typeFilter === "all" ||
            transaction.type === typeFilter;

          const searchText =
            search.trim().toLowerCase();

          const matchesSearch =
            !searchText ||
            transaction.description
              ?.toLowerCase()
              .includes(searchText) ||
            transaction.category
              ?.toLowerCase()
              .includes(searchText);

          return (
            matchesType &&
            matchesSearch
          );
        }
      );
    }, [transactions, typeFilter, search]);

  const totals = useMemo(() => {
    return transactions.reduce(
      (result, transaction) => {
        const amount = Number(
          transaction.amount || 0
        );

        if (transaction.type === "income") {
          result.income += amount;
        } else {
          result.expenses += amount;
        }

        return result;
      },
      {
        income: 0,
        expenses: 0,
      }
    );
  }, [transactions]);

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.amount || Number(form.amount) <= 0) {
      return;
    }

    try {
      setSubmitting(true);

      await transactionApi.create({
        type: form.type,
        amount: Number(form.amount),
        category:
          form.category.trim(),
        description:
          form.description.trim(),
        date: form.date,
      });

      setForm(initialForm);
      setShowModal(false);

      await fetchTransactions();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to create transaction."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed =
      window.confirm(
        "Delete this transaction?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);

      await transactionApi.delete(id);

      setTransactions((current) =>
        current.filter(
          (transaction) =>
            transaction._id !== id
        )
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to delete transaction."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Money activity
          </p>

          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
            Transactions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track income and expenses that shape your financial picture.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setShowModal(true)
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800"
        >
          <Plus size={18} />
          Add transaction
        </button>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ArrowUpRight size={19} />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Total income
              </p>

              <p className="mt-1 text-xl font-semibold text-slate-950">
                {formatCurrency(
                  totals.income
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <ArrowDownLeft size={19} />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Total expenses
              </p>

              <p className="mt-1 text-xl font-semibold text-slate-950">
                {formatCurrency(
                  totals.expenses
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Net cash flow
            </p>

            <p
              className={`mt-1 text-xl font-semibold ${
                totals.income -
                  totals.expenses >=
                0
                  ? "text-emerald-600"
                  : "text-red-600"
              }`}
            >
              {formatCurrency(
                totals.income -
                  totals.expenses
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search transactions..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1">
            {[
              ["all", "All"],
              ["income", "Income"],
              ["expense", "Expenses"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  setTypeFilter(value)
                }
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  typeFilter === value
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({
                length: 6,
              }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : filteredTransactions.length ===
            0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                <WalletIcon />
              </div>

              <h2 className="mt-4 text-sm font-semibold text-slate-800">
                No transactions found
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Try changing your filters or add a new transaction.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Transaction
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Type
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Category
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Date
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Amount
                  </th>

                  <th className="px-6 py-4" />
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map(
                  (transaction) => {
                    const isIncome =
                      transaction.type ===
                      "income";

                    return (
                      <tr
                        key={transaction._id}
                        className="border-b border-slate-50 transition last:border-0 hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4">
                          <p className="text-sm font-semibold text-slate-800">
                            {transaction.description ||
                              "Untitled transaction"}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              isIncome
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {isIncome ? (
                              <ArrowUpRight
                                size={13}
                              />
                            ) : (
                              <ArrowDownLeft
                                size={13}
                              />
                            )}

                            {isIncome
                              ? "Income"
                              : "Expense"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="text-sm capitalize text-slate-500">
                            {transaction.category ||
                              "Other"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-500">
                          {new Date(
                            transaction.date
                          ).toLocaleDateString(
                            "en-IN"
                          )}
                        </td>

                        <td
                          className={`px-6 py-4 text-right text-sm font-semibold ${
                            isIncome
                              ? "text-emerald-600"
                              : "text-slate-800"
                          }`}
                        >
                          {isIncome
                            ? "+"
                            : "-"}
                          {formatCurrency(
                            transaction.amount
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            disabled={
                              deletingId ===
                              transaction._id
                            }
                            onClick={() =>
                              handleDelete(
                                transaction._id
                              )
                            }
                            aria-label="Delete transaction"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2
                              size={16}
                            />
                          </button>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Add modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setShowModal(false);
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Add transaction
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Record income or an expense.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowModal(false)
                }
                aria-label="Close"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      type: "income",
                    }))
                  }
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    form.type === "income"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  Income
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      type: "expense",
                    }))
                  }
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    form.type === "expense"
                      ? "border-red-500 bg-red-50 text-red-700"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  Expense
                </button>
              </div>

              <div>
                <label
                  htmlFor="amount"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Amount
                </label>

                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="5000"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Category
                </label>

                <input
                  id="category"
                  name="category"
                  type="text"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Food, Salary, Rent..."
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>

                <input
                  id="description"
                  name="description"
                  type="text"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Monthly salary"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="date"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Date
                </label>

                <input
                  id="date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : "Save transaction"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const WalletIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="text-slate-400"
  >
    <path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6" />
    <path d="M16 13h.01" />
  </svg>
);

export default Transactions;
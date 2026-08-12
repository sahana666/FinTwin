import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Car,
  CreditCard,
  Landmark,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Wallet,
  X,
} from "lucide-react";

import {
  assetApi,
  liabilityApi,
} from "../services/api";

const initialAssetForm = {
  name: "",
  type: "cash",
  currentValue: "",
  expectedAnnualGrowth: "",
  isLiquid: true,
  purchaseValue: "",
  acquiredDate: "",
  notes: "",
};

const initialLiabilityForm = {
  name: "",
  type: "personal_loan",
  originalPrincipal: "",
  remainingAmount: "",
  annualInterestRate: "",
  monthlyPayment: "",
  remainingMonths: "",
  dueDay: "",
  notes: "",
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const assetIcons = {
  cash: Wallet,
  bank_account: Landmark,
  fixed_deposit: Landmark,
  stocks: ShieldCheck,
  mutual_fund: ShieldCheck,
  gold: ShieldCheck,
  real_estate: Building2,
  vehicle: Car,
  retirement: ShieldCheck,
  other: Landmark,
};

const liabilityIcons = {
  personal_loan: Landmark,
  home_loan: Building2,
  education_loan: Landmark,
  vehicle_loan: Car,
  credit_card: CreditCard,
  emi: CreditCard,
  other: CreditCard,
};

const formatType = (value) => {
  return String(value || "other")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
};

const AssetsLiabilities = () => {
  const [assets, setAssets] = useState([]);
  const [liabilities, setLiabilities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [assetModal, setAssetModal] = useState(false);
  const [liabilityModal, setLiabilityModal] =
    useState(false);

  const [editingAsset, setEditingAsset] =
    useState(null);

  const [editingLiability, setEditingLiability] =
    useState(null);

  const [assetForm, setAssetForm] =
    useState(initialAssetForm);

  const [liabilityForm, setLiabilityForm] =
    useState(initialLiabilityForm);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] =
    useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        assetsResponse,
        liabilitiesResponse,
      ] = await Promise.all([
        assetApi.getAll(),
        liabilityApi.getAll(),
      ]);

      setAssets(
        assetsResponse.data.data || []
      );

      setLiabilities(
        liabilitiesResponse.data.data || []
      );
    } catch (err) {
      console.error(
        "Assets/Liabilities error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load assets and liabilities."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totals = useMemo(() => {
    const totalAssets = assets.reduce(
      (sum, asset) =>
        sum + Number(asset.currentValue || 0),
      0
    );

    const totalLiabilities =
      liabilities.reduce(
        (sum, liability) =>
          sum +
          Number(
            liability.remainingAmount || 0
          ),
        0
      );

    return {
      totalAssets,
      totalLiabilities,
      netWorth:
        totalAssets - totalLiabilities,
    };
  }, [assets, liabilities]);

  const openAddAsset = () => {
    setEditingAsset(null);
    setAssetForm(initialAssetForm);
    setAssetModal(true);
  };

  const openEditAsset = (asset) => {
    setEditingAsset(asset);

    setAssetForm({
      name: asset.name || "",
      type: asset.type || "cash",
      currentValue:
        asset.currentValue ?? "",
      expectedAnnualGrowth:
        asset.expectedAnnualGrowth ?? "",
      isLiquid:
        asset.isLiquid ?? true,
      purchaseValue:
        asset.purchaseValue ?? "",
      acquiredDate: asset.acquiredDate
        ? new Date(asset.acquiredDate)
            .toISOString()
            .split("T")[0]
        : "",
      notes: asset.notes || "",
    });

    setAssetModal(true);
  };

  const openAddLiability = () => {
    setEditingLiability(null);
    setLiabilityForm(
      initialLiabilityForm
    );
    setLiabilityModal(true);
  };

  const openEditLiability = (
    liability
  ) => {
    setEditingLiability(liability);

    setLiabilityForm({
      name: liability.name || "",
      type:
        liability.type ||
        "personal_loan",
      originalPrincipal:
        liability.originalPrincipal ?? "",
      remainingAmount:
        liability.remainingAmount ?? "",
      annualInterestRate:
        liability.annualInterestRate ?? "",
      monthlyPayment:
        liability.monthlyPayment ?? "",
      remainingMonths:
        liability.remainingMonths ?? "",
      dueDay: liability.dueDay ?? "",
      notes: liability.notes || "",
    });

    setLiabilityModal(true);
  };

  const handleAssetChange = (
    event
  ) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setAssetForm((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  const handleLiabilityChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setLiabilityForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const saveAsset = async (event) => {
    event.preventDefault();

    if (
      !assetForm.name.trim() ||
      assetForm.currentValue === "" ||
      Number(assetForm.currentValue) < 0
    ) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: assetForm.name.trim(),
        type: assetForm.type,
        currentValue: Number(
          assetForm.currentValue
        ),
        expectedAnnualGrowth:
          assetForm.expectedAnnualGrowth === ""
            ? 0
            : Number(
                assetForm.expectedAnnualGrowth
              ),
        isLiquid: assetForm.isLiquid,
        purchaseValue:
          assetForm.purchaseValue === ""
            ? null
            : Number(
                assetForm.purchaseValue
              ),
        acquiredDate:
          assetForm.acquiredDate || null,
        notes: assetForm.notes.trim(),
      };

      if (editingAsset) {
        await assetApi.update(
          editingAsset._id,
          payload
        );
      } else {
        await assetApi.create(payload);
      }

      setAssetModal(false);
      setEditingAsset(null);
      setAssetForm(initialAssetForm);

      await fetchData();
    } catch (err) {
      console.error(
        "Save asset error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to save asset."
      );
    } finally {
      setSaving(false);
    }
  };

  const saveLiability = async (
    event
  ) => {
    event.preventDefault();

    if (
      !liabilityForm.name.trim() ||
      liabilityForm.originalPrincipal === "" ||
      liabilityForm.remainingAmount === "" ||
      liabilityForm.monthlyPayment === "" ||
      liabilityForm.remainingMonths === ""
    ) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: liabilityForm.name.trim(),
        type: liabilityForm.type,

        originalPrincipal: Number(
          liabilityForm.originalPrincipal
        ),

        remainingAmount: Number(
          liabilityForm.remainingAmount
        ),

        annualInterestRate:
          liabilityForm.annualInterestRate === ""
            ? 0
            : Number(
                liabilityForm.annualInterestRate
              ),

        monthlyPayment: Number(
          liabilityForm.monthlyPayment
        ),

        remainingMonths: Number(
          liabilityForm.remainingMonths
        ),

        dueDay:
          liabilityForm.dueDay === ""
            ? null
            : Number(
                liabilityForm.dueDay
              ),

        notes:
          liabilityForm.notes.trim(),
      };

      if (editingLiability) {
        await liabilityApi.update(
          editingLiability._id,
          payload
        );
      } else {
        await liabilityApi.create(
          payload
        );
      }

      setLiabilityModal(false);
      setEditingLiability(null);
      setLiabilityForm(
        initialLiabilityForm
      );

      await fetchData();
    } catch (err) {
      console.error(
        "Save liability error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to save liability."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteAsset = async (id) => {
    if (
      !window.confirm(
        "Delete this asset?"
      )
    ) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await assetApi.delete(id);

      setAssets((current) =>
        current.filter(
          (asset) => asset._id !== id
        )
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to delete asset."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const deleteLiability = async (
    id
  ) => {
    if (
      !window.confirm(
        "Delete this liability?"
      )
    ) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await liabilityApi.delete(id);

      setLiabilities((current) =>
        current.filter(
          (liability) =>
            liability._id !== id
        )
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to delete liability."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <p className="text-sm font-semibold text-blue-600">
          Balance sheet
        </p>

        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
          Assets & liabilities
        </h1>

        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
          Understand what you own, what you owe,
          and how those numbers shape your net worth.
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Net worth */}
      <section className="overflow-hidden rounded-2xl bg-slate-950 p-6 text-white shadow-lg sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-medium text-slate-400">
              Current net worth
            </p>

            <p className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
              {formatCurrency(
                totals.netWorth
              )}
            </p>

            <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
              Total assets minus total remaining liabilities.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <p className="text-xs text-slate-400">
                Total assets
              </p>

              <p className="mt-2 text-xl font-semibold text-emerald-400">
                {formatCurrency(
                  totals.totalAssets
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <p className="text-xs text-slate-400">
                Total liabilities
              </p>

              <p className="mt-2 text-xl font-semibold text-red-400">
                {formatCurrency(
                  totals.totalLiabilities
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="space-y-6">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {/* Assets */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Assets
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Things you currently own.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddAsset}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {assets.length === 0 ? (
                <EmptyState
                  title="No assets recorded"
                  description="Add savings, investments, property, or other assets."
                  onClick={openAddAsset}
                  buttonText="Add your first asset"
                />
              ) : (
                <div className="space-y-3">
                  {assets.map((asset) => {
                    const Icon =
                      assetIcons[
                        asset.type
                      ] || Landmark;

                    return (
                      <div
                        key={asset._id}
                        className="group flex items-center gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-slate-200 hover:bg-slate-50"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Icon size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {asset.name}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            {formatType(
                              asset.type
                            )}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-semibold text-slate-900">
                          {formatCurrency(
                            asset.currentValue
                          )}
                        </p>

                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              openEditAsset(
                                asset
                              )
                            }
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-800"
                            aria-label="Edit asset"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            disabled={
                              deletingId ===
                              asset._id
                            }
                            onClick={() =>
                              deleteAsset(
                                asset._id
                              )
                            }
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            aria-label="Delete asset"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Liabilities */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Liabilities
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Money you currently owe.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddLiability}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {liabilities.length === 0 ? (
                <EmptyState
                  title="No liabilities recorded"
                  description="Add loans, credit cards, mortgages, or other debt."
                  onClick={
                    openAddLiability
                  }
                  buttonText="Add your first liability"
                />
              ) : (
                <div className="space-y-3">
                  {liabilities.map(
                    (liability) => {
                      const Icon =
                        liabilityIcons[
                          liability.type
                        ] ||
                        CreditCard;

                      return (
                        <div
                          key={
                            liability._id
                          }
                          className="group flex items-center gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-slate-200 hover:bg-slate-50"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Icon size={18} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {
                                liability.name
                              }
                            </p>

                            <p className="mt-0.5 text-xs text-slate-400">
                              {formatType(
                                liability.type
                              )}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-semibold text-red-600">
                            {formatCurrency(
                              liability.remainingAmount
                            )}
                          </p>

                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                openEditLiability(
                                  liability
                                )
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-800"
                              aria-label="Edit liability"
                            >
                              <Pencil
                                size={15}
                              />
                            </button>

                            <button
                              type="button"
                              disabled={
                                deletingId ===
                                liability._id
                              }
                              onClick={() =>
                                deleteLiability(
                                  liability._id
                                )
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              aria-label="Delete liability"
                            >
                              <Trash2
                                size={15}
                              />
                            </button>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Asset modal */}
      {assetModal && (
        <Modal
          title={
            editingAsset
              ? "Edit asset"
              : "Add asset"
          }
          description="Keep your balance sheet accurate."
          onClose={() => {
            if (!saving) {
              setAssetModal(false);
            }
          }}
        >
          <form
            onSubmit={saveAsset}
            className="space-y-4"
          >
            <Field
              label="Asset name"
              name="name"
              value={assetForm.name}
              onChange={handleAssetChange}
              placeholder="Savings account"
              required
            />

            <SelectField
              label="Asset type"
              name="type"
              value={assetForm.type}
              onChange={handleAssetChange}
              options={[
                ["cash", "Cash"],
                [
                  "bank_account",
                  "Bank account",
                ],
                [
                  "fixed_deposit",
                  "Fixed deposit",
                ],
                ["stocks", "Stocks"],
                [
                  "mutual_fund",
                  "Mutual fund",
                ],
                ["gold", "Gold"],
                [
                  "real_estate",
                  "Real estate",
                ],
                ["vehicle", "Vehicle"],
                [
                  "retirement",
                  "Retirement",
                ],
                ["other", "Other"],
              ]}
            />

            <Field
              label="Current value"
              name="currentValue"
              type="number"
              min="0"
              step="0.01"
              value={
                assetForm.currentValue
              }
              onChange={handleAssetChange}
              placeholder="100000"
              required
            />

            <Field
              label="Expected annual growth (%)"
              name="expectedAnnualGrowth"
              type="number"
              min="-100"
              max="100"
              step="0.01"
              value={
                assetForm.expectedAnnualGrowth
              }
              onChange={handleAssetChange}
              placeholder="8"
            />

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Liquid asset
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Can this asset be accessed relatively quickly?
                </p>
              </div>

              <input
                type="checkbox"
                name="isLiquid"
                checked={assetForm.isLiquid}
                onChange={
                  handleAssetChange
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            <Field
              label="Purchase value"
              name="purchaseValue"
              type="number"
              min="0"
              step="0.01"
              value={
                assetForm.purchaseValue
              }
              onChange={handleAssetChange}
              placeholder="Optional"
            />

            <Field
              label="Acquired date"
              name="acquiredDate"
              type="date"
              value={
                assetForm.acquiredDate
              }
              onChange={handleAssetChange}
            />

            <TextAreaField
              label="Notes"
              name="notes"
              value={assetForm.notes}
              onChange={handleAssetChange}
              placeholder="Optional notes"
            />

            <SubmitButton
              loading={saving}
              text={
                editingAsset
                  ? "Save changes"
                  : "Add asset"
              }
            />
          </form>
        </Modal>
      )}

      {/* Liability modal */}
      {liabilityModal && (
        <Modal
          title={
            editingLiability
              ? "Edit liability"
              : "Add liability"
          }
          description="Keep your debt position accurate."
          onClose={() => {
            if (!saving) {
              setLiabilityModal(false);
            }
          }}
        >
          <form
            onSubmit={saveLiability}
            className="space-y-4"
          >
            <Field
              label="Liability name"
              name="name"
              value={
                liabilityForm.name
              }
              onChange={
                handleLiabilityChange
              }
              placeholder="Education loan"
              required
            />

            <SelectField
              label="Liability type"
              name="type"
              value={
                liabilityForm.type
              }
              onChange={
                handleLiabilityChange
              }
              options={[
                [
                  "personal_loan",
                  "Personal loan",
                ],
                [
                  "home_loan",
                  "Home loan",
                ],
                [
                  "education_loan",
                  "Education loan",
                ],
                [
                  "vehicle_loan",
                  "Vehicle loan",
                ],
                [
                  "credit_card",
                  "Credit card",
                ],
                ["emi", "EMI"],
                ["other", "Other"],
              ]}
            />

            <Field
              label="Original principal"
              name="originalPrincipal"
              type="number"
              min="0"
              step="0.01"
              value={
                liabilityForm.originalPrincipal
              }
              onChange={
                handleLiabilityChange
              }
              placeholder="300000"
              required
            />

            <Field
              label="Remaining amount"
              name="remainingAmount"
              type="number"
              min="0"
              step="0.01"
              value={
                liabilityForm.remainingAmount
              }
              onChange={
                handleLiabilityChange
              }
              placeholder="240000"
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Interest rate (%)"
                name="annualInterestRate"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={
                  liabilityForm.annualInterestRate
                }
                onChange={
                  handleLiabilityChange
                }
                placeholder="8.5"
              />

              <Field
                label="Monthly payment"
                name="monthlyPayment"
                type="number"
                min="0"
                step="0.01"
                value={
                  liabilityForm.monthlyPayment
                }
                onChange={
                  handleLiabilityChange
                }
                placeholder="5000"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Remaining months"
                name="remainingMonths"
                type="number"
                min="0"
                value={
                  liabilityForm.remainingMonths
                }
                onChange={
                  handleLiabilityChange
                }
                placeholder="48"
                required
              />

              <Field
                label="Due day"
                name="dueDay"
                type="number"
                min="1"
                max="31"
                value={
                  liabilityForm.dueDay
                }
                onChange={
                  handleLiabilityChange
                }
                placeholder="5"
              />
            </div>

            <TextAreaField
              label="Notes"
              name="notes"
              value={
                liabilityForm.notes
              }
              onChange={
                handleLiabilityChange
              }
              placeholder="Optional notes"
            />

            <SubmitButton
              loading={saving}
              text={
                editingLiability
                  ? "Save changes"
                  : "Add liability"
              }
            />
          </form>
        </Modal>
      )}
    </div>
  );
};

const Field = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  min,
  max,
  step,
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-2 block text-sm font-medium text-slate-700"
    >
      {label}
    </label>

    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      min={min}
      max={max}
      step={step}
      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
    />
  </div>
);

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-2 block text-sm font-medium text-slate-700"
    >
      {label}
    </label>

    <select
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
    >
      {options.map(
        ([optionValue, optionLabel]) => (
          <option
            key={optionValue}
            value={optionValue}
          >
            {optionLabel}
          </option>
        )
      )}
    </select>
  </div>
);

const TextAreaField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-2 block text-sm font-medium text-slate-700"
    >
      {label}
    </label>

    <textarea
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={3}
      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
    />
  </div>
);

const SubmitButton = ({
  loading,
  text,
}) => (
  <button
    type="submit"
    disabled={loading}
    className="flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
  >
    {loading ? "Saving..." : text}
  </button>
);

const Modal = ({
  title,
  description,
  onClose,
  children,
}) => (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
    onMouseDown={(event) => {
      if (
        event.target ===
        event.currentTarget
      ) {
        onClose();
      }
    }}
  >
    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">
            {title}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={19} />
        </button>
      </div>

      <div className="mt-6">
        {children}
      </div>
    </div>
  </div>
);

const EmptyState = ({
  title,
  description,
  onClick,
  buttonText,
}) => (
  <div className="rounded-xl bg-slate-50 px-5 py-10 text-center">
    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
      <Wallet size={19} />
    </div>

    <h3 className="mt-4 text-sm font-semibold text-slate-800">
      {title}
    </h3>

    <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-400">
      {description}
    </p>

    <button
      type="button"
      onClick={onClick}
      className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
    >
      {buttonText}
    </button>
  </div>
);

export default AssetsLiabilities;
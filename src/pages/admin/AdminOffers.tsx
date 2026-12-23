import { useMemo, useState, useEffect } from "react";
import { uploadOfferImage } from "../../features/offers/offers.upload";
import { offersApi } from "../../features/offers/offers.api";
import { auth } from "../../features/auth/auth.store";
import type {
  Currency,
  Offer,
  OfferCategory,
} from "../../features/offers/Offers.types";

// Form state type
type FormState = {
  title: string;
  destination: string;
  priceFrom: string;
  currency: Currency;
  category: OfferCategory;
  imageUrl: string;
  startDate: string;
  endDate: string;
  active: boolean;
  includes: string;
};

// Default empty form
const emptyForm: FormState = {
  title: "",
  destination: "",
  priceFrom: "",
  currency: "EUR",
  category: "Holiday",
  imageUrl: "",
  startDate: "",
  endDate: "",
  active: true,
  includes: "",
};

export default function AdminOffers() {
  const [items, setItems] = useState<Offer[]>([]); // list of offers
  const [editingId, setEditingId] = useState<string | null>(null); // currently editing offer ID
  const [form, setForm] = useState<FormState>(emptyForm); // form state
  const [uploading, setUploading] = useState(false); // image uploading state
  const [preview, setPreview] = useState(""); // image preview
  const [loading, setLoading] = useState(true); // loading state

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Check if currently editing
  const isEditing = useMemo(() => !!editingId, [editingId]);

  // Load offers when component mounts
  useEffect(() => {
    (async () => {
      try {
        const data = await offersApi.list(); // READ
        setItems(data);
      } catch {
        setError("Could not load offers. Refresh the page to retry.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Update form values
  function onChange<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  // Reset form to default
  function reset() {
    setEditingId(null);
    setForm(emptyForm);
    setPreview("");
    setUploading(false);
  }

  // Start editing an offer
  function startEdit(o: Offer) {
    setError("");
    window.scrollTo(0, 0);
    setEditingId(o.id);
    setForm({
      title: o.title,
      destination: o.destination,
      priceFrom: String(o.priceFrom),
      currency: o.currency,
      category: o.category,
      imageUrl: o.imageUrl ?? "",
      startDate: o.startDate ?? "",
      endDate: o.endDate ?? "",
      active: o.active,
      includes: (o.includes ?? []).join(", "),
    });
    setPreview(o.imageUrl ?? "");
  }

  // Delete an offer
  async function remove(id: string) {
    if (!window.confirm("Delete this offer permanently?")) return;
    setBusy(true);
    setError("");
    try {
      await offersApi.remove(id);
      setItems(items.filter(o => o.id !== id));
      if (editingId === id) reset();
    } catch {
      setError("Could not delete this offer. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  // Logout admin
  function logout() {
    auth.logout();
    window.location.href = "/admin/login";
  }

  // Handle form submission (CREATE or UPDATE)
  async function submit(e: React.SubmitEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.destination.trim()) return;

    const price = Number(form.priceFrom);

    // Convert includes string to array
    const includesArr = form.includes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      destination: form.destination.trim(),
      priceFrom: Number.isFinite(price) ? price : 0,
      currency: form.currency,
      category: form.category,
      imageUrl: form.imageUrl.trim() || undefined,
      startDate: form.startDate || undefined,
      endDate: form.endDate || undefined,
      active: form.active,
      includes: includesArr.length ? includesArr : undefined,
    };

    setBusy(true);
    setError("");
    try {
      if (editingId) await offersApi.update(editingId, payload);
      else await offersApi.create(payload);
    } catch {
      setError("Could not save the offer. Check the details and try again.");
      return;
    } finally {
      setBusy(false);
    }
    reset();
    try {
      setItems(await offersApi.list());
    } catch {
      setError("Offer saved. Refresh the page to reload the list.");
    }
  }

  return (
    <div className="grid gap-8">
      {/* Header and Logout */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Manage offers</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Manage the prices, travel dates and photos shown on the public site.
          </p>
        </div>
        <button
          onClick={logout}
          className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-neutral-50"
        >
          Logout
        </button>
      </div>

      {error && <p role="alert" className="text-red-700">{error}</p>}
      <fieldset disabled={busy} className="grid lg:grid-cols-2 gap-6">
        {/* FORM */}
        <form onSubmit={submit} className="rounded-2xl border bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{isEditing ? "Edit offer" : "Add offer"}</h2>
            {isEditing ? (
              <button
                type="button"
                disabled={uploading} onClick={reset}
                className="text-sm font-semibold text-neutral-600 hover:text-neutral-900"
              >
                Cancel
              </button>
            ) : null}
          </div>

          <div className="mt-5 grid gap-4">
            {/* Title input */}
            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="title">Title</label>
              <input
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                required id="title" value={form.title}
                onChange={(e) => onChange("title", e.target.value)}
                placeholder="e.g. Dubai • 5 Nights"
              />
            </div>

            {/* Destination input */}
            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="destination">Destination</label>
              <input
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                required id="destination" value={form.destination}
                onChange={(e) => onChange("destination", e.target.value)}
                placeholder="e.g. Dubai"
              />
            </div>

            {/* Price, Currency, Category */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-semibold" htmlFor="priceFrom">Price from</label>
                <input
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  required type="number" min="0" step="0.01" id="priceFrom" value={form.priceFrom}
                  onChange={(e) => onChange("priceFrom", e.target.value)}
                  placeholder="e.g. 399"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold" htmlFor="currency">Currency</label>
                <select
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  id="currency" value={form.currency}
                  onChange={(e) => onChange("currency", e.target.value as Currency)}
                >
                  <option value="EUR">EUR</option>
                  <option value="CHF">CHF</option>
                </select>
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold" htmlFor="category">Category</label>
                <select
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  id="category" value={form.category}
                  onChange={(e) => onChange("category", e.target.value as OfferCategory)}
                >
                  <option value="Holiday">Holiday</option>
                  <option value="Flights">Flights</option>
                  <option value="CityBreak">City Break</option>
                  <option value="Summer">Summer</option>
                  <option value="LastMinute">Last Minute</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold">Start date
                <input type="date" className="rounded-xl border border-neutral-200 px-3 py-2" value={form.startDate}
                  onChange={e => onChange("startDate", e.target.value)} />
              </label>
              <label className="grid gap-2 text-sm font-semibold">End date
                <input type="date" className="rounded-xl border border-neutral-200 px-3 py-2" min={form.startDate}
                  value={form.endDate} onChange={e => onChange("endDate", e.target.value)} />
              </label>
            </div>

            {/* Image Upload */}
            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="offer-photo">Offer photo</label>
              <input
                id="offer-photo" type="file" disabled={uploading}
                accept="image/*"
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  e.currentTarget.value = "";
                  setError("");
                  setUploading(true);

                  try {
                    const url = await uploadOfferImage(file); // upload to Supabase
                    onChange("imageUrl", url); // save url in form
                    setPreview(url);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Image upload failed. Try another file.");
                  } finally {
                    setUploading(false);
                  }
                }}
              />

              {/* Preview image */}
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="h-40 w-full rounded-2xl border object-cover"
                />
              ) : (
                <div className="h-40 w-full rounded-2xl border bg-neutral-50 grid place-items-center text-sm text-neutral-500">
                  No image yet
                </div>
              )}

              <p className="text-xs text-neutral-500">
                {uploading ? "Uploading..." : "After upload, image URL is saved automatically."}
              </p>

              {/* Optional manual URL */}
              <label className="text-xs font-semibold text-neutral-600" htmlFor="imageUrl">
                Image URL (optional)
              </label>
              <input
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                id="imageUrl" value={form.imageUrl}
                onChange={(e) => { onChange("imageUrl", e.target.value); setPreview(e.target.value); }}
                placeholder="https://..."
              />
            </div>

            {/* Active checkbox */}
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => onChange("active", e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300"
              />
              Active (show on website)
            </label>

            {/* Includes textarea */}
            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="includes">Includes (comma separated)</label>
              <textarea
                className="w-full min-h-[90px] rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                id="includes" value={form.includes}
                onChange={(e) => onChange("includes", e.target.value)}
                placeholder="Hotel, Breakfast, Transfer"
              />
            </div>

            {/* Submit button */}
            <button
              type="submit" disabled={uploading}
              className="rounded-xl bg-red-600 px-4 py-3 text-white text-sm font-semibold hover:bg-red-700"
            >
              {isEditing ? "Update offer" : "Add offer"}
            </button>
          </div>
        </form>

        {/* LIST OF OFFERS */}
        <div className="rounded-2xl border bg-white p-6">
          <h2 className="font-semibold">Offers</h2>

          {loading ? (
            <p className="mt-4 text-sm text-neutral-600">Loading...</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {items.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl border p-4 flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{o.title}</p>
                    <p className="text-sm text-neutral-600 mt-1">
                      {o.destination} • {o.category} • from{" "}
                      <span className="font-semibold">
                        {o.priceFrom} {o.currency}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold hover:bg-neutral-50"
                      disabled={uploading} onClick={() => startEdit(o)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                      disabled={uploading} onClick={() => remove(o.id)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {items.length === 0 ? (
                <p className="text-sm text-neutral-600">No offers yet.</p>
              ) : null}
            </div>
          )}
        </div>
      </fieldset>
    </div>
  );
}

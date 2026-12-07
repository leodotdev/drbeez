export const META_PIXEL_ID = "1135730775948590";

// Visitor's answer to the tracking notice: "ok", "out" (opted out) or unset.
export const TRACKING_STORAGE_KEY = "drbeez-tracking";
export type TrackingChoice = "ok" | "out";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const listeners = new Set<() => void>();
// Fallback for browsers that block localStorage, so the notice still closes.
let sessionChoice: TrackingChoice | null = null;

export function getTrackingChoice(): TrackingChoice | null {
  if (sessionChoice) return sessionChoice;
  try {
    const saved = localStorage.getItem(TRACKING_STORAGE_KEY);
    return saved === "ok" || saved === "out" ? saved : null;
  } catch {
    return null;
  }
}

export function setTrackingChoice(choice: TrackingChoice) {
  sessionChoice = choice;
  try {
    localStorage.setItem(TRACKING_STORAGE_KEY, choice);
  } catch {
    // Storage unavailable: the choice lasts until the page is reloaded.
  }
  // Stops the already-loaded pixel; later page loads skip it entirely.
  if (choice === "out") window.fbq?.("consent", "revoke");
  listeners.forEach((listener) => listener());
}

export function subscribeTrackingChoice(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

interface Customer {
  email: string;
  firstName: string;
  lastName: string;
  city: string;
  state: string;
  zip: string;
}

// Meta "advanced matching": attaches customer details to later pixel events.
// The pixel hashes them in the browser before sending. Only the fields listed
// here are shared; never pass street address or card details.
export function matchCustomer(customer: Customer) {
  if (getTrackingChoice() === "out" || !window.fbq) return;
  const fields = {
    em: customer.email.trim().toLowerCase(),
    fn: customer.firstName.trim().toLowerCase(),
    ln: customer.lastName.trim().toLowerCase(),
    ct: customer.city.trim().toLowerCase().replace(/\s+/g, ""),
    st: customer.state.trim().toLowerCase(),
    zp: customer.zip.trim().slice(0, 5),
    country: "us",
  };
  window.fbq(
    "init",
    META_PIXEL_ID,
    Object.fromEntries(Object.entries(fields).filter(([, value]) => value))
  );
}

// Call after matchCustomer so the purchase carries the matching details.
export function trackPurchase(total: number) {
  if (getTrackingChoice() === "out") return;
  window.fbq?.("track", "Purchase", {
    value: Number(total.toFixed(2)),
    currency: "USD",
  });
}

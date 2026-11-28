import { plans } from "./data";

export function today() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0"); 
  const day = String(d.getDate()).padStart(2, "0");    
  return `${y}-${m}-${day}`;
}

export function getPlan(planId) {
  return plans.find((p) => p.id === planId);
}

export function getStatus(membership) {
  if (!membership) return "Нет абонемента";
  if (membership.endDate < today()) return "Истёк";
  if (membership.visitsLeft === 0) return "Занятия закончились";
  return "Активен";
}
export function isActive(membership) {
  return getStatus(membership) === "Активен";
}

export function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}
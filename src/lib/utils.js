export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

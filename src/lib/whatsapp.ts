export function enquiryLink(number: string, product: string): string | undefined {
  if (!/^[1-9]\d{7,14}$/.test(number)) return undefined;

  const message = `Hi VRRV Enterprises, please share the price and availability of ${product}.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

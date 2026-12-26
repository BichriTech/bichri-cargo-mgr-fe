const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// 1250.5 becomes "$1,250.50"
export function formatMoney(amount: number | null | undefined): string {
  return dollars.format(amount ?? 0);
}

const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES: [number, string][] = [[1_000_000_000, 'billion'], [1_000_000, 'million'], [1000, 'thousand'], [100, 'hundred']];

function numberInWords(value: number): string {
  if (value < 20) {
    return SMALL[value];
  }
  if (value < 100) {
    return TENS[Math.floor(value / 10)] + (value % 10 ? `-${SMALL[value % 10]}` : '');
  }
  const [size, name] = SCALES.find(([scale]) => value >= scale)!;
  const rest = value % size;
  return `${numberInWords(Math.floor(value / size))} ${name}` + (rest ? ` ${numberInWords(rest)}` : '');
}

// 120.5 becomes "One hundred twenty dollars and fifty cents"
export function amountInWords(amount: number): string {
  const allCents = Math.round(amount * 100);
  const whole = Math.floor(allCents / 100);
  const cents = allCents % 100;

  let text = `${numberInWords(whole)} ${whole === 1 ? 'dollar' : 'dollars'}`;
  if (cents) {
    text += ` and ${numberInWords(cents)} ${cents === 1 ? 'cent' : 'cents'}`;
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

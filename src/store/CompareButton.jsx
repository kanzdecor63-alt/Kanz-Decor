import { useCompare } from './compareContext';

// Small pill used on product cards (variant "card") and the product page (variant "page").
export default function CompareButton({ productKey, variant = 'card' }) {
  const { has, full, toggle } = useCompare();
  const on = has(productKey);
  const blocked = full && !on;
  const click = (e) => { e.preventDefault(); e.stopPropagation(); if (!blocked) toggle(productKey); };
  const title = blocked ? 'Compare list is full (4 products). Remove one first.' : on ? 'Remove from compare' : 'Add to compare';
  if (variant === 'page') {
    return (
      <button type="button" onClick={click} title={title} disabled={blocked}
        className={'rounded-full border px-8 py-3.5 font-sans text-sm font-semibold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-50 ' + (on ? 'border-golddk bg-golddk/10 text-golddk' : 'border-golddk/50 text-golddk hover:bg-white/60')}>
        {on ? '✓ Added to compare' : '+ Add to compare'}
      </button>
    );
  }
  return (
    <button type="button" onClick={click} title={title} aria-pressed={on} disabled={blocked}
      className={'absolute right-2 top-2 z-10 rounded-full px-2.5 py-1 font-sans text-[10px] font-semibold tracking-wider shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ' + (on ? 'bg-golddk text-white' : 'bg-white/90 text-cocoa hover:bg-white')}>
      {on ? '✓ COMPARING' : '+ COMPARE'}
    </button>
  );
}

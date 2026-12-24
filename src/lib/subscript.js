// Montserrat has no subscript digits. Text keeps F₁ in source and in speech; here it becomes real markup.
const DIGITS = '₀₁₂';
const replace = (value, open, close) => value.replace(/[₀₁₂]/g, (d) => open + DIGITS.indexOf(d) + close);
export const subHtml = (value) => replace(value, '<sub>', '</sub>');
export const subSvg = (value) => replace(value, '<tspan baseline-shift="sub" font-size="70%">', '</tspan>');

/** Like textContent, for text that may contain F₁ or ℓ₀. */
export function setText(node, value) {
  const parts = String(value).split(/([₀₁₂])/);
  node.replaceChildren(
    ...parts.filter(Boolean).map((part) => {
      if (!/^[₀₁₂]$/.test(part)) return part;
      const sub = document.createElement('sub');
      sub.textContent = DIGITS.indexOf(part);
      return sub;
    }),
  );
}

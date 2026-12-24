// Sezar shifri: har bir lotin harfini alifboda `key` qadam suradi
function caesar(text, key) {
  return text.replace(/[a-z]/gi, (c) => {
    const start = c <= "Z" ? 65 : 97;
    return String.fromCharCode((c.charCodeAt(0) - start + key) % 26 + start);
  });
}

const text = document.getElementById("matn");
const key = document.getElementById("kalit");
const result = document.getElementById("natija");
const modes = document.querySelectorAll("[name=rejim]");
const decrypting = () => document.querySelector("[name=rejim]:checked").value === "ochish";

function update() {
  const shift = Number(key.value);
  document.getElementById("qadam").textContent = shift;
  document.getElementById("matn-nomi").textContent = decrypting() ? "Shifrlangan xabar" : "Xabar";
  // Ochish uchun harflar orqaga suriladi: 26 - kalit
  result.textContent = caesar(text.value, decrypting() ? 26 - shift : shift);
}
// Rejim almashganda natija yangi xabarga aylanadi
modes.forEach((mode) => mode.addEventListener("change", () => {
  text.value = result.textContent;
  update();
}));
text.addEventListener("input", update);
key.addEventListener("input", update);
update();

// Sahifa ochilganda ism shifrdan qadam-baqadam ochiladi
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const names = [...document.querySelectorAll("[data-name]")].map((el) => [el, el.textContent]);
  let step = 13;
  (function decode() {
    names.forEach(([el, name]) => { el.textContent = caesar(name, step); });
    if (step-- > 0) setTimeout(decode, 80);
  })();
}

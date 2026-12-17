/* Unirversos · Minha trilha: o que as telas da professora e do aluno usam em comum */
export const MAX_SEG = 90;
const hojeIso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const dataBr = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s.slice(8) + '/' + s.slice(5, 7) : '';
/* missão da vez: a última que já começou; se ela está feita e há outra aberta que já começou, mostra a aberta; antes da 1ª data, mostra a 1ª */
export function escolheSemana(itens, fez, hoje = hojeIso()){
  const lista = itens.slice().sort((a, b) => (a.de || '').localeCompare(b.de || ''));
  const ja = lista.filter(x => !x.de || x.de <= hoje);
  if (!ja.length) return { lista, atual: lista[0], futura: true };
  const ult = ja[ja.length - 1];
  return { lista, atual: fez(ult.id) ? (ja.filter(x => !fez(x.id)).pop() || ult) : ult, futura: false };
}

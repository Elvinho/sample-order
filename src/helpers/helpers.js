// ================= HELPERS =================
export const formatBRL = (valueInCents) =>
    (valueInCents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
    });
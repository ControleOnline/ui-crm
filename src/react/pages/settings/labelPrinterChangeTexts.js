/*
 * @agents Texts of the Manager switch "Operador pode trocar de impressora" (ui-ppc#114).
 * They come from the `configs` translation store; the pt-BR defaults below only apply while a row is missing.
 */
export const LABEL_PRINTER_CHANGE_DEFAULTS = {
  label: {
    labelPrintAllowPrinterChange: 'Operador pode trocar de impressora',
  },
  tooltip: {
    // Kept under the 255 characters of the translation column.
    labelPrintAllowPrinterChange:
      'Ligado: na tela de etiquetas o operador escolhe onde imprimir. Desligado (padrão): a etiqueta vai direto para a impressora do aparelho, sem perguntar.',
  },
  option: {
    enabled: 'Ativada',
    disabled: 'Desativada',
  },
};

// `global.t.t` answers the formatted key ("Label Print Allow Printer Change") when the row is missing:
// compare without spaces/case so any formatting variant falls back to the pt-BR default.
const squash = value =>
  String(value ?? '')
    .replace(/[\s_-]+/g, '')
    .toLowerCase();

export const labelPrinterChangeText = (type, key, translate = global.t?.t) => {
  const fallback = LABEL_PRINTER_CHANGE_DEFAULTS[type]?.[key] || key;
  const value = typeof translate === 'function' ? translate('configs', type, key) : null;
  if (!value || squash(value) === squash(key)) {
    return fallback;
  }

  return value;
};

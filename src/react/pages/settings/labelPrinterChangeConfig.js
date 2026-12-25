/*
 * @agents Company rule "Operador pode trocar de impressora" of the Mercado Livre labels modal (ui-ppc#114).
 * ui-ppc reads the same key (labelPrintSetting.js): keep the key and the parsing in sync with it.
 */
export const LABEL_PRINT_ALLOW_PRINTER_CHANGE_CONFIG_KEY =
  'label-print-allow-printer-change';

// Off by default: only a stored truthy value lets the operator pick another printer.
export const isLabelPrinterChangeAllowed = companyConfigs => {
  const value = companyConfigs?.[LABEL_PRINT_ALLOW_PRINTER_CHANGE_CONFIG_KEY];
  if (value === true || value === 1) {
    return true;
  }

  return ['1', 'true', 'yes', 'on'].includes(
    String(value ?? '')
      .replace(/^"|"$/g, '')
      .trim()
      .toLowerCase(),
  );
};

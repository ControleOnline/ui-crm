const { afterEach, beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  GENERAL_SETTINGS_ACTIVE_TAB_STORAGE_KEY,
  readGeneralSettingsActiveTab,
  resolveGeneralSettingsActiveTab,
  writeGeneralSettingsActiveTab,
} = require('../../../../react/pages/settings/generalSettingsActiveTab');

describe('generalSettings shared helpers', () => {
  const originalLocalStorage = global.localStorage;

  beforeEach(() => {
    const store = {};
    Object.defineProperty(global, 'localStorage', {
      configurable: true,
      value: {
        getItem: key =>
          Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null,
        setItem: (key, value) => {
          store[key] = String(value);
        },
        removeItem: key => {
          delete store[key];
        },
      },
      writable: true,
    });
  });

  afterEach(() => {
    if (originalLocalStorage === undefined) {
      delete global.localStorage;
      return;
    }

    Object.defineProperty(global, 'localStorage', {
      configurable: true,
      value: originalLocalStorage,
      writable: true,
    });
  });

  it('prefers the stored tab when it is still available', () => {
    assert.equal(
      resolveGeneralSettingsActiveTab({
        activeTab: 'devices',
        availableTabs: [{key: 'devices'}, {key: 'shop'}],
        storedTab: 'shop',
        fallbackTab: 'devices',
      }),
      'shop',
    );
  });

  it('falls back to the active tab when the stored tab is not available', () => {
    assert.equal(
      resolveGeneralSettingsActiveTab({
        activeTab: 'shop',
        availableTabs: [{key: 'devices'}, {key: 'shop'}],
        storedTab: 'logs',
        fallbackTab: 'devices',
      }),
      'shop',
    );
  });

  it('falls back to the first available tab when neither stored nor active tab is valid', () => {
    assert.equal(
      resolveGeneralSettingsActiveTab({
        activeTab: 'logs',
        availableTabs: [{key: 'devices'}, {key: 'shop'}],
        storedTab: 'integrations',
        fallbackTab: '',
      }),
      'devices',
    );
  });

  it('stores and reads the active tab from localStorage', () => {
    assert.equal(writeGeneralSettingsActiveTab('shop'), true);
    assert.equal(
      global.localStorage.getItem(GENERAL_SETTINGS_ACTIVE_TAB_STORAGE_KEY),
      'shop',
    );
    assert.equal(readGeneralSettingsActiveTab(), 'shop');
  });

  it('escapes script closing markers in Leaflet popup labels', async () => {
    const {buildLeafletMapHtml} = await import(
      '../../../../react/pages/settings/sections/shop/mapsFranchiseMapHelpers.js'
    );
    const html = buildLeafletMapHtml(
      [{lat: -23.56, lng: -46.65, companyLabel: '</script><script>alert(1)</script>'}],
      {width: 884, height: 360},
    );

    assert.ok(html.includes('\\u003c/script>'));
    assert.equal(html.includes('</script><script>alert(1)</script>'), false);
  });
});

const {
  isLabelPrinterChangeAllowed,
  LABEL_PRINT_ALLOW_PRINTER_CHANGE_CONFIG_KEY,
} = require('../../../../react/pages/settings/labelPrinterChangeConfig');

describe('label printer change company rule (ui-ppc#114)', () => {
  it('uses the key read by the ui-ppc labels modal', () => {
    assert.equal(LABEL_PRINT_ALLOW_PRINTER_CHANGE_CONFIG_KEY, 'label-print-allow-printer-change');
  });

  it('is off by default', () => {
    assert.equal(isLabelPrinterChangeAllowed(undefined), false);
    assert.equal(isLabelPrinterChangeAllowed({}), false);
    assert.equal(isLabelPrinterChangeAllowed({'label-print-allow-printer-change': false}), false);
    assert.equal(isLabelPrinterChangeAllowed({'label-print-allow-printer-change': '0'}), false);
  });

  it('is on only with a stored truthy value', () => {
    assert.equal(isLabelPrinterChangeAllowed({'label-print-allow-printer-change': true}), true);
    assert.equal(isLabelPrinterChangeAllowed({'label-print-allow-printer-change': 'true'}), true);
    assert.equal(isLabelPrinterChangeAllowed({'label-print-allow-printer-change': '"1"'}), true);
  });
});

const {
  LABEL_PRINTER_CHANGE_DEFAULTS,
  labelPrinterChangeText,
} = require('../../../../react/pages/settings/labelPrinterChangeTexts');

describe('label printer change texts (ui-ppc#114)', () => {
  it('reads the configs translation store', () => {
    const calls = [];
    const translate = (store, type, key) => {
      calls.push([store, type, key]);
      return 'Pode trocar a impressora';
    };
    assert.equal(
      labelPrinterChangeText('label', 'labelPrintAllowPrinterChange', translate),
      'Pode trocar a impressora',
    );
    assert.deepEqual(calls, [['configs', 'label', 'labelPrintAllowPrinterChange']]);
  });

  it('falls back to pt-BR when the store answers the formatted key or nothing', () => {
    assert.equal(
      labelPrinterChangeText('label', 'labelPrintAllowPrinterChange', () => 'Label Print Allow Printer Change'),
      'Operador pode trocar de impressora',
    );
    assert.equal(labelPrinterChangeText('option', 'enabled', () => 'Enabled'), 'Ativada');
    assert.equal(labelPrinterChangeText('option', 'disabled', () => ''), 'Desativada');
    assert.equal(labelPrinterChangeText('option', 'disabled', null), 'Desativada');
  });

  it('keeps every default under the 255 characters of the translation column', () => {
    Object.values(LABEL_PRINTER_CHANGE_DEFAULTS).forEach(group =>
      Object.values(group).forEach(text => assert.ok(text.length <= 255, text)),
    );
  });
});

const {AI_PHOTO_DEFAULTS, aiPhotoText} = require('../../../../react/pages/settings/sections/aiPhotoTexts');

describe('"Foto da IA" texts (ui-crm#154, app-community#2141)', () => {
  it('reads the configs store and keeps a revised translation', () => {
    const calls = [];
    const translate = (...args) => {
      calls.push(args);
      return 'Avatar da IA';
    };
    assert.equal(aiPhotoText('title', 'aiPhoto', translate), 'Avatar da IA');
    assert.deepEqual(calls[0], ['configs', 'title', 'aiPhoto']);
  });

  it('falls back to pt-BR when the row is missing or still the formatted key', () => {
    assert.equal(aiPhotoText('button', 'aiPhotoSend', () => 'Ai Photo Send'), 'Enviar foto');
    assert.equal(aiPhotoText('message', 'aiPhotoInvalidType', () => ''), 'Escolha uma imagem (PNG, JPG ou WEBP).');
    assert.equal(aiPhotoText('label', 'aiFallback', null), 'IA');
  });

  it('keeps every pt-BR text under the 255 characters of the translation column', () => {
    Object.values(AI_PHOTO_DEFAULTS).forEach(group =>
      Object.entries(group).forEach(([key, text]) => {
        assert.ok(key.length <= 64, key);
        assert.ok(text.length <= 255, key);
      }),
    );
  });
});

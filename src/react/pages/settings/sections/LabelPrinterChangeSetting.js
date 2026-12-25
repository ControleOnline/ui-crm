/*
 * @agents Company switch "Operador pode trocar de impressora" (ui-ppc#114, Kim 24/12).
 * Off (default): the labels modal prints straight to the device printer and never asks where to print.
 */
import React, {useCallback, useEffect, useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import DefaultTooltip from '@controleonline/ui-default/src/react/components/help/DefaultTooltip';

import {
  useGeneralSettingsPalette,
  useGeneralSettingsStyles,
} from '../GeneralSettings.styles';
import {
  isLabelPrinterChangeAllowed,
  LABEL_PRINT_ALLOW_PRINTER_CHANGE_CONFIG_KEY,
} from '../labelPrinterChangeConfig';

const TITLE = 'Operador pode trocar de impressora';
const HELP =
  'Ligado: na tela de etiquetas o operador escolhe onde imprimir. Desligado (padrão): a etiqueta vai direto para a impressora do aparelho, sem perguntar.';

const LabelPrinterChangeSetting = ({effectiveCompanyConfigs, saveConfigs}) => {
  const localStyles = useGeneralSettingsStyles();
  const themePalette = useGeneralSettingsPalette();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isLabelPrinterChangeAllowed(effectiveCompanyConfigs));
  }, [effectiveCompanyConfigs]);

  const toggle = useCallback(async () => {
    const next = !enabled;
    setEnabled(next);
    const saved = await saveConfigs({
      [LABEL_PRINT_ALLOW_PRINTER_CHANGE_CONFIG_KEY]: next,
    });
    if (saved === false) {
      setEnabled(!next);
    }
  }, [enabled, saveConfigs]);

  const chipColor = enabled
    ? themePalette.badgeSelectedText
    : themePalette.badgeDisabledText;

  return (
    <View style={localStyles.settingRow}>
      <View style={[localStyles.settingCopy, localStyles.sectionTitleRow]}>
        <Text style={localStyles.statusLabel}>{TITLE}</Text>
        <DefaultTooltip
          accentColor={themePalette.iconInfo}
          message={HELP}
          style={localStyles.sectionTitleHelp}
          title={TITLE}
        />
      </View>
      <TouchableOpacity
        accessibilityRole="switch"
        accessibilityLabel={TITLE}
        accessibilityState={{checked: enabled}}
        activeOpacity={0.85}
        onPress={toggle}
        style={[
          localStyles.statusChip,
          enabled ? localStyles.statusChipEnabled : localStyles.statusChipDisabled,
        ]}>
        <Icon name={enabled ? 'check-circle' : 'block'} size={16} color={chipColor} />
        <Text style={[localStyles.statusChipText, {color: chipColor}]}>
          {enabled ? 'Ativada' : 'Desativada'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default LabelPrinterChangeSetting;

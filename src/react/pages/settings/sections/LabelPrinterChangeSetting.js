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
import {labelPrinterChangeText} from '../labelPrinterChangeTexts';

const LabelPrinterChangeSetting = ({effectiveCompanyConfigs, saveConfigs}) => {
  const localStyles = useGeneralSettingsStyles();
  const themePalette = useGeneralSettingsPalette();
  const [enabled, setEnabled] = useState(false);
  const title = labelPrinterChangeText('label', 'labelPrintAllowPrinterChange');
  const help = labelPrinterChangeText('tooltip', 'labelPrintAllowPrinterChange');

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
        <Text style={localStyles.statusLabel}>{title}</Text>
        <DefaultTooltip
          accentColor={themePalette.iconInfo}
          message={help}
          style={localStyles.sectionTitleHelp}
          title={title}
        />
      </View>
      <TouchableOpacity
        accessibilityRole="switch"
        accessibilityLabel={title}
        accessibilityState={{checked: enabled}}
        activeOpacity={0.85}
        onPress={toggle}
        style={[
          localStyles.statusChip,
          enabled ? localStyles.statusChipEnabled : localStyles.statusChipDisabled,
        ]}>
        <Icon name={enabled ? 'check-circle' : 'block'} size={16} color={chipColor} />
        <Text style={[localStyles.statusChipText, {color: chipColor}]}>
          {labelPrinterChangeText('option', enabled ? 'enabled' : 'disabled')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default LabelPrinterChangeSetting;

/*
 * @agents Smart triage (app-community#1813): a closed AI/support request comes back when the customer writes
 * again within these days, instead of a new request and the department menu. 0 = never.
 * Saved with PUT /tickets/settings {reopen_days}.
 */
import React, {useEffect, useState} from 'react';
import {Text, TextInput, TouchableOpacity, View} from 'react-native';

export default function ReopenDaysSettings({value, onSave, palette, styles}) {
  const [days, setDays] = useState(String(value ?? 7));
  useEffect(() => setDays(String(value ?? 7)), [value]);

  const input = {
    borderWidth: 1,
    borderColor: palette.inputBorder || palette.cardBorder,
    backgroundColor: palette.inputBackground || palette.cardBackground,
    color: palette.inputText || palette.textPrimary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    width: 90,
  };
  const save = () => onSave(Math.max(0, Math.min(90, parseInt(days, 10) || 0)));

  return (
    <View style={{marginBottom: 12}}>
      <Text style={styles.sectionTitle}>Dias para reabrir</Text>
      <Text style={styles.helperText}>
        Se o cliente escrever de novo até esse número de dias depois do encerramento, o chamado de suporte ou da IA é reaberto (sem o menu de departamentos). 0 = sempre abrir um novo.
      </Text>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TextInput style={input} value={days} onChangeText={t => setDays(t.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" maxLength={2} />
        <TouchableOpacity
          onPress={save}
          style={{marginLeft: 8, marginBottom: 8, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, backgroundColor: palette.primary}}>
          <Text style={{color: palette.buttonText || palette.cardBackground, fontWeight: '700'}}>Salvar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

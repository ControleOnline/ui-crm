/*
 * @agents Who answered, on top of the replies sent to the customer (app-community#1810): the AI's label
 * and the analyst's name/alias, each one can be turned off. Saved with PUT /tickets/settings
 * {identification: {ai, ai_label, analyst, analyst_show: name|alias|both}}.
 */
import React, {useEffect, useState} from 'react';
import {Text, TextInput, TouchableOpacity, View} from 'react-native';

const SHOW = [
  {value: 'name', label: 'Apenas o nome'},
  {value: 'alias', label: 'Apenas o apelido (alias)'},
  {value: 'both', label: 'Nome e apelido'},
];

export default function ReplyIdentificationSettings({value, onSave, palette, styles, Choice}) {
  const [label, setLabel] = useState(value?.ai_label || '');
  useEffect(() => setLabel(value?.ai_label || ''), [value?.ai_label]);

  const input = {
    borderWidth: 1,
    borderColor: palette.inputBorder || palette.cardBorder,
    backgroundColor: palette.inputBackground || palette.cardBackground,
    color: palette.inputText || palette.textPrimary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  };

  return (
    <View style={{marginBottom: 12}}>
      <Text style={styles.sectionTitle}>Respostas da IA</Text>
      <Choice multi palette={palette} active={Boolean(value?.ai)} label="Mostrar o nome da IA no início da resposta" onPress={() => onSave({ai: !value?.ai})} />
      <Text style={styles.helperText}>Rótulo da IA (vazio = o nome da IA configurado acima)</Text>
      <TextInput style={input} value={label} onChangeText={setLabel} maxLength={60} placeholder="Ex.: Assistente Virtual" placeholderTextColor={palette.inputPlaceholderText || palette.textMuted} />
      <TouchableOpacity
        onPress={() => onSave({ai_label: label})}
        style={{alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, backgroundColor: palette.primary, marginBottom: 12}}>
        <Text style={{color: palette.buttonText || palette.cardBackground, fontWeight: '700'}}>Salvar rótulo</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Respostas dos analistas</Text>
      <Choice multi palette={palette} active={Boolean(value?.analyst)} label="Mostrar quem respondeu no início da resposta" onPress={() => onSave({analyst: !value?.analyst})} />
      {SHOW.map(o => (
        <Choice key={o.value} palette={palette} active={(value?.analyst_show || 'name') === o.value} label={o.label} onPress={() => onSave({analyst_show: o.value})} />
      ))}
    </View>
  );
}

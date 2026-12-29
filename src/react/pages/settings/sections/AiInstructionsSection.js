/*
 * @agents General settings → Instruções da IA (app-community#1771): every instruction the company's AI
 * receives (internal /ai chat, customer attendance, goal of each kind of request, contact situations and
 * data access), with the text in use, its default and the markers the system fills ({nome_ia}, {empresa}…).
 * GET|PUT /mcp/chat/instructions; an empty text or "Restaurar padrão" goes back to the default.
 */
import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, Text, TextInput, TouchableOpacity, View} from 'react-native';

import {api} from '@controleonline/ui-common/src/api';
import useToastMessage from '@controleonline/ui-tasks/src/react/hooks/useToastMessage';

import {useGeneralSettingsPalette, useGeneralSettingsStyles} from '../GeneralSettings.styles';
import GeneralSettingsSection from '../GeneralSettingsSection';
import {useGeneralSettingsConfig} from '../GeneralSettings.shared';
import {groupInstructions} from '../../../utils/aiInstructions';

const Instruction = ({item, draft, onChange, onSave, onRestore, saving, palette, styles}) => {
  const changed = draft !== item.text;
  const button = color => ({
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginRight: 8,
    backgroundColor: color,
  });

  return (
    <View style={{marginBottom: 18}}>
      <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 4}}>
        <Text style={[styles.sectionTitle, {flex: 1}]}>{item.label}</Text>
        <Text style={{fontSize: 12, fontWeight: '700', color: item.customized ? palette.primary : palette.textMuted}}>
          {item.customized ? 'Alterada' : 'Padrão'}
        </Text>
      </View>
      {item.help ? <Text style={styles.helperText}>{item.help}</Text> : null}
      <TextInput
        style={{
          borderWidth: 1,
          borderColor: palette.inputBorder || palette.cardBorder,
          backgroundColor: palette.inputBackground || palette.cardBackground,
          color: palette.inputText || palette.textPrimary,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 8,
          marginVertical: 8,
          minHeight: 110,
          textAlignVertical: 'top',
        }}
        value={draft}
        onChangeText={onChange}
        multiline
        editable={!saving}
        placeholder="Vazio = texto padrão"
        placeholderTextColor={palette.inputPlaceholderText || palette.textMuted}
      />
      <View style={{flexDirection: 'row'}}>
        <TouchableOpacity disabled={!changed || saving} onPress={onSave} style={[button(palette.primary), {opacity: !changed || saving ? 0.5 : 1}]}>
          <Text style={{color: palette.buttonText || palette.cardBackground, fontWeight: '700'}}>Salvar</Text>
        </TouchableOpacity>
        {item.customized ? (
          <TouchableOpacity disabled={saving} onPress={onRestore} style={[button(palette.cardBackground), {borderWidth: 1, borderColor: palette.cardBorder}]}>
            <Text style={{color: palette.textPrimary, fontWeight: '600'}}>Restaurar padrão</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const AiInstructionsSection = () => {
  const styles = useGeneralSettingsStyles();
  const palette = useGeneralSettingsPalette();
  const {showError, showSuccess} = useToastMessage();
  const {currentCompany, mainCompany} = useGeneralSettingsConfig();
  const companyId = Number(currentCompany?.id || mainCompany?.id || 0) || null;

  const [items, setItems] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(null);

  const apply = useCallback(list => {
    const next = Array.isArray(list) ? list : [];
    setItems(next);
    setDrafts(Object.fromEntries(next.map(i => [i.key, i.text])));
  }, []);

  const load = useCallback(async () => {
    if (!companyId) return;
    try {
      const res = await api.fetch('/mcp/chat/instructions', {params: {company_id: companyId}});
      apply(res?.instructions);
    } catch (e) {
      showError(e?.message || 'Não foi possível carregar as instruções da IA.');
      setItems([]);
    }
  }, [apply, companyId, showError]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (key, text) => {
    if (saving) return;
    setSaving(key);
    try {
      const res = await api.put('/mcp/chat/instructions', {company_id: companyId, instructions: {[key]: text}});
      apply(res?.instructions);
      showSuccess(text === '' ? 'Instrução restaurada para o padrão.' : 'Instrução salva.');
    } catch (e) {
      showError(e?.message || 'Não foi possível salvar a instrução.');
    } finally {
      setSaving(null);
    }
  };

  return (
    <GeneralSettingsSection
      title="Instruções da IA"
      description="Tudo o que a IA recebe como instrução, por situação. O sistema preenche os marcadores entre chaves (nome da IA, empresa, cliente, chamado) e acrescenta a ficha do contato e a data. As instruções de cada IA conectada (Integrações) são somadas no fim.">
      {items === null ? (
        <ActivityIndicator style={{marginTop: 12}} />
      ) : (
        groupInstructions(items).map(g => (
          <View key={g.group} style={{marginTop: 8}}>
            <Text style={[styles.sectionTitle, {fontSize: 16, marginBottom: 8}]}>{g.group}</Text>
            {g.items.map(item => (
              <Instruction
                key={item.key}
                item={item}
                draft={drafts[item.key] ?? item.text}
                onChange={text => setDrafts(prev => ({...prev, [item.key]: text}))}
                onSave={() => save(item.key, drafts[item.key] ?? '')}
                onRestore={() => save(item.key, '')}
                saving={saving === item.key}
                palette={palette}
                styles={styles}
              />
            ))}
          </View>
        ))
      )}
    </GeneralSettingsSection>
  );
};

export default AiInstructionsSection;

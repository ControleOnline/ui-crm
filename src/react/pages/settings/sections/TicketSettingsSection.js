/*
 * @agents General settings → Atendimento (app-community#1596/#1600): how requests are distributed and
 * who answers them. Support: rule (random / fewest open) + the people who answer support (the only
 * ones listed as responsible in the analyst screen /ai). Commercial requests follow the CRM's own client
 * distribution (each client's salesman): no second setting here, by design.
 * Saved per company through GET|PUT /tickets/settings.
 */
import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';

import useToastMessage from '@controleonline/ui-tasks/src/react/hooks/useToastMessage';
import {fetchTicketSettings, saveTicketSettings} from '@controleonline/ui-tasks/src/react/components/conversation/requestApi';
import {useGeneralSettingsPalette, useGeneralSettingsStyles} from '../GeneralSettings.styles';
import GeneralSettingsSection from '../GeneralSettingsSection';
import AttendanceSettings from './AttendanceSettings';
import ReplyIdentificationSettings from './ReplyIdentificationSettings';
import ReopenDaysSettings from './ReopenDaysSettings';
import AiResumeSettings from './AiResumeSettings';
import {useGeneralSettingsConfig} from '../GeneralSettings.shared';

const STRATEGIES = [
  {value: 'random', label: 'Aleatório'},
  {value: 'least_open', label: 'Quem tem menos chamados abertos'},
];

const Choice = ({active, label, onPress, palette, multi}) => (
  <TouchableOpacity
    onPress={onPress}
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 12,
      marginBottom: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: active ? palette.primary : palette.cardBorder,
      backgroundColor: palette.cardBackground,
    }}>
    <View
      style={{
        width: 18,
        height: 18,
        borderRadius: multi ? 4 : 9,
        borderWidth: 2,
        marginRight: 10,
        borderColor: palette.primary,
        backgroundColor: active ? palette.primary : palette.cardBackground,
      }}
    />
    <Text style={{color: palette.textPrimary, flex: 1}}>{label}</Text>
  </TouchableOpacity>
);

export default function TicketSettingsSection() {
  const styles = useGeneralSettingsStyles();
  const palette = useGeneralSettingsPalette();
  const {showError, showSuccess} = useToastMessage();
  const {currentCompany, mainCompany} = useGeneralSettingsConfig();
  const companyId = Number(currentCompany?.id || mainCompany?.id || 0) || null;
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!companyId) return;
    try {
      setSettings(await fetchTicketSettings(companyId));
    } catch (e) {
      showError(e?.message || 'Não foi possível carregar as configurações de atendimento.');
    }
  }, [companyId, showError]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async patch => {
    if (saving) return;
    setSaving(true);
    try {
      setSettings(await saveTicketSettings(companyId, patch));
      showSuccess('Configuração de atendimento salva.');
    } catch (e) {
      showError(e?.message || 'Não foi possível salvar.');
    } finally {
      setSaving(false);
    }
  };

  const toggle = (field, id) => {
    const current = settings?.[field] || [];
    save({[field]: current.includes(id) ? current.filter(x => x !== id) : [...current, id]});
  };

  if (!settings) return <ActivityIndicator style={{marginTop: 16}} />;
  const employees = settings.employees || [];
  const attendance = type => (
    <AttendanceSettings type={type} value={settings.attendance?.[type]} onSave={patch => save({attendance: patch})} palette={palette} styles={styles} Choice={Choice} />
  );

  return (
    <View>
      <GeneralSettingsSection
        title="Suporte"
        description="Com IA primeiro, o chamado fica com a IA (sem responsável) até ela resolver ou encaminhar. Pessoas: distribuição entre as marcadas abaixo, que respondem e aparecem como responsáveis em Atendimento de suporte.">
        {attendance('support')}
        <Text style={styles.sectionTitle}>Regra de distribuição</Text>
        {STRATEGIES.map(s => (
          <Choice key={s.value} palette={palette} active={settings.support_strategy === s.value} label={s.label} onPress={() => save({support_strategy: s.value})} />
        ))}
        <Text style={[styles.sectionTitle, {marginTop: 12}]}>Quem atende suporte</Text>
        {!employees.length ? <Text style={styles.helperText}>Nenhum colaborador vinculado à empresa.</Text> : null}
        {employees.map(p => (
          <Choice key={p.id} multi palette={palette} active={settings.support_responders.includes(p.id)} label={p.alias || p.name} onPress={() => toggle('support_responders', p.id)} />
        ))}
      </GeneralSettingsSection>

      <GeneralSettingsSection
        title="Comercial (CRM)"
        description="Quando vai para uma pessoa, segue a distribuição de clientes do CRM: cada cliente é atendido pelo seu vendedor; clientes sem vendedor recebem um pela estratégia da aba CRM.">
        {attendance('relationship')}
      </GeneralSettingsSection>

      <GeneralSettingsSection
        title="Identificação nas respostas"
        description="Coloca no início de cada resposta enviada ao cliente (WhatsApp e e-mail) quem respondeu: a IA ou o analista.">
        <ReplyIdentificationSettings value={settings.identification} onSave={patch => save({identification: patch})} palette={palette} styles={styles} Choice={Choice} />
      </GeneralSettingsSection>

      <GeneralSettingsSection
        title="IA reassume chamado pendente"
        description="Chamado passado para uma pessoa e sem resposta ao cliente: a IA volta a atender pelo tempo ou pelo número de mensagens configurado, e o escalonamento recebe push.">
        <AiResumeSettings value={settings.ai_resume} employees={employees} onSave={ai_resume => save({ai_resume})} palette={palette} styles={styles} Choice={Choice} />
      </GeneralSettingsSection>

      <GeneralSettingsSection
        title="Retomada de chamados"
        description="Quando o cliente volta a falar sobre um chamado encerrado há pouco, a conversa continua nele. A IA também só pergunta o departamento quando não consegue identificar pela mensagem.">
        <ReopenDaysSettings value={settings.reopen_days} onSave={days => save({reopen_days: days})} palette={palette} styles={styles} />
      </GeneralSettingsSection>
      {saving ? <ActivityIndicator style={{marginTop: 8}} /> : null}
    </View>
  );
}

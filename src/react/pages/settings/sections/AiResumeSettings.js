/*
 * @agents AI resumes a human-pending request (api-platform-mcp#214): waiting minutes
 * (10/30/60/120, 0 = never by time) or N customer messages without a company answer
 * (1/2/3), whichever comes first. On the time limit the escalation people get a clear
 * push with the direct link (empty = company admins). Saved with
 * PUT /tickets/settings {ai_resume: {minutes, messages, escalation_people}}.
 */
import React from 'react';
import {Text, View} from 'react-native';

const MINUTES = [
  {value: 10, label: '10 minutos'},
  {value: 30, label: '30 minutos (padrão)'},
  {value: 60, label: '1 hora'},
  {value: 120, label: '2 horas'},
  {value: 0, label: 'Nunca pelo tempo'},
];
const MESSAGES = [
  {value: 1, label: '1 mensagem sem resposta'},
  {value: 2, label: '2 mensagens sem resposta (padrão)'},
  {value: 3, label: '3 mensagens sem resposta'},
];

export default function AiResumeSettings({value, employees, onSave, palette, styles, Choice}) {
  const minutes = value?.minutes ?? 30;
  const messages = value?.messages ?? 2;
  const people = value?.escalation_people || [];
  const patch = changes => onSave({minutes, messages, escalation_people: people, ...changes});
  const togglePerson = id => patch({escalation_people: people.includes(id) ? people.filter(x => x !== id) : [...people, id]});

  return (
    <View style={{marginBottom: 12}}>
      <Text style={styles.helperText}>
        Se o chamado ficar pendente com uma pessoa e o cliente ficar sem resposta, a IA volta a atender sozinha. Ao atingir o tempo, as pessoas de escalonamento também recebem push com link direto para o chamado, mesmo que ele não seja delas.
      </Text>
      <Text style={[styles.sectionTitle, {marginTop: 8}]}>Tempo sem resposta para a IA reassumir</Text>
      {MINUTES.map(o => (
        <Choice key={o.value} palette={palette} active={minutes === o.value} label={o.label} onPress={() => patch({minutes: o.value})} />
      ))}
      <Text style={[styles.sectionTitle, {marginTop: 8}]}>Ou mensagens do cliente sem resposta</Text>
      {MESSAGES.map(o => (
        <Choice key={o.value} palette={palette} active={messages === o.value} label={o.label} onPress={() => patch({messages: o.value})} />
      ))}
      <Text style={[styles.sectionTitle, {marginTop: 8}]}>Push de escalonamento para</Text>
      <Text style={styles.helperText}>Ninguém marcado = administradores da empresa.</Text>
      {!employees?.length ? <Text style={styles.helperText}>Nenhum colaborador vinculado à empresa.</Text> : null}
      {(employees || []).map(p => (
        <Choice key={p.id} multi palette={palette} active={people.includes(p.id)} label={p.alias || p.name} onPress={() => togglePerson(p.id)} />
      ))}
    </View>
  );
}

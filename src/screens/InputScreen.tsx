import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useScheduler } from '../state/useScheduler';
import { parseInput } from '../engine/TaskParser';
import { Task } from '../engine/Task';

interface InputScreenProps {
  onGoBack: () => void;
}

export default function InputScreen({ onGoBack }: InputScreenProps) {
  const [text, setText] = useState('');
  const [parsedTasks, setParsedTasks] = useState<Task[]>([]);
  const { addTasksFromText, dayState } = useScheduler();

  const handleParse = () => {
    if (!text.trim()) return;
    const tasks = parseInput(text, dayState);
    setParsedTasks(tasks);
  };

  const handleQuickAdd = (chipText: string) => {
    setText(prev => (prev ? `${prev}. ${chipText}` : chipText));
  };

  const handleRemoveTask = (index: number) => {
    setParsedTasks(prev => prev.filter((_, i) => i !== index));
  };

  const handleGenerate = () => {
    addTasksFromText(text);
    onGoBack();
  };

  const typeColor = (type: string) => {
    if (type === 'fixed') return '#4A90D9';
    if (type === 'flexible') return '#4CAF50';
    if (type === 'relative') return '#FF9800';
    return '#9E9E9E';
  };

  const chips = [
    'Office 10-6', 'Gym 1h', 'Study 2h', 'Meeting at 3pm',
    'Dinner 45m', 'Reading 30m', 'Report 90m due tomorrow',
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onGoBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Describe Your Day</Text>
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        <TextInput
          style={styles.input}
          multiline
          placeholder={'Office 10-6. After office: gym 1h, dinner 45m, report 90m due tomorrow.'}
          placeholderTextColor="#666"
          value={text}
          onChangeText={setText}
        />

        <Text style={styles.quickLabel}>Quick Add</Text>
        <View style={styles.chipsContainer}>
          {chips.map(chip => (
            <TouchableOpacity key={chip} style={styles.chip} onPress={() => handleQuickAdd(chip)}>
              <Text style={styles.chipText}>{chip}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.parseButton} onPress={handleParse}>
          <Text style={styles.parseButtonText}>🔍 Parse Tasks</Text>
        </TouchableOpacity>

        {parsedTasks.length > 0 && (
          <View style={styles.tasksContainer}>
            <Text style={styles.subtitle}>Extracted Tasks ({parsedTasks.length})</Text>
            {parsedTasks.map((t, idx) => (
              <View key={idx} style={[styles.taskCard, { borderLeftColor: typeColor(t.type), borderLeftWidth: 3 }]}>
                <View style={styles.taskCardRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.taskTitle}>{t.title}</Text>
                    <Text style={styles.taskMeta}>
                      {t.duration}m • {t.type} • {t.priority}
                      {t.deadline ? ' • has deadline' : ''}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleRemoveTask(idx)} style={styles.removeBtn}>
                    <Text style={styles.removeBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {parsedTasks.length > 0 && (
        <TouchableOpacity style={styles.generateButton} onPress={handleGenerate}>
          <Text style={styles.generateButtonText}>✨ Generate Schedule</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50 },
  backButton: { marginRight: 16 },
  backButtonText: { color: '#FFFFFF', fontSize: 24 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  content: { flex: 1, padding: 20 },
  input: { backgroundColor: '#1E1E1E', color: '#FFFFFF', borderRadius: 12, padding: 16, minHeight: 100, fontSize: 16, textAlignVertical: 'top', borderWidth: 1, borderColor: '#2A2A2A' },
  quickLabel: { color: '#9E9E9E', fontSize: 13, marginTop: 16, marginBottom: 8, fontWeight: 'bold', letterSpacing: 1 },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { backgroundColor: '#2A2A2A', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  chipText: { color: '#FFFFFF', fontSize: 13 },
  parseButton: { backgroundColor: '#4A90D9', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 16 },
  parseButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  tasksContainer: { marginTop: 24 },
  subtitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  taskCard: { backgroundColor: '#1E1E1E', borderRadius: 10, padding: 14, marginBottom: 8, borderColor: '#2A2A2A', borderWidth: 1 },
  taskCardRow: { flexDirection: 'row', alignItems: 'center' },
  taskTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  taskMeta: { color: '#9E9E9E', fontSize: 13, marginTop: 4 },
  removeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#2A2A2A', justifyContent: 'center', alignItems: 'center' },
  removeBtnText: { color: '#E53935', fontSize: 16, fontWeight: 'bold' },
  generateButton: { backgroundColor: '#4CAF50', borderRadius: 10, padding: 16, alignItems: 'center', margin: 20 },
  generateButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});

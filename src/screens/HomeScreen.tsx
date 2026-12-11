import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useScheduler } from '../state/useScheduler';
import { formatTime } from '../engine/Explainer';
import { ScheduleSlot } from '../engine/Task';
import { DisruptionModal } from './DisruptionModal';

interface HomeScreenProps {
  onGoToInput: () => void;
  onGoToOverview: () => void;
}

export default function HomeScreen({ onGoToInput, onGoToOverview }: HomeScreenProps) {
  const { schedule, explanations, droppedTasks, recoveryMode, markComplete } = useScheduler();
  const [showExplanations, setShowExplanations] = useState(false);
  const [showDisruptionModal, setShowDisruptionModal] = useState(false);

  const typeColor = (type: string) => {
    if (type === 'fixed') return '#4A90D9';
    if (type === 'flexible') return '#4CAF50';
    if (type === 'relative') return '#FF9800';
    return '#2A2A2A';
  };

  const renderSlot = (slot: ScheduleSlot, index: number) => {
    if (slot.isBuffer) {
      return <View key={`buffer-${index}`} style={styles.bufferDivider} />;
    }

    const { task } = slot;
    if (!task) return null;

    const borderLeftColor = typeColor(task.type);

    return (
      <TouchableOpacity
        key={task.id}
        style={[styles.taskCard, { borderLeftColor, borderLeftWidth: 4 }]}
        onPress={() => markComplete(task.id)}
      >
        <View style={styles.taskCardHeader}>
          <Text style={[styles.timeText, task.completed && styles.completedText]}>
            {formatTime(slot.start)} - {formatTime(slot.end)}
          </Text>
          {task.priority === 'must' && (
            <View style={styles.mustBadge}>
              <Text style={styles.mustBadgeText}>Must</Text>
            </View>
          )}
        </View>
        <Text style={[styles.taskTitle, task.completed && styles.completedText]}>
          {task.completed ? '✓ ' : ''}{task.title}
        </Text>
        <View style={styles.taskMeta}>
          <Text style={styles.durationText}>{task.duration} min</Text>
          <Text style={[styles.typeBadge, { color: typeColor(task.type) }]}>
            {task.type.toUpperCase()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>DayFlow AI</Text>
          <Text style={styles.date}>{new Date().toDateString()}</Text>
        </View>
        <TouchableOpacity style={styles.overviewButton} onPress={onGoToOverview}>
          <Text style={styles.overviewButtonText}>Overview</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.tagline}>Your day changes. Your schedule should too.</Text>

      {recoveryMode && (
        <View style={styles.recoveryBanner}>
          <Text style={styles.recoveryText}>⚡ Recovery Mode — protecting your must-do tasks</Text>
        </View>
      )}

      {explanations.length > 0 && (
        <TouchableOpacity style={styles.explanationsHeader} onPress={() => setShowExplanations(!showExplanations)}>
          <Text style={styles.explanationsTitle}>
            {showExplanations ? '▼ Hide Changes' : '▶ View Schedule Changes'}
          </Text>
        </TouchableOpacity>
      )}

      {showExplanations && explanations.length > 0 && (
        <View style={styles.explanationsContainer}>
          {explanations.map((exp, idx) => (
            <Text key={idx} style={styles.explanationText}>• {exp}</Text>
          ))}
        </View>
      )}

      {droppedTasks.length > 0 && (
        <View style={styles.droppedContainer}>
          <Text style={styles.droppedTitle}>📅 Moved to tomorrow</Text>
          {droppedTasks.map(t => (
            <Text key={t.id} style={styles.droppedText}>• {t.title} ({t.duration}m)</Text>
          ))}
        </View>
      )}

      {schedule.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyPrompt}>Tap + to describe your day</Text>
          <Text style={styles.emptyHint}>Use natural language like "Office 10-6, gym 1h"</Text>
        </View>
      ) : (
        <ScrollView style={styles.timeline} contentContainerStyle={{ paddingBottom: 100 }}>
          {schedule.map(renderSlot)}
        </ScrollView>
      )}

      <View style={styles.bottomActions}>
        {schedule.length > 0 && (
          <TouchableOpacity style={styles.reportButton} onPress={() => setShowDisruptionModal(true)}>
            <Text style={styles.reportButtonText}>⚡ Report Change</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.fab} onPress={onGoToInput}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </View>

      <DisruptionModal visible={showDisruptionModal} onClose={() => setShowDisruptionModal(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF' },
  date: { fontSize: 15, color: '#9E9E9E', marginTop: 4 },
  overviewButton: { backgroundColor: '#2A2A2A', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  overviewButtonText: { color: '#FFFFFF', fontSize: 13 },
  tagline: { fontSize: 14, color: '#9E9E9E', fontStyle: 'italic', marginHorizontal: 20, marginTop: 6, marginBottom: 16 },
  recoveryBanner: { backgroundColor: '#FFB300', padding: 12, marginHorizontal: 20, borderRadius: 8, marginBottom: 10 },
  recoveryText: { color: '#121212', fontWeight: 'bold', fontSize: 14 },
  explanationsHeader: { padding: 14, backgroundColor: '#1E1E1E', marginHorizontal: 20, borderRadius: 8, marginBottom: 10 },
  explanationsTitle: { color: '#4A90D9', fontWeight: 'bold', textAlign: 'center', fontSize: 14 },
  explanationsContainer: { paddingHorizontal: 20, marginBottom: 12 },
  explanationText: { color: '#FFFFFF', fontSize: 13, marginBottom: 4, lineHeight: 20 },
  droppedContainer: { backgroundColor: '#1E1E1E', marginHorizontal: 20, padding: 12, borderRadius: 8, marginBottom: 12, borderLeftWidth: 3, borderLeftColor: '#E53935' },
  droppedTitle: { color: '#E53935', fontWeight: 'bold', fontSize: 15, marginBottom: 6 },
  droppedText: { color: '#9E9E9E', fontSize: 14 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyPrompt: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  emptyHint: { color: '#9E9E9E', fontSize: 14, marginTop: 8 },
  timeline: { flex: 1, paddingHorizontal: 20 },
  taskCard: { backgroundColor: '#1E1E1E', borderRadius: 12, padding: 16, marginBottom: 10, borderRightWidth: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#2A2A2A' },
  taskCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  timeText: { color: '#9E9E9E', fontSize: 13 },
  completedText: { textDecorationLine: 'line-through', opacity: 0.4 },
  taskTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold', marginBottom: 4 },
  taskMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  durationText: { color: '#9E9E9E', fontSize: 13 },
  typeBadge: { fontSize: 11, fontWeight: 'bold', letterSpacing: 1 },
  mustBadge: { backgroundColor: '#E53935', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  mustBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  bufferDivider: { height: 1, backgroundColor: '#2A2A2A', marginVertical: 6, marginHorizontal: 16 },
  bottomActions: { position: 'absolute', bottom: 30, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reportButton: { backgroundColor: '#1E1E1E', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 24, borderWidth: 1, borderColor: '#4A90D9' },
  reportButtonText: { color: '#4A90D9', fontSize: 15, fontWeight: 'bold' },
  fab: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#4A90D9', justifyContent: 'center', alignItems: 'center', elevation: 5, marginLeft: 'auto' },
  fabText: { color: '#FFFFFF', fontSize: 30, fontWeight: 'bold', marginTop: -2 },
});

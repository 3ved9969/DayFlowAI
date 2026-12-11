import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useScheduler } from '../state/useScheduler';
import { formatTime } from '../engine/Explainer';
import { ScheduleSlot } from '../engine/Task';

interface ScheduleScreenProps {
  onGoBack: () => void;
}

export default function ScheduleScreen({ onGoBack }: ScheduleScreenProps) {
  const { schedule, dayState } = useScheduler();

  const mustCount = dayState.tasks.filter(t => t.priority === 'must').length;
  const shouldCount = dayState.tasks.filter(t => t.priority === 'should').length;
  const optionalCount = dayState.tasks.filter(t => t.priority === 'optional').length;

  const totalScheduledMin = schedule
    .filter(s => !s.isBuffer)
    .reduce((sum, s) => sum + (s.end - s.start) / 60000, 0);
  const totalDayMin = (dayState.dayEnd - dayState.dayStart) / 60000;
  const freeMin = Math.max(0, totalDayMin - totalScheduledMin);
  const freeHours = Math.floor(freeMin / 60);
  const freeRemMin = Math.round(freeMin % 60);

  const typeColor = (type: string) => {
    if (type === 'fixed') return '#4A90D9';
    if (type === 'flexible') return '#4CAF50';
    if (type === 'relative') return '#FF9800';
    return '#2A2A2A';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onGoBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Day Overview</Text>
      </View>

      {schedule.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tasks scheduled yet</Text>
        </View>
      ) : (
        <ScrollView style={styles.content}>
          <View style={styles.chartContainer}>
            {schedule.filter(s => !s.isBuffer).map((slot: ScheduleSlot, idx: number) => {
              const durationMin = (slot.end - slot.start) / 60000;
              const height = Math.max(durationMin * 1.2, 36);
              const color = typeColor(slot.task.type);

              return (
                <View key={idx} style={[styles.block, { height, backgroundColor: color }]}>
                  <View style={styles.blockContent}>
                    <Text style={styles.blockTitle} numberOfLines={1}>{slot.task.title}</Text>
                    <Text style={styles.blockTime}>
                      {formatTime(slot.start)} - {formatTime(slot.end)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#4A90D9' }]} />
              <Text style={styles.legendText}>Fixed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
              <Text style={styles.legendText}>Flexible</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FF9800' }]} />
              <Text style={styles.legendText}>Relative</Text>
            </View>
          </View>
        </ScrollView>
      )}

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Must: {mustCount}  |  Should: {shouldCount}  |  Optional: {optionalCount}
        </Text>
        <Text style={styles.freeText}>
          Free time: {freeHours}h {freeRemMin}m
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, borderBottomWidth: 1, borderBottomColor: '#2A2A2A' },
  backButton: { marginRight: 16 },
  backButtonText: { color: '#FFFFFF', fontSize: 24 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#9E9E9E', fontSize: 16 },
  content: { flex: 1, padding: 20 },
  chartContainer: { width: '100%', borderRadius: 12, overflow: 'hidden', backgroundColor: '#1E1E1E' },
  block: { width: '100%', justifyContent: 'center', paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#121212' },
  blockContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  blockTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', flex: 1 },
  blockTime: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  legendContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 20 },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { color: '#9E9E9E', fontSize: 13 },
  statsContainer: { padding: 20, borderTopWidth: 1, borderTopColor: '#2A2A2A', backgroundColor: '#1E1E1E' },
  statsText: { color: '#FFFFFF', fontSize: 14, textAlign: 'center', fontWeight: 'bold' },
  freeText: { color: '#4CAF50', fontSize: 13, textAlign: 'center', marginTop: 6 },
});

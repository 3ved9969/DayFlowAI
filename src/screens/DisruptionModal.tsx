import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { useScheduler } from '../state/useScheduler';
import { Disruption } from '../engine/Task';

interface DisruptionModalProps {
  visible: boolean;
  onClose: () => void;
}

export function DisruptionModal({ visible, onClose }: DisruptionModalProps) {
  const { dayState, applyDisruption } = useScheduler();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [disruptionType, setDisruptionType] = useState<'delay' | 'extend' | 'cancel' | null>(null);
  const [minutes, setMinutes] = useState('');
  const [applied, setApplied] = useState(false);

  const tasks = dayState.tasks.filter(t => !t.completed);

  const handleApply = () => {
    if (!selectedTaskId || !disruptionType) return;

    const disruption: Disruption = {
      type: disruptionType,
      taskId: selectedTaskId,
    };

    if (disruptionType === 'delay') {
      disruption.delayMinutes = parseInt(minutes) || 30;
    } else if (disruptionType === 'extend') {
      disruption.extraMinutes = parseInt(minutes) || 30;
    }

    applyDisruption(disruption);
    setApplied(true);
  };

  const handleClose = () => {
    setSelectedTaskId(null);
    setDisruptionType(null);
    setMinutes('');
    setApplied(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {applied ? (
            <View>
              <Text style={styles.title}>✅ Schedule Updated</Text>
              <Text style={styles.subtitle}>Your schedule has been adapted to the change.</Text>
              <TouchableOpacity style={styles.gotItButton} onPress={handleClose}>
                <Text style={styles.gotItText}>Got it</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.title}>What happened?</Text>

              <Text style={styles.label}>Select Task:</Text>
              <FlatList
                data={tasks}
                keyExtractor={item => item.id}
                style={styles.taskList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.taskItem, selectedTaskId === item.id && styles.selectedTaskItem]}
                    onPress={() => setSelectedTaskId(item.id)}
                  >
                    <Text style={styles.taskItemText}>{item.title}</Text>
                    <Text style={styles.taskItemSub}>{item.duration}m • {item.type}</Text>
                  </TouchableOpacity>
                )}
              />

              {selectedTaskId && (
                <>
                  <Text style={styles.label}>Type of disruption:</Text>
                  <View style={styles.typeContainer}>
                    <TouchableOpacity style={[styles.typeButton, disruptionType === 'delay' && styles.selectedType]} onPress={() => setDisruptionType('delay')}>
                      <Text style={styles.typeEmoji}>⏰</Text>
                      <Text style={styles.typeButtonText}>Delayed</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.typeButton, disruptionType === 'extend' && styles.selectedType]} onPress={() => setDisruptionType('extend')}>
                      <Text style={styles.typeEmoji}>⏳</Text>
                      <Text style={styles.typeButtonText}>Longer</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.typeButton, disruptionType === 'cancel' && styles.selectedType]} onPress={() => setDisruptionType('cancel')}>
                      <Text style={styles.typeEmoji}>❌</Text>
                      <Text style={styles.typeButtonText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>

                  {(disruptionType === 'delay' || disruptionType === 'extend') && (
                    <View>
                      <Text style={styles.label}>
                        {disruptionType === 'delay' ? 'Delayed by how many minutes?' : 'How many extra minutes needed?'}
                      </Text>
                      <TextInput
                        style={styles.input}
                        keyboardType="numeric"
                        placeholder="e.g. 45"
                        placeholderTextColor="#666"
                        value={minutes}
                        onChangeText={setMinutes}
                      />
                    </View>
                  )}
                </>
              )}

              <View style={styles.actions}>
                <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
                  <Text style={styles.cancelButtonText}>Close</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.applyButton, (!selectedTaskId || !disruptionType) && styles.disabledButton]}
                  onPress={handleApply}
                  disabled={!selectedTaskId || !disruptionType}
                >
                  <Text style={styles.applyButtonText}>Apply Change</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#1E1E1E', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 8 },
  subtitle: { color: '#9E9E9E', fontSize: 15, marginBottom: 20 },
  label: { color: '#9E9E9E', fontSize: 13, marginBottom: 8, marginTop: 12, fontWeight: 'bold', letterSpacing: 0.5 },
  taskList: { maxHeight: 160, marginBottom: 8 },
  taskItem: { padding: 12, backgroundColor: '#2A2A2A', borderRadius: 8, marginBottom: 6 },
  selectedTaskItem: { backgroundColor: '#4A90D9' },
  taskItemText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  taskItemSub: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
  typeContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  typeButton: { flex: 1, padding: 12, backgroundColor: '#2A2A2A', borderRadius: 10, marginHorizontal: 4, alignItems: 'center' },
  selectedType: { backgroundColor: '#4CAF50' },
  typeEmoji: { fontSize: 20, marginBottom: 4 },
  typeButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
  input: { backgroundColor: '#2A2A2A', color: '#FFFFFF', borderRadius: 10, padding: 14, fontSize: 18, marginBottom: 12, textAlign: 'center', fontWeight: 'bold' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  cancelButton: { padding: 16, flex: 1, alignItems: 'center' },
  cancelButtonText: { color: '#9E9E9E', fontSize: 16 },
  applyButton: { backgroundColor: '#E53935', borderRadius: 10, padding: 16, flex: 1, alignItems: 'center' },
  disabledButton: { opacity: 0.4 },
  applyButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  gotItButton: { backgroundColor: '#4CAF50', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 12 },
  gotItText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});

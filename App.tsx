import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, Pressable, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Habit = {
  id: string;
  name: string;
  lastDone: string | null;
};

const starterHabits: Habit[] = [
  { id: '1', name: 'Drink Water', lastDone: null },
  { id: '2', name: 'Go for a walk', lastDone: null },
];

function today() {
  return new Date().toDateString();
}

export default function App() {
  const [habits , setHabits] = useState<Habit[]>(starterHabits);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('habits')
      .then((saved) => {
        if (saved) setHabits(JSON.parse(saved));
      })
      .catch(console.warn);
  }, []);

  function addHabit() {
    const name = newName.trim();
    if (name === '') return;
    const habit: Habit = {
      id: Date.now().toString(),
      name: name,
      lastDone: null,
    };
    updateHabits([...habits, habit]);
    setNewName('');
  }

function updateHabits(next: Habit[]) {
  setHabits(next);
  AsyncStorage.setItem('habits', JSON.stringify(next)).catch(console.warn);
}

function toggleHabit(id: string) {
  updateHabits(
    habits.map((h) =>
      h.id === id ? { ...h, lastDone: h.lastDone === today() ? null : today()
} : h
    )
  );
}

function deleteHabit(id: string) {
  updateHabits(habits.filter((h) => h.id !== id));
}

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title}>My Habits</Text>
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder="New habit"
            placeholderTextColor="#8a8f98"
            value={newName}
            onChangeText={setNewName}
            onSubmitEditing={addHabit}
            />
            <Pressable style={styles.addButton} onPress={addHabit}>
              <Text style={styles.addButtonText}>Add</Text>
            </Pressable>
        </View>
        <FlatList
        keyboardShouldPersistTaps="handled"
          data={habits}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Pressable style={styles.habitButton} onPress={() => toggleHabit(item.id)}>
                <Text style={styles.habitName}>
                  {item.lastDone === today() ? '✅' : '⬜️'} {item.name}
                </Text>
              </Pressable>
            <Pressable onPress={() => deleteHabit(item.id)} hitSlop={10}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: '#f4f5f7', paddingHorizontal: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginVertical: 16 },
  addRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  input: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 14,
    fontSize: 16
  },
  addButton: {
    backgroundColor: '#2f6fed',
    borderRadius: 10,
    paddingHorizontal: 20,
    justifyContent: 'center'
  },
  addButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
  },
  habitButton: { flex: 1},
  habitName: { fontSize: 18 },
  deleteText: { color: '#c0392b', fontSize: 15 },
});


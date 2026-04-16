import React from 'react';
import { View, Text, StyleSheet, Button, Alert } from 'react-native';

export default function SixtySevenPage() {
  const doSomethingCool = () => {
    Alert.alert('Cool!', 'You did something cool on page 67!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Page 67 🚀</Text>
      <Button title="Do Something Cool" onPress={doSomethingCool} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f8ff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#333',
  },
});

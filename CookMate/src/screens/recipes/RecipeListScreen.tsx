// src/screens/recipes/RecipeListScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card } from 'react-native-paper';

const RecipeListScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>CookMate</Text>
      <Text style={styles.subtitle}>Your Smart Cooking Assistant</Text>
      
      <Card style={styles.featureCard}>
        <Card.Content>
          <Text style={styles.cardTitle}>AI Recipe Generation</Text>
          <Text>Generate recipes based on your available ingredients</Text>
        </Card.Content>
      </Card>

      <Card style={styles.featureCard}>
        <Card.Content>
          <Text style={styles.cardTitle}>Real-time Cooking Guidance</Text>
          <Text>Step-by-step instructions with timers</Text>
        </Card.Content>
      </Card>

      <Card style={styles.featureCard}>
        <Card.Content>
          <Text style={styles.cardTitle}>IoT Safety Monitoring</Text>
          <Text>Temperature monitoring to prevent accidents</Text>
        </Card.Content>
      </Card>

      <Button mode="contained" style={styles.button}>
        Get Started
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 16,
    color: '#FF6B35',
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
    color: '#6C757D',
  },
  featureCard: {
    marginVertical: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  button: {
    marginTop: 24,
    marginBottom: 32,
    backgroundColor: '#FF6B35',
  },
});

export default RecipeListScreen;
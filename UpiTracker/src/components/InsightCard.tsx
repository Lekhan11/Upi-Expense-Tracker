import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  insights: string[];
}

export function InsightCard({ insights }: Props) {
  if (insights.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Insights</Text>
      {insights.map((insight, i) => (
        <View key={i} style={styles.insightRow}>
          <View style={styles.bullet} />
          <Text style={styles.insightText}>{insight}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6C5CE7',
    marginTop: 6,
    marginRight: 8,
  },
  insightText: {
    fontSize: 13,
    color: '#636E72',
    flex: 1,
  },
});
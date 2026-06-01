import React from "react";
import { View, Text, StyleSheet } from "react-native";

type Props = {
  score: number;
};

export default function ScoreRing({ score }: Props) {
  const getColor = () => {
    if (score >= 8) return "#22c55e";
    if (score >= 5) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <View
      style={[
        styles.ring,
        {
          borderColor: getColor(),
        },
      ]}
    >
      <Text style={styles.score}>
        {score}/10
      </Text>

      <Text style={styles.label}>
        Health Score
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 12,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 25,
  },

  score: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "bold",
  },

  label: {
    color: "#aaa",
    marginTop: 8,
  },
});
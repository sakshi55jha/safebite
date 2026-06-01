import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

type Props = {
  score: number;
};

export default function HealthBadge({
  score,
}: Props) {
  let label = "";
  let backgroundColor = "";

  if (score >= 8) {
    label = "Excellent";
    backgroundColor = "#16a34a";
  } else if (score >= 6) {
    label = "Good";
    backgroundColor = "#22c55e";
  } else if (score >= 4) {
    label = "Moderate Risk";
    backgroundColor = "#f59e0b";
  } else {
    label = "High Risk";
    backgroundColor = "#ef4444";
  }

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor },
      ]}
    >
      <Text style={styles.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    marginTop: 10,
    marginBottom: 20,
  },

  text: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
});
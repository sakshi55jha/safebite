import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";

import { analyzeIngredients } from "./lib/api";
import { setAnalysisResult } from "./lib/analysis-store";

export default function IngredientsScreen() {
  const [ingredients, setIngredients] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function analyze() {
    try {
      if (!ingredients.trim()) {
        Alert.alert(
          "Ingredients Required",
          "Please paste ingredient text."
        );
        return;
      }

      setLoading(true);

      const response =
        await analyzeIngredients(
          ingredients
        );

      if (response.error) {
        throw new Error(response.error);
      }

      setAnalysisResult(response.product);

      router.push("/result");
    } catch (err: any) {
      Alert.alert(
        "Analysis Failed",
        err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient
      colors={["#0B1220", "#111827"]}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={{
          padding: 20,
        }}
      >
        <Text style={styles.title}>
          🧾 Ingredient Analyzer
        </Text>

        <Text style={styles.subtitle}>
          Paste ingredients from any food
          package.
        </Text>

        <TextInput
          multiline
          value={ingredients}
          onChangeText={setIngredients}
          placeholder="Sugar, Palm Oil, Wheat Flour, Salt..."
          placeholderTextColor="#777"
          style={styles.input}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={analyze}
        >
          <Text style={styles.buttonText}>
            Analyze Ingredients
          </Text>
        </TouchableOpacity>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#22c55e"
            style={{ marginTop: 20 }}
          />
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  title: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 30,
  },

  subtitle: {
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 25,
  },

  input: {
    backgroundColor: "#1e293b",
    color: "#fff",
    borderRadius: 16,
    minHeight: 220,
    padding: 16,
    fontSize: 16,
    marginBottom: 20,
  },

  button: {
    backgroundColor: "#22c55e",
    padding: 16,
    borderRadius: 14,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
  },
});
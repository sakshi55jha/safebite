import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";

import { barcodeLookup } from "./lib/api";
import { setAnalysisResult } from "./lib/analysis-store";

export default function BarcodeScreen() {
  const [barcode, setBarcode] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookupProduct() {
    try {
      if (!barcode.trim()) {
        Alert.alert(
          "Barcode Required",
          "Please enter a barcode."
        );
        return;
      }

      setLoading(true);

      const response =
        await barcodeLookup(barcode.trim());

      if (response.error) {
        throw new Error(response.error);
      }

      setAnalysisResult(response.product);

      router.push("/result");
    } catch (err: any) {
      Alert.alert(
        "Lookup Failed",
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
      <Text style={styles.title}>
        📦 Barcode Lookup
      </Text>

      <Text style={styles.subtitle}>
        Enter a product barcode
      </Text>

      <TextInput
        placeholder="8901030895486"
        placeholderTextColor="#888"
        value={barcode}
        onChangeText={setBarcode}
        keyboardType="numeric"
        style={styles.input}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={lookupProduct}
      >
        <Text style={styles.buttonText}>
          Analyze Product
        </Text>
      </TouchableOpacity>

      {loading && (
        <ActivityIndicator
          size="large"
          color="#22c55e"
        />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  title: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
  },

  subtitle: {
    color: "#94a3b8",
    textAlign: "center",
    marginBottom: 30,
  },

  input: {
    backgroundColor: "#1e293b",
    color: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    fontSize: 16,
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
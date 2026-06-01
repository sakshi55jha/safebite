import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";

import { router } from "expo-router";

import { setAnalysisResult } from "./lib/analysis-store";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL;

export default function SearchScreen() {
  const [query, setQuery] =
    useState("");

  const [results, setResults] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(false);

  async function searchProducts(
    text: string
  ) {
    setQuery(text);

    if (text.length < 2) {
      setResults([]);
      return;
    }

    try {
      const response =
        await fetch(
          `${API_URL}/products/search?q=${text}`
        );

      const data =
        await response.json();

      setResults(data.products || []);
    } catch (error) {
      console.log(error);
    }
  }
    async function openProduct(
    id: string
  ) {
    try {
      setLoading(true);

      const response =
        await fetch(
          `${API_URL}/products/${id}/analysis`
        );

      const data =
        await response.json();

      setAnalysisResult(
        data.product
      );

      router.push("/result");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View
      style={{
        flex: 1,
        padding: 20,
      }}
    >
      <Text
        style={{
          fontSize: 28,
          fontWeight: "bold",
          marginBottom: 20,
        }}
      >
        Search Products
      </Text>

      <TextInput
        placeholder="Search Oreo, Coca Cola..."
        value={query}
        onChangeText={searchProducts}
        style={{
          borderWidth: 1,
          borderColor: "#ddd",
          borderRadius: 12,
          padding: 15,
          marginBottom: 20,
        }}
      />
            <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              openProduct(item.id)
            }
            style={{
              backgroundColor: "#fff",
              padding: 15,
              borderRadius: 12,
              marginBottom: 10,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
              }}
            >
              {item.image} {item.name}
            </Text>

            <Text>
              {item.brand}
            </Text>

            <Text>
              Score: {item.score}/10
            </Text>
          </Pressable>
        )}
      />

      {loading && (
        <ActivityIndicator
          size="large"
          style={{
            marginTop: 20,
          }}
        />
      )}
    </View>
  );
}
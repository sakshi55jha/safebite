import { StatusBar } from "expo-status-bar";
import {
  StyleSheet, Text, View, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { api } from "./lib/api";

function ScoreCircle({ score, size = 40 }: { score?: number; size?: number }) {
  const safeScore = score ?? 0;
  const color = safeScore >= 8 ? "#16A34A" : safeScore >= 5 ? "#F59E0B" : "#EF4444";
  return (
    <View style={[styles.scoreCircle, { width: size, height: size, borderColor: color }]}>
      <Text style={[styles.scoreText, { color, fontSize: size * 0.35 }]}>{safeScore.toFixed(1)}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const products = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await api.products.$get();
      return res.json();
    },
  });

  const searchResults = useQuery({
    queryKey: ["search", search],
    queryFn: async () => {
      const res = await api.products.search.$get({ query: { q: search } });
      return res.json();
    },
    enabled: search.length > 1,
  });

  const displayProducts = search.length > 1
    ? searchResults.data?.products
    : products.data?.products;

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoIcon}>🍃</Text>
            </View>
            <View>
              <Text style={styles.appName}>SafeBite</Text>
              <Text style={styles.tagline}>Know what you eat</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search a product (try Oreo, Nutella...)"
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {!search && (
            <View style={styles.actionsSection}>
              <Text style={styles.sectionLabel}>SCAN & ANALYZE</Text>

              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push("/scan?type=packet")}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIcon, { backgroundColor: "#F0FDFA" }]}>
                  <Text style={{ fontSize: 22 }}>📸</Text>
                </View>
                <View style={styles.actionText}>
                  <Text style={styles.actionTitle}>Upload Food Packet</Text>
                  <Text style={styles.actionDesc}>Snap the front of any packaged food</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push("/scan?type=ingredients")}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIcon, { backgroundColor: "#F5F3FF" }]}>
                  <Text style={{ fontSize: 22 }}>📋</Text>
                </View>
                <View style={styles.actionText}>
                  <Text style={styles.actionTitle}>Upload Ingredients Image</Text>
                  <Text style={styles.actionDesc}>Capture the ingredients label on the back</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push("/scan?type=barcode")}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIcon, { backgroundColor: "#FFFBEB" }]}>
                  <Text style={{ fontSize: 22 }}>📊</Text>
                </View>
                <View style={styles.actionText}>
                  <Text style={styles.actionTitle}>Scan Barcode</Text>
                  <Text style={styles.actionDesc}>Quick product lookup via barcode</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.productsSection}>
            <Text style={styles.sectionLabel}>
              {search ? "SEARCH RESULTS" : "TRY THESE PRODUCTS"}
            </Text>

            {(products.isLoading || searchResults.isLoading) ? (
              <ActivityIndicator color="#0D9488" style={{ marginTop: 20 }} />
            ) : displayProducts && displayProducts.length > 0 ? (
              displayProducts.map((p: any) => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.productCard}
                  onPress={() => router.push(`/result?id=${p.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={styles.productEmoji}>
                    <Text style={{ fontSize: 24 }}>{p.image}</Text>
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.productBrand}>{p.brand} · {p.category}</Text>
                  </View>
                  <ScoreCircle score={p.score} />
                </TouchableOpacity>
              ))
            ) : search ? (
              <Text style={styles.emptyText}>No products found for "{search}"</Text>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFBFC" },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: "#F0FDF4",
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoBadge: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "#0D9488", alignItems: "center", justifyContent: "center",
  },
  logoIcon: { fontSize: 20 },
  appName: { fontSize: 20, fontWeight: "700", color: "#111827" },
  tagline: { fontSize: 12, color: "#6B7280" },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40, gap: 20 },
  searchContainer: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#E5E7EB",
    paddingHorizontal: 14, height: 48,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: "#111827" },
  actionsSection: { gap: 10 },
  sectionLabel: {
    fontSize: 11, fontWeight: "600", color: "#6B7280",
    letterSpacing: 1, marginBottom: 4,
  },
  actionCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#E5E7EB",
    padding: 16, gap: 12,
  },
  actionIcon: {
    width: 48, height: 48, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  actionText: { flex: 1 },
  actionTitle: { fontSize: 14, fontWeight: "600", color: "#111827", marginBottom: 2 },
  actionDesc: { fontSize: 12, color: "#6B7280" },
  chevron: { fontSize: 22, color: "#D1D5DB" },
  productsSection: { gap: 8 },
  productCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#E5E7EB",
    padding: 14, gap: 12, marginBottom: 8,
  },
  productEmoji: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: "#F3F4F6",
    alignItems: "center", justifyContent: "center",
  },
  productInfo: { flex: 1 },
  productName: { fontSize: 14, fontWeight: "600", color: "#111827" },
  productBrand: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  scoreCircle: {
    borderRadius: 20, borderWidth: 3,
    alignItems: "center", justifyContent: "center",
  },
  scoreText: { fontWeight: "700" },
  emptyText: { fontSize: 13, color: "#9CA3AF", textAlign: "center", marginTop: 20 },
});
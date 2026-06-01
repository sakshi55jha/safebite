import { StatusBar } from "expo-status-bar";
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import { api } from "./lib/api";
import { getAnalysisResult, clearAnalysisResult } from "./lib/analysis-store";

function ScoreGauge({ score }: { score?: number }) {
  const safeScore = score ?? 0;
  const color = safeScore >= 8 ? "#16A34A" : safeScore >= 5 ? "#F59E0B" : "#EF4444";
  const label = safeScore >= 8 ? "Healthy" : safeScore >= 5 ? "Moderate" : "Unhealthy";
  const bg = safeScore >= 8 ? "#F0FDF4" : safeScore >= 5 ? "#FFFBEB" : "#FEF2F2";

  return (
    <View style={{ alignItems: "center", gap: 6 }}>
      <View style={[styles.gauge, { borderColor: color }]}>
        <Text style={[styles.gaugeScore, { color }]}>{safeScore.toFixed(1)}</Text>
        <Text style={styles.gaugeMax}>/10</Text>
      </View>
      <View style={[styles.labelBadge, { backgroundColor: bg }]}>
        <Text style={[styles.labelText, { color }]}>{label}</Text>
      </View>
    </View>
  );
}

function NutritionRow({ label, value, unit, color, maxVal }: any) {
  const pct = Math.min((value / maxVal) * 100, 100);
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 13, fontWeight: "500", color: "#111827" }}>{label}</Text>
        <Text style={{ fontSize: 13, color: "#6B7280" }}>{value}{unit}</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function IngredientItem({ ing }: { ing: any }) {
  const [open, setOpen] = useState(false);
  const colors: Record<string, { color: string; bg: string; border: string }> = {
    safe: { color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
    low: { color: "#0D9488", bg: "#F0FDFA", border: "#99F6E4" },
    moderate: { color: "#F59E0B", bg: "#FFFBEB", border: "#FDE68A" },
    high: { color: "#EF4444", bg: "#FEF2F2", border: "#FECACA" },
  };
  const c = colors[ing.risk] || colors.moderate;

  return (
    <TouchableOpacity
      style={[styles.ingredientCard, { borderColor: c.border, backgroundColor: open ? c.bg : "#fff" }]}
      onPress={() => setOpen(!open)}
      activeOpacity={0.7}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={[styles.ingredientIcon, { backgroundColor: c.bg }]}>
          <Text style={{ fontSize: 14 }}>
            {ing.risk === "safe" ? "✅" : ing.risk === "high" ? "🛑" : ing.risk === "moderate" ? "⚠️" : "🔵"}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: "#111827" }} numberOfLines={1}>{ing.name}</Text>
          <Text style={{ fontSize: 11, color: "#6B7280" }} numberOfLines={1}>{ing.purpose}</Text>
        </View>
        <View style={[styles.riskBadge, { backgroundColor: c.bg }]}>
          <Text style={[styles.riskText, { color: c.color }]}>{ing.risk_label}</Text>
        </View>
        <Text style={{ color: "#D1D5DB" }}>{open ? "▲" : "▼"}</Text>
      </View>

      {open && (
        <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: c.border, gap: 10 }}>
          <View>
            <Text style={styles.detailLabel}>WHY IT'S USED</Text>
            <Text style={styles.detailText}>{ing.why_used}</Text>
          </View>
          <View>
            <Text style={styles.detailLabel}>HEALTH CONCERNS</Text>
            <Text style={styles.detailText}>{ing.concerns}</Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; source?: string }>();

  const [parsedData] = useState(() => {
    if (params.source === "analyzed") {
      return getAnalysisResult();
    }
    return null;
  });

  useEffect(() => {
    return () => { clearAnalysisResult(); };
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["product", params.id],
    queryFn: async () => {
      const res = await api.products[":id"].analysis.$get({ param: { id: params.id! } });
      return res.json();
    },
    enabled: !!params.id && !parsedData,
  });

  const product = parsedData || (data as any)?.product;

  if (isLoading && !parsedData) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center" }]} edges={["top"]}>
        <ActivityIndicator size="large" color="#0D9488" />
        <Text style={{ marginTop: 12, fontSize: 13, color: "#6B7280" }}>Analyzing product...</Text>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center" }]} edges={["top"]}>
        <Text style={{ fontSize: 40, marginBottom: 12 }}>❌</Text>
        <Text style={{ fontSize: 16, fontWeight: "600" }}>Product Not Found</Text>
        <TouchableOpacity
          style={[styles.analyzeBtn, { marginTop: 20, width: 200 }]}
          onPress={() => router.back()}
        >
          <Text style={styles.analyzeBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const safeScore = product.score ?? 0;
  const scoreColor = safeScore >= 8 ? "#16A34A" : safeScore >= 5 ? "#F59E0B" : "#EF4444";

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={{ fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 14, fontWeight: "600" }}>Analysis Result</Text>
        <View style={styles.backBtn}>
          <Text style={{ fontSize: 16 }}>↗</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, gap: 14 }}>
        <View style={styles.card}>
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
            <View style={styles.productEmoji}>
              <Text style={{ fontSize: 28 }}>{product.image}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#111827" }}>{product.name}</Text>
              <Text style={{ fontSize: 13, color: "#6B7280", marginTop: 2 }}>{product.brand}</Text>
              <View style={styles.categoryBadge}>
                <Text style={{ fontSize: 11, color: "#6B7280", fontWeight: "500" }}>{product.category}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.divider, { marginBottom: 16 }]} />

          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <ScoreGauge score={product.score} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: scoreColor, letterSpacing: 1 }}>
                  ⚠️ AI VERDICT
                </Text>
              </View>
              <Text style={{ fontSize: 13, color: "#374151", lineHeight: 19 }}>{product.verdict}</Text>
            </View>
          </View>
        </View>

        {product.good_things?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>✅ Good Things</Text>
            {product.good_things.map((item: string, i: number) => (
              <View key={i} style={styles.listItem}>
                <View style={[styles.listDot, { backgroundColor: "#F0FDF4" }]}>
                  <Text style={{ fontSize: 10 }}>✅</Text>
                </View>
                <Text style={styles.listText}>{item}</Text>
              </View>
            ))}
          </View>
        )}

        {product.concerns_list?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>⚠️ Concerns</Text>
            {product.concerns_list.map((item: string, i: number) => (
              <View key={i} style={styles.listItem}>
                <View style={[styles.listDot, { backgroundColor: "#FFFBEB" }]}>
                  <Text style={{ fontSize: 10 }}>⚠️</Text>
                </View>
                <Text style={styles.listText}>{item}</Text>
              </View>
            ))}
          </View>
        )}

        {product.recommendation && (
          <View style={[styles.recommendationBox, {
            backgroundColor: safeScore >= 5 ? "#F0FDF4" : "#FEF2F2",
            borderColor: safeScore >= 5 ? "#BBF7D0" : "#FECACA",
          }]}> 
            <Text style={[styles.recommendationLabel, {
              color: safeScore >= 5 ? "#15803D" : "#DC2626"
            }]}>🍃 RECOMMENDATION</Text>
            <Text style={[styles.recommendationText, {
              color: safeScore >= 5 ? "#166534" : "#991B1B"
            }]}>{product.recommendation}</Text>
          </View>
        )}

        {product.nutrition && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🍎 Nutrition per Serving</Text>
            <View style={{ gap: 10 }}>
              <NutritionRow label="Calories" value={product.nutrition.calories} unit=" kcal" maxVal={300} color="#F59E0B" />
              <NutritionRow label="Sugar" value={product.nutrition.sugar} unit="g" maxVal={50} color="#EF4444" />
              <NutritionRow label="Fat" value={product.nutrition.fat} unit="g" maxVal={30} color="#F97316" />
              <NutritionRow label="Protein" value={product.nutrition.protein} unit="g" maxVal={20} color="#16A34A" />
              <NutritionRow label="Sodium" value={product.nutrition.sodium} unit="mg" maxVal={500} color="#8B5CF6" />
              <NutritionRow label="Fiber" value={product.nutrition.fiber} unit="g" maxVal={10} color="#0D9488" />
            </View>
          </View>
        )}

        {product.ingredients?.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={styles.cardTitle}>🔬 Ingredient Breakdown</Text>
            <Text style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 4 }}>Tap to expand</Text>
            {product.ingredients.map((ing: any, i: number) => (
              <IngredientItem key={i} ing={ing} />
            ))}
          </View>
        )}

        <TouchableOpacity
          style={styles.analyzeBtn}
          onPress={() => router.replace("/")}
          activeOpacity={0.8}
        >
          <Text style={styles.analyzeBtnText}>Scan Another Product →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFBFC" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: "#E5E7EB",
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 12, backgroundColor: "#F3F4F6",
    alignItems: "center", justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff", borderRadius: 16, borderWidth: 1,
    borderColor: "#E5E7EB", padding: 16,
  },
  cardTitle: { fontSize: 14, fontWeight: "600", color: "#111827", marginBottom: 12 },
  productEmoji: {
    width: 56, height: 56, borderRadius: 14, backgroundColor: "#F3F4F6",
    alignItems: "center", justifyContent: "center",
  },
  categoryBadge: {
    marginTop: 6, backgroundColor: "#F3F4F6", borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start",
  },
  divider: { height: 1, backgroundColor: "#E5E7EB" },
  gauge: {
    width: 80, height: 80, borderRadius: 40, borderWidth: 5,
    alignItems: "center", justifyContent: "center",
  },
  gaugeScore: { fontSize: 24, fontWeight: "700" },
  gaugeMax: { fontSize: 10, color: "#9CA3AF" },
  labelBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  labelText: { fontSize: 11, fontWeight: "600" },
  listItem: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 6 },
  listDot: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center", marginTop: 1 },
  listText: { flex: 1, fontSize: 13, color: "#374151", lineHeight: 19 },
  recommendationBox: {
    borderRadius: 16, padding: 16, borderWidth: 1,
  },
  recommendationLabel: { fontSize: 11, fontWeight: "600", letterSpacing: 1, marginBottom: 6 },
  recommendationText: { fontSize: 13, lineHeight: 20 },
  barBg: { height: 6, backgroundColor: "#F3F4F6", borderRadius: 3, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 3 },
  ingredientCard: {
    borderRadius: 14, borderWidth: 1, padding: 12, marginBottom: 6,
  },
  ingredientIcon: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: "center", justifyContent: "center",
  },
  riskBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  riskText: { fontSize: 10, fontWeight: "600" },
  detailLabel: { fontSize: 10, fontWeight: "600", color: "#6B7280", letterSpacing: 0.5, marginBottom: 3 },
  detailText: { fontSize: 12, color: "#374151", lineHeight: 18 },
  analyzeBtn: {
    height: 52, borderRadius: 16, backgroundColor: "#0D9488",
    alignItems: "center", justifyContent: "center", marginBottom: 20,
  },
  analyzeBtnText: { fontSize: 14, fontWeight: "600", color: "#fff" },
});
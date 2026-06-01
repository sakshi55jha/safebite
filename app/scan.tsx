import { StatusBar } from "expo-status-bar";
import {
  StyleSheet, Text, View, ScrollView, TextInput, Image,
  TouchableOpacity, ActivityIndicator, Platform,
  KeyboardAvoidingView, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { api } from "./lib/api";
import { setAnalysisResult } from "./lib/analysis-store";

export default function ScanScreen() {
  const router = useRouter();
  const { type = "packet" } = useLocalSearchParams<{ type: string }>();
  const [barcodeInput, setBarcodeInput] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [showTextInput, setShowTextInput] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Please allow access to your photo library.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        if (asset.base64) {
          const mimeType = asset.mimeType || "image/jpeg";
          setImageBase64(`data:${mimeType};base64,${asset.base64}`);
        }
        setError(null);
      }
    } catch (err) {
      setError("Failed to pick image. Please try again.");
    }
  };

  const analyzeImage = useMutation({
    mutationFn: async (image: string) => {
      const res = await api.analyze.image.$post({ json: { image } as any });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Analysis failed" }));
        throw new Error((err as any).error || "Analysis failed");
      }
      return res.json();
    },
    onSuccess: (data: any) => {
      if (data.product) {
        setAnalysisResult(data.product);
        router.push("/result?source=analyzed");
      } else {
        setError("No analysis returned. Try a clearer image.");
      }
    },
    onError: (err: any) => setError(err.message || "Analysis failed. Please try again."),
  });

  const analyzeIngredients = useMutation({
    mutationFn: async (text: string) => {
      const res = await api.analyze.ingredients.$post({ json: { text } });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Analysis failed" }));
        throw new Error((err as any).error || "Analysis failed");
      }
      return res.json();
    },
    onSuccess: (data: any) => {
      if (data.product) {
        setAnalysisResult(data.product);
        router.push("/result?source=analyzed");
      } else {
        setError("No analysis returned. Try again.");
      }
    },
    onError: (err: any) => setError(err.message || "Analysis failed. Please try again."),
  });

  const lookupBarcode = useMutation({
    mutationFn: async (code: string) => {
      const res = await api.barcode[":code"].$get({ param: { code } });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Product not found" }));
        throw new Error((err as any).error || "Product not found");
      }
      return res.json();
    },
    onSuccess: (data: any) => {
      if (data.product) {
        setAnalysisResult(data.product);
        router.push("/result?source=analyzed");
      } else {
        setError("Product not found. Try a different barcode.");
      }
    },
    onError: (err: any) => setError(err.message || "Barcode not found in our database."),
  });

  const handleAnalyze = () => {
    setError(null);
    if (type === "barcode") {
      if (!barcodeInput.trim()) { setError("Please enter a barcode number"); return; }
      lookupBarcode.mutate(barcodeInput.trim());
    } else if (showTextInput && ingredientsText.trim()) {
      analyzeIngredients.mutate(ingredientsText.trim());
    } else if (imageBase64) {
      analyzeImage.mutate(imageBase64);
    } else {
      setError("Please upload an image first");
    }
  };

  const isLoading = analyzeImage.isPending || analyzeIngredients.isPending || lookupBarcode.isPending;

  const configs: Record<string, { title: string; desc: string; emoji: string; color: string; bgColor: string }> = {
    packet: { title: "Food Packet", desc: "Upload the front image of any packaged food", emoji: "📸", color: "#0D9488", bgColor: "#F0FDFA" },
    ingredients: { title: "Ingredients Label", desc: "Capture the back of the package", emoji: "📋", color: "#7C3AED", bgColor: "#F5F3FF" },
    barcode: { title: "Barcode Scan", desc: "Enter the product barcode", emoji: "📊", color: "#F59E0B", bgColor: "#FFFBEB" },
  };

  const config = configs[type] || configs.packet;

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => router.back()}
            >
              <Text style={{ fontSize: 18 }}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>{config.title}</Text>
              <Text style={styles.headerDesc}>{config.desc}</Text>
            </View>
          </View>

          <View style={styles.content}>
            {type === "barcode" ? (
              <>
                <View style={[styles.uploadZone, { borderColor: config.color + "40", backgroundColor: config.bgColor }]}>
                  <View style={[styles.uploadIcon, { backgroundColor: config.color + "20" }]}>
                    <Text style={{ fontSize: 36 }}>{config.emoji}</Text>
                  </View>
                  <Text style={styles.uploadTitle}>Enter Barcode Number</Text>
                  <Text style={styles.uploadDesc}>Type the barcode from the product</Text>
                </View>

                <TextInput
                  style={styles.barcodeInput}
                  placeholder="e.g. 5449000000996 (Coca-Cola)"
                  placeholderTextColor="#9CA3AF"
                  value={barcodeInput}
                  onChangeText={(t) => { setBarcodeInput(t); setError(null); }}
                  keyboardType="number-pad"
                />

                <View style={styles.demoSection}>
                  <Text style={styles.demoLabel}>TRY DEMO BARCODES</Text>
                  <View style={styles.demoRow}>
                    {[
                      { code: "5449000000996", label: "Coca-Cola" },
                      { code: "7622300489434", label: "Oreo" },
                      { code: "3017620422003", label: "Nutella" },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.code}
                        style={styles.demoChip}
                        onPress={() => { setBarcodeInput(item.code); setError(null); }}
                      >
                        <Text style={styles.demoChipText}>{item.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </>
            ) : (
              <>
                {imageUri ? (
                  <View style={styles.previewContainer}>
                    <Image source={{ uri: imageUri }} style={styles.previewImage} />
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => { setImageUri(null); setImageBase64(null); setError(null); }}
                    >
                      <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={[styles.uploadZone, { borderColor: config.color + "40", backgroundColor: config.bgColor }]}>
                    <View style={[styles.uploadIcon, { backgroundColor: config.color + "20" }]}>
                      <Text style={{ fontSize: 36 }}>{config.emoji}</Text>
                    </View>
                    <Text style={styles.uploadTitle}>Upload an image</Text>
                    <Text style={styles.uploadDesc}>Take a photo or choose from gallery</Text>

                    <TouchableOpacity
                      style={[styles.imageActionBtn, { backgroundColor: config.color }]}
                      onPress={pickImage}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.imageActionText}>🖼️ Choose from Gallery</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {type === "ingredients" && (
                  <View>
                    <TouchableOpacity onPress={() => setShowTextInput(!showTextInput)}>
                      <Text style={styles.toggleText}>
                        {showTextInput ? "Hide text input" : "⌨️ Or type ingredients manually"}
                      </Text>
                    </TouchableOpacity>
                    {showTextInput && (
                      <TextInput
                        style={styles.textArea}
                        placeholder="Paste ingredients here... e.g. Sugar, Water, Mango Pulp, Sodium Benzoate..."
                        placeholderTextColor="#9CA3AF"
                        value={ingredientsText}
                        onChangeText={(t) => { setIngredientsText(t); setError(null); }}
                        multiline
                        textAlignVertical="top"
                      />
                    )}
                  </View>
                )}
              </>
            )}

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.analyzeBtn, { backgroundColor: isLoading ? "#9CA3AF" : config.color }]}
              onPress={handleAnalyze}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.analyzeBtnText}>Analyzing...</Text>
                </View>
              ) : (
                <Text style={styles.analyzeBtnText}>Analyze {config.title}</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFBFC" },
  header: {
    flexDirection: "row", alignItems: "center", gap: 12,
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: "#E5E7EB",
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 12, backgroundColor: "#F3F4F6",
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "600", color: "#111827" },
  headerDesc: { fontSize: 12, color: "#6B7280" },
  content: { padding: 20, gap: 16 },
  uploadZone: {
    aspectRatio: 4 / 3, borderRadius: 16, borderWidth: 2, borderStyle: "dashed",
    alignItems: "center", justifyContent: "center", gap: 12,
  },
  uploadIcon: {
    width: 64, height: 64, borderRadius: 16,
    alignItems: "center", justifyContent: "center",
  },
  uploadTitle: { fontSize: 14, fontWeight: "600", color: "#111827" },
  uploadDesc: { fontSize: 12, color: "#6B7280" },
  imageActionBtn: {
    paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12,
  },
  imageActionText: { fontSize: 13, fontWeight: "600", color: "#fff" },
  previewContainer: {
    borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#E5E7EB",
  },
  previewImage: {
    width: "100%", aspectRatio: 4 / 3, resizeMode: "cover",
  },
  removeBtn: {
    position: "absolute", top: 12, right: 12,
    width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center", justifyContent: "center",
  },
  barcodeInput: {
    height: 48, borderRadius: 12, borderWidth: 1, borderColor: "#E5E7EB",
    backgroundColor: "#fff", paddingHorizontal: 16, fontSize: 14,
    textAlign: "center", fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    letterSpacing: 2,
  },
  demoSection: { gap: 8 },
  demoLabel: { fontSize: 11, fontWeight: "600", color: "#6B7280", letterSpacing: 1 },
  demoRow: { flexDirection: "row", gap: 8 },
  demoChip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  demoChipText: { fontSize: 12, fontWeight: "500", color: "#374151" },
  toggleText: { fontSize: 13, fontWeight: "500", color: "#0D9488" },
  textArea: {
    marginTop: 10, minHeight: 100, borderRadius: 12, borderWidth: 1,
    borderColor: "#E5E7EB", backgroundColor: "#fff", padding: 14, fontSize: 14,
    color: "#111827",
  },
  errorBox: {
    padding: 12, borderRadius: 12, backgroundColor: "#FEF2F2",
    borderWidth: 1, borderColor: "#FECACA",
  },
  errorText: { fontSize: 13, color: "#DC2626" },
  analyzeBtn: {
    height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center",
  },
  analyzeBtnText: { fontSize: 14, fontWeight: "600", color: "#fff" },
});
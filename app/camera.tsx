import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from "react-native";

import {
  CameraView,
  useCameraPermissions,
} from "expo-camera";

import { router } from "expo-router";

export default function CameraScreen() {
  const [permission, requestPermission] =
    useCameraPermissions();

  const [cameraRef, setCameraRef] =
    useState<any>(null);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff", marginBottom: 20 }}>
          Camera permission required
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Grant Permission
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  async function takePhoto() {
    try {
      const photo =
        await cameraRef.takePictureAsync({
          base64: true,
          quality: 0.8,
        });

      const image = `data:image/jpeg;base64,${photo.base64}`;

      router.replace({
        pathname: "/scan",
        params: {
          image,
        },
      });
    } catch {
      Alert.alert("Error", "Failed to capture image.");
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        ref={(ref) => setCameraRef(ref)}
      />

      <TouchableOpacity
        style={styles.capture}
        onPress={takePhoto}
      >
        <View style={styles.innerCircle} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: "#0B1220",
    justifyContent: "center",
    alignItems: "center",
  },

  button: {
    backgroundColor: "#22c55e",
    padding: 14,
    borderRadius: 12,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },

  capture: {
    position: "absolute",
    bottom: 50,
    alignSelf: "center",
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 5,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },

  innerCircle: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: "#fff",
  },
});
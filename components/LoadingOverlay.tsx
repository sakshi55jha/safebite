import {
  View,
  ActivityIndicator,
  Text,
} from "react-native";

export default function LoadingOverlay() {
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor:
          "rgba(0,0,0,0.5)",
      }}
    >
      <ActivityIndicator
        size="large"
        color="#fff"
      />

      <Text
        style={{
          color: "#fff",
          marginTop: 10,
        }}
      >
        Analyzing Product...
      </Text>
    </View>
  );
}
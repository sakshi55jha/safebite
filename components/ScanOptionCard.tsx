import {
  Pressable,
  Text,
} from "react-native";

export default function ScanOptionCard({
  title,
  onPress,
}: any) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: "#0D9488",
        padding: 20,
        borderRadius: 15,
        marginVertical: 8,
      }}
    >
      <Text
        style={{
          color: "#fff",
          textAlign: "center",
          fontSize: 16,
          fontWeight: "600",
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
import { View, Text } from "react-native";

export default function IngredientCard({
  ingredient,
}: any) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 15,
        padding: 15,
        marginBottom: 10,
      }}
    >
      <Text
        style={{
          fontSize: 18,
          fontWeight: "700",
        }}
      >
        {ingredient.name}
      </Text>

      <Text>
        Purpose: {ingredient.purpose}
      </Text>

      <Text>
        Why Used: {ingredient.why_used}
      </Text>

      <Text>
        Risk: {ingredient.risk_label}
      </Text>

      <Text>
        {ingredient.concerns}
      </Text>
    </View>
  );
}
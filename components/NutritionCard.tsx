import { View, Text } from "react-native";

export default function NutritionCard({
  nutrition,
}: any) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        padding: 15,
        borderRadius: 15,
      }}
    >
      <Text>Calories: {nutrition.calories}</Text>

      <Text>Protein: {nutrition.protein}g</Text>

      <Text>Sugar: {nutrition.sugar}g</Text>

      <Text>Fat: {nutrition.fat}g</Text>

      <Text>Fiber: {nutrition.fiber}g</Text>

      <Text>Sodium: {nutrition.sodium}mg</Text>
    </View>
  );
}
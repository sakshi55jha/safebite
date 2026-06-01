import { View, Text } from "react-native";

interface Props {
  score: number;
}

export default function ScoreCard({
  score,
}: Props) {
  const getColor = () => {
    if (score >= 8) return "#22C55E";
    if (score >= 5) return "#EAB308";
    return "#EF4444";
  };

  return (
    <View
      style={{
        backgroundColor: getColor(),
        padding: 20,
        borderRadius: 20,
        alignItems: "center",
        marginVertical: 15,
      }}
    >
      <Text
        style={{
          fontSize: 40,
          fontWeight: "bold",
          color: "#fff",
        }}
      >
        {score}/10
      </Text>

      <Text
        style={{
          color: "#fff",
          fontWeight: "600",
        }}
      >
        Health Score
      </Text>
    </View>
  );
}
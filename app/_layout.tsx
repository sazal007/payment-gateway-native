import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor="#5C2D91" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#5C2D91" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "bold" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Khalti Payment Demo" }} />
        <Stack.Screen name="payment" options={{ title: "Payment" }} />
        <Stack.Screen name="result" options={{ title: "Payment Result" }} />
      </Stack>
    </>
  );
}

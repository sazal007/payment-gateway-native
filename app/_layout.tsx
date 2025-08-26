// app/_layout.tsx - Updated with eSewa routes
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
      // screenOptions={{
      //   headerStyle: { backgroundColor: "#5C2D91" },
      //   headerTintColor: "#fff",
      //   headerTitleStyle: { fontWeight: "bold" },
      // }}
      >
        <Stack.Screen
          name="index"
          options={{ title: "Payment Gateway Demo" }}
        />

        {/* Khalti Routes */}
        <Stack.Screen name="payment" options={{ title: "Khalti Payment" }} />
        <Stack.Screen
          name="result"
          options={{ title: "Khalti Payment Result" }}
        />

        {/* eSewa Routes */}
        <Stack.Screen
          name="esewa-payment"
          options={{
            title: "eSewa Payment",
            headerStyle: { backgroundColor: "#60bb46" },
          }}
        />
        <Stack.Screen
          name="esewa-result"
          options={{
            title: "eSewa Payment Result",
            headerStyle: { backgroundColor: "#60bb46" },
          }}
        />
      </Stack>
    </>
  );
}

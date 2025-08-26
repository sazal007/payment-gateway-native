// app/index.tsx - Updated with eSewa option
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type PaymentGateway = "khalti" | "esewa";

export default function HomeScreen() {
  const [amount, setAmount] = useState("");
  const [customerName, setCustomerName] = useState("Test Customer");
  const [customerEmail, setCustomerEmail] = useState("test@khalti.com");
  const [customerPhone, setCustomerPhone] = useState("9800000001");
  const [purchaseOrderName, setPurchaseOrderName] = useState("Test Purchase");
  const [selectedGateway, setSelectedGateway] =
    useState<PaymentGateway>("khalti");

  const handlePayment = (gateway: PaymentGateway) => {
    // Validation
    if (!amount || isNaN(Number(amount)) || parseFloat(amount) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount");
      return;
    }

    if (parseFloat(amount) < 10) {
      Alert.alert("Minimum Amount", "Minimum payment amount is Rs. 10");
      return;
    }

    if (gateway === "khalti") {
      const paymentData = {
        amount: parseFloat(amount),
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        purchase_order_id: `ORDER-${Date.now()}`,
        purchase_order_name: purchaseOrderName,
      };

      router.push({
        pathname: "/payment",
        params: { paymentData: JSON.stringify(paymentData) },
      });
    } else if (gateway === "esewa") {
      const paymentData = {
        amount: parseFloat(amount),
        tax_amount: 0,
        product_service_charge: 0,
        product_delivery_charge: 0,
        product_name: purchaseOrderName,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      };

      router.push({
        pathname: "/esewa-payment",
        params: { paymentData: JSON.stringify(paymentData) },
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Payment Gateway Selection */}
        <View style={styles.gatewaySection}>
          <Text style={styles.sectionTitle}>Select Payment Gateway</Text>
          <View style={styles.gatewayButtons}>
            <TouchableOpacity
              style={[
                styles.gatewayButton,
                selectedGateway === "khalti" && styles.selectedGateway,
                {
                  backgroundColor:
                    selectedGateway === "khalti" ? "#5C2D91" : "#f0f0f0",
                },
              ]}
              onPress={() => setSelectedGateway("khalti")}
            >
              <Text
                style={[
                  styles.gatewayButtonText,
                  selectedGateway === "khalti" && styles.selectedGatewayText,
                ]}
              >
                Khalti
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.gatewayButton,
                selectedGateway === "esewa" && styles.selectedGateway,
                {
                  backgroundColor:
                    selectedGateway === "esewa" ? "#60bb46" : "#f0f0f0",
                },
              ]}
              onPress={() => setSelectedGateway("esewa")}
            >
              <Text
                style={[
                  styles.gatewayButtonText,
                  selectedGateway === "esewa" && styles.selectedGatewayText,
                ]}
              >
                eSewa
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Amount (NPR) *</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              placeholder="Enter amount"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Purchase Order Name *</Text>
            <TextInput
              style={styles.input}
              value={purchaseOrderName}
              onChangeText={setPurchaseOrderName}
              placeholder="Enter purchase order name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Customer Name</Text>
            <TextInput
              style={styles.input}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Enter customer name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Customer Email</Text>
            <TextInput
              style={styles.input}
              value={customerEmail}
              onChangeText={setCustomerEmail}
              placeholder="Enter customer email"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Customer Phone</Text>
            <TextInput
              style={styles.input}
              value={customerPhone}
              onChangeText={setCustomerPhone}
              placeholder="Enter customer phone"
              keyboardType="phone-pad"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.payButton,
              {
                backgroundColor:
                  selectedGateway === "khalti" ? "#5C2D91" : "#60bb46",
              },
            ]}
            onPress={() => handlePayment(selectedGateway)}
          >
            <Text style={styles.payButtonText}>
              Pay with {selectedGateway === "khalti" ? "Khalti" : "eSewa"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  gatewaySection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
    textAlign: "center",
  },
  gatewayButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  gatewayButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    minWidth: 120,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  selectedGateway: {
    elevation: 4,
    shadowOpacity: 0.3,
  },
  gatewayButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#666",
  },
  selectedGatewayText: {
    color: "white",
  },
  form: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#fafafa",
  },
  payButton: {
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 10,
  },
  payButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  testInfo: {
    backgroundColor: "#e8f4fd",
    borderRadius: 10,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  testTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1976D2",
    marginBottom: 15,
    textAlign: "center",
  },
  credentialSection: {
    marginBottom: 15,
  },
  credentialTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1976D2",
    marginBottom: 5,
  },
  testText: {
    fontSize: 13,
    color: "#1565C0",
    marginBottom: 3,
  },
});

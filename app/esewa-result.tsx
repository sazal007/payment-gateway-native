// app/esewa-result.tsx
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import esewaService from "../services/esewaService";

export default function EsewaResultScreen() {
  const { paymentResult, paymentData } = useLocalSearchParams();
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const parsedPaymentResult = paymentResult
    ? JSON.parse(paymentResult as string)
    : null;
  const parsedPaymentData = paymentData
    ? JSON.parse(paymentData as string)
    : null;

  useEffect(() => {
    if (parsedPaymentResult) {
      verifyPaymentStatus();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyPaymentStatus = async () => {
    try {
      if (parsedPaymentResult?.transaction_uuid) {
        const result = await esewaService.checkPaymentStatus(
          parsedPaymentResult.transaction_uuid,
          parseFloat(parsedPaymentResult.total_amount)
        );
        setVerificationResult(result);
      }
    } catch (error) {
      console.error("Additional verification failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "complete":
      case "completed":
        return "#4CAF50";
      case "pending":
        return "#FF9800";
      case "full_refund":
      case "partial_refund":
        return "#2196F3";
      case "canceled":
      case "not_found":
      case "ambiguous":
        return "#f44336";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case "complete":
      case "completed":
        return "✅";
      case "pending":
        return "⏳";
      case "full_refund":
      case "partial_refund":
        return "↩️";
      case "canceled":
      case "not_found":
      case "ambiguous":
        return "❌";
      default:
        return "❓";
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status?.toLowerCase()) {
      case "complete":
      case "completed":
        return "Payment Successful";
      case "pending":
        return "Payment Pending";
      case "full_refund":
        return "Payment Fully Refunded";
      case "partial_refund":
        return "Payment Partially Refunded";
      case "canceled":
        return "Payment Canceled";
      case "not_found":
        return "Payment Not Found";
      case "ambiguous":
        return "Payment Status Unclear";
      default:
        return "Unknown Status";
    }
  };

  const formatAmount = (amount: string | number) => {
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    return `NPR ${numAmount.toFixed(2)}`;
  };

  const handleGoHome = () => {
    router.dismissAll();
    router.replace("/");
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#60bb46" />
        <Text style={styles.loadingText}>Verifying payment...</Text>
      </View>
    );
  }

  // Determine status for display (from verificationResult if available, else from parsedPaymentResult)
  const status =
    verificationResult?.status ||
    parsedPaymentResult?.status ||
    parsedPaymentResult?.response?.status ||
    "Unknown";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.statusCard}>
        <Text style={styles.statusIcon}>{getStatusIcon(status)}</Text>
        <Text style={[styles.statusText, { color: getStatusColor(status) }]}>
          {getStatusMessage(status)}
        </Text>
        <Text style={styles.statusSubtext}>
          {parsedPaymentResult?.message ||
            verificationResult?.message ||
            "See details below."}
        </Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.cardTitle}>Payment Details</Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount:</Text>
          <Text style={styles.detailValue}>
            {parsedPaymentResult?.total_amount
              ? formatAmount(parsedPaymentResult.total_amount)
              : parsedPaymentData?.amount
              ? formatAmount(parsedPaymentData.amount)
              : "N/A"}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status:</Text>
          <Text style={[styles.detailValue, { color: getStatusColor(status) }]}>
            {status || "Unknown"}
          </Text>
        </View>

        {parsedPaymentResult?.transaction_uuid && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction UUID:</Text>
            <Text style={styles.detailValue}>
              {parsedPaymentResult.transaction_uuid}
            </Text>
          </View>
        )}

        {parsedPaymentResult?.ref_id && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Reference ID:</Text>
            <Text style={styles.detailValue}>{parsedPaymentResult.ref_id}</Text>
          </View>
        )}

        {parsedPaymentData?.product_name && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Product:</Text>
            <Text style={styles.detailValue}>
              {parsedPaymentData.product_name}
            </Text>
          </View>
        )}

        {parsedPaymentResult?.response?.transaction_code && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction Code:</Text>
            <Text style={styles.detailValue}>
              {parsedPaymentResult.response.transaction_code}
            </Text>
          </View>
        )}
      </View>

      {verificationResult && (
        <View style={styles.verificationCard}>
          <Text style={styles.cardTitle}>Verification Status</Text>
          <Text
            style={[
              styles.verificationStatus,
              { color: getStatusColor(verificationResult.status) },
            ]}
          >
            ✓ Payment Verified: {verificationResult.status}
          </Text>
          {verificationResult.ref_id && (
            <Text style={styles.verificationDetails}>
              Reference ID: {verificationResult.ref_id}
            </Text>
          )}
        </View>
      )}

      {/* Test Credentials Info for Development */}
      <View style={styles.testInfo}>
        <Text style={styles.testTitle}>
          Test Credentials (Development Only)
        </Text>
        <Text style={styles.testText}>eSewa ID: 9806800001/2/3/4/5</Text>
        <Text style={styles.testText}>Password: Nepal@123</Text>
        <Text style={styles.testText}>MPIN: 1122</Text>
        <Text style={styles.testText}>Token: 123456</Text>
      </View>

      <TouchableOpacity style={styles.homeButton} onPress={handleGoHome}>
        <Text style={styles.homeButtonText}>Back to Home</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  contentContainer: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#60bb46",
  },
  statusCard: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 30,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusIcon: {
    fontSize: 50,
    marginBottom: 15,
  },
  statusText: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  statusSubtext: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  detailsCard: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 10,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    alignItems: "flex-start",
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
    flex: 2,
    textAlign: "right",
  },
  verificationCard: {
    backgroundColor: "#e8f5e8",
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
  },
  verificationStatus: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 5,
  },
  verificationDetails: {
    fontSize: 12,
    color: "#666",
  },
  testInfo: {
    backgroundColor: "#e8f4fd",
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  testTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1976D2",
    marginBottom: 10,
  },
  testText: {
    fontSize: 14,
    color: "#1565C0",
    marginBottom: 5,
  },
  homeButton: {
    backgroundColor: "#60bb46",
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 10,
  },
  homeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});

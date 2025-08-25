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
import khaltiService from "../services/khaltiService";

export default function ResultScreen() {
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
    verifyPaymentStatus();
  }, []);

  const verifyPaymentStatus = async () => {
    try {
      if (parsedPaymentResult?.payload?.pidx) {
        const result = await khaltiService.verifyPayment(
          parsedPaymentResult.payload.pidx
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
      case "completed":
      case "success":
        return "#4CAF50";
      case "pending":
        return "#FF9800";
      case "failed":
      case "error":
        return "#f44336";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
      case "success":
        return "✅";
      case "pending":
        return "⏳";
      case "failed":
      case "error":
        return "❌";
      default:
        return "❓";
    }
  };

  const formatAmount = (amount: number) => {
    return `NPR ${(amount / 100).toFixed(2)}`;
  };

  const handleGoHome = () => {
    router.dismissAll();
    router.replace("/");
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5C2D91" />
        <Text style={styles.loadingText}>Verifying payment...</Text>
      </View>
    );
  }

  const status =
    parsedPaymentResult?.payload?.status || parsedPaymentResult?.status;
  const isSuccess = status?.toLowerCase() === "completed";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View
        style={[styles.statusCard, { borderColor: getStatusColor(status) }]}
      >
        <Text style={styles.statusIcon}>{getStatusIcon(status)}</Text>
        <Text style={[styles.statusText, { color: getStatusColor(status) }]}>
          {status === "Completed"
            ? "Payment Successful"
            : status === "Pending"
            ? "Payment Pending"
            : "Payment Failed"}
        </Text>
        <Text style={styles.statusSubtext}>
          {isSuccess
            ? "Your payment has been processed successfully"
            : "Please check the details below"}
        </Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.cardTitle}>Payment Details</Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount:</Text>
          <Text style={styles.detailValue}>
            {parsedPaymentResult?.payload?.totalAmount
              ? formatAmount(parsedPaymentResult.payload.totalAmount)
              : `NPR ${parsedPaymentData?.amount || "N/A"}`}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status:</Text>
          <Text style={[styles.detailValue, { color: getStatusColor(status) }]}>
            {status || "Unknown"}
          </Text>
        </View>

        {parsedPaymentResult?.payload?.transactionId && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction ID:</Text>
            <Text style={styles.detailValue}>
              {parsedPaymentResult.payload.transactionId}
            </Text>
          </View>
        )}

        {parsedPaymentResult?.payload?.pidx && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment ID:</Text>
            <Text style={styles.detailValue}>
              {parsedPaymentResult.payload.pidx}
            </Text>
          </View>
        )}

        {parsedPaymentResult?.payload?.purchaseOrderId && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order ID:</Text>
            <Text style={styles.detailValue}>
              {parsedPaymentResult.payload.purchaseOrderId}
            </Text>
          </View>
        )}

        {parsedPaymentResult?.payload?.purchaseOrderName && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order Name:</Text>
            <Text style={styles.detailValue}>
              {parsedPaymentResult.payload.purchaseOrderName}
            </Text>
          </View>
        )}

        {parsedPaymentResult?.payload?.fee && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Service Fee:</Text>
            <Text style={styles.detailValue}>
              {formatAmount(parsedPaymentResult.payload.fee)}
            </Text>
          </View>
        )}
      </View>

      {verificationResult && verificationResult.success && (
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
        </View>
      )}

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
    color: "#5C2D91",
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
  },
  homeButton: {
    backgroundColor: "#5C2D91",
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

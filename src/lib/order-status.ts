export const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Awaiting payment",
  paid: "Order confirmed",
  preparing: "Being made fresh",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const STATUS_FLOW = ["paid", "preparing", "shipped", "delivered"] as const;

export const STATUS_NOTE: Record<string, string> = {
  pending_payment: "We're waiting for your payment to go through.",
  paid: "Payment received. Your order is in the kitchen queue.",
  preparing: "Your order is being made in a small batch.",
  shipped: "Packed with care and handed to our courier partner.",
  delivered: "Delivered. We hope it tastes like home.",
  cancelled: "This order was cancelled.",
  refunded: "This order was refunded to your original payment method.",
};

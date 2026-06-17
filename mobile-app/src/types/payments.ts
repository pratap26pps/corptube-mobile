export interface SkillBooking {
  _id?: string;
  receiptNumber?: string;
  createdAt?: string;
  studentName?: string;
  userEmail?: string;
  skillName?: string;
  skillHeading?: string;
  skillPrice?: number;
  amountPaise?: number;
  paymentMethod?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  status?: string;
  qrDataUrl?: string;
  courseSlug?: string;
}

import { z } from "zod";

/** Ported from Corptube-platform/src/lib/zodSchemas/userSchema.js */

export const loginSchema = z.object({
  userId: z.string().min(3, "User ID must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .min(3, "Full name must be at least 3 characters")
      .max(20, "Full name must be less than 20 characters")
      .regex(/^[A-Za-z ]+$/, "Full name must contain only letters"),
    email: z.string().email("Invalid email address"),
    userId: z
      .string()
      .min(3, "User ID must be at least 3 characters")
      .max(20, "User ID must be less than 20 characters")
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "User ID can only contain letters, numbers, '-' and '_'"
      )
      .refine((val) => !/^\d+$/.test(val), {
        message: "User ID cannot be only numbers",
      }),
    password: z.string().min(6, "Password must be at least 6 characters"),
    accountType: z.enum(["Entrepreneur", "BusinessMan", "User", "Investor"], {
      errorMap: () => ({ message: "Please select a category" }),
    }),
    referredBy: z.string().optional(),
    code: z.string().optional(),
  })
  .refine((data) => data.password !== data.userId, {
    message: "Password and User ID should be different",
    path: ["password"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const PASSWORD_REGEX =
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{6,}$/;

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(
        PASSWORD_REGEX,
        "Must include uppercase, lowercase, number, and symbol"
      )
      .refine((val) => !val.includes(" "), "Password cannot contain spaces"),
    confirmPassword: z.string().min(6, "Confirm your password"),
    token: z.string().min(1, "Invalid reset link"),
    email: z.string().email("Invalid email"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const otpSchema = z.object({
  code: z.string().length(6, "OTP must be exactly 6 digits"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export function flattenZodErrors(
  error: z.ZodError
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  error.issues.forEach((issue) => {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  });
  return fieldErrors;
}

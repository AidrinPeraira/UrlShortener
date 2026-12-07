// src/enums/user.enums.ts
var AuthProvider = /* @__PURE__ */ ((AuthProvider2) => {
  AuthProvider2["LOCAL"] = "local";
  AuthProvider2["GOOGLE"] = "google";
  return AuthProvider2;
})(AuthProvider || {});
var AccountStatus = /* @__PURE__ */ ((AccountStatus2) => {
  AccountStatus2["ACTIVE"] = "active";
  AccountStatus2["SUSPENDED"] = "suspended";
  return AccountStatus2;
})(AccountStatus || {});
var TokenType = /* @__PURE__ */ ((TokenType2) => {
  TokenType2["EMAIL_VERIFICATION"] = "email_verification";
  TokenType2["PASSWORD_RESET"] = "password_reset";
  return TokenType2;
})(TokenType || {});

// src/enums/link.enums.ts
var LinkStatus = /* @__PURE__ */ ((LinkStatus2) => {
  LinkStatus2["ACTIVE"] = "active";
  LinkStatus2["INACTIVE"] = "inactive";
  return LinkStatus2;
})(LinkStatus || {});

// src/types/api-types.ts
function ok(message, payload) {
  return payload === void 0 ? { success: true, message } : { success: true, message, payload };
}
function fail(message) {
  return { success: false, message };
}

// src/auth/schemas.ts
import { z } from "zod";
var signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128)
});
var loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128)
});
var logoutSchema = z.object({
  refreshToken: z.string().min(1)
});
var verifyOtpSchema = z.object({
  email: z.string().trim().email().max(255),
  otp: z.string().length(6)
});
var resendOtpSchema = z.object({
  email: z.string().trim().email().max(255)
});
var forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(255)
});
var resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(128),
  confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
}).transform(({ confirmPassword, ...rest }) => rest);
var changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
  confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
}).transform(({ confirmPassword, ...rest }) => rest);
var refreshTokenSchema = z.object({
  refreshToken: z.string().min(1)
});

// src/url/schemas.ts
import { z as z2 } from "zod";
var createLinkSchema = z2.object({
  longUrl: z2.string().trim().url().max(2048),
  expiresAt: z2.string().datetime().optional()
});
var getLinksSchema = z2.object({
  page: z2.coerce.number().int().min(1).default(1),
  limit: z2.coerce.number().int().min(1).max(100).default(10),
  status: z2.nativeEnum(LinkStatus).optional(),
  search: z2.string().trim().max(255).optional()
});
var getLinkByIdQuerySchema = z2.object({
  from: z2.string().datetime().optional(),
  to: z2.string().datetime().optional(),
  granularity: z2.enum(["day", "hour"]).default("day")
});
var linkIdSchema = z2.string().regex(/^\d+$/, "Link ID must be a numeric string");
export {
  AccountStatus,
  AuthProvider,
  LinkStatus,
  TokenType,
  changePasswordSchema,
  createLinkSchema,
  fail,
  forgotPasswordSchema,
  getLinkByIdQuerySchema,
  getLinksSchema,
  linkIdSchema,
  loginSchema,
  logoutSchema,
  ok,
  refreshTokenSchema,
  resendOtpSchema,
  resetPasswordSchema,
  signupSchema,
  verifyOtpSchema
};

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
export {
  AccountStatus,
  AuthProvider,
  LinkStatus,
  TokenType,
  fail,
  ok
};

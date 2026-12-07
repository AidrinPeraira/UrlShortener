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
export {
  AccountStatus,
  AuthProvider,
  TokenType
};

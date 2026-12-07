import Cookies from "js-cookie"

const REFRESH_TOKEN_KEY = "refresh_token"
const REFRESH_TOKEN_EXPIRY_DAYS = 7

export function setRefreshToken(token: string) {
  Cookies.set(REFRESH_TOKEN_KEY, token, {
    expires: REFRESH_TOKEN_EXPIRY_DAYS,
    sameSite: "strict",
    secure: window.location.protocol === "https:",
  })
}

export function getRefreshToken(): string | undefined {
  return Cookies.get(REFRESH_TOKEN_KEY)
}

export function removeRefreshToken() {
  Cookies.remove(REFRESH_TOKEN_KEY)
}

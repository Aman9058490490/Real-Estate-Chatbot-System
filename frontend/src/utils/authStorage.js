const TOKEN_KEY = "klwin_token";
const FLASH_KEY = "klwin_flash";

export function getStoredToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export function setFlashMessage(message) {
  if (!message) return;
  sessionStorage.setItem(FLASH_KEY, message);
}

export function consumeFlashMessage() {
  const message = sessionStorage.getItem(FLASH_KEY);
  if (message) {
    sessionStorage.removeItem(FLASH_KEY);
  }
  return message;
}

export { TOKEN_KEY, FLASH_KEY };

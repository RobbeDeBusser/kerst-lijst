import { getMember } from "./family";

const USER_KEY = "kerst_user";

export function loginAs(name) {
  const member = getMember(name);
  if (!member) return { ok: false, error: "unknown" };
  localStorage.setItem(USER_KEY, member.name);
  // oude pincode-sessie opruimen
  localStorage.removeItem("kerst_session");
  return { ok: true, name: member.name };
}

export function logout() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("kerst_session");
}

export function getValidSession() {
  const name = localStorage.getItem(USER_KEY);
  if (!name) return null;
  const member = getMember(name);
  if (!member) {
    logout();
    return null;
  }
  return { name: member.name };
}

export { USER_KEY };

// An admin can open a user's account to look at a problem (app/admin/open). It is kept for one browser tab only.
// It gives no access by itself: the ideas come from /api/admin/account, which checks the admin login each time.
// While viewing, nothing is saved, counted or sent as that user.
export type Viewing = { id: string; email: string; name: string; photo: string };
const KEY = "ideagenerator.viewing";
export const viewingText = () => { try { return sessionStorage.getItem(KEY) ?? ""; } catch { return ""; } };
export const viewing = (): Viewing | null => { try { return JSON.parse(viewingText()) as Viewing; } catch { return null; } };
export const startViewing = (who: Viewing) => sessionStorage.setItem(KEY, JSON.stringify(who));
export function stopViewing() { sessionStorage.removeItem(KEY); location.assign("/admin/users"); }

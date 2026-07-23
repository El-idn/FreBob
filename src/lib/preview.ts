/** Local UI preview — browse the app without signing in. Keep off for production. */
export function isUiPreview(): boolean {
  const raw = process.env.EXPO_PUBLIC_UI_PREVIEW?.trim().toLowerCase();
  return raw === '1' || raw === 'true' || raw === 'yes';
}

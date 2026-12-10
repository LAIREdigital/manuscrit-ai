// Settings for the LAIRE branded partner wrappers (video/ and workflow-audit/).
// Nothing secret goes here: this is a public static site. Partner sign-ins stay with the partner.

export const VIDYARD = {
  // Partner App client id from Vidyard (govideopartners@vidyard.com) after toolkit.laire.ai
  // is registered as a partner domain. Empty means the recorder shows its setup state.
  clientId: "",
  // LAIRE videos to show in the library: the Vidyard player UUID and a title.
  // Example: { uuid: "abc123", title: "How we run a HubSpot audit" }
  videos: [],
};

export const HOWLY = {
  // Where "Request an audit" goes: a HubSpot form page or a mailto: link. Empty shows "Link coming".
  requestUrl: "",
  // A sample LAIRE branded audit report (PDF) to show prospects. Empty hides the button.
  sampleReportUrl: "",
};

// Pure helpers, tested in tests/toolkit.test.mjs.
export function vidyardEmbed(v) {
  const uuid = String(v.uuid || "").replace(/[^A-Za-z0-9_-]/g, "");
  if (!uuid) return "";
  return `<img class="vidyard-player-embed" src="https://play.vidyard.com/${uuid}.jpg" data-uuid="${uuid}" data-v="4" data-type="inline" alt="">`;
}

export function safeLink(url) {
  return /^(https:\/\/|mailto:)/.test(String(url || "")) ? url : "";
}

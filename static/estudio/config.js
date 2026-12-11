// Settings of the study pages. Leave supabaseUrl empty for demo mode: nothing is sent, and the demo codes are
// AAAA-AAAAAA (pre-session open) and BBBB-BBBBBB (pre sent, post open, seat B); add ?tesis=<id> to pick a thesis.
// The publishable (anon) key and the Turnstile site key are public by design: the database only lets anonymous
// visitors use a session token obtained through the estudio-login function (CAPTCHA + lockout).
window.ESTUDIO_CONFIG = {
  supabaseUrl: "https://padchbaklwznpuqwwyvq.supabase.co",
  supabaseKey: "sb_publishable__tMVkdl0fiGjbPsCXhsX5g_CcdLZ3z6",
  // Cloudflare Turnstile site key. On localhost, Cloudflare's test key (always passes); it only works while the
  // TURNSTILE_SECRET of the estudio-login function is the matching test secret.
  turnstileSiteKey: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "1x00000000000000000000AA" : "0x4AAAAAAGrM0cazs3TzuG93",
  fastSeconds: { pre: 180, post: 120 },  // the panel flags answers sent faster than this
};

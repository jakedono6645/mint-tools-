// Shared settings for mint-survey.html and mint-survey-results.html.
// Fill these in once. The anon key is meant to be public (the SQL file locks the data down).
window.MINT_SURVEY = {
  // Supabase -> Project Settings -> API
  SUPABASE_URL: "https://auqgahjioeuzcmllywld.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_EjyjPctzQ1O3OgT1rZL-Xw_Ly88pIGy",  // public (publishable) key, safe in the browser

  // Google review link. Find your Place ID at
  // https://developers.google.com/maps/documentation/places/web-service/place-id
  // then use: https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID
  GOOGLE_REVIEW_URL: "https://g.page/r/CbPMHJX6veq6EBM/review",

  // Where the client-facing page lives. Leave blank to use mint-survey.html next to the results page.
  SURVEY_PAGE_URL: "",

  // Which main survey is running now. Change this when you start the next round
  // (e.g. "mid-2027" in June) and every client's existing link switches to it automatically.
  // Past rounds stay saved separately and can be viewed from the results page.
  CURRENT_ROUND: "year-end-2026",

  // The 30-day new-client check-in. Leave as is.
  PULSE_ROUND: "new-client",

  // The survey for one-time jobs (deep cleans, move-outs, first cleans). Leave as is.
  ONEOFF_ROUND: "one-off",

  // Residential one-off clients see a "want regular cleaning?" button on the thank-you screen.
  QUOTE_URL: "https://quote.mintcleanpros.com",

  // Scores at or below this are flagged "needs a follow-up call".
  LOW_SCORE_THRESHOLD: 6,

  // Email yourself when someone submits a survey (EmailJS, same account as your lead emails).
  // Set EMAIL_EVERY_RESPONSE to true to get an email for every response, or false for low scores only.
  // The EmailJS template needs "To Email" set to {{to_email}} and these variables:
  //   {{subject}}, {{client}}, {{round}}, {{overall}}, {{recommend}}, {{improve}}, {{praise}}, {{low}}
  // Leave EMAILJS_TEMPLATE_ID blank to turn this off.
  EMAIL_EVERY_RESPONSE: true,
  EMAILJS_SERVICE_ID: "service_l19rftg",
  EMAILJS_TEMPLATE_ID: "",
  EMAILJS_PUBLIC_KEY: "SyIUlMbLViLl21uCj",
  ALERT_EMAIL: ""
};

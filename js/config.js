// Brevo waitlist (growing contact list; email notify is optional in Brevo settings)
//
// Setup:
// 1. Create a free account at https://www.brevo.com
// 2. Contacts → Lists → create a list (e.g. "the skin edit waitlist")
// 3. Contacts → Forms → Create a form (or "Shareable forms" / HTML form)
// 4. Publish the form → copy the form action URL (sibforms.com/serve/...)
// 5. Paste that URL below
// 6. Optional: Brevo → Notifications / Automations if you want inbox alerts
//
window.SKIN_EDIT_CONFIG = {
  provider: "brevo",
  // Example: "https://xxx.sibforms.com/serve/MUIF..."
  brevoFormAction: "YOUR_BREVO_FORM_ACTION_URL",
};

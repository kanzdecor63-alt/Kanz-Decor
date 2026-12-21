// Replace with your number: country code + number, no "+" or spaces
export const WHATSAPP_NUMBER = "919999999999";
export const WA_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Kanz Decor, I would like to enquire about your products.")}`;
export const wa = (n) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Kanz Decor, I would like to enquire about: " + n)}`;
export const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");

// Social links shown in the footer. Leave a value empty ("") to hide it.
export const SOCIAL = { instagram: "", facebook: "", pinterest: "", youtube: "" };

// Shown on the Contact page and in the footer. Leave a value empty ("") to hide it. WhatsApp is always shown.
export const CONTACT = {
  email: "",
  phone: "",
  address: "",
  hours: "",
};

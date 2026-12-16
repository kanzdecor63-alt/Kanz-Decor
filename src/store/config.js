// Replace with your number: country code + number, no "+" or spaces
export const WHATSAPP_NUMBER = "919999999999";
export const WA_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Kanz Decor, I would like to enquire about your products.")}`;
export const wa = (n) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Kanz Decor, I would like to enquire about: " + n)}`;
export const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");

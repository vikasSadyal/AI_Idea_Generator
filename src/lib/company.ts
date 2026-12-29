// Who runs this site. Fill these in before you go online: Indian law and payment companies ask for them.
// Empty ones are left out of the pages, and the Health page in the admin area reminds you.
export const COMPANY = {
  name: "", // your own or your company's legal name
  address: "", // full address with city, state and PIN code
  email: "vdvishalwebdev@gmail.com", // for support
  phone: "+91 98055 59015",
  officer: "", // the person who answers complaints
};
export const MAIL_LINK = COMPANY.email && `mailto:${COMPANY.email}`, PHONE_LINK = COMPANY.phone && `tel:${COMPANY.phone.replace(/[^+\d]/g, "")}`;

import emailjs from '@emailjs/browser';

const SERVICE_ID = 'service_duwy83u';
const TEMPLATE_ID = 'template_hdqztri';
const PUBLIC_KEY = 'u7VnufUxS_Ygi10i6';
export const OFFICIAL_EMAIL = 'edcell.bbit@gmail.com';

export async function sendPassEmail(appData) {
  return emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      to_email: appData.email,
      to_name: appData.name,
      from_email: OFFICIAL_EMAIL,
      from_name: 'EDC BBIT',
      reply_to: OFFICIAL_EMAIL,
      pass_id: appData.pass_id,
      pass_date: appData.date,
      roll_number: appData.roll,
      dept_year: `${appData.dept} • ${appData.year}`,
    },
    PUBLIC_KEY
  );
}

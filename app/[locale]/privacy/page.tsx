import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DataRequestForm } from "@/components/forms/data-request-form";
import { PageHeader } from "@/components/site/page-header";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMeta(locale, "/privacy", t("privacyTitle"), t("privacyIntro"));
}

// Draft notice: the office must review it (and adjust retention periods in admin → settings) before launch.
const SECTIONS = {
  ta: [
    [
      "நாங்கள் சேகரிப்பவை",
      "உங்கள் பெயர், மொபைல் எண், புகாரின் விவரம், பகுதி, தெரு, அடையாளம், நீங்கள் விரும்பினால் வரைபட இருப்பிடம், புகைப்படங்கள் மற்றும் குரல் பதிவு. தன்னார்வலர், சந்திப்பு மற்றும் WhatsApp படிவங்களில் நீங்கள் தரும் விவரங்கள்.",
    ],
    [
      "ஏன்",
      "உங்கள் புகாரைத் தீர்க்கவும், அதன் நிலையை உங்களுக்குத் தெரிவிக்கவும், தேவைப்பட்டால் உங்களைத் தொடர்புகொள்ளவும் மட்டுமே. தனிநபர் விவரங்கள் இல்லாத மொத்த எண்ணிக்கைகள் வெளிப்படைத்தன்மைப் பக்கத்தில் காட்டப்படும்.",
    ],
    [
      "எவ்வளவு காலம்",
      "புகார் மூடப்பட்ட 12 மாதங்களுக்குப் பிறகு புகைப்படங்களும் குரல் பதிவுகளும் நீக்கப்படும். 3 ஆண்டுகளுக்குப் பிறகு பெயரும் மொபைல் எண்ணும் அநாமதேயமாக்கப்படும்.",
    ],
    [
      "யார் பார்க்கலாம்",
      "கொளத்தூர் குரல் அலுவலகப் பணியாளர்களும், உங்கள் புகாருக்கு ஒதுக்கப்பட்ட தன்னார்வலரும் மட்டுமே. உங்கள் பெயரும் மொபைல் எண்ணும் ஒருபோதும் பொதுவில் காட்டப்படாது, விற்கப்படாது.",
    ],
    [
      "குக்கீகள்",
      "மொழித் தேர்வை நினைவில் வைக்கவும், இந்தச் சாதனத்தில் உங்கள் புகார்களைக் காட்டவும் அவசியமான குக்கீகள் மட்டுமே.",
    ],
    ["உங்கள் உரிமைகள்", "உங்கள் தரவைப் பார்க்க, திருத்த அல்லது நீக்கக் கோரலாம். கீழே உள்ள படிவத்தைப் பயன்படுத்துங்கள்."],
  ],
  en: [
    [
      "What we collect",
      "Your name, mobile number, the grievance details, area, street, landmark, and if you choose, a map location, photos and a voice note. Details you give in the volunteer, appointment and WhatsApp forms.",
    ],
    [
      "Why",
      "Only to resolve your grievance, keep you updated on its status and contact you if needed. Totals without any personal details are shown on the Transparency page.",
    ],
    [
      "How long",
      "Photos and voice notes are deleted 12 months after a grievance is closed. Names and mobile numbers are anonymised after 3 years.",
    ],
    [
      "Who sees it",
      "Only Kolathur Kural office staff and the volunteer assigned to your grievance. Your name and mobile number are never shown publicly and never sold.",
    ],
    [
      "Cookies",
      "Only essential cookies: to remember your language and to show your grievances on this device.",
    ],
    ["Your rights", "You can ask to see, correct or delete your data. Use the form below."],
  ],
} as const;

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages");
  const sections = SECTIONS[locale === "en" ? "en" : "ta"];
  return (
    <>
      <PageHeader title={t("privacyTitle")} intro={t("privacyIntro")} />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6">
        <div className="space-y-8">
          {sections.map(([h, body]) => (
            <section key={h} className="space-y-2">
              <h2 className="text-2xl font-semibold text-tvk-maroon">{h}</h2>
              <p className="text-lg leading-relaxed">{body}</p>
            </section>
          ))}
        </div>
        <section id="delete" aria-labelledby="delete-h" className="scroll-mt-28 space-y-4">
          <h2 id="delete-h" className="font-display text-3xl text-tvk-maroon">
            {t("deleteTitle")}
          </h2>
          <DataRequestForm />
        </section>
      </div>
    </>
  );
}

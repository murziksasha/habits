import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { UI } from "@eduforge/shared";

let currentLocale: "uk" | "en" = "en";

vi.mock("@/lib/branding-context", () => ({
  useBranding: () => ({
    theme: {
      branding: {
        productName: "EduForge",
        logoUrl: "",
        taglineEn: "Learning that levels you up",
        taglineUk: "Навчання, що прокачує",
      },
      tokens: {
        light: {
          brand: "#16a34a",
          brandDark: "#15803d",
          sky: "#0284c7",
          grape: "#7c3aed",
          fontFamily: "sans-serif",
        },
      },
    },
  }),
}));

vi.mock("@/lib/locale-context", () => ({
  useLocale: () => ({
    locale: currentLocale,
    setLocale: () => {},
    t: UI,
  }),
}));

describe("CertificateArt", () => {
  it("renders capstone title in EN and UK when provided", async () => {
    const { CertificateArt } = await import("./certificate-art.js");
    const cert = {
      code: "EF-1234ABCD",
      titleUk: "Сертифікат: TypeScript",
      titleEn: "Certificate: TypeScript",
      issuedAt: "2026-12-31T10:00:00Z",
      displayName: "Sasha",
      courseTitleUk: "TypeScript",
      courseTitleEn: "TypeScript",
      capstoneTitleUk: "Фінальний проєкт: Типізована утиліта",
      capstoneTitleEn: "Capstone: Typed Utility",
    };

    currentLocale = "en";
    const htmlEn = renderToStaticMarkup(<CertificateArt cert={cert} />);
    expect(htmlEn).toContain("Capstone:");
    expect(htmlEn).toContain("Capstone: Typed Utility");

    currentLocale = "uk";
    const htmlUk = renderToStaticMarkup(<CertificateArt cert={cert} />);
    expect(htmlUk).toContain("Підсумковий проєкт:");
    expect(htmlUk).toContain("Фінальний проєкт: Типізована утиліта");
  });

  it("omits capstone badge when course has no capstone", async () => {
    const { CertificateArt } = await import("./certificate-art.js");
    currentLocale = "en";
    const html = renderToStaticMarkup(
      <CertificateArt
        cert={{
          code: "EF-5678EFGH",
          titleUk: "Сертифікат: Логіка",
          titleEn: "Certificate: Logic",
          issuedAt: "2026-12-31T10:00:00Z",
          displayName: "Sasha",
        }}
      />,
    );
    expect(html).not.toContain("data-certificate-capstone");
  });
});

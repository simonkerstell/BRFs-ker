"use client";

import { useState, useRef, useCallback } from "react";

// ============ DUMMY BRF DATA ============
const DUMMY_BRFS = [
  { id: "brf1", namn: "BRF Solbacken", adress: "Solvägen 12, Stockholm", medlemmar: 48 },
  { id: "brf2", namn: "BRF Ekdungen", adress: "Ekgatan 5, Göteborg", medlemmar: 32 },
  { id: "brf3", namn: "BRF Strandlyckan", adress: "Strandpromenaden 8, Malmö", medlemmar: 64 },
  { id: "brf4", namn: "BRF Björkhagen", adress: "Björkvägen 22, Uppsala", medlemmar: 24 },
];

interface InloggadAnvandare {
  personnummer: string;
  namn: string;
  brfId: string;
  brfNamn: string;
}

interface ChecklistItem {
  id: string;
  kategori: string;
  kontroll: string;
  beskrivning: string;
  dimension: string;
  material: string;
  foretag: string;
  certifikat: string;
  godkand: boolean;
  foton: File[];
  fotoUrls: string[];
  kommentar: string;
  bankidVerifierad: boolean;
  bankidNamn: string;
  bankidTid: string;
}

interface BesiktningsProtokoll {
  besiktningsman: string;
  datum: string;
  godkand: boolean;
  anmarkningar: string;
  signatur: string;
}

const CHECKLISTA_TEMPLATE: Omit<
  ChecklistItem,
  "dimension" | "material" | "foretag" | "certifikat" | "godkand" | "foton" | "fotoUrls" | "kommentar" | "bankidVerifierad" | "bankidNamn" | "bankidTid"
>[] = [
  {
    id: "1",
    kategori: "Förberedelse",
    kontroll: "Inledande platsbesök",
    beskrivning: "Dokumentera befintligt skick före renovering. Fotografera alla ytor.",
  },
  {
    id: "2",
    kategori: "Förberedelse",
    kontroll: "Rivning och demontering",
    beskrivning: "Dokumentera rivningsarbete, hantering av avfall och skyddade ytor.",
  },
  {
    id: "3",
    kategori: "El",
    kontroll: "El-installation",
    beskrivning: "Kontrollera att elarbete utförs av behörig elektriker med giltig certifiering.",
  },
  {
    id: "4",
    kategori: "El",
    kontroll: "El-kontroll och besiktning",
    beskrivning: "Besiktningsprotokoll från elbesiktning. Kontrollera jordfelsbrytare och säkringar.",
  },
  {
    id: "5",
    kategori: "VVS",
    kontroll: "Rörläggning och stammar",
    beskrivning: "Dokumentera rördragning, material och dimension. Tryckprovning ska utföras.",
  },
  {
    id: "6",
    kategori: "VVS",
    kontroll: "Vatten och avlopp",
    beskrivning: "Kontrollera anslutningar, kopplingar och täthet. Behörig VVS-installatör krävs.",
  },
  {
    id: "7",
    kategori: "Våtrum",
    kontroll: "Tätskikt",
    beskrivning: "Dokumentera tätskiktsarbete enligt BBV. Ange fabrikat, typ och behörig utförare.",
  },
  {
    id: "8",
    kategori: "Våtrum",
    kontroll: "Kakling och plattsättning",
    beskrivning: "Dokumentera plattmaterial, fog och utförande. Fotografera före fogning.",
  },
  {
    id: "9",
    kategori: "Våtrum",
    kontroll: "Golvbrunn och vattenlås",
    beskrivning: "Kontrollera golvbrunnens placering, lutning och anslutning till tätskikt.",
  },
  {
    id: "10",
    kategori: "Bygg",
    kontroll: "Väggar och underlag",
    beskrivning: "Dokumentera väggkonstruktion, isolering och ytskikt.",
  },
  {
    id: "11",
    kategori: "Bygg",
    kontroll: "Golv och undergolv",
    beskrivning: "Dokumentera golvkonstruktion, avjämning och ytmaterial.",
  },
  {
    id: "12",
    kategori: "Bygg",
    kontroll: "Ventilation",
    beskrivning: "Kontrollera att ventilation inte påverkas negativt. OVK-protokoll vid behov.",
  },
  {
    id: "13",
    kategori: "Bygg",
    kontroll: "Brand och ljudisolering",
    beskrivning: "Säkerställ att brandklass och ljudkrav uppfylls enligt BBR.",
  },
  {
    id: "14",
    kategori: "Slutförande",
    kontroll: "Slutstädning och återställning",
    beskrivning: "Dokumentera slutresultat med fotografier av alla renoverade ytor.",
  },
  {
    id: "15",
    kategori: "Slutförande",
    kontroll: "Besiktning av oberoende besiktningsman",
    beskrivning: "Oberoende besiktningsman granskar och signerar besiktningsprotokoll.",
  },
];

function createEmptyItem(
  template: (typeof CHECKLISTA_TEMPLATE)[number]
): ChecklistItem {
  return {
    ...template,
    dimension: "",
    material: "",
    foretag: "",
    certifikat: "",
    godkand: false,
    foton: [],
    fotoUrls: [],
    kommentar: "",
    bankidVerifierad: false,
    bankidNamn: "",
    bankidTid: "",
  };
}

export default function Home() {
  // ============ INLOGGNING ============
  const [inloggad, setInloggad] = useState<InloggadAnvandare | null>(null);
  const [loginSteg, setLoginSteg] = useState<"personnummer" | "bankid" | "valj-brf">("personnummer");
  const [personnummerInput, setPersonnummerInput] = useState("");
  const [loginError, setLoginError] = useState("");

  function handleLoginStart() {
    // Enkel validering av personnummer-format
    const cleaned = personnummerInput.replace(/[^0-9]/g, "");
    if (cleaned.length < 10) {
      setLoginError("Ange ett giltigt personnummer (YYYYMMDD-XXXX)");
      return;
    }
    setLoginError("");
    setLoginSteg("bankid");
    // Dummy BankID-verifiering: 3 sek
    setTimeout(() => {
      setLoginSteg("valj-brf");
    }, 3000);
  }

  function handleValjBrf(brfId: string) {
    const brf = DUMMY_BRFS.find((b) => b.id === brfId);
    if (!brf) return;
    setInloggad({
      personnummer: personnummerInput,
      namn: "Anna Andersson", // Dummy-namn från "BankID"
      brfId: brf.id,
      brfNamn: brf.namn,
    });
    setBrfNamn(brf.namn);
    setBestallare("Anna Andersson");
  }

  function handleLoggaUt() {
    setInloggad(null);
    setLoginSteg("personnummer");
    setPersonnummerInput("");
    setLoginError("");
  }

  const [steg, setSteg] = useState<"info" | "checklista" | "besiktning" | "sammanfattning" | "moln">("info");

  // BRF-info
  const [brfNamn, setBrfNamn] = useState("");
  const [lagenhetsNr, setLagenhetsNr] = useState("");
  const [bestallare, setBestallare] = useState("");
  const [entreprenor, setEntreprenor] = useState("");
  const [stadgarFil, setStadgarFil] = useState<File | null>(null);
  const [stadgarNamn, setStadgarNamn] = useState("");

  // Checklista
  const [checklista, setChecklista] = useState<ChecklistItem[]>(
    CHECKLISTA_TEMPLATE.map(createEmptyItem)
  );
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Besiktning
  const [besiktning, setBesiktning] = useState<BesiktningsProtokoll>({
    besiktningsman: "",
    datum: "",
    godkand: false,
    anmarkningar: "",
    signatur: "",
  });
  const [besiktningsFil, setBesiktningsFil] = useState<File | null>(null);

  // BankID
  const [bankidLoading, setBankidLoading] = useState<string | null>(null);

  // Sparat
  const [sparat, setSparat] = useState(false);

  function updateChecklistItem(id: string, updates: Partial<ChecklistItem>) {
    setChecklista((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }

  function handleFotoUpload(id: string, files: FileList | null) {
    if (!files) return;
    const item = checklista.find((i) => i.id === id);
    if (!item) return;

    const newFiles = Array.from(files);
    const newUrls = newFiles.map((f) => URL.createObjectURL(f));

    updateChecklistItem(id, {
      foton: [...item.foton, ...newFiles],
      fotoUrls: [...item.fotoUrls, ...newUrls],
    });
  }

  function removeFoto(id: string, index: number) {
    const item = checklista.find((i) => i.id === id);
    if (!item) return;
    URL.revokeObjectURL(item.fotoUrls[index]);
    updateChecklistItem(id, {
      foton: item.foton.filter((_, i) => i !== index),
      fotoUrls: item.fotoUrls.filter((_, i) => i !== index),
    });
  }

  const handleBankIdVerify = useCallback((id: string) => {
    setBankidLoading(id);
    // Dummy BankID-verifiering: simulerar 3 sekunders väntan
    setTimeout(() => {
      const now = new Date();
      const tid = now.toLocaleString("sv-SE");
      updateChecklistItem(id, {
        bankidVerifierad: true,
        bankidNamn: bestallare || "Test Testsson",
        bankidTid: tid,
      });
      setBankidLoading(null);
    }, 3000);
  }, [bestallare]);

  function handleSave() {
    setSparat(true);
    setTimeout(() => setSparat(false), 3000);
  }

  const completedCount = checklista.filter((i) => i.godkand).length;
  const totalCount = checklista.length;
  const kategorier = [...new Set(CHECKLISTA_TEMPLATE.map((t) => t.kategori))];

  // ============ INLOGGNINGSSKÄRM ============
  if (!inloggad) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo / Rubrik */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
              <svg className="w-9 h-9 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white">BRF Renovering</h1>
            <p className="text-blue-200 mt-2">Logga in med BankID för att komma åt dokumentationssystemet</p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8">
            {loginSteg === "personnummer" && (
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Personnummer
                  </label>
                  <input
                    type="text"
                    value={personnummerInput}
                    onChange={(e) => setPersonnummerInput(e.target.value)}
                    placeholder="YYYYMMDD-XXXX"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onKeyDown={(e) => e.key === "Enter" && handleLoginStart()}
                  />
                  {loginError && (
                    <p className="text-red-500 text-sm mt-1">{loginError}</p>
                  )}
                </div>
                <button
                  onClick={handleLoginStart}
                  className="w-full flex items-center justify-center gap-3 bg-[#235971] text-white py-3 rounded-lg hover:bg-[#1a4456] transition-colors font-semibold text-lg"
                >
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm-6 0c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm0 0V8a4 4 0 018 0v3m-9 0h10a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2z" />
                  </svg>
                  Logga in med BankID
                </button>
                <p className="text-xs text-gray-400 text-center mt-3">
                  Genom att logga in godkänner du att din identitet verifieras via BankID
                </p>
              </div>
            )}

            {loginSteg === "bankid" && (
              <div className="flex flex-col items-center py-8 space-y-4">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-lg font-medium text-gray-800">Väntar på BankID...</p>
                <p className="text-sm text-gray-500">Öppna BankID-appen på din enhet och legitimera dig</p>
                <div className="bg-blue-50 rounded-lg p-3 mt-4 w-full">
                  <p className="text-xs text-blue-700 text-center">
                    Personnummer: {personnummerInput}
                  </p>
                </div>
              </div>
            )}

            {loginSteg === "valj-brf" && (
              <div className="space-y-5">
                <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-3">
                  <svg className="w-6 h-6 text-green-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div>
                    <p className="text-green-800 font-medium text-sm">Identifierad via BankID</p>
                    <p className="text-green-700 text-xs">Anna Andersson &middot; {personnummerInput}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">Välj din BRF</h3>
                  <p className="text-sm text-gray-500 mb-4">Välj den förening du vill dokumentera renovering för.</p>
                </div>

                <div className="space-y-2">
                  {DUMMY_BRFS.map((brf) => (
                    <button
                      key={brf.id}
                      onClick={() => handleValjBrf(brf.id)}
                      className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-left group"
                    >
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-blue-200 transition-colors">
                        <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 group-hover:text-blue-800">{brf.namn}</p>
                        <p className="text-sm text-gray-500">{brf.adress}</p>
                      </div>
                      <span className="text-xs text-gray-400">{brf.medlemmar} lgh</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">BRF Renovering - Dokumentationssystem</h1>
            <p className="text-blue-200 mt-1">
              {inloggad.brfNamn} &middot; Inloggad som {inloggad.namn}
            </p>
          </div>
          <button
            onClick={handleLoggaUt}
            className="flex items-center gap-2 text-blue-200 hover:text-white text-sm border border-blue-400/30 rounded-lg px-3 py-2 hover:bg-blue-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logga ut
          </button>
        </div>
      </header>

      {/* Steg-navigation */}
      <nav className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1">
            {(
              [
                { key: "info", label: "1. Projektinfo" },
                { key: "checklista", label: "2. Checklista" },
                { key: "besiktning", label: "3. Besiktning" },
                { key: "sammanfattning", label: "4. Sammanfattning" },
                { key: "moln", label: "5. Molndokument" },
              ] as const
            ).map((s) => (
              <button
                key={s.key}
                onClick={() => setSteg(s.key)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                  steg === s.key
                    ? "border-blue-600 text-blue-600 bg-blue-50"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* ============ STEG 1: PROJEKTINFO ============ */}
        {steg === "info" && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">
                Projektinformation
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    BRF-namn / Förening
                  </label>
                  <input
                    type="text"
                    value={brfNamn}
                    onChange={(e) => setBrfNamn(e.target.value)}
                    placeholder="T.ex. BRF Solbacken"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lägenhetsnummer
                  </label>
                  <input
                    type="text"
                    value={lagenhetsNr}
                    onChange={(e) => setLagenhetsNr(e.target.value)}
                    placeholder="T.ex. 1201"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Beställare (namn)
                  </label>
                  <input
                    type="text"
                    value={bestallare}
                    onChange={(e) => setBestallare(e.target.value)}
                    placeholder="Namn på personen som beställt renoveringen"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Entreprenör / Företag
                  </label>
                  <input
                    type="text"
                    value={entreprenor}
                    onChange={(e) => setEntreprenor(e.target.value)}
                    placeholder="Entreprenadföretag som utför arbetet"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Stadgar PDF-uppladdning */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                BRF Stadgar (PDF)
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Ladda upp föreningens stadgar som PDF. Dessa används som underlag
                för vilka renoveringsregler som gäller.
              </p>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <div className="text-center">
                  {stadgarNamn ? (
                    <>
                      <p className="text-blue-600 font-medium">{stadgarNamn}</p>
                      <p className="text-xs text-gray-400 mt-1">Klicka för att byta fil</p>
                    </>
                  ) : (
                    <>
                      <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-sm text-gray-500">
                        Klicka för att ladda upp stadgar (PDF)
                      </p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setStadgarFil(file);
                      setStadgarNamn(file.name);
                    }
                  }}
                />
              </label>
            </div>

            {/* Referensbild: Checklista */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Referens: Original checklista
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Nedan visas den ursprungliga checklistan som dokumentationen baseras på.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <img
                  src="/checklist1.jpg"
                  alt="Checklista sida 1"
                  className="w-full rounded border"
                />
                <img
                  src="/checklist2.jpg"
                  alt="Checklista sida 2"
                  className="w-full rounded border"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSteg("checklista")}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                Fortsätt till checklista &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ============ STEG 2: CHECKLISTA ============ */}
        {steg === "checklista" && (
          <div className="space-y-6">
            {/* Progress */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Framsteg: {completedCount} av {totalCount} kontrollpunkter godkända
                </span>
                <span className="text-sm text-gray-500">
                  {Math.round((completedCount / totalCount) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{
                    width: `${(completedCount / totalCount) * 100}%`,
                  }}
                />
              </div>
            </div>

            {kategorier.map((kategori) => (
              <div key={kategori} className="bg-white rounded-lg shadow">
                <div className="bg-gray-100 px-6 py-3 rounded-t-lg border-b">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {kategori}
                  </h3>
                </div>
                <div className="divide-y">
                  {checklista
                    .filter((item) => item.kategori === kategori)
                    .map((item) => (
                      <div key={item.id} className="px-6 py-4">
                        {/* Rad-header */}
                        <div
                          className="flex items-center justify-between cursor-pointer"
                          onClick={() =>
                            setExpandedItem(
                              expandedItem === item.id ? null : item.id
                            )
                          }
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={item.godkand}
                              onChange={(e) => {
                                e.stopPropagation();
                                updateChecklistItem(item.id, {
                                  godkand: !item.godkand,
                                });
                              }}
                              className="w-5 h-5 text-blue-600 rounded cursor-pointer"
                            />
                            <div>
                              <p
                                className={`font-medium ${
                                  item.godkand
                                    ? "text-green-700 line-through"
                                    : "text-gray-800"
                                }`}
                              >
                                {item.kontroll}
                              </p>
                              <p className="text-sm text-gray-500">
                                {item.beskrivning}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.fotoUrls.length > 0 && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                {item.fotoUrls.length} foto
                              </span>
                            )}
                            <svg
                              className={`w-5 h-5 text-gray-400 transition-transform ${
                                expandedItem === item.id ? "rotate-180" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </div>
                        </div>

                        {/* Expanderat formulär */}
                        {expandedItem === item.id && (
                          <div className="mt-4 pl-8 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">
                                  Dimension / Storlek
                                </label>
                                <input
                                  type="text"
                                  value={item.dimension}
                                  onChange={(e) =>
                                    updateChecklistItem(item.id, {
                                      dimension: e.target.value,
                                    })
                                  }
                                  placeholder="T.ex. 15mm, 110mm, 600x300mm"
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">
                                  Material
                                </label>
                                <input
                                  type="text"
                                  value={item.material}
                                  onChange={(e) =>
                                    updateChecklistItem(item.id, {
                                      material: e.target.value,
                                    })
                                  }
                                  placeholder="T.ex. koppar, PEX, kakel"
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">
                                  Utförande företag
                                </label>
                                <input
                                  type="text"
                                  value={item.foretag}
                                  onChange={(e) =>
                                    updateChecklistItem(item.id, {
                                      foretag: e.target.value,
                                    })
                                  }
                                  placeholder="Företag som utfört momentet"
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">
                                  Certifikat (el, vatten, etc.)
                                </label>
                                <input
                                  type="text"
                                  value={item.certifikat}
                                  onChange={(e) =>
                                    updateChecklistItem(item.id, {
                                      certifikat: e.target.value,
                                    })
                                  }
                                  placeholder="T.ex. Elsäkerhetsverket, Säker Vatten"
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-1">
                                Kommentar / Förklaring
                              </label>
                              <textarea
                                value={item.kommentar}
                                onChange={(e) =>
                                  updateChecklistItem(item.id, {
                                    kommentar: e.target.value,
                                  })
                                }
                                placeholder="Fritext: beskriv utförande, avvikelser, noteringar..."
                                rows={3}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500"
                              />
                            </div>

                            {/* Fotouppladdning */}
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">
                                Fotografier / Bildbevis
                              </label>
                              <div className="flex flex-wrap gap-3 mb-3">
                                {item.fotoUrls.map((url, idx) => (
                                  <div key={idx} className="relative group">
                                    <img
                                      src={url}
                                      alt={`Foto ${idx + 1}`}
                                      className="w-24 h-24 object-cover rounded border"
                                    />
                                    <button
                                      onClick={() => removeFoto(item.id, idx)}
                                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      X
                                    </button>
                                  </div>
                                ))}
                              </div>
                              <button
                                onClick={() =>
                                  fileInputRefs.current[item.id]?.click()
                                }
                                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                  />
                                </svg>
                                Ladda upp foto
                              </button>
                              <input
                                ref={(el) => {
                                  fileInputRefs.current[item.id] = el;
                                }}
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) =>
                                  handleFotoUpload(item.id, e.target.files)
                                }
                              />
                            </div>

                            {/* BankID Verifiering */}
                            <div className="border-t pt-4">
                              <label className="block text-sm font-medium text-gray-600 mb-2">
                                BankID-verifiering
                              </label>
                              {item.bankidVerifierad ? (
                                <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-3">
                                  <svg className="w-8 h-8 text-green-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                  </svg>
                                  <div>
                                    <p className="text-green-800 font-medium text-sm">Verifierad med BankID</p>
                                    <p className="text-green-700 text-xs">{item.bankidNamn} &middot; {item.bankidTid}</p>
                                  </div>
                                </div>
                              ) : bankidLoading === item.id ? (
                                <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
                                  <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                  </div>
                                  <div>
                                    <p className="text-blue-800 font-medium text-sm">Väntar på BankID...</p>
                                    <p className="text-blue-600 text-xs">Öppna BankID-appen på din enhet</p>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleBankIdVerify(item.id)}
                                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#235971] text-white rounded-md hover:bg-[#1a4456] transition-colors text-sm font-medium"
                                >
                                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm-6 0c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm0 0V8a4 4 0 018 0v3m-9 0h10a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2z" />
                                  </svg>
                                  Verifiera med BankID
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            ))}

            <div className="flex justify-between">
              <button
                onClick={() => setSteg("info")}
                className="text-gray-600 px-6 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium"
              >
                &larr; Tillbaka
              </button>
              <button
                onClick={() => setSteg("besiktning")}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                Fortsätt till besiktning &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ============ STEG 3: BESIKTNING ============ */}
        {steg === "besiktning" && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Besiktningsprotokoll
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Oberoende besiktningsman granskar renoveringen och lämnar ett
                besiktningsprotokoll. Dokumentet sparas i minst 10 år.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Besiktningsmannens namn
                  </label>
                  <input
                    type="text"
                    value={besiktning.besiktningsman}
                    onChange={(e) =>
                      setBesiktning({
                        ...besiktning,
                        besiktningsman: e.target.value,
                      })
                    }
                    placeholder="Namn på oberoende besiktningsman"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Datum för besiktning
                  </label>
                  <input
                    type="date"
                    value={besiktning.datum}
                    onChange={(e) =>
                      setBesiktning({ ...besiktning, datum: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={besiktning.godkand}
                    onChange={(e) =>
                      setBesiktning({
                        ...besiktning,
                        godkand: e.target.checked,
                      })
                    }
                    className="w-5 h-5 text-green-600 rounded"
                  />
                  <span className="font-medium text-gray-800">
                    Renoveringen godkänd av besiktningsman
                  </span>
                </label>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Anmärkningar / Noteringar
                </label>
                <textarea
                  value={besiktning.anmarkningar}
                  onChange={(e) =>
                    setBesiktning({
                      ...besiktning,
                      anmarkningar: e.target.value,
                    })
                  }
                  placeholder="Eventuella anmärkningar, brister eller noteringar..."
                  rows={5}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Digital signatur (besiktningsman)
                </label>
                <input
                  type="text"
                  value={besiktning.signatur}
                  onChange={(e) =>
                    setBesiktning({ ...besiktning, signatur: e.target.value })
                  }
                  placeholder="Skriv fullständigt namn som digital signatur"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Ladda upp besiktningsprotokoll */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Ladda upp besiktningsprotokoll (PDF)
              </h3>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-400 hover:bg-green-50 transition-colors">
                <div className="text-center">
                  {besiktningsFil ? (
                    <>
                      <p className="text-green-600 font-medium">
                        {besiktningsFil.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Klicka för att byta fil
                      </p>
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-8 h-8 text-gray-400 mx-auto mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <p className="text-sm text-gray-500">
                        Klicka för att ladda upp besiktningsprotokoll (PDF)
                      </p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setBesiktningsFil(file);
                  }}
                />
              </label>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>OBS:</strong> Besiktningsprotokollet och all tillhörande
                dokumentation ska sparas i minst 10 år enligt föreningens krav.
              </p>
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setSteg("checklista")}
                className="text-gray-600 px-6 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium"
              >
                &larr; Tillbaka
              </button>
              <button
                onClick={() => setSteg("sammanfattning")}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                Visa sammanfattning &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ============ STEG 4: SAMMANFATTNING ============ */}
        {steg === "sammanfattning" && (
          <div className="space-y-6">
            {/* Projektinfo */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Sammanfattning - Renoveringsdokumentation
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">BRF</span>
                  <p className="font-medium text-gray-900">
                    {brfNamn || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Lägenhet</span>
                  <p className="font-medium text-gray-900">
                    {lagenhetsNr || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Beställare</span>
                  <p className="font-medium text-gray-900">
                    {bestallare || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Entreprenör</span>
                  <p className="font-medium text-gray-900">
                    {entreprenor || "-"}
                  </p>
                </div>
              </div>
              {stadgarNamn && (
                <p className="mt-3 text-sm text-gray-500">
                  Stadgar: <span className="text-blue-600">{stadgarNamn}</span>
                </p>
              )}
            </div>

            {/* Checklistöversikt */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Checklistans status
              </h3>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">
                    {completedCount} / {totalCount} godkända
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      completedCount === totalCount
                        ? "text-green-600"
                        : "text-amber-600"
                    }`}
                  >
                    {completedCount === totalCount
                      ? "Komplett"
                      : "Ej komplett"}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      completedCount === totalCount
                        ? "bg-green-500"
                        : "bg-amber-500"
                    }`}
                    style={{
                      width: `${(completedCount / totalCount) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-2 text-gray-600">Kontrollpunkt</th>
                    <th className="py-2 text-gray-600">Material</th>
                    <th className="py-2 text-gray-600">Företag</th>
                    <th className="py-2 text-gray-600">Foto</th>
                    <th className="py-2 text-gray-600">BankID</th>
                    <th className="py-2 text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {checklista.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-2 text-gray-800">{item.kontroll}</td>
                      <td className="py-2 text-gray-600">
                        {item.material || "-"}
                      </td>
                      <td className="py-2 text-gray-600">
                        {item.foretag || "-"}
                      </td>
                      <td className="py-2 text-gray-600">
                        {item.fotoUrls.length > 0
                          ? `${item.fotoUrls.length} st`
                          : "-"}
                      </td>
                      <td className="py-2">
                        {item.bankidVerifierad ? (
                          <span className="text-green-600 text-xs font-medium">Verifierad</span>
                        ) : (
                          <span className="text-gray-400 text-xs">Ej verifierad</span>
                        )}
                      </td>
                      <td className="py-2">
                        {item.godkand ? (
                          <span className="text-green-600 font-medium">
                            Godkänd
                          </span>
                        ) : (
                          <span className="text-gray-400">Ej klar</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Besiktning */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Besiktningsprotokoll
              </h3>
              {besiktning.besiktningsman ? (
                <div className="space-y-2 text-sm">
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-40">Besiktningsman:</span>
                    <span className="text-gray-900">
                      {besiktning.besiktningsman}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-40">Datum:</span>
                    <span className="text-gray-900">
                      {besiktning.datum || "-"}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-40">Resultat:</span>
                    <span
                      className={
                        besiktning.godkand
                          ? "text-green-600 font-medium"
                          : "text-red-600 font-medium"
                      }
                    >
                      {besiktning.godkand ? "Godkänd" : "Ej godkänd"}
                    </span>
                  </div>
                  {besiktning.anmarkningar && (
                    <div className="flex gap-2">
                      <span className="text-gray-500 w-40">Anmärkningar:</span>
                      <span className="text-gray-900">
                        {besiktning.anmarkningar}
                      </span>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-40">Signatur:</span>
                    <span className="text-gray-900 italic">
                      {besiktning.signatur || "-"}
                    </span>
                  </div>
                  {besiktningsFil && (
                    <div className="flex gap-2">
                      <span className="text-gray-500 w-40">Protokoll:</span>
                      <span className="text-blue-600">
                        {besiktningsFil.name}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">
                  Ingen besiktning registrerad ännu.
                </p>
              )}
            </div>

            {/* Spara-info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Arkiveringskrav:</strong> Denna dokumentation inklusive
                alla fotografier, besiktningsprotokoll och stadgar ska lagras i
                företagets molntjänst i minst <strong>10 år</strong> från
                slutbesiktningens datum.
              </p>
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setSteg("besiktning")}
                className="text-gray-600 px-6 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium"
              >
                &larr; Tillbaka
              </button>
              <button
                onClick={handleSave}
                className="bg-green-600 text-white px-8 py-3 rounded-md hover:bg-green-700 transition-colors font-semibold text-lg"
              >
                Spara dokumentation
              </button>
            </div>

            {sparat && (
              <div className="fixed bottom-6 right-6 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in">
                Dokumentationen har sparats!
              </div>
            )}
          </div>
        )}

        {/* ============ STEG 5: MOLNDOKUMENT ============ */}
        {steg === "moln" && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">Molndokument</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Alla dokument för {inloggad.brfNamn} sparas i molnet i 10 år
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm text-green-700 font-medium">Ansluten till molnet</span>
                </div>
              </div>

              {/* Lagringsinfo */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-600 font-medium">Total lagring</p>
                  <p className="text-2xl font-bold text-blue-900">2.4 GB</p>
                  <p className="text-xs text-blue-500 mt-1">av 50 GB tillgängligt</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-purple-600 font-medium">Dokument</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {checklista.filter((i) => i.godkand).length + (besiktning.besiktningsman ? 1 : 0)}
                  </p>
                  <p className="text-xs text-purple-500 mt-1">godkända dokument</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-4">
                  <p className="text-sm text-amber-600 font-medium">Fotografier</p>
                  <p className="text-2xl font-bold text-amber-900">
                    {checklista.reduce((sum, i) => sum + i.fotoUrls.length, 0)}
                  </p>
                  <p className="text-xs text-amber-500 mt-1">uppladdade bilder</p>
                </div>
              </div>
            </div>

            {/* Filhanterare */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800">Filhanterare</h3>
                <div className="text-xs text-gray-400">
                  Senast synkroniserad: {new Date().toLocaleString("sv-SE")}
                </div>
              </div>

              {/* Mappstruktur */}
              <div className="divide-y">
                {/* BRF-mapp */}
                <div className="px-6 py-3 bg-gray-50 flex items-center gap-3">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  <span className="font-medium text-gray-800">{inloggad.brfNamn}</span>
                </div>

                {/* Lgh-mapp */}
                <div className="px-6 py-3 pl-12 bg-gray-50/50 flex items-center gap-3">
                  <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  <span className="font-medium text-gray-700">Lägenhet {lagenhetsNr || "—"}</span>
                </div>

                {/* Stadgar */}
                {stadgarNamn && (
                  <div className="px-6 py-3 pl-20 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800">{stadgarNamn}</p>
                      <p className="text-xs text-gray-400">Stadgar &middot; PDF</p>
                    </div>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Synkad</span>
                  </div>
                )}

                {/* Checklistdokument */}
                {checklista.filter((i) => i.godkand).map((item) => (
                  <div key={item.id} className="px-6 py-3 pl-20 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800">{item.kontroll}</p>
                      <p className="text-xs text-gray-400">
                        {item.material && `Material: ${item.material} · `}
                        {item.foretag && `Företag: ${item.foretag} · `}
                        {item.fotoUrls.length} foto
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.bankidVerifierad && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">BankID</span>
                      )}
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Synkad</span>
                    </div>
                  </div>
                ))}

                {/* Fotomapp */}
                {checklista.some((i) => i.fotoUrls.length > 0) && (
                  <>
                    <div className="px-6 py-3 pl-12 bg-gray-50/50 flex items-center gap-3">
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                      <span className="font-medium text-gray-700">Fotografier</span>
                      <span className="text-xs text-gray-400">
                        {checklista.reduce((sum, i) => sum + i.fotoUrls.length, 0)} filer
                      </span>
                    </div>
                    {checklista.filter((i) => i.fotoUrls.length > 0).map((item) => (
                      <div key={`foto-${item.id}`} className="px-6 py-3 pl-20 flex items-center gap-3 hover:bg-gray-50">
                        <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <div className="flex-1">
                          <p className="text-sm text-gray-800">{item.kontroll}</p>
                          <p className="text-xs text-gray-400">{item.fotoUrls.length} bilder</p>
                        </div>
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Synkad</span>
                      </div>
                    ))}
                  </>
                )}

                {/* Besiktningsprotokoll */}
                {besiktning.besiktningsman && (
                  <div className="px-6 py-3 pl-20 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                    <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800">Besiktningsprotokoll</p>
                      <p className="text-xs text-gray-400">
                        {besiktning.besiktningsman} &middot; {besiktning.datum} &middot;
                        {besiktning.godkand ? " Godkänd" : " Ej godkänd"}
                      </p>
                    </div>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Synkad</span>
                  </div>
                )}
              </div>
            </div>

            {/* Arkiveringsstatus */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Arkiveringsstatus</h3>
              <div className="flex items-start gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <svg className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <p className="font-medium text-blue-900">10 års arkivering aktiv</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Alla dokument lagras krypterat i företagets molntjänst.
                    Arkiveringsperiod: {new Date().getFullYear()} &ndash; {new Date().getFullYear() + 10}.
                    Dokumenten kan inte raderas under arkiveringsperioden.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-start">
              <button
                onClick={() => setSteg("sammanfattning")}
                className="text-gray-600 px-6 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium"
              >
                &larr; Tillbaka till sammanfattning
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 text-sm text-center py-4 mt-12">
        BRF Renovering - Dokumentationssystem &middot; Dokument sparas i 10 år
      </footer>
    </div>
  );
}

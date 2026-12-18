
import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/common/Brand";

const CAPABILITIES = [
  {
    number: "01",
    category: "01 / PLANNING",
    title: "Crop intelligence",
    description:
      "Compare suitable crops using soil and climate inputs. Understand the conditions and factors behind each recommendation.",
    status: "AVAILABLE",
    symbol: "CI",
  },
  {
    number: "02",
    category: "02 / MONITORING",
    title: "Field weather",
    description:
      "Follow seven-day forecasts for your fields, with attention to heat, frost and heavy rainfall.",
    status: "AVAILABLE",
    symbol: "WX",
  },
  {
    number: "03",
    category: "03 / PRODUCTIVITY",
    title: "Yield estimation",
    description:
      "Explore per-hectare yield estimates alongside uncertainty ranges and model limitations.",
    status: "AVAILABLE",
    symbol: "YE",
  },
  {
    number: "04",
    category: "04 / NUTRITION",
    title: "Fertilizer guidance",
    description:
      "Review nutrient requirements and growth-stage guidance informed by available soil information.",
    status: "AVAILABLE",
    symbol: "FG",
  },
  {
    number: "05",
    category: "05 / CROP HEALTH",
    title: "Disease detection",
    description:
      "Analyze crop images to identify visible disease patterns using trained AI models.",
    status: "AVAILABLE",
    symbol: "DH",
  },
  {
    number: "06",
    category: "06 / OPERATIONS",
    title: "Farm records",
    description:
      "Organize farms, fields, soil tests and agricultural activities in one accessible workspace.",
    status: "AVAILABLE",
    symbol: "FR",
  },
];

const WORKFLOW = [
  {
    number: "01",
    tag: "FIELD PROFILE",
    title: "Establish the field baseline",
    description: "Field location, cultivated area, soil profile and recorded farm information.",
  },
  {
    number: "02",
    tag: "CONDITION ASSESSMENT",
    title: "Read the growing conditions",
    description: "Available soil measurements, rainfall patterns and local temperature conditions.",
  },
  {
    number: "03",
    tag: "AGRONOMIC INTELLIGENCE",
    title: "Evaluate crop and field signals",
    description: "Crop suitability, visible disease indicators and yield outlooks with supporting context.",
  },
  {
    number: "04",
    tag: "DECISION SUPPORT",
    title: "Translate insight into field action",
    description: "Use weather context, nutrient guidance and planning information to assess next steps.",
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4 10h12m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6" />
      <path d="M9 10h.01M15 10h.01" />
    </svg>
  );
}

function SectionEyebrow({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-[#91a47a]" />
      <p className="text-[9px] font-bold tracking-[0.22em] text-[#788b68]">
        {children}
      </p>
    </div>
  );
}

function DashboardPreview() {
  const [activeStep, setActiveStep] = useState(0);

  const details = [
    {
      heading: "Know the field before making a decision.",
      purpose: "Build a reliable baseline for every field. Its location, size and history give later assessments the context they need.",
      inputs: ["Field location and district", "Cultivated area and soil type", "Previous crops and yield records", "Irrigation source and farm details"],
      example: "A 10-acre field in Ahmedpur Sial with sandy soil and tube-well irrigation has different requirements from a smaller clay-soil field using canal water.",
      outcome: "A documented field profile",
    },
    {
      heading: "Understand what is happening right now.",
      purpose: "Read the available environmental and soil information to identify changing growing conditions and possible stress.",
      inputs: ["Available soil moisture and nutrient tests", "Soil pH and salinity, when measured", "Recent and forecast rainfall", "Local day and night temperatures"],
      example: "Low soil moisture, sustained high temperatures and no recent rainfall can indicate water and heat stress. The assessment should make those conditions visible.",
      outcome: "A current condition assessment",
    },
    {
      heading: "Turn field signals into agronomic insight.",
      purpose: "Evaluate crop suitability, visible disease indicators and yield outlooks in the context of the field and its growing conditions.",
      inputs: ["Crop and seasonal suitability", "Visible disease or pest indicators", "Crop growth and field conditions", "Yield estimates with supporting context"],
      example: "Yellowing or rust-like symptoms alongside humid conditions may warrant closer inspection for disease. An image-based signal is an indication, not a confirmed diagnosis.",
      outcome: "Evidence-backed agronomic insights",
    },
    {
      heading: "Make the next field action clearer.",
      purpose: "Bring the available insights together so farmers and agronomists can assess practical next steps rather than interpret disconnected numbers.",
      inputs: ["Weather context and planning windows", "Nutrient guidance based on available evidence", "Irrigation and crop-management considerations", "Activities to monitor and review"],
      example: "If a soil test indicates low nitrogen, nutrient guidance can help assess an appropriate application plan using crop stage, local recommendations and field conditions.",
      outcome: "Actionable decision support",
    },
  ];

  const selected = details[activeStep];

  const stageIcons = WORKFLOW.map((step) => step.number);

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="absolute -inset-8 rounded-full bg-[#A68A5B]/10 blur-3xl" />

      <div className="relative overflow-hidden rounded-[26px] border border-[#e8e1d2] bg-[#F8F6EF] shadow-[0_28px_80px_rgba(15,35,23,0.22)]">
        <div className="flex items-center justify-between gap-3 border-b border-[#e8e1d2] px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#1A3323] text-[#F8F6EF]">
              <FieldIcon />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#1A3323]">
                TERRAVANT
              </p>
              <p className="mt-1 text-[9px] tracking-[0.15em] text-[#8B887B]">
                FIELD INTELLIGENCE
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-[#D8C9A9] bg-[#F1EBDD] px-3 py-2 text-[8px] font-bold tracking-[0.14em] text-[#8B7145]">
            WORKFLOW OVERVIEW
          </span>
        </div>

        <div className="px-5 pb-7 pt-8 sm:px-8 sm:pb-8 sm:pt-9">
          <div>
            <p className="text-[9px] font-bold tracking-[0.22em] text-[#A68A5B]">
              FROM FIELD DATA TO AGRONOMIC INSIGHT
            </p>
            <h3 className="mt-4 max-w-[440px] font-serif text-[32px] font-normal leading-[1.13] tracking-[-0.035em] text-[#1A3323] sm:text-[38px]">
              From field conditions
              <br />
              to informed action.
            </h3>
            <p className="mt-4 max-w-sm text-[12px] leading-6 text-[#77796D]">
              Explore how field information moves through four connected stages to support better decisions.
            </p>
          </div>

          <div className="mt-8 border-t border-[#E5DFD2] pt-6">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-[9px] font-bold tracking-[0.19em] text-[#A68A5B]">
                THE FIELD INTELLIGENCE PROCESS
              </p>
              <p className="text-[10px] font-semibold tabular-nums text-[#1A3323]">
                {String(activeStep + 1).padStart(2, "0")} / 04
              </p>
            </div>

            <div className="relative">
              <div className="absolute bottom-9 left-[20px] top-9 w-px bg-[#D8CBB1]" />

              {WORKFLOW.map((step, index) => {
                const isActive = activeStep === index;
                const isComplete = activeStep > index;

                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => setActiveStep(index)}
                    aria-pressed={isActive}
                    className={`relative flex w-full gap-4 rounded-xl px-2 py-4 text-left transition-all duration-200 ${
                      isActive
                        ? "bg-[#EEEDE3]"
                        : "hover:bg-[#F1EFE7]"
                    }`}
                  >
                    <span
                      className={`relative z-10 grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full border-2 text-[10px] font-bold tracking-[0.08em] transition-all duration-200 ${
                        isActive
                          ? "border-[#1A3323] bg-[#1A3323] text-[#F8F6EF] shadow-[0_4px_12px_rgba(26,51,35,0.2)]"
                          : isComplete
                            ? "border-[#1A3323] bg-[#1A3323] text-[#E9D9B8]"
                            : "border-[#D8CBB1] bg-[#F8F6EF] text-[#8C754B]"
                      }`}
                    >
                      {stageIcons[index]}
                    </span>

                    <span className="min-w-0 flex-1 border-b border-[#E6E0D4] pb-4 last:border-0">
                      <span className="block text-[9px] font-bold leading-4 tracking-[0.16em] text-[#A68A5B]">
                        {step.tag}
                      </span>
                      <span className={`mt-2 block text-[14px] font-semibold leading-snug ${
                        isActive ? "text-[#1A3323]" : "text-[#536353]"
                      }`}>
                        {step.title}
                      </span>
                      <span className="mt-2 block max-w-[390px] text-[12px] leading-[1.7] text-[#858477]">
                        {step.description}
                      </span>
                      <span className={`mt-2 inline-block text-[8px] font-bold tracking-[0.14em] ${
                        isActive ? "text-[#8B7145]" : "text-[#A49D8D]"
                      }`}>
                        {isActive ? "CURRENT STAGE" : "EXPLORE STAGE"}<span className="ml-2 inline-flex h-3 w-3 align-middle"><ArrowIcon /></span></span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={activeStep}
            className="mt-6 rounded-2xl border border-[#E5DFD2] bg-[#FCFAF5] p-5 shadow-[0_8px_24px_rgba(26,51,35,0.045)] sm:p-6"
          >
            <p className="text-[9px] font-bold tracking-[0.18em] text-[#A68A5B]">
              STAGE {WORKFLOW[activeStep].number} / {WORKFLOW[activeStep].tag}
            </p>
            <h4 className="mt-3 font-serif text-[22px] font-normal leading-snug text-[#1A3323]">
              {selected.heading}
            </h4>
            <p className="mt-3 text-[12px] leading-6 text-[#77796D]">
              {selected.purpose}
            </p>

            <div className="mt-6">
              <p className="text-[9px] font-bold tracking-[0.17em] text-[#A68A5B]">
                WHAT THIS STAGE CONSIDERS
              </p>
              <ul className="mt-3 grid gap-3">
                {selected.inputs.map((input) => (
                  <li key={input} className="flex items-start gap-3 text-[11px] leading-5 text-[#536353]">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#A68A5B]" aria-hidden="true" />
                    {input}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-r-lg border-l-2 border-[#A68A5B] bg-[#F1EBDD] px-4 py-4">
              <p className="text-[9px] font-bold tracking-[0.16em] text-[#8B7145]">
                ILLUSTRATIVE FIELD EXAMPLE
              </p>
              <p className="mt-2 text-[11px] leading-6 text-[#71664E]">
                {selected.example}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E8E1D5] pt-4">
              <span className="text-[9px] font-bold tracking-[0.14em] text-[#999384]">
                STAGE OUTCOME
              </span>
              <span className="text-right text-[10px] font-semibold text-[#1A3323]">
                {selected.outcome}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveStep((current) => Math.max(0, current - 1))}
              disabled={activeStep === 0}
              className="rounded-full border border-[#D8CBB1] px-5 py-2.5 text-[9px] font-bold tracking-[0.12em] text-[#536353] transition hover:bg-[#EEEDE3] disabled:cursor-not-allowed disabled:opacity-35"
            >
              PREVIOUS
            </button>
            <button
              type="button"
              onClick={() => setActiveStep((current) => (current + 1) % WORKFLOW.length)}
              className="rounded-full bg-[#1A3323] px-5 py-2.5 text-[9px] font-bold tracking-[0.12em] text-[#F8F6EF] transition hover:bg-[#294B34]"
            >
              {activeStep === 3 ? "REVISIT CONDITIONS" : "NEXT STAGE"}
            </button>
          </div>

          <div className="mt-6 rounded-xl border border-[#E5DFD2] bg-[#F1EBDD]/70 px-5 py-5">
            <p className="text-[9px] font-bold tracking-[0.19em] text-[#A68A5B]">
              THE TERRAVANT PRINCIPLE
            </p>
            <p className="mt-2 font-serif text-[17px] leading-7 text-[#1A3323]">
              Every recommendation should have a reason. Every field decision should have evidence.
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] leading-5 text-[#898779]">
            Product overview only. Actual recommendations depend on available field data and model outputs.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#E5DFD2] bg-[#F1EFE7] px-5 py-4 sm:px-8">
          <p className="text-[10px] leading-5 text-[#858477]">
            Four stages. One continuous field intelligence loop.
          </p>
          <span className="shrink-0 text-[9px] font-bold tracking-[0.14em] text-[#A68A5B]">
            TV / 01
          </span>
        </div>
      </div>
    </div>
  );
}function CapabilityCard({
  item,
  isLast,
}: {
  item: (typeof CAPABILITIES)[number];
  isLast: boolean;
}) {
  const available = item.status === "AVAILABLE";

  return (
    <article className="group relative grid grid-cols-[56px_minmax(0,1fr)] gap-5 border-b border-[#e9e4d8] px-3 py-6 transition-colors duration-300 last:border-b-0 hover:bg-[#f8f6ef] sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-7 sm:px-5 sm:py-8">
      {!isLast && (
        <span className="absolute bottom-0 left-[27px] top-[58px] w-px bg-[#d9d2c1] sm:left-[35px]" />
      )}

      <div className="relative z-10 flex justify-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d9dfd1] bg-[#edf0e7] text-xl text-[#1A3323] shadow-sm transition-all duration-300 group-hover:border-[#A68A5B] group-hover:bg-[#1A3323] group-hover:text-[#e5d7b8] sm:h-14 sm:w-14">
          {item.symbol}
        </span>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#A68A5B] sm:text-[10px]">
            {item.category}
          </span>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[8px] font-bold tracking-[0.13em] ${
              available
                ? "bg-[#e9efe5] text-[#426343]"
                : "bg-[#f2eadc] text-[#927445]"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${available ? "bg-[#66845c]" : "bg-[#b18c51]"}`} />
            {item.status}
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-[10px] font-semibold tracking-[0.12em] text-[#a9a18e]">
            {item.number}
          </span>
          <h3 className="font-serif text-2xl font-medium tracking-[-0.025em] text-[#1A3323] transition-colors duration-300 group-hover:text-[#71804f] sm:text-[28px]">
            {item.title}
          </h3>
        </div>

        <p className="mt-3 max-w-2xl text-[13px] leading-7 text-[#74796d] sm:text-sm">
          {item.description}
        </p>

        <div className="mt-4 flex items-center gap-2 text-[8px] font-bold tracking-[0.17em] text-[#a39b88]">
          <span className="h-px w-5 bg-[#A68A5B]/60 transition-all duration-300 group-hover:w-9" />
          TERRAVANT / FIELD SYSTEMS
        </div>
      </div>
    </article>
  );
}

export default function Landing() {
  return (
    <main className="tv-landing min-h-screen overflow-hidden bg-[#f5f5ed] text-[#243b2c]">
      {/* Navigation */}
      <header className="relative z-20 border-b border-[#dce2d5] bg-[#f5f5ed]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-10 lg:px-16">
          <Link to="/" aria-label="TERRAVANT home">
            <Logo size={32} />
          </Link>

          <nav className="flex items-center gap-3 text-sm font-semibold">
            <Link
              to="/login"
              className="px-3 py-2 text-[#36533c] transition-colors hover:text-[#81966b]"
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-md bg-[#294d35] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#3b6546] sm:px-5"
            >
              Get started
              <span className="text-base leading-none">→</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#173522] text-white">
        <img
          src="/images/Golden-Haze%20Farmland%20at%20Sunrise.png"
          alt="Agricultural machinery working through a cultivated field"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          fetchPriority="high"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10291b]/95 via-[#173522]/80 to-[#173522]/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#10291b]/75 via-transparent to-[#10291b]/15" />

        <div className="relative mx-auto grid min-h-[620px] max-w-[1440px] items-start gap-16 px-5 py-24 sm:px-10 lg:min-h-[700px] lg:grid-cols-[1.05fr_0.95fr] lg:px-16 lg:py-28">
          <div className="max-w-[680px]">
            <div className="mb-9 flex items-center gap-3">
              <span className="h-px w-10 bg-[#b6c99c]" />
              <span className="text-[9px] font-bold tracking-[0.24em] text-[#d4dfc3] sm:text-[10px]">
                AGRICULTURAL INTELLIGENCE / PAKISTAN
              </span>
            </div>

            <p className="mb-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#c5d4b4]">
              Agriculture deserves better decisions.
            </p>

            <h1 className="max-w-[720px] text-[45px] font-semibold leading-[1.06] tracking-[-0.06em] sm:text-6xl lg:text-[78px]">
              See your fields.
              <span className="mt-3 block font-normal italic text-[#c5d5a9]">
                Understand what comes next.
              </span>
            </h1>

            <p className="mt-8 max-w-[510px] text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
              From crop planning to field conditions, TERRAVANT brings
              agricultural data and machine-learning decision support into
              one clear view — with the context to understand its limitations.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="group inline-flex min-h-12 items-center gap-4 rounded-md bg-[#d0ddaf] px-6 py-3 text-sm font-bold text-[#203d29] transition-colors hover:bg-white"
              >
                Explore TERRAVANT
                <span className="w-5 transition-transform group-hover:translate-x-1">
                  <ArrowIcon />
                </span>
              </Link>

              <Link
                to="/login"
                className="inline-flex min-h-12 items-center rounded-md border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                Sign in
              </Link>
            </div>

            <div className="mt-14 grid max-w-lg grid-cols-3 gap-5 border-t border-white/20 pt-6">
              <div>
                <p className="text-[9px] font-bold tracking-[0.17em] text-[#c5d4b4]">
                  BUILT FOR
                </p>
                <p className="mt-2 text-xs leading-5 text-white/85">
                  Farmers &amp; agribusinesses
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold tracking-[0.17em] text-[#c5d4b4]">
                  FOCUS
                </p>
                <p className="mt-2 text-xs leading-5 text-white/85">
                  Punjab, Pakistan
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold tracking-[0.17em] text-[#c5d4b4]">
                  APPROACH
                </p>
                <p className="mt-2 text-xs leading-5 text-white/85">
                  Evidence-led decisions
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 py-6 lg:pl-4">
            <DashboardPreview />
          </div>

          <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-[9px] font-semibold tracking-[0.2em] text-white/55 lg:flex">
            <span className="h-px w-8 bg-white/40" />
            GROW WITH CLARITY
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:px-16 lg:py-32">
        <div>
          <SectionEyebrow>A DIFFERENT WAY TO FARM</SectionEyebrow>

          <h2 className="mt-7 max-w-md text-3xl font-semibold leading-[1.15] tracking-[-0.045em] sm:text-4xl lg:text-[48px]">
            Better decisions start with better information.
          </h2>
        </div>

        <div className="max-w-2xl lg:ml-auto lg:pt-8">
          <p className="text-base leading-8 text-[#667365]">
            Agricultural decisions are connected. Soil conditions influence
            crop choices. Weather changes field requirements. Farm records
            provide context for the next season.
          </p>

          <p className="mt-5 text-base leading-8 text-[#667365]">
            TERRAVANT brings these elements together, helping farmers and
            agricultural businesses make more informed decisions without
            treating a model prediction as a guarantee.
          </p>

          <div className="mt-9 flex items-center gap-4 border-t border-[#dce2d5] pt-6">
            <span className="h-9 w-[3px] bg-[#81966b]" />
            <p className="text-xs font-semibold leading-5 text-[#53684e]">
              Information connected to real agricultural decisions.
            </p>
          </div>
        </div>
      </section>

      {/* Platform capabilities */}
      <section className="relative isolate overflow-hidden border-y border-[#263e2d] bg-[#1A3323]" style={{ backgroundImage: "linear-gradient(115deg, rgba(18,43,28,0.91), rgba(18,43,28,0.78)), url(\"/images/Fun%20BG/Golden%20Light%20on%20Cotton%20Bolls.png\")", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-7 sm:mb-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 backdrop-blur-sm px-4 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#A68A5B]" />
                <span className="text-[9px] font-bold tracking-[0.19em] text-[#e5d9bd]">
                  THE TERRAVANT PLATFORM
                </span>
              </div>

              <h2 className="mt-7 max-w-2xl font-serif text-4xl font-medium leading-[1.12] tracking-[-0.04em] text-[#f7f4e9] sm:text-5xl lg:text-[58px]">
                Intelligence across
                <span className="block italic text-[#d7bd83]">
                  your operation.
                </span>
              </h2>
            </div>

            <div className="max-w-sm lg:pb-2">
              <p className="text-sm leading-7 text-white/75">
                A growing set of practical tools for understanding and
                managing agricultural operations.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="h-px w-8 bg-[#A68A5B]" />
                <span className="text-[9px] font-bold tracking-[0.17em] text-[#d7bd83]">
                  SIX CONNECTED CAPABILITIES
                </span>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-[#e5e0d4] bg-[#fcfbf7] p-3 shadow-[0_18px_55px_rgba(38,53,35,0.07)] sm:p-6 lg:p-8">
            <div className="mb-2 flex items-center justify-between border-b border-[#e9e4d8] px-3 pb-5 sm:px-5">
              <span className="text-[9px] font-bold tracking-[0.19em] text-[#d7bd83]">
                FIELD INTELLIGENCE SYSTEM
              </span>
              <span className="text-[9px] font-semibold tracking-[0.12em] text-white/60">
                01 — 06
              </span>
            </div>

            <div>
              {CAPABILITIES.map((item, index) => (
                <CapabilityCard
                  key={item.number}
                  item={item}
                  isLast={index === CAPABILITIES.length - 1}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-start gap-4 border-l-2 border-[#A68A5B] pl-5">
            <p className="max-w-3xl text-[11px] leading-6 text-white/65">
              Availability reflects the current development state of each
              capability. Model estimates should be interpreted with their
              limitations.
            </p>
          </div>
        </div>
      </section>

      {/* Product philosophy */}
      <section className="bg-[#f5f5ed]">
        <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionEyebrow>THE THINKING BEHIND TERRAVANT</SectionEyebrow>
              <h2 className="mt-7 max-w-md text-3xl font-semibold leading-[1.16] tracking-[-0.045em] sm:text-4xl lg:text-[46px]">
                Agricultural intelligence should mean more than a prediction.
              </h2>
            </div>

            <div className="grid gap-8 sm:grid-cols-3 lg:pt-5">
              <div className="border-t border-[#d5ddce] pt-5">
                <span className="text-[10px] font-bold tracking-widest text-[#849477]">
                  01 / CONTEXT
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#304b35]">
                  Understand the field
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#788276]">
                  Agricultural information becomes useful when it is
                  considered in its local context.
                </p>
              </div>

              <div className="border-t border-[#d5ddce] pt-5">
                <span className="text-[10px] font-bold tracking-widest text-[#849477]">
                  02 / EVIDENCE
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#304b35]">
                  Examine the factors
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#788276]">
                  Recommendations should be considered alongside their
                  inputs and supporting information.
                </p>
              </div>

              <div className="border-t border-[#d5ddce] pt-5">
                <span className="text-[10px] font-bold tracking-widest text-[#849477]">
                  03 / JUDGEMENT
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#304b35]">
                  Decide responsibly
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#788276]">
                  Technology can inform a decision. Local expertise and
                  practical judgement remain essential.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparency */}
      <section className="relative overflow-hidden bg-[#203d2a] text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-[340px] w-[340px] rounded-full border border-white/[0.07]" />

        <div className="relative mx-auto grid max-w-[1440px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-2 lg:items-center lg:px-16 lg:py-32">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#b6c99c]" />
              <p className="text-[9px] font-bold tracking-[0.22em] text-[#c1d2aa]">
                TRANSPARENCY MATTERS
              </p>
            </div>

            <h2 className="mt-7 max-w-xl text-3xl font-semibold leading-[1.15] tracking-[-0.045em] sm:text-5xl">
              Technology should support judgement, not replace it.
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-white/60">
              Agricultural intelligence is useful only when its limitations
              are understood.
            </p>
          </div>

          <div className="max-w-xl lg:ml-auto">
            <p className="text-sm leading-7 text-white/75 sm:text-base">
              A useful prediction is more than a number. It needs relevant
              inputs, understandable context and honest limitations.
              TERRAVANT is designed to help users understand the information
              behind agricultural recommendations.
            </p>

            <div className="mt-8 border-t border-white/20">
              {[
                "Understand the inputs behind recommendations.",
                "Consider uncertainty in yield estimates.",
                "Use local agricultural expertise for important decisions.",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex items-center gap-5 border-b border-white/10 py-5"
                >
                  <span className="text-[10px] font-bold tracking-widest text-[#c5d5a9]">
                    0{index + 1}
                  </span>
                  <span className="text-sm leading-6 text-white/85">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#f5f5ed]">
        <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
          <div className="relative overflow-hidden rounded-[20px] bg-[#dfe7d6] px-7 py-16 sm:px-14 sm:py-20 lg:px-20">
            <div className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full border border-[#b8c9a9]/60" />
            <div className="pointer-events-none absolute -right-8 -top-16 h-[300px] w-[300px] rounded-full border border-[#b8c9a9]/60" />
            <div className="pointer-events-none absolute -bottom-44 right-24 h-[330px] w-[330px] rounded-full border border-[#b8c9a9]/40" />

            <div className="relative max-w-2xl">
              <SectionEyebrow>
                YOUR NEXT GROWING SEASON STARTS WITH INFORMATION
              </SectionEyebrow>

              <h2 className="mt-7 text-3xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#26432f] sm:text-5xl lg:text-[58px]">
                Bring your agricultural decisions into focus.
              </h2>

              <p className="mt-6 max-w-lg text-sm leading-7 text-[#657361]">
                Create your TERRAVANT account and start organizing your
                agricultural information in one place.
              </p>

              <Link
                to="/register"
                className="group mt-9 inline-flex items-center gap-4 rounded-md bg-[#294d35] px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-[#3b6546]"
              >
                Get started
                <span className="w-5 transition-transform group-hover:translate-x-1">
                  <ArrowIcon />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#dce2d5] bg-[#f5f5ed]">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 sm:px-10 md:grid-cols-[1fr_auto] md:items-center lg:px-16">
          <div>
            <Logo variant="primary" size={48} />
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-semibold text-[#60715e]">
            <Link to="/login" className="transition hover:text-[#294d35]">
              Sign in
            </Link>
            <Link to="/register" className="transition hover:text-[#294d35]">
              Create account
            </Link>
          </div>
        </div>

        <div className="border-t border-[#e1e5dc]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-5 text-[10px] text-[#899386] sm:px-10 md:flex-row md:items-center md:justify-between lg:px-16">
            <p>
              $copyright {new Date().getFullYear()} TERRAVANT. All rights reserved.
            </p>

            <p className="font-semibold tracking-wide text-[#60715e]">
              An agricultural intelligence platform by Asad Yar.
            </p>
          </div>
        </div>

        <div className="border-t border-[#e1e5dc] px-5 py-4 text-center text-[10px] leading-5 text-[#899386]">
          Predictions are decision-support tools, not a diagnosis or
          guarantee. Confirm important decisions with a qualified local
          agricultural advisor.
        </div>
      </footer>
    </main>
  );
}





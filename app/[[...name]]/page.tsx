import React from "react";
import Image from "next/image";
import RightSidebar from "../components/RightSidebar";
import { headers } from "next/headers";
import { resolveProjectData } from "../../lib/resolveProject";
import { formatPersonName } from "../../lib/format";
import { LACE10_ASSETS } from "../../lib/laceAssets";
import type { Metadata } from "next";

export const revalidate = 300;

type Props = {
  params: Promise<{ name?: string[] }>;
  searchParams?: Promise<{ [key: string]: string | undefined }>;
};

const formatFallbackGuestName = (raw: string): string => {
  let name = raw;
  try {
    name = decodeURIComponent(raw);
  } catch {}
  name = name
    .replace(/%20/g, " ")
    .replace(/%25/g, " ")
    .replace(/%/g, " ")
    .replace(/\+/g, " ")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return name
    .split(" ")
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ""))
    .join(" ");
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  let guestName = "Special Guest";
  const slug = resolvedParams?.name && resolvedParams.name.length > 0 ? resolvedParams.name[0] : undefined;

  const queryGuest = resolvedSearchParams?.to || resolvedSearchParams?.guest || resolvedSearchParams?.u || resolvedSearchParams?.n;
  if (queryGuest) {
    guestName = formatFallbackGuestName(queryGuest);
  } else if (resolvedParams?.name && resolvedParams.name.length > 0) {
    guestName = formatFallbackGuestName(resolvedParams.name.join(" "));
  }

  const headersList = await headers();
  const host = headersList.get('host') || undefined;

  const dbData = await resolveProjectData(slug, host);

  if (dbData.guest) {
    guestName = dbData.guest.name;
  }

  const brideName = formatPersonName(dbData.project?.bride_nickname) || "Nabila";
  const groomName = formatPersonName(dbData.project?.groom_nickname) || "Rayhan";
  const brideFull = formatPersonName(dbData.project?.bride_name) || "Nabila Syakira, S.E., M.B.A.";
  const groomFull = formatPersonName(dbData.project?.groom_name) || "Rayhan Pratama, S.T., M.M.";

  const title = `Wedding Invitation for ${guestName} | ${brideName} & ${groomName}`;
  const description = `We cordially invite ${guestName} to celebrate the wedding of ${brideFull} & ${groomFull}.`;
  const coverUrl = dbData.project?.cover_photo_url || dbData.project?.opening_photo_url || LACE10_ASSETS.bgRedVelvet;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: `${brideName} & ${groomName} Wedding`,
      images: [
        {
          url: coverUrl,
          width: 1200,
          height: 630,
          alt: `${brideName} & ${groomName} Wedding Invitation`,
        },
      ],
      locale: 'id_ID',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [coverUrl],
    }
  };
}

export default async function Home({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  let guestName = "Tamu Undangan";
  const slug = resolvedParams?.name && resolvedParams.name.length > 0 ? resolvedParams.name[0] : undefined;

  const queryGuest = resolvedSearchParams?.to || resolvedSearchParams?.guest || resolvedSearchParams?.u || resolvedSearchParams?.n;
  if (queryGuest) {
    guestName = formatFallbackGuestName(queryGuest);
  } else if (resolvedParams?.name && resolvedParams.name.length > 0) {
    guestName = formatFallbackGuestName(resolvedParams.name.join(" "));
  }

  const headersList = await headers();
  const host = headersList.get('host') || undefined;

  const dbData = await resolveProjectData(slug, host);

  if (dbData.guest) {
    guestName = dbData.guest.name;
  }

  const brideName = formatPersonName(dbData.project?.bride_nickname) || "Nabila";
  const groomName = formatPersonName(dbData.project?.groom_nickname) || "Rayhan";
  const brideFull = formatPersonName(dbData.project?.bride_name) || "Nabila Syakira, S.E., M.B.A.";
  const groomFull = formatPersonName(dbData.project?.groom_name) || "Rayhan Pratama, S.T., M.M.";

  const weddingDateRaw = dbData.events?.[0]?.event_date || dbData.project?.wedding_date;
  const formatDateDot = (dateStr?: string | null) => {
    if (!dateStr) return "28 . 12 . 2027";
    const clean = dateStr.split("T")[0];
    const parts = clean.split("-");
    if (parts.length === 3) {
      return `${parts[2]} . ${parts[1]} . ${parts[0]}`;
    }
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "28 . 12 . 2027";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day} . ${month} . ${year}`;
  };
  const formattedDate = formatDateDot(weddingDateRaw);

  const heroPhoto = dbData.project?.cover_photo_url || 
    dbData.project?.opening_photo_url || 
    LACE10_ASSETS.defaultPhotos.heroEnvelope;

  return (
    <main className="min-h-[100dvh] md:h-[100dvh] w-full flex flex-col md:flex-row bg-[#1b0307] text-[#fdfaf6] md:overflow-hidden relative font-serif">
      {/* ========================================================================= */}
      {/* DESKTOP AMBIENT HERO DISPLAY (KIRI / LEFT - Hidden on mobile)             */}
      {/* ========================================================================= */}
      <aside className="hidden md:flex relative md:w-[58%] lg:w-[62%] xl:w-[65%] md:h-[100dvh] shrink-0 items-center justify-center overflow-hidden bg-[#1f0307] border-r border-[#c49a6c]/25 select-none">
        {/* Background Velvet Curtain */}
        <Image
          src={LACE10_ASSETS.bgRedVelvet}
          alt={`Wedding ${brideName} & ${groomName}`}
          fill
          sizes="(max-width: 768px) 0vw, 65vw"
          className="object-cover object-center brightness-[0.65] select-none"
          priority
        />
        {/* Burgundy & Gold Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#200307] via-[#200307]/50 to-transparent" />
        <div className="absolute inset-0 bg-[#35050c]/40 backdrop-blur-[1px]" />

        {/* Center Card / Typography Showcase */}
        <div className="relative z-10 text-center px-6 sm:px-10 py-7 lg:py-10 rounded-3xl bg-[#260408]/85 backdrop-blur-md border border-[#c49a6c]/40 shadow-2xl max-w-lg mx-6 flex flex-col items-center my-auto">
          {/* Wax Seal Medallion */}
          <div className="w-14 h-14 sm:w-16 sm:h-16 mb-3 filter drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]">
            <img src={LACE10_ASSETS.waxSealMonogram} alt="Seal" className="w-full h-full object-contain" />
          </div>

          <p className="text-[11px] sm:text-xs uppercase font-serif font-semibold tracking-[0.35em] text-[#caa472] mb-2 sm:mb-3">
            The Wedding Celebration Of
          </p>

          <h1
            className="text-5xl lg:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-[#fdfaf6] via-[#f5e4bc] to-[#caa472] leading-tight mb-2"
            style={{ fontFamily: "'Alex Brush', 'Great Vibes', cursive" }}
          >
            {brideName} <br />
            <span className="text-[#caa472] text-3xl sm:text-4xl lg:text-5xl font-serif">&amp;</span> <br />
            {groomName}
          </h1>

          <p className="font-serif text-xs sm:text-sm text-neutral-300 tracking-wider mb-3 sm:mb-4">
            {brideFull} &amp; {groomFull}
          </p>

          <div className="h-[1px] w-20 sm:w-24 bg-gradient-to-r from-transparent via-[#caa472] to-transparent my-1 sm:my-2" />

          <p className="text-xs sm:text-sm font-serif tracking-[0.3em] text-[#caa472] uppercase font-bold mt-1 sm:mt-2">
            {formattedDate}
          </p>

          <p className="text-[11px] sm:text-xs text-neutral-400 font-serif italic mt-4 sm:mt-6">
            Silakan buka undangan di panel sebelah kanan untuk melihat detail acara.
          </p>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* MOBILE / RIGHT SIDEBAR: INTERACTIVE LACE ENVELOPE & INVITATION (KANAN)    */}
      {/* ========================================================================= */}
      <RightSidebar
        guestName={guestName}
        guest={dbData.guest}
        project={dbData.project}
        events={dbData.events || []}
        wishes={dbData.wishes || []}
        stats={dbData.stats}
      />
    </main>
  );
}

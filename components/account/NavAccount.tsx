"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CircleUserRound } from "lucide-react";
import SnowCap from "@/components/SnowCap";
import { fetchProfile, type Profile } from "@/lib/pro-account";
import { setSignedIn, useProKey, useSignedIn } from "@/lib/use-pro-key";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

// the navbar remounts on every page, so one answer is shared until a full reload
let pending: Promise<Profile | null> | null = null;

function useProfile(signedIn: boolean) {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!signedIn) {
      pending = null;
      return;
    }
    let cancelled = false;
    pending ??= fetchProfile();
    pending.then(
      (next) => {
        if (cancelled) return;
        setProfile(next);
        if (!next) setSignedIn(false);
      },
      () => {
        pending = null;
      },
    );
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  return signedIn ? profile : null;
}

function Avatar({ profile }: { profile: Profile }) {
  const [broken, setBroken] = useState(false);

  if (profile.image && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.image}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="size-9 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="flex size-9 items-center justify-center rounded-full bg-[#D14000] font-runde text-sm font-semibold uppercase text-white">
      {Array.from(profile.name || profile.email)[0]}
    </span>
  );
}

export default function NavAccount({ className }: { className?: string }) {
  const loaded = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const signedIn = useSignedIn();
  const proKey = useProKey();
  const profile = useProfile(signedIn);

  if (signedIn || proKey) {
    return (
      <Link
        href="/account"
        aria-label="Account"
        className={cn(
          className,
          "relative flex size-12 items-center justify-center text-neutral-600 transition-colors duration-150 ease-out hover:bg-neutral-100 hover:text-neutral-900 dark:text-white/80 dark:hover:bg-neutral-800 dark:hover:text-white",
        )}
      >
        <SnowCap />
        {profile ? (
          <Avatar key={profile.image} profile={profile} />
        ) : (
          <CircleUserRound aria-hidden className="size-6" />
        )}
      </Link>
    );
  }

  return (
    <Link
      href="/pricing"
      className={cn(
        "relative flex h-12 items-center whitespace-nowrap rounded-full bg-[#FC4C01] px-5 font-runde text-sm font-semibold text-white transition-[background-color,opacity] duration-150 ease-out hover:bg-[#e64500]",
        !loaded && "opacity-0",
      )}
    >
      <SnowCap />
      Get Pro
    </Link>
  );
}

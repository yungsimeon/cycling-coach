import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import ProfileForm from "./profile-form";
import WahooConnection from "./wahoo-connection";
import { card, errorText, page, pageTitle } from "@/components/ui/styles";

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ wahoo?: string }>;
}) {
  return (
    <main className={page}>
      <h1 className={`${pageTitle} mb-6`}>Profile</h1>
      <Suspense
        fallback={
          <div className={`${card} text-sm text-muted`}>Loading profile...</div>
        }
      >
        <ProfileDetails />
      </Suspense>

      <h2 className="mt-10 mb-4 text-lg font-semibold tracking-tight">
        Connections
      </h2>
      <Suspense
        fallback={
          <div className={`${card} text-sm text-muted`}>
            Loading connections...
          </div>
        }
      >
        <WahooConnection searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ProfileDetails() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").single();
  if (error) console.error(error);
  if (!data)
    return (
      <div className={`${card} ${errorText}`}>Couldn&apos;t load profile</div>
    );
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="FTP"
          value={data.ftp !== null ? `${data.ftp} W` : "Not set"}
        />
        <Stat
          label="Max Heart Rate"
          value={data.max_hr !== null ? `${data.max_hr} bpm` : "Not set"}
        />
        <Stat
          label="Threshold HR · Bike"
          value={data.lthr !== null ? `${data.lthr} bpm` : "Not set"}
        />
        <Stat
          label="Threshold HR · Run"
          value={data.run_lthr !== null ? `${data.run_lthr} bpm` : "Not set"}
        />
      </div>
      <ProfileForm
        ftp={data.ftp}
        maxHr={data.max_hr}
        lthr={data.lthr}
        runLthr={data.run_lthr}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={card}>
      <p className="text-2xs font-medium uppercase tracking-wider text-muted">
        {label}
      </p>
      <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
    </div>
  );
}

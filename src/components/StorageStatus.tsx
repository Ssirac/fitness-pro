import { useEffect, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { keepStorage } from "../lib/persist";

export default function StorageStatus() {
  const [kept, setKept] = useState<boolean | null | undefined>(undefined);
  useEffect(() => { keepStorage().then(setKept); }, []);
  if (kept === undefined) return null;
  return (
    <div className={`mb-4 flex gap-3 rounded-xl border p-4 text-sm ${kept ? "border-emerald-500/40 bg-emerald-500/10" : "border-amber-400/40 bg-amber-400/10"}`}>
      {kept ? <ShieldCheck size={20} className="shrink-0 text-emerald-400" /> : <ShieldAlert size={20} className="shrink-0 text-amber-400" />}
      <div>
        <div className="font-semibold">{kept ? "Daimi yaddaş aktivdir" : "Daimi yaddaş hələ aktiv deyil"}</div>
        <p className="mt-1 text-mut">{kept
          ? "Brauzer bu məlumatı yer azlığına görə özü silməyəcək. Brauzer tarixçəsini əl ilə təmizləsən və ya telefonu dəyişsən yenə itə bilər, ona görə ehtiyat faylı saxla."
          : "Tətbiqi əsas ekrana əlavə et (brauzer menyusu → \"Əsas ekrana əlavə et\"), oradan aç və bu səhifəyə yenidən bax."}</p>
      </div>
    </div>
  );
}

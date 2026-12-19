// Var olmayan sayfa ve etkinliklerde gösterilir.
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <h1>Aradığınız sayfa bulunamadı</h1>
      <Link href="/" className="button">
        Etkinliklere dön
      </Link>
    </div>
  );
}

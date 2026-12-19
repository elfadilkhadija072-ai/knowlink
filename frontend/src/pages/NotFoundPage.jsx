import { ArrowLeft, Compass, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pastel-lavender text-primary-500">
        <Compass className="h-8 w-8" />
      </div>
      <p className="eyebrow mt-5">ERREUR 404</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">Page introuvable</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        La page que vous recherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link to="/" className="mt-6">
        <Button>
          <ArrowLeft className="h-4 w-4" />
          Retour au tableau de bord
        </Button>
      </Link>
    </div>
  );
}

export function AccessDeniedPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="eyebrow mt-5">ACCÈS REFUSÉ</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">Accès non autorisé</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        Votre rôle ne vous permet pas d&apos;accéder à cette page. Contactez un
        administrateur si vous pensez qu&apos;il s&apos;agit d&apos;une erreur.
      </p>
      <Link to="/" className="mt-6">
        <Button>
          <ArrowLeft className="h-4 w-4" />
          Retour au tableau de bord
        </Button>
      </Link>
    </div>
  );
}

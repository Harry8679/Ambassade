import type { Reservation } from "../types";
import { NOMS, PRENOMS } from "./constants";
import { genererCreneaux, reference } from "../lib/helpers";

/* =============================================================================
   Jeu de données simulé
   ---------------------------------------------------------------------------
   En production, ces données proviendraient de l'API Symfony / MySQL.
   Ici, elles sont générées en mémoire au démarrage de l'application.
   ========================================================================== */

/** Champs obligatoires à fournir lors de la création d'une réservation de démo. */
type ResaSeed = Partial<Reservation> &
  Pick<Reservation, "nom" | "prenom" | "email" | "date" | "creneau">;

/**
 * Construit la liste des réservations initiales.
 * @param duree durée des créneaux (détermine le remplissage des journées).
 */
export function donneesInitiales(duree: number): Reservation[] {
  const creneaux = genererCreneaux(duree);
  const res: Reservation[] = [];
  let prochainId = 1;

  // Fabrique une réservation avec des valeurs par défaut raisonnables.
  const make = (o: ResaSeed): Reservation => {
    const id = prochainId++;
    return {
      id,
      reference: reference(id),
      typeDemande: "premiere",
      numeroPasseport: "",
      telephone: "06 12 34 56 78",
      statut: "confirme",
      emailValide: true,
      dateRetrait: null,
      creneauRetrait: null,
      ...o,
    };
  };

  // Mardi 19 mai : journée de DÉPÔT entièrement réservée -> sera grisée.
  creneaux.forEach((c, i) => {
    res.push(
      make({
        nom: NOMS[i % NOMS.length],
        prenom: PRENOMS[i % PRENOMS.length],
        email: `citoyen${i + 1}@exemple.ga`,
        typeDemande: i % 2 ? "renouvellement" : "premiere",
        date: "2026-05-19",
        creneau: c,
      }),
    );
  });

  // Mercredi 20 mai : 3 créneaux pris (journée partiellement remplie).
  ["09:00", "10:00", "11:30"].forEach((c, i) => {
    res.push(
      make({
        nom: NOMS[(i + 4) % NOMS.length],
        prenom: PRENOMS[(i + 5) % PRENOMS.length],
        email: `citoyen2${i}@exemple.ga`,
        date: "2026-05-20",
        creneau: c,
      }),
    );
  });

  // Dossier dont le passeport est ARRIVÉ -> sert à tester le parcours retrait.
  res.push(
    make({
      nom: "Ndong",
      prenom: "Carine",
      email: "carine.ndong@exemple.ga",
      typeDemande: "renouvellement",
      numeroPasseport: "20GA45678",
      date: "2026-05-06",
      creneau: "10:30",
      statut: "passeport_arrive",
    }),
  );

  // Dossier dont le retrait est déjà planifié (vendredi 22 mai).
  res.push(
    make({
      nom: "Mba",
      prenom: "Landry",
      email: "landry.mba@exemple.ga",
      date: "2026-05-08",
      creneau: "09:30",
      statut: "retrait_planifie",
      dateRetrait: "2026-05-22",
      creneauRetrait: "10:00",
    }),
  );

  return res;
}

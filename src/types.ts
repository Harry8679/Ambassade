/* =============================================================================
   Types métier de l'application
   ========================================================================== */

/** Nature de la démarche du citoyen. */
export type TypeDemande = "premiere" | "renouvellement";

/** Cycle de vie d'un dossier de passeport. */
export type Statut =
  | "a_valider" // dossier créé, email non encore confirmé
  | "confirme" // email confirmé, rendez-vous de dépôt validé
  | "passeport_arrive" // l'admin a déclaré le passeport disponible
  | "retrait_planifie"; // le citoyen a choisi un vendredi de retrait

/** Type de rendez-vous en cours dans le parcours citoyen. */
export type Mode = "depot" | "retrait";

/** Un dossier complet : suit le citoyen du dépôt jusqu'au retrait. */
export interface Reservation {
  id: number;
  reference: string;
  typeDemande: TypeDemande;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  numeroPasseport: string;
  /** Date ISO (YYYY-MM-DD) du rendez-vous de dépôt. */
  date: string;
  /** Créneau horaire du dépôt (HH:MM). */
  creneau: string;
  statut: Statut;
  emailValide: boolean;
  /** Date ISO du retrait (null tant que non planifié). */
  dateRetrait: string | null;
  /** Créneau horaire du retrait (null tant que non planifié). */
  creneauRetrait: string | null;
}

/** Notification visuelle simulant l'envoi d'un email. */
export interface Toast {
  id: number;
  destinataire: string;
  sujet: string;
}

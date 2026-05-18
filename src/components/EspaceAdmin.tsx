import { useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Reservation } from "../types";
import { VERT, JAUNE, BLEU } from "../data/constants";
import { genererCreneaux, labelDate } from "../lib/helpers";
import { Badge, Kpi, Ligne } from "./Widgets";

/* =============================================================================
   ESPACE ADMINISTRATION
   ---------------------------------------------------------------------------
   - Suivi des demandes de dépôt (filtrage par jour + recherche).
   - Déclaration de l'arrivée d'un passeport (déclenche un email au citoyen).
   - Liste des retraits planifiés.
   - Paramétrage de la durée des créneaux.
   ========================================================================== */

/** Onglets du tableau de bord. */
type OngletAdmin = "depots" | "retraits" | "params";

/** Durées de créneau proposées à l'administrateur. */
const DUREES = [15, 20, 30, 45];

interface EspaceAdminProps {
  reservations: Reservation[];
  setReservations: Dispatch<SetStateAction<Reservation[]>>;
  dureeCreneaux: number;
  setDureeCreneaux: Dispatch<SetStateAction<number>>;
  envoyerEmail: (destinataire: string, sujet: string) => void;
}

export function EspaceAdmin({
  reservations,
  setReservations,
  dureeCreneaux,
  setDureeCreneaux,
  envoyerEmail,
}: EspaceAdminProps) {
  const [onglet, setOnglet] = useState<OngletAdmin>("depots");
  const [filtreDate, setFiltreDate] = useState("");
  const [recherche, setRecherche] = useState("");

  // Indicateurs chiffrés du tableau de bord.
  const kpis = useMemo(
    () => ({
      total: reservations.length,
      aValider: reservations.filter((r) => r.statut === "a_valider").length,
      aRetirer: reservations.filter((r) => r.statut === "passeport_arrive")
        .length,
      retraits: reservations.filter((r) => r.statut === "retrait_planifie")
        .length,
    }),
    [reservations],
  );

  // Marque un passeport comme arrivé et notifie le citoyen par email.
  const passeportArrive = (resa: Reservation) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === resa.id ? { ...r, statut: "passeport_arrive" } : r,
      ),
    );
    envoyerEmail(
      resa.email,
      `Passeport disponible — dossier ${resa.reference}. Planifiez votre retrait un vendredi.`,
    );
  };

  // Liste des demandes de dépôt, filtrée par jour puis par recherche.
  const depots = reservations
    .filter((r) =>
      ["a_valider", "confirme", "passeport_arrive"].includes(r.statut),
    )
    .filter((r) => (filtreDate ? r.date === filtreDate : true))
    .filter((r) => {
      const q = recherche.toLowerCase().trim();
      if (!q) return true;
      return (
        `${r.nom} ${r.prenom}`.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => (a.date + a.creneau).localeCompare(b.date + b.creneau));

  // Liste des retraits planifiés.
  const retraits = reservations
    .filter((r) => r.statut === "retrait_planifie")
    .sort((a, b) =>
      `${a.dateRetrait}${a.creneauRetrait}`.localeCompare(
        `${b.dateRetrait}${b.creneauRetrait}`,
      ),
    );

  return (
    <div className="gab-admin">
      <div className="gab-admin-tete">
        <h2>Tableau de bord — Service des passeports</h2>
        <p className="gab-muted">
          Suivi des dépôts, des retraits et paramétrage des créneaux.
        </p>
      </div>

      <div className="gab-kpis">
        <Kpi n={kpis.total} t="Dossiers" c={VERT} />
        <Kpi n={kpis.aValider} t="Emails non confirmés" c={JAUNE} />
        <Kpi n={kpis.aRetirer} t="Passeports à retirer" c={BLEU} />
        <Kpi n={kpis.retraits} t="Retraits planifiés" c="#1f2937" />
      </div>

      <div className="gab-onglets">
        {(
          [
            ["depots", "Demandes de dépôt"],
            ["retraits", "Retraits planifiés"],
            ["params", "Paramètres"],
          ] as [OngletAdmin, string][]
        ).map(([k, l]) => (
          <button
            key={k}
            className={onglet === k ? "on" : ""}
            onClick={() => setOnglet(k)}
          >
            {l}
          </button>
        ))}
      </div>

      {/* ----- Onglet dépôts ----- */}
      {onglet === "depots" && (
        <section className="gab-card">
          <div className="gab-filtres">
            <div>
              <label className="gab-label">Filtrer par jour</label>
              <input
                type="date"
                className="gab-input"
                value={filtreDate}
                onChange={(e) => setFiltreDate(e.target.value)}
              />
            </div>
            <div className="gab-grow">
              <label className="gab-label">Rechercher (nom ou référence)</label>
              <input
                className="gab-input"
                placeholder="Ex. Obame ou GAB-2026-00003"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
              />
            </div>
            {(filtreDate || recherche) && (
              <button
                className="gab-btn gab-btn-clair gab-btn-bas"
                onClick={() => {
                  setFiltreDate("");
                  setRecherche("");
                }}
              >
                Réinitialiser
              </button>
            )}
          </div>

          <table className="gab-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Citoyen</th>
                <th>Démarche</th>
                <th>Dépôt</th>
                <th>Créneau</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {depots.map((r) => (
                <tr key={r.id}>
                  <td className="gab-mono">{r.reference}</td>
                  <td>
                    <strong>{r.nom.toUpperCase()}</strong> {r.prenom}
                  </td>
                  <td>
                    {r.typeDemande === "premiere"
                      ? "Première demande"
                      : "Renouvellement"}
                  </td>
                  <td>{labelDate(r.date)}</td>
                  <td>{r.creneau}</td>
                  <td>
                    <Badge statut={r.statut} />
                  </td>
                  <td>
                    {r.statut === "confirme" && (
                      <button
                        className="gab-btn-mini"
                        onClick={() => passeportArrive(r)}
                      >
                        Passeport arrivé
                      </button>
                    )}
                    {r.statut === "a_valider" && (
                      <span className="gab-mini-muted">En attente citoyen</span>
                    )}
                    {r.statut === "passeport_arrive" && (
                      <span className="gab-mini-muted">Email envoyé</span>
                    )}
                  </td>
                </tr>
              ))}
              {depots.length === 0 && (
                <tr>
                  <td colSpan={7} className="gab-vide">
                    Aucun dossier pour ces critères.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* ----- Onglet retraits ----- */}
      {onglet === "retraits" && (
        <section className="gab-card">
          <table className="gab-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Citoyen</th>
                <th>Date de retrait</th>
                <th>Créneau</th>
              </tr>
            </thead>
            <tbody>
              {retraits.map((r) => (
                <tr key={r.id}>
                  <td className="gab-mono">{r.reference}</td>
                  <td>
                    <strong>{r.nom.toUpperCase()}</strong> {r.prenom}
                  </td>
                  <td>{r.dateRetrait ? labelDate(r.dateRetrait) : "—"}</td>
                  <td>{r.creneauRetrait ?? "—"}</td>
                </tr>
              ))}
              {retraits.length === 0 && (
                <tr>
                  <td colSpan={4} className="gab-vide">
                    Aucun retrait planifié.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* ----- Onglet paramètres ----- */}
      {onglet === "params" && (
        <section className="gab-card gab-card-etroite">
          <h3 className="gab-h3">Durée des créneaux</h3>
          <p className="gab-muted">
            La durée choisie ici détermine le nombre de créneaux proposés aux
            citoyens chaque jour (plage 09:00 – 13:00).
          </p>
          <div className="gab-duree-choix">
            {DUREES.map((d) => (
              <button
                key={d}
                className={`gab-duree ${dureeCreneaux === d ? "sel" : ""}`}
                onClick={() => setDureeCreneaux(d)}
              >
                {d} min
                <em>{genererCreneaux(d).length} créneaux / jour</em>
              </button>
            ))}
          </div>
          <div className="gab-info-bloc">
            <Ligne k="Jours de dépôt" v="Lundi, mardi, mercredi, jeudi" />
            <Ligne k="Jours de retrait" v="Vendredi uniquement" />
            <Ligne k="Plage horaire" v="09:00 – 13:00" />
          </div>
        </section>
      )}
    </div>
  );
}

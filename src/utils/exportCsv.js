const CSV_HEADERS = [
  "Entreprise",
  "Poste",
  "Contact",
  "Email",
  "Adresse / Ville",
  "Date de candidature",
  "Date de relance 1",
  "Date de relance 2",
  "Statut",
  "Source",
  "Lien annonce",
  "Réponse",
  "Notes",
];

function escapeCsvValue(value) {
  const safeValue = value ?? "";
  return `"${String(safeValue).replaceAll('"', '""')}"`;
}

export function exportCandidatesToCsv(candidates) {
  const rows = candidates.map((candidate) =>
    [
      candidate.company,
      candidate.role,
      candidate.contact,
      candidate.email,
      candidate.location,
      candidate.appliedDate,
      candidate.followUpDate1,
      candidate.followUpDate2,
      candidate.status,
      candidate.source,
      candidate.jobLink,
      candidate.response,
      candidate.notes,
    ]
      .map(escapeCsvValue)
      .join(","),
  );

  const csvContent = [CSV_HEADERS.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const currentDate = new Date().toISOString().slice(0, 10);

  link.href = blobUrl;
  link.download = `candidatures-alternance-${currentDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(blobUrl);
}

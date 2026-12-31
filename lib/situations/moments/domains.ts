import type { MomentDomain } from "./moment.ts";

/** The headings the shared moments stand under, after a course's own. */
export const SHARED_DOMAINS: readonly MomentDomain[] = [
  {
    id: "interviews",
    words: {
      de: { title: "Vorstellungsgespräche", lead: "Vom ersten Anruf bis zum Lohn: im Büro, in der Pflege, im Hotel, in der Informatik, auf dem Bau und für eine Leitungsstelle." },
      gsw: { title: "Vorstelligsgspröch", lead: "Vom erschten Aaruef bis zum Lohn: im Büro, i de Pfleeg, im Hotel, i de Informatik, uf em Bau und für e Leitigsstell." },
      en: { title: "Job interviews", lead: "From the first call to the salary: in an office, in care, in a hotel, in tech, on a building site and for a leading role." },
      fr: { title: "Entretiens d’embauche", lead: "Du premier appel au salaire : au bureau, dans les soins, à l’hôtel, en informatique, sur un chantier et pour un poste de direction." },
      it: { title: "Colloqui di lavoro", lead: "Dalla prima telefonata allo stipendio: in ufficio, nelle cure, in albergo, nell’informatica, in cantiere e per un ruolo di guida." },
      rm: { title: "Discurs da preschentaziun", lead: "Da l’emprim telefon fin a la paja: en il biro, en la tgira, en l’hotel, en l’informatica, sin il plazzal e per ina plazza da direcziun." },
      ru: { title: "Собеседования", lead: "От первого звонка до зарплаты: в офисе, в уходе за людьми, в гостинице, в ИТ, на стройке и на руководящую должность." },
    },
  },
  {
    id: "business",
    words: {
      de: { title: "Sitzungen, Kunden, Verhandlungen", lead: "Zahlen vorstellen, einen Stand melden, widersprechen, verhandeln und eine Kundin beruhigen, ohne die Beziehung zu verlieren." },
      gsw: { title: "Sitzige, Chunde, Verhandlige", lead: "Zahle vorstelle, en Stand mälde, widerspräche, verhandle und e Chundin beruhige, ohni d Beziehig z verlüüre." },
      en: { title: "Meetings, clients, negotiations", lead: "Present figures, give an update, disagree, negotiate and calm a client down without losing the relationship." },
      fr: { title: "Séances, clients, négociations", lead: "Présenter des chiffres, faire le point, dire non, négocier et calmer une cliente sans abîmer la relation." },
      it: { title: "Riunioni, clienti, trattative", lead: "Presentare dati, dare un aggiornamento, dissentire, trattare e calmare una cliente senza rovinare il rapporto." },
      rm: { title: "Sesidas, clients, tractativas", lead: "Preschentar cifras, infurmar davart il stadi, cuntradir, tractar e quietar ina clienta senza perder la relaziun." },
      ru: { title: "Совещания, клиенты, переговоры", lead: "Представить цифры, рассказать о ходе дел, возразить, договориться и успокоить клиентку, не испортив отношений." },
    },
  },
  {
    id: "social",
    words: {
      de: { title: "Unter Leuten", lead: "Einem Verein beitreten, Gäste haben, mit Nachbarn über Lärm reden und einen Vertrag kündigen." },
      gsw: { title: "Under Lüüt", lead: "Eme Verein biiträtte, Gescht haa, mit Nachbere über Lärm rede und en Vertraag chünde." },
      en: { title: "Among people", lead: "Join a club, have guests, talk to neighbours about noise and get out of a contract." },
      fr: { title: "Avec les gens", lead: "Entrer dans une société, recevoir des invités, parler du bruit avec les voisins et résilier un contrat." },
      it: { title: "Tra la gente", lead: "Entrare in un’associazione, avere ospiti, parlare di rumore con i vicini e disdire un contratto." },
      rm: { title: "Tranter la glieud", lead: "Entrar en ina uniun, avair giasts, discurrer cun vischins davart canera e disdir in contract." },
      ru: { title: "Среди людей", lead: "Вступить в клуб, принять гостей, поговорить с соседями о шуме и расторгнуть договор." },
    },
  },
];

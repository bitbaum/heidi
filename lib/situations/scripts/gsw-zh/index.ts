import type { CourseScripts } from "../script.ts";
import interviewPhone from "./interview-phone.ts";
import interviewOffice from "./interview-office.ts";
import interviewCare from "./interview-care.ts";
import interviewHospitality from "./interview-hospitality.ts";
import interviewTech from "./interview-tech.ts";
import interviewTrade from "./interview-trade.ts";
import interviewLead from "./interview-lead.ts";
import salaryOffer from "./salary-offer.ts";
import statusUpdate from "./status-update.ts";
import presentResults from "./present-results.ts";
import clientNeeds from "./client-needs.ts";
import negotiation from "./negotiation.ts";
import difficultFeedback from "./difficult-feedback.ts";
import disagreeMeeting from "./disagree-meeting.ts";
import unhappyClient from "./unhappy-client.ts";
import networking from "./networking.ts";
import joinClub from "./join-club.ts";
import dinnerGuests from "./dinner-guests.ts";
import noiseNeighbour from "./noise-neighbour.ts";
import cancelContract from "./cancel-contract.ts";

export const GSW_ZH_SCRIPTS: CourseScripts = {
  variety: "gsw-u-sd-chzh",
  scripts: [
    interviewPhone,
    interviewOffice,
    interviewCare,
    interviewHospitality,
    interviewTech,
    interviewTrade,
    interviewLead,
    salaryOffer,
    statusUpdate,
    presentResults,
    clientNeeds,
    negotiation,
    difficultFeedback,
    disagreeMeeting,
    unhappyClient,
    networking,
    joinClub,
    dinnerGuests,
    noiseNeighbour,
    cancelContract,
  ],
};

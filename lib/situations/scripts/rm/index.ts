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
import interviewBank from "./interview-bank.ts";
import clientAdvice from "./client-advice.ts";
import unusualPayment from "./unusual-payment.ts";
import claimCall from "./claim-call.ts";
import userRequirements from "./user-requirements.ts";
import incidentCall from "./incident-call.ts";
import interviewLab from "./interview-lab.ts";
import labSafety from "./lab-safety.ts";
import labDeviation from "./lab-deviation.ts";
import interviewShop from "./interview-shop.ts";
import shopAdvice from "./shop-advice.ts";
import shopReturn from "./shop-return.ts";
import interviewWarehouse from "./interview-warehouse.ts";
import deliveryLate from "./delivery-late.ts";
import customsPapers from "./customs-papers.ts";
import interviewPublic from "./interview-public.ts";
import counterRequest from "./counter-request.ts";
import counterRefusal from "./counter-refusal.ts";
import kitchenShift from "./kitchen-shift.ts";
import guestComplaint from "./guest-complaint.ts";
import siteSafety from "./site-safety.ts";
import siteDelay from "./site-delay.ts";
import shiftHandover from "./shift-handover.ts";
import relativesCall from "./relatives-call.ts";
import patientArrival from "./patient-arrival.ts";
import patientPain from "./patient-pain.ts";
import childPickup from "./child-pickup.ts";
import parentsTalk from "./parents-talk.ts";
import networking from "./networking.ts";
import joinClub from "./join-club.ts";
import dinnerGuests from "./dinner-guests.ts";
import noiseNeighbour from "./noise-neighbour.ts";
import cancelContract from "./cancel-contract.ts";
import examIntroduce from "./exam-introduce.ts";
import examAskInfo from "./exam-ask-info.ts";
import examPlanTogether from "./exam-plan-together.ts";
import examShortTalk from "./exam-short-talk.ts";
import examDiscussion from "./exam-discussion.ts";
import citizenshipInterview from "./citizenship-interview.ts";
import { withStandIns } from "../translated.ts";
import { STAND_INS } from "./stand-ins.ts";

/**
 * The Romansh course's lines (Rumantsch Grischun), translated line by line
 * from another course's scripts (`../translated.ts`): the meanings in every
 * language come with them, and a line that names a place or an office of its
 * own carries its own meaning (`meanings/own.*.ts`).
 */
export const RM_SCRIPTS: CourseScripts = { variety: "rm", scripts: withStandIns([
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
  interviewBank,
  clientAdvice,
  unusualPayment,
  claimCall,
  userRequirements,
  incidentCall,
  interviewLab,
  labSafety,
  labDeviation,
  interviewShop,
  shopAdvice,
  shopReturn,
  interviewWarehouse,
  deliveryLate,
  customsPapers,
  interviewPublic,
  counterRequest,
  counterRefusal,
  kitchenShift,
  guestComplaint,
  siteSafety,
  siteDelay,
  shiftHandover,
  relativesCall,
  patientArrival,
  patientPain,
  childPickup,
  parentsTalk,
  networking,
  joinClub,
  dinnerGuests,
  noiseNeighbour,
  cancelContract,
  examIntroduce,
  examAskInfo,
  examPlanTogether,
  examShortTalk,
  examDiscussion,
  citizenshipInterview,
], STAND_INS) };

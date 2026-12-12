import { consultationHref, consultationNote, siteName } from "@/config/site";

export const business = {
  name: siteName,
  timezone: "America/Vancouver",
  workingHours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    start: "08:00",
    end: "17:00",
  },
};

export const pricing = {
  initialConsultationFree: true,
  note: consultationNote,
};

export const links = {
  consultation: consultationHref,
  services: "/services",
  privacy: "/privacy",
};

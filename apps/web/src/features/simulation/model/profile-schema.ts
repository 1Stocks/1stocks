import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "profileName"),
  dob: z.iso.date({ error: "profileDate" }),
  cit: z.string().min(1),
  country: z.string().min(1),
  birth: z.string().min(1),
  cc: z.string().min(1),
  phone: z
    .string()
    .trim()
    .regex(/^\d[\d\s]{6,15}$/, "profilePhone"),
  us: z.boolean(),
});

export type ProfileForm = z.infer<typeof profileSchema>;

export function checkProfile(profile: ProfileForm) {
  if (!profile.us || [profile.cit, profile.country].includes("Amerika Serikat")) {
    return { mode: "blocked", pf: profile };
  }
  const ind = [
    ...(profile.birth === "Amerika Serikat" ? ["birth"] : []),
    ...(profile.cc === "+1" ? ["phone"] : []),
  ];
  return { mode: ind.length ? "indicia" : "ok", pf: profile, ind };
}

// Profile helpers: who the graduate is and what we know about them.
// Requirement: ask gender, college and degree once. Owner: stream 2 (journey engine).
import type { College, Graduate, JourneyData, Profile } from "@/contracts/domain";

export function profileFromGraduate(graduate: Graduate): Profile {
  return {
    gender: graduate.gender,
    collegeCode: graduate.collegeCode,
    degree: graduate.degree,
    name: graduate.name,
    graduateId: graduate.id,
  };
}

export function findGraduate(data: JourneyData, profile: Profile): Graduate | null {
  if (!profile.graduateId) return null;
  return data.graduates.find((graduate) => graduate.id === profile.graduateId) ?? null;
}

export function findCollege(data: JourneyData, collegeCode: string): College | null {
  return data.colleges.find((college) => college.code === collegeCode) ?? null;
}

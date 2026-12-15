"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";

function normalizeExperienceDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (/^[0-9]{4}-(0[1-9]|1[0-2])$/.test(trimmed)) return trimmed;

  const monthYear = trimmed.match(/^([0-9]{1,2})-([0-9]{4})$/);
  if (monthYear) {
    const month = Number(monthYear[1]);
    if (month >= 1 && month <= 12) {
      return `${monthYear[2]}-${String(month).padStart(2, "0")}`;
    }
  }

  return trimmed;
}

export async function createExperienceAction(data: {
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate?: string | null;
  current: boolean;
  description: string[];
  technologies: string[];
  companyLogo?: string;
}) {
  await requireAdminSession();

  if (!process.env.DATABASE_URL || !prisma?.experience) {
    throw new Error("Database not connected.");
  }

  await prisma.experience.create({
    data: {
      company: data.company,
      role: data.role,
      location: data.location,
      startDate: normalizeExperienceDate(data.startDate) || data.startDate,
      endDate: data.current ? null : normalizeExperienceDate(data.endDate),
      current: data.current,
      description: data.description,
      technologies: data.technologies,
      companyLogo: data.companyLogo || null,
    },
  });

  revalidatePath("/");
  revalidatePath("/dashboard/experience");
}

export async function updateExperienceAction(
  id: string,
  data: {
    company: string;
    role: string;
    location: string;
    startDate: string;
    endDate?: string | null;
    current: boolean;
    description: string[];
    technologies: string[];
    companyLogo?: string;
  }
) {
  await requireAdminSession();

  if (!process.env.DATABASE_URL || !prisma?.experience) {
    throw new Error("Database not connected.");
  }

  await prisma.experience.update({
    where: { id },
    data: {
      company: data.company,
      role: data.role,
      location: data.location,
      startDate: normalizeExperienceDate(data.startDate) || data.startDate,
      endDate: data.current ? null : normalizeExperienceDate(data.endDate),
      current: data.current,
      description: data.description,
      technologies: data.technologies,
      companyLogo: data.companyLogo || null,
    },
  });

  revalidatePath("/");
  revalidatePath("/dashboard/experience");
}

export async function deleteExperienceAction(id: string) {
  await requireAdminSession();

  if (!process.env.DATABASE_URL || !prisma?.experience) {
    throw new Error("Database not connected.");
  }

  await prisma.experience.delete({
    where: { id },
  });

  revalidatePath("/");
  revalidatePath("/dashboard/experience");
}

import { prisma } from "@/lib/prisma";

/**
 * Attach a User (email/Google login) to the Student record that already
 * represents them in the coach portal.
 *
 * Why this exists: a Student row and a User row are created by two completely
 * separate flows. The coach creates the Student (PIN, videos, sessions); the
 * student creates the User when they log in with email or Google. Nothing used
 * to join the two, so a student could log in and see an empty video library
 * even though their coach had uploaded videos — because /api/videos resolved
 * `user.student` to null.
 *
 * The join we DO have is the CRM lead: `Lead.studentId` is tagged by the coach
 * (e.g. "Marcel RSS / marcelrojano@gmail.com" → student 25). So when an account
 * signs in or signs up with an email that is already tagged to a student, we
 * link it automatically.
 *
 * Idempotent and safe:
 *  - if the user is already linked, does nothing
 *  - refuses to steal a student that is already linked to a different login
 *  - never throws (auth must not fail because of a linking hiccup)
 *
 * @returns the linked studentId, or null if there was nothing to link
 */
export async function autoLinkStudent(
  userId: number,
  email: string | null | undefined
): Promise<number | null> {
  try {
    if (!email) return null;
    const normalized = email.trim().toLowerCase();
    if (!normalized) return null;

    // Already linked? Nothing to do.
    const alreadyLinked = await prisma.student.findFirst({
      where: { userId },
      select: { id: true },
    });
    if (alreadyLinked) return alreadyLinked.id;

    // Is this email tagged to a student in the CRM?
    const lead = await prisma.lead.findFirst({
      where: {
        email: { equals: normalized, mode: "insensitive" },
        studentId: { not: null },
      },
      select: { studentId: true },
    });
    if (!lead?.studentId) return null;

    const student = await prisma.student.findUnique({
      where: { id: lead.studentId },
      select: { id: true, name: true, userId: true },
    });
    if (!student) return null;

    // Don't hijack a student that already belongs to another login.
    if (student.userId && student.userId !== userId) return null;

    await prisma.student.update({
      where: { id: student.id },
      data: { userId },
    });

    // Keep the account's display name aligned with the portal name.
    await prisma.user
      .update({ where: { id: userId }, data: { name: student.name } })
      .catch(() => {});

    return student.id;
  } catch (err) {
    console.error("autoLinkStudent failed:", err);
    return null;
  }
}

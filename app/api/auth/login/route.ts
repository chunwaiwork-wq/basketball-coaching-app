import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { autoLinkStudent } from "@/lib/student-link";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Case-insensitive: people type their email with random capitals.
    const user = await prisma.user.findFirst({
      where: { email: { equals: String(email).trim(), mode: "insensitive" } },
    });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Self-heal: if this email is already tagged to a Student in the portal,
    // link the login now. Covers accounts created before auto-linking existed
    // (that mismatch is why a student with videos could see an empty library).
    const linkedStudentId = await autoLinkStudent(user.id, user.email);
    let displayName = user.name;
    if (linkedStudentId) {
      const fresh = await prisma.user.findUnique({
        where: { id: user.id },
        select: { name: true },
      });
      if (fresh) displayName = fresh.name;
    }

    return NextResponse.json({
      id: user.id,
      name: displayName,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

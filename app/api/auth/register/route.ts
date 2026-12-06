import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { sendLeadNotification } from "@/lib/email";
import { autoLinkStudent } from "@/lib/student-link";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { email, password, name, whatsapp } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role: "student" },
    });

    // Also create a lead in the CRM
    await prisma.lead.upsert({
      where: { email },
      update: { name, ...(whatsapp ? { notes: `WhatsApp: ${String(whatsapp).trim()}` } : {}) },
      create: { name, email, ...(whatsapp ? { notes: `WhatsApp: ${String(whatsapp).trim()}` } : {}) },
    }).catch(() => {
      // ignore
    });

    // Notify coach on Telegram
    await sendLeadNotification(name, email).catch(() => {});

    // If the coach already created a Student for this email (tagged lead),
    // link the two so their videos/sessions show up immediately.
    await autoLinkStudent(user.id, email);

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

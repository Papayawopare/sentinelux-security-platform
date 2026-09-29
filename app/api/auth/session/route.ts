import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromRequest } from "@/lib/user-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const userId = await getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      firstName: true,
      middleName: true,
      lastName: true,
      gender: true,
      countryOfResidence: true,
      nationality: true,
      dateOfBirth: true,
      occupation: true,
      organisation: true,
      createdAt: true,
    },
  });
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  return NextResponse.json(user);
}

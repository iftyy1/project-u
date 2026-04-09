import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  hashPassword,
  signToken,
  setAuthCookie,
} from "@/lib/auth";
import {
  validateEmailDomain,
  getUniversityByName,
} from "@/lib/universities";

const signupSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be less than 100 characters"),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be less than 128 characters"),
    confirmPassword: z.string(),
    universityName: z.string().min(1, "Please select a university"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input
    const result = signupSchema.safeParse(body);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      return NextResponse.json(
        { error: "Validation failed", details: errors },
        { status: 400 }
      );
    }

    const { name, email, password, universityName } = result.data;

    // Validate university exists
    const university = getUniversityByName(universityName);
    if (!university) {
      return NextResponse.json(
        { error: "Invalid university selected" },
        { status: 400 }
      );
    }

    // Validate email domain matches university
    if (!validateEmailDomain(email, universityName)) {
      return NextResponse.json(
        {
          error: `Your email must end with @${university.domain} for ${universityName}`,
        },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password);

    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email: email.toLowerCase(),
        passwordHash,
        universityName: university.name,
        universityDomain: university.domain,
      })
      .returning({ id: users.id, email: users.email });

    // Sign JWT and set cookie
    const token = await signToken({
      userId: newUser.id,
      email: newUser.email,
      universityName: university.name,
    });

    await setAuthCookie(token);

    return NextResponse.json(
      {
        message: "Account created successfully",
        user: {
          id: newUser.id,
          name,
          email: newUser.email,
          universityName: university.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

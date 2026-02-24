import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    await connectDB();

    const { email, password } = await req.json();

    const user = await User.findOne({ email });

    if (!user) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    const token = signToken({
        id: user._id,
        role: user.role,
    });

    const res = NextResponse.json({ success: true });

    res.cookies.set("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });

    return res;
}
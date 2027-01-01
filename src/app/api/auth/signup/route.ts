import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db/connection';
import User from '@/lib/db/models/User';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: Request) {
    try {
        const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
        const rateLimitResult = await rateLimit(`signup:${ip}`, 5, 15 * 60 * 1000);
        if (!rateLimitResult.success) {
            return NextResponse.json(
                { message: 'Too many signup attempts. Please try again later.' },
                {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': rateLimitResult.limit.toString(),
                        'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
                        'X-RateLimit-Reset': rateLimitResult.reset.toString(),
                    },
                }
            );
        }

        const { email, password, name } = await req.json();

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            typeof name !== 'string' ||
            !email.trim() ||
            !password ||
            !name.trim()
        ) {
            return NextResponse.json(
                { message: 'Missing required fields' },
                { status: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase();
        const trimmedName = name.trim();
        if (trimmedName.length > 80) {
            return NextResponse.json({ message: 'Name is too long' }, { status: 400 });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
            return NextResponse.json({ message: 'Invalid email format' }, { status: 400 });
        }

        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)/;
        if (!passwordRegex.test(password)) {
            return NextResponse.json(
                { message: 'Password must contain at least one uppercase letter and one number' },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { message: 'Password must be at least 8 characters' },
                { status: 400 }
            );
        }

        await dbConnect();

        // Check if user already exists
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return NextResponse.json(
                { message: 'Email is already registered' },
                { status: 409 }
            );
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create user
        await User.create({
            email: normalizedEmail,
            name: trimmedName,
            passwordHash,
        });

        return NextResponse.json(
            { message: 'User created successfully' },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('Signup error:', error);
        return NextResponse.json(
            { message: 'Internal server error during signup. Please try again later.' },
            { status: 500 }
        );
    }
}

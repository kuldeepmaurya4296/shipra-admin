import { NextRequest } from 'next/server';
import { ApiResponse } from '@/lib/api-response';
import Admin from '@/lib/models/Admin';
import connectDB from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return ApiResponse.error('Email and password are required', 400);
        }

        await connectDB();

        // 1. Check Admins Collection First
        const admin = await Admin.findOne({ email });

        if (admin) {
            if (!admin.isActive) {
                return ApiResponse.error('Account is deactivated. Contact super admin.', 403);
            }

            const isMatch = await bcrypt.compare(password, admin.password);
            if (isMatch) {
                // Update last login
                admin.lastLogin = new Date();
                await admin.save();

                return ApiResponse.success({
                    id: admin._id,
                    name: admin.name,
                    email: admin.email,
                    role: admin.role,
                    profileImage: admin.profileImage || '',
                    isRoot: admin.role === 'super_admin',
                    token: 'admin_session_' + admin._id + '_' + Date.now()
                }, 'Login successful');
            } else {
                return ApiResponse.error('Invalid email or password', 401);
            }
        }

        // 2. Fallback: Check Root Admin from Environment Variables
        //    (only if the admin hasn't been seeded into the DB yet)
        const rootEmail = process.env.ADMIN_EMAIL;
        const rootPassword = process.env.ADMIN_PASSWORD;

        if (email === rootEmail && password === rootPassword) {
            return ApiResponse.success({
                id: 'root-admin',
                name: 'Super Admin',
                email: rootEmail,
                role: 'super_admin',
                profileImage: '',
                isRoot: true,
                needsSeed: true,
                token: 'root_admin_session_' + Date.now()
            }, 'Login successful. Please seed admin to database via Settings.');
        }

        return ApiResponse.error('Invalid email or password', 401);

    } catch (error: any) {
        return ApiResponse.error(error.message || 'Login failed', 500, error);
    }
}

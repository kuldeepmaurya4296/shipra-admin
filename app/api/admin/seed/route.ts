import { NextRequest } from 'next/server';
import { ApiResponse } from '@/lib/api-response';
import Admin from '@/lib/models/Admin';
import connectDB from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

// GET /api/admin/seed — Seeds the root admin from .env into the admins collection
export async function GET(request: NextRequest) {
    try {
        const rootEmail = process.env.ADMIN_EMAIL;
        const rootPassword = process.env.ADMIN_PASSWORD;

        if (!rootEmail || !rootPassword) {
            return ApiResponse.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.local', 400);
        }

        await connectDB();

        // Check if already exists
        const existing = await Admin.findOne({ email: rootEmail });
        if (existing) {
            return ApiResponse.success({
                id: existing._id,
                email: existing.email,
                name: existing.name,
                alreadyExisted: true
            }, 'Root admin already exists in database');
        }

        // Create root admin
        const hashedPassword = await bcrypt.hash(rootPassword, 10);
        const admin = new Admin({
            name: 'Super Admin',
            email: rootEmail,
            password: hashedPassword,
            role: 'super_admin',
            isActive: true,
            isVerified: true,
            designation: 'System Administrator',
            department: 'Administration',
            createdBy: 'system_seed',
        });

        await admin.save();

        return ApiResponse.success({
            id: admin._id,
            email: admin.email,
            name: admin.name,
            role: admin.role,
            alreadyExisted: false
        }, 'Root admin seeded successfully into admins collection');

    } catch (error: any) {
        return ApiResponse.error(error.message || 'Seed failed', 500, error);
    }
}

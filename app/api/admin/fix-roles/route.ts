import { NextRequest } from 'next/server';
import User from '@/lib/models/User';
import connectDB from '@/lib/mongodb';
import { ApiResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        await connectDB();

        // Update all documents in the 'users' collection to have role='user'
        // This effectively converts any specialized roles (admin/pilot in this collection) back to standard 'user'
        const result = await User.updateMany(
            {},
            { $set: { role: 'user' } }
        );

        return ApiResponse.success({
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount
        }, `Successfully updated role to 'user' for ${result.modifiedCount} users.`);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update user roles', 500, error);
    }
}

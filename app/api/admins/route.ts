import { NextRequest } from 'next/server';
import { AdminService } from '@/lib/services/admin.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const search = searchParams.get('search') || '';
        const role = searchParams.get('role') || '';

        const result = await AdminService.getAllAdmins({ page, limit, search, role });
        return ApiResponse.success(result);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch admins', 500, error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        if (!body.name || !body.email || !body.password) {
            return ApiResponse.error('Name, email and password are required', 400);
        }

        const admin = await AdminService.createAdmin(body);
        return ApiResponse.success(admin, 'Admin created successfully', 201);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to create admin', 400, error);
    }
}

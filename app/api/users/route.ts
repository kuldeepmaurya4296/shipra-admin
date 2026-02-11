import { NextRequest } from 'next/server';
import { UserService } from '@/lib/services/user.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const search = searchParams.get('search') || '';
        const role = searchParams.get('role') || '';

        const result = await UserService.getAllUsers({ page, limit, search, role });
        return ApiResponse.success(result);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch users', 500, error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const user = await UserService.createUser(body);
        return ApiResponse.success(user, 'User created successfully', 201);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to create user', 400, error);
    }
}

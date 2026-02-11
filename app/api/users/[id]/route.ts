import { NextRequest } from 'next/server';
import { UserService } from '@/lib/services/user.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const user = await UserService.getUserById(id);
        if (!user) return ApiResponse.error('User not found', 404);
        return ApiResponse.success(user);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch user', 500, error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const user = await UserService.updateUser(id, body);
        if (!user) return ApiResponse.error('User not found', 404);
        return ApiResponse.success(user, 'User updated successfully');
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update user', 400, error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const user = await UserService.deleteUser(id);
        if (!user) return ApiResponse.error('User not found', 404);
        return ApiResponse.success(null, 'User deleted successfully');
    } catch (error: any) {
        return ApiResponse.error('Failed to delete user', 500, error);
    }
}

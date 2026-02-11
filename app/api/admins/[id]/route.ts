import { NextRequest } from 'next/server';
import { AdminService } from '@/lib/services/admin.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const admin = await AdminService.getAdminById(id);
        if (!admin) return ApiResponse.error('Admin not found', 404);
        return ApiResponse.success(admin);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch admin', 500, error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        // Prevent changing email to an existing admin's email
        if (body.email) {
            const existing = await AdminService.getAdminByEmail(body.email);
            if (existing && existing._id.toString() !== id) {
                return ApiResponse.error('Email already in use by another admin', 400);
            }
        }

        const admin = await AdminService.updateAdmin(id, body);
        if (!admin) return ApiResponse.error('Admin not found', 404);
        return ApiResponse.success(admin, 'Admin updated successfully');
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update admin', 400, error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const admin = await AdminService.deleteAdmin(id);
        if (!admin) return ApiResponse.error('Admin not found', 404);
        return ApiResponse.success(null, 'Admin deleted successfully');
    } catch (error: any) {
        return ApiResponse.error('Failed to delete admin', 500, error);
    }
}

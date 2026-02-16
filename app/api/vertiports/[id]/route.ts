import { NextRequest } from 'next/server';
import { VertiportService } from '@/lib/services/vertiport.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const vertiport = await VertiportService.getVertiportById(id);
        if (!vertiport) return ApiResponse.error('Vertiport not found', 404);
        return ApiResponse.success(vertiport);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch vertiport', 500, error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const vertiport = await VertiportService.updateVertiport(id, body);
        if (!vertiport) return ApiResponse.error('Vertiport not found', 404);
        return ApiResponse.success(vertiport, 'Vertiport updated successfully');
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update vertiport', 400, error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const vertiport = await VertiportService.deleteVertiport(id);
        if (!vertiport) return ApiResponse.error('Vertiport not found', 404);
        return ApiResponse.success(null, 'Vertiport deleted successfully');
    } catch (error: any) {
        return ApiResponse.error('Failed to delete vertiport', 500, error);
    }
}

import { NextRequest } from 'next/server';
import { BirdService } from '@/lib/services/bird.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const bird = await BirdService.getBirdById(id);
        if (!bird) return ApiResponse.error('Bird not found', 404);
        return ApiResponse.success(bird);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch bird', 500, error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const bird = await BirdService.updateBird(id, body);
        if (!bird) return ApiResponse.error('Bird not found', 404);
        return ApiResponse.success(bird, 'Bird updated successfully');
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update bird', 400, error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const bird = await BirdService.deleteBird(id);
        if (!bird) return ApiResponse.error('Bird not found', 404);
        return ApiResponse.success(null, 'Bird deleted successfully');
    } catch (error: any) {
        return ApiResponse.error('Failed to delete bird', 500, error);
    }
}

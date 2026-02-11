import { NextRequest } from 'next/server';
import { PilotService } from '@/lib/services/pilot.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const pilot = await PilotService.getPilotById(id);
        if (!pilot) return ApiResponse.error('Pilot not found', 404);
        return ApiResponse.success(pilot);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch pilot', 500, error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const pilot = await PilotService.updatePilot(id, body);
        if (!pilot) return ApiResponse.error('Pilot not found', 404);
        return ApiResponse.success(pilot, 'Pilot updated successfully');
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update pilot', 400, error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const pilot = await PilotService.deletePilot(id);
        if (!pilot) return ApiResponse.error('Pilot not found', 404);
        return ApiResponse.success(null, 'Pilot deleted successfully');
    } catch (error: any) {
        return ApiResponse.error('Failed to delete pilot', 500, error);
    }
}

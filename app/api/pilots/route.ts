import { NextRequest } from 'next/server';
import { PilotService } from '@/lib/services/pilot.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET() {
    try {
        const result = await PilotService.getAllPilots();
        return ApiResponse.success(result);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch pilots', 500, error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const pilot = await PilotService.createPilot(body);
        return ApiResponse.success(pilot, 'Pilot created successfully', 201);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to create pilot', 400, error);
    }
}

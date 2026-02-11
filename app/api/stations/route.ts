import { NextRequest } from 'next/server';
import { StationService } from '@/lib/services/station.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET() {
    try {
        const result = await StationService.getAllStations();
        return ApiResponse.success(result);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch stations', 500, error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const station = await StationService.createStation(body);
        return ApiResponse.success(station, 'Station created successfully', 201);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to create station', 400, error);
    }
}

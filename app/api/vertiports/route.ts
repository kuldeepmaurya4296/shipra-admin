import { NextRequest } from 'next/server';
import { VertiportService } from '@/lib/services/vertiport.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET() {
    try {
        const result = await VertiportService.getAllVertiports();
        return ApiResponse.success(result);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch vertiports', 500, error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const vertiport = await VertiportService.createVertiport(body);
        return ApiResponse.success(vertiport, 'Vertiport created successfully', 201);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to create vertiport', 400, error);
    }
}

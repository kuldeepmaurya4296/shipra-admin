import { NextRequest } from 'next/server';
import { BirdService } from '@/lib/services/bird.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET() {
    try {
        const result = await BirdService.getAllBirds();
        return ApiResponse.success(result);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch birds', 500, error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const bird = await BirdService.createBird(body);
        return ApiResponse.success(bird, 'Bird created successfully', 201);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to create bird', 400, error);
    }
}

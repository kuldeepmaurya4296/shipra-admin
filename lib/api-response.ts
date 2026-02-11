import { NextResponse } from 'next/server';

export class ApiResponse {
    static success(data: any, message: string = 'Success', status: number = 200) {
        return NextResponse.json({
            success: true,
            message,
            data,
        }, { status });
    }

    static error(message: string = 'Internal Server Error', status: number = 500, error: any = null) {
        console.error(`API Error [${status}]: ${message}`, error);
        return NextResponse.json({
            success: false,
            message,
            error: error?.message || error,
        }, { status });
    }
}

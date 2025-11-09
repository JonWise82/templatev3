import { NextRequest, NextResponse } from 'next/server';

import {
  EchoRequestSchema,
  EchoResponseSchema,
  type EchoResponse,
} from '@/models/echo';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request
    const parseResult = EchoRequestSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          issues: parseResult.error.issues,
        },
        { status: 400 }
      );
    }

    // Process and validate response
    const responseData: EchoResponse = {
      message: parseResult.data.message,
    };

    const validatedResponse = EchoResponseSchema.parse(responseData);

    return NextResponse.json(validatedResponse, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
